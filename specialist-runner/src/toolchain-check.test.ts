import { describe, it, expect, afterEach } from "vitest";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import {
  checkToolchain,
  describeToolchain,
  dotnetRequirement,
  majorRange,
  parseInstalledVersions,
  pep440ToRange,
  readDeclarations,
  sandboxTools,
  type SandboxTools,
  type Toolchain,
  type ToolchainReport,
} from "./toolchain-check.js";

/** The specialist-runner image as it stands: Node 22, Python 3.11, .NET 10, no Java, no Go. */
const IMAGE_TOOLS: Record<Toolchain, readonly string[]> = {
  node: ["22.11.0"],
  python: ["3.11.2"],
  dotnet: ["10.0.100"],
  java: [],
  go: [],
};
const IMAGE_COMMANDS = new Set(["node", "python3", "dotnet", "git", "curl"]);

function fakeTools(versions: Record<Toolchain, readonly string[]>, commands: ReadonlySet<string>): SandboxTools {
  return {
    async installedVersions(toolchain: Toolchain): Promise<readonly string[]> {
      return versions[toolchain];
    },
    async hasCommand(command: string): Promise<boolean> {
      return commands.has(command);
    },
  };
}

let root = "";

async function repo(files: Record<string, string>): Promise<string> {
  root = await mkdtemp(join(tmpdir(), "toolchain-check-"));
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  return root;
}

async function check(files: Record<string, string>, surfacePaths: readonly string[] = ["/"]): Promise<ToolchainReport> {
  const dir = await repo(files);
  return checkToolchain(await readDeclarations(dir, surfacePaths), fakeTools(IMAGE_TOOLS, IMAGE_COMMANDS));
}

afterEach(async () => {
  if (root) await rm(root, { recursive: true, force: true });
  root = "";
});

describe("checkToolchain on what a repository declares", () => {
  it("reports nothing, and no note, when the repository declares nothing", async () => {
    const report = await check({ "README.md": "# hello" });
    expect(report.findings).toEqual([]);
    expect(describeToolchain(report)).toBeNull();
  });

  it("names the Node gap the December epic hit: engines asks for 24, the image has 22", async () => {
    const report = await check({ "package.json": JSON.stringify({ engines: { node: ">=24" } }) });
    expect(report.findings).toEqual([
      { problem: "version", source: "package.json engines.node", declared: ">=24", detail: "Node 22.11.0" },
    ]);
  });

  it("accepts an engines range the sandbox meets", async () => {
    const report = await check({ "package.json": JSON.stringify({ engines: { node: ">=20 <23" } }), ".nvmrc": "v22.3.0\n" });
    expect(report.findings).toEqual([]);
  });

  it("reads .nvmrc by major, and reports an alias as not checked", async () => {
    const report = await check({ ".nvmrc": "24\n", ".node-version": "lts/*" });
    expect(report.findings.map((f) => f.problem)).toEqual(["version", "unchecked"]);
  });

  it("reads a surface's own package.json as well as the root's", async () => {
    const report = await check(
      { "package.json": JSON.stringify({ engines: { node: ">=22" } }), "e2e/package.json": JSON.stringify({ engines: { node: "^24.1.0" } }) },
      ["e2e/"],
    );
    expect(report.findings.map((f) => f.source)).toEqual(["e2e/package.json engines.node"]);
  });

  it("names the Terraform gap the December epic hit, from a dev container feature", async () => {
    const report = await check({
      ".devcontainer/devcontainer.json": `{
        // comments are allowed in devcontainer.json
        "features": {
          "ghcr.io/devcontainers/features/terraform:1": {},
          "ghcr.io/devcontainers/features/node:1": { "version": "24" },
          "ghcr.io/devcontainers/features/common-utils:2": {},
        },
      }`,
    });
    expect(report.findings).toEqual([
      { problem: "missing", source: ".devcontainer/devcontainer.json feature ghcr.io/devcontainers/features/terraform:1", declared: "terraform", detail: "no `terraform` command" },
      { problem: "version", source: ".devcontainer/devcontainer.json feature ghcr.io/devcontainers/features/node:1", declared: "24", detail: "Node 22.11.0" },
    ]);
  });

  it("reports a base image and an unknown feature as not checked rather than as matching", async () => {
    const report = await check({
      ".devcontainer/devcontainer.json": JSON.stringify({
        image: "mcr.microsoft.com/devcontainers/typescript-node:1-24-bookworm",
        features: { "ghcr.io/example-org/features/custom-tool:1": {} },
      }),
    });
    expect(report.findings.map((f) => [f.problem, f.declared])).toEqual([
      ["unchecked", "mcr.microsoft.com/devcontainers/typescript-node:1-24-bookworm"],
      ["unchecked", "ghcr.io/example-org/features/custom-tool:1"],
    ]);
  });

  it("reads Python from requires-python, Poetry and .python-version", async () => {
    const report = await check({
      "pyproject.toml": '[project]\nname = "x"\nrequires-python = ">=3.12"\n\n[tool.poetry.dependencies]\npython = "^3.11"\n',
      ".python-version": "3.13.1\n",
    });
    expect(report.findings.map((f) => [f.source, f.declared])).toEqual([
      ["pyproject.toml requires-python", ">=3.12"],
      [".python-version", "3.13.1"],
    ]);
  });

  it("reads the .NET SDK a csproj needs from its target frameworks", async () => {
    const report = await check({
      "src/Api/Api.csproj": "<Project><PropertyGroup><TargetFrameworks>net8.0;net11.0</TargetFrameworks></PropertyGroup></Project>",
      "src/Lib/Lib.csproj": "<Project><PropertyGroup><TargetFramework>netstandard2.0</TargetFramework></PropertyGroup></Project>",
      "src/Old/Old.csproj": "<Project><PropertyGroup><TargetFramework>$(DefaultTfm)</TargetFramework></PropertyGroup></Project>",
      "src/Api/bin/Debug/Generated.csproj": "<Project><PropertyGroup><TargetFramework>net12.0</TargetFramework></PropertyGroup></Project>",
    });
    expect(report.findings.map((f) => [f.problem, f.declared])).toEqual([
      ["version", "net11.0"],
      ["unchecked", "$(DefaultTfm)"],
    ]);
  });

  it("walks for projects only inside the story's surface, not another surface's", async () => {
    const report = await check(
      {
        "web/package.json": "{}",
        "api/Api.csproj": "<Project><PropertyGroup><TargetFramework>net11.0</TargetFramework></PropertyGroup></Project>",
      },
      ["web/"],
    );
    expect(report.findings).toEqual([]);
  });

  it("reports Java missing from a pom, and Maven missing when there is no wrapper", async () => {
    const report = await check({
      "pom.xml": "<project><properties><maven.compiler.release>21</maven.compiler.release></properties></project>",
    });
    expect(report.findings.map((f) => [f.problem, f.declared, f.detail])).toEqual([
      ["missing", "21", "no Java"],
      ["missing", "mvn", "no `mvn` command"],
    ]);
  });

  it("does not ask for Maven or Gradle when the project carries its wrapper", async () => {
    const report = await checkToolchain(
      await readDeclarations(
        await repo({ "pom.xml": "<project><properties><java.version>17</java.version></properties></project>", mvnw: "", "build.gradle": "", gradlew: "" }),
        ["/"],
      ),
      fakeTools({ ...IMAGE_TOOLS, java: ["21.0.2"] }, IMAGE_COMMANDS),
    );
    expect(report.findings).toEqual([]);
  });

  it("treats a Gradle toolchain as an exact major, and sourceCompatibility as a floor", async () => {
    const tools = fakeTools({ ...IMAGE_TOOLS, java: ["21.0.2"] }, new Set([...IMAGE_COMMANDS, "gradle"]));
    const exact = await checkToolchain(
      await readDeclarations(await repo({ "build.gradle.kts": "java { toolchain { languageVersion = JavaLanguageVersion.of(17) } }" }), ["/"]),
      tools,
    );
    expect(exact.findings.map((f) => [f.problem, f.detail])).toEqual([["version", "Java 21.0.2"]]);
    await rm(root, { recursive: true, force: true });
    const floor = await checkToolchain(
      await readDeclarations(await repo({ "build.gradle": "sourceCompatibility = JavaVersion.VERSION_17" }), ["/"]),
      tools,
    );
    expect(floor.findings).toEqual([]);
  });

  it("reads Go's minimum from go.mod", async () => {
    const report = await check({ "go.mod": "module example.com/x\n\ngo 1.23.4\n\ntoolchain go1.24.0\n" });
    expect(report.findings).toEqual([{ problem: "missing", source: "go.mod go", declared: "1.23.4", detail: "no Go" }]);
  });
});

describe("describeToolchain", () => {
  it("names each gap, each unchecked item, and the rule against installing", () => {
    const note = describeToolchain({
      declarationCount: 3,
      findings: [
        { problem: "version", source: "package.json engines.node", declared: ">=24", detail: "Node 22.11.0" },
        { problem: "missing", source: ".devcontainer/devcontainer.json feature x/terraform:1", declared: "terraform", detail: "no `terraform` command" },
        { problem: "unchecked", source: ".devcontainer/devcontainer.json image", declared: "some-image", detail: "the tools a base image carries are not checked" },
      ],
    });
    expect(note).toContain('package.json engines.node asks for ">=24"; the sandbox has Node 22.11.0.');
    expect(note).toContain("asks for terraform; the sandbox has no `terraform` command.");
    expect(note).toContain("These were not checked:");
    expect(note).toContain("Do not install or switch a toolchain");
    expect(note).toContain("Not run");
  });
});

describe("version parsing", () => {
  it("converts the PEP 440 specifiers people write", () => {
    expect(pep440ToRange(">=3.11")).toBe(">=3.11.0");
    expect(pep440ToRange(">=3.10,<3.13")).toBe(">=3.10.0 <3.13.0");
    expect(pep440ToRange("~=3.11")).toBe(">=3.11.0 <4.0.0");
    expect(pep440ToRange("==3.12.*")).toBe("3.12.x");
    expect(pep440ToRange(">=3.9,!=3.9.1")).toBe(">=3.9.0");
    expect(pep440ToRange("===3.12")).toBeNull();
  });

  it("reads a .NET target framework as the SDK it needs", () => {
    expect(dotnetRequirement("net8.0")).toBe(">=8.0.0");
    expect(dotnetRequirement("net8.0-windows")).toBe(">=8.0.0");
    expect(dotnetRequirement("netcoreapp3.1")).toBe(">=3.1.0");
    expect(dotnetRequirement("netstandard2.0")).toBeNull();
    expect(dotnetRequirement("net48")).toBeNull();
  });

  it("reads a pinned Node version by its major", () => {
    expect(majorRange("v24.1.0")).toBe("24.x");
    expect(majorRange("24")).toBe("24.x");
    expect(majorRange("lts/iron")).toBeNull();
  });

  it("parses each probe's real output", () => {
    expect(parseInstalledVersions("node", "v22.11.0\n")).toEqual(["22.11.0"]);
    expect(parseInstalledVersions("python", "Python 3.11.2\n")).toEqual(["3.11.2"]);
    expect(parseInstalledVersions("dotnet", "8.0.404 [/usr/share/dotnet/sdk]\n10.0.100 [/usr/share/dotnet/sdk]\n")).toEqual(["8.0.404", "10.0.100"]);
    expect(parseInstalledVersions("java", '\nopenjdk version "21.0.2" 2024-01-16\nOpenJDK Runtime Environment')).toEqual(["21.0.2"]);
    expect(parseInstalledVersions("java", 'openjdk version "1.8.0_392"')).toEqual(["8.0.0"]);
    expect(parseInstalledVersions("go", "go version go1.23.4 linux/amd64\n")).toEqual(["1.23.4"]);
  });
});

describe("sandboxTools on the machine running these tests", () => {
  // Run inside the published image (`docker run ... npx vitest run`), this is
  // what proves each probe reads the image's real tools; on a developer
  // machine it proves whatever that machine has.
  it("reports the Node this process runs on", async () => {
    expect(await sandboxTools.installedVersions("node")).toEqual([process.versions.node]);
  });

  // Not on Windows, where `python3` on PATH can be the Microsoft Store's stub,
  // which exists and is not Python. The runner only runs in the Linux image.
  it.skipIf(process.platform === "win32")("finds a version for every toolchain whose command is present", async () => {
    const commands: Record<Toolchain, string> = { node: "node", python: "python3", dotnet: "dotnet", java: "java", go: "go" };
    for (const [toolchain, command] of Object.entries(commands) as [Toolchain, string][]) {
      if (await sandboxTools.hasCommand(command)) {
        expect(await sandboxTools.installedVersions(toolchain), toolchain).not.toEqual([]);
      } else {
        expect(await sandboxTools.installedVersions(toolchain), toolchain).toEqual([]);
      }
    }
  });

  it("says a command that does not exist is missing", async () => {
    expect(await sandboxTools.hasCommand("no-such-command-anywhere")).toBe(false);
  });
});
