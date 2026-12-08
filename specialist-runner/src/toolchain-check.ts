/**
 * Compares the toolchain the target repository declares with the one this
 * sandbox has, before the specialist starts — so a gap is named up front, in
 * the assignment, rather than found halfway through a run (docs/design-ledger.md,
 * "The sandbox says what it lacks before the run starts", 2026-12-08).
 *
 * Observed on one engagement's epic closed in December 2026: the repository's
 * `engines` asked for Node 24 and its dev container installed Terraform. The
 * image has Node 22 and no Terraform, so every specialist on that epic skipped
 * the infrastructure suites, ran everything else on the wrong Node, and one
 * installed an unverified Terraform binary mid-run to get around it.
 *
 * This only reports. It never stops a run, and it never installs anything:
 * providing the right tools is the image's job, not the run's.
 *
 * Reading is split from probing so the comparison is testable without the
 * tools themselves: `readDeclarations` reads files, a `SandboxTools` answers
 * what is installed, and `checkToolchain` is the comparison between them.
 */

import { execFile } from "node:child_process";
import type { Dirent } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, posix, relative, sep } from "node:path";
import { promisify } from "node:util";
import { parse as parseJsonc } from "jsonc-parser";
import semver from "semver";

const execFileAsync = promisify(execFile);

export type Toolchain = "node" | "python" | "dotnet" | "java" | "go";

const TOOLCHAIN_NAMES: Record<Toolchain, string> = {
  node: "Node",
  python: "Python",
  dotnet: "the .NET SDK",
  java: "Java",
  go: "Go",
};

/** A version of a toolchain the repository asks for. `requirement` is a semver range. */
export interface VersionDeclaration {
  readonly kind: "version";
  readonly toolchain: Toolchain;
  readonly requirement: string;
  /** As written in the file, for the message. */
  readonly declared: string;
  /** Where, relative to the repository root: "e2e/package.json engines.node". */
  readonly source: string;
}

/** A command the repository expects to exist, with no version this check can compare. */
export interface CommandDeclaration {
  readonly kind: "command";
  readonly command: string;
  readonly source: string;
}

/**
 * Something the repository declares that this check cannot compare — a dev
 * container's base image, a feature it does not recognise, a version alias.
 * Reported as not checked, never dropped: silence would read as "matches".
 */
export interface UncheckedDeclaration {
  readonly kind: "unchecked";
  readonly declared: string;
  readonly source: string;
  readonly reason: string;
}

export type Declaration = VersionDeclaration | CommandDeclaration | UncheckedDeclaration;

/** What the sandbox actually has. */
export interface SandboxTools {
  /** Every installed version of the toolchain; empty when it is not installed. */
  installedVersions(toolchain: Toolchain): Promise<readonly string[]>;
  hasCommand(command: string): Promise<boolean>;
}

export interface ToolchainFinding {
  readonly problem: "missing" | "version" | "unchecked";
  readonly source: string;
  readonly declared: string;
  /** What the sandbox has, or why the declaration was not checked. */
  readonly detail: string;
}

export interface ToolchainReport {
  /** How many declarations were read, including those that matched. */
  readonly declarationCount: number;
  readonly findings: readonly ToolchainFinding[];
}

// --- Reading what the repository declares ------------------------------------

async function readText(path: string): Promise<string | null> {
  try {
    return await readFile(path, "utf8");
  } catch {
    return null;
  }
}

async function listDir(path: string): Promise<string[]> {
  try {
    return await readdir(path);
  } catch {
    return [];
  }
}

function sourceOf(repoRoot: string, path: string, field: string): string {
  const rel = relative(repoRoot, path).split(sep).join(posix.sep);
  return field ? `${rel} ${field}` : rel;
}

function unchecked(declared: string, source: string, reason: string): UncheckedDeclaration {
  return { kind: "unchecked", declared: declared, source: source, reason: reason };
}

function versionOrUnchecked(
  toolchain: Toolchain,
  requirement: string | null,
  declared: string,
  source: string,
): VersionDeclaration | UncheckedDeclaration {
  if (requirement && semver.validRange(requirement)) {
    return { kind: "version", toolchain: toolchain, requirement: requirement, declared: declared, source: source };
  }
  return unchecked(declared, source, "not a version this check can compare");
}

/** "24", "v24.1.0", "24.1" → "24.x": a pinned patch is not worth a mismatch. Aliases such as "lts/*" → null. */
export function majorRange(text: string): string | null {
  const match = /^v?(\d+)(\.\d+){0,2}$/.exec(text.trim());
  return match ? `${match[1]}.x` : null;
}

/** "3.12" or "3.12.1" → "3.12.x". */
function minorRange(text: string): string | null {
  const match = /^(\d+)\.(\d+)(\.\d+)?$/.exec(text.trim());
  return match ? `${match[1]}.${match[2]}.x` : null;
}

/** "21", "1.8", "17.0.2" → the Java major: 21, 8, 17. */
function javaMajor(text: string): number | null {
  const match = /^(\d+)(?:\.(\d+))?/.exec(text.trim());
  if (!match?.[1]) return null;
  const first = Number(match[1]);
  return first === 1 && match[2] ? Number(match[2]) : first;
}

/**
 * PEP 440 `requires-python` to a semver range, for the specifiers people
 * write in practice: `>=3.11`, `>=3.10,<3.13`, `~=3.11`, `==3.12.*`. Anything
 * else returns null and is reported as not checked.
 */
export function pep440ToRange(spec: string): string | null {
  const parts: string[] = [];
  for (const raw of spec.split(",")) {
    const clause = raw.trim();
    const match = /^(>=|<=|>|<|~=|==|!=)\s*(\d+(?:\.\d+)*)(\.\*)?$/.exec(clause);
    if (!match?.[1] || !match[2]) return null;
    const [, op, version, wildcard] = match;
    const v = semver.coerce(version)?.version;
    if (!v) return null;
    if (op === "==") {
      parts.push(wildcard ? `${version}.x` : v);
    } else if (op === "~=") {
      const segments = version.split(".");
      if (segments.length < 2) return null;
      const upper = segments.slice(0, -1).map(Number);
      upper[upper.length - 1] = (upper[upper.length - 1] ?? 0) + 1;
      parts.push(`>=${v} <${semver.coerce(upper.join("."))?.version}`);
    } else if (op === "!=") {
      // An excluded version is rarely the one a sandbox has, and a semver
      // range cannot say "except" alongside other clauses, so it is not compared.
      continue;
    } else {
      parts.push(`${op}${v}`);
    }
  }
  return parts.length > 0 ? parts.join(" ") : null;
}

/** A TOML string value under a section, by line scan: enough for the two keys read here. */
function tomlString(text: string, section: string, key: string): string | null {
  let current = "";
  for (const line of text.split(/\r?\n/)) {
    const header = /^\s*\[([^\]]+)\]\s*$/.exec(line);
    if (header?.[1]) {
      current = header[1].trim();
      continue;
    }
    if (current !== section) continue;
    const match = new RegExp(`^\\s*${key}\\s*=\\s*["']([^"']+)["']`).exec(line);
    if (match?.[1]) return match[1];
  }
  return null;
}

async function readNode(repoRoot: string, dir: string): Promise<Declaration[]> {
  const out: Declaration[] = [];
  const pkgPath = join(dir, "package.json");
  const pkg = await readText(pkgPath);
  if (pkg) {
    try {
      const engines: unknown = (JSON.parse(pkg) as { engines?: { node?: unknown } }).engines?.node;
      if (typeof engines === "string") {
        out.push(versionOrUnchecked("node", engines, engines, sourceOf(repoRoot, pkgPath, "engines.node")));
      }
    } catch {
      out.push(unchecked("package.json", sourceOf(repoRoot, pkgPath, ""), "not valid JSON"));
    }
  }
  for (const file of [".nvmrc", ".node-version"]) {
    const path = join(dir, file);
    const text = (await readText(path))?.trim();
    if (text) out.push(versionOrUnchecked("node", majorRange(text), text, sourceOf(repoRoot, path, "")));
  }
  return out;
}

async function readPython(repoRoot: string, dir: string): Promise<Declaration[]> {
  const out: Declaration[] = [];
  const pyprojectPath = join(dir, "pyproject.toml");
  const pyproject = await readText(pyprojectPath);
  if (pyproject) {
    const requires = tomlString(pyproject, "project", "requires-python");
    if (requires) {
      out.push(versionOrUnchecked("python", pep440ToRange(requires), requires, sourceOf(repoRoot, pyprojectPath, "requires-python")));
    }
    // Poetry's own constraint syntax (^3.11, >=3.10,<4.0) is close enough to
    // semver to compare directly once its commas become spaces.
    const poetry = tomlString(pyproject, "tool.poetry.dependencies", "python");
    if (poetry) {
      out.push(
        versionOrUnchecked("python", poetry.replace(/,\s*/g, " "), poetry, sourceOf(repoRoot, pyprojectPath, "tool.poetry.dependencies.python")),
      );
    }
  }
  const versionPath = join(dir, ".python-version");
  const text = (await readText(versionPath))?.split(/\r?\n/)[0]?.trim();
  if (text) out.push(versionOrUnchecked("python", minorRange(text), text, sourceOf(repoRoot, versionPath, "")));
  return out;
}

const SKIPPED_DIRS = new Set(["node_modules", "bin", "obj", ".git", "dist", "build", "target", "vendor", ".venv"]);
const PROJECT_WALK_DEPTH = 4;

async function findFiles(dir: string, matches: (name: string) => boolean, depth: number): Promise<string[]> {
  const found: string[] = [];
  let entries: Dirent[];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (depth > 0 && !SKIPPED_DIRS.has(entry.name)) found.push(...(await findFiles(path, matches, depth - 1)));
    } else if (matches(entry.name)) {
      found.push(path);
    }
  }
  return found;
}

/**
 * The .NET SDK a project needs, from its target framework: `net8.0` needs an
 * SDK of 8 or later. `netstandard*` and .NET Framework targets (`net48`) build
 * on any modern SDK and say nothing about which one, so they are skipped.
 */
export function dotnetRequirement(tfm: string): string | null {
  const modern = /^net(\d+)\.(\d+)(-[\w.]+)?$/i.exec(tfm.trim());
  if (modern?.[1] && Number(modern[1]) >= 5) return `>=${modern[1]}.${modern[2]}.0`;
  const core = /^netcoreapp(\d+)\.(\d+)$/i.exec(tfm.trim());
  if (core?.[1]) return `>=${core[1]}.${core[2]}.0`;
  return null;
}

async function readDotnet(repoRoot: string, dir: string, walk: boolean): Promise<Declaration[]> {
  const out: Declaration[] = [];
  const isProject = (name: string): boolean => /\.(cs|fs|vb)proj$/i.test(name) || name === "Directory.Build.props";
  const files = walk ? await findFiles(dir, isProject, PROJECT_WALK_DEPTH) : [];
  for (const path of files) {
    const text = await readText(path);
    if (!text) continue;
    for (const match of text.matchAll(/<TargetFrameworks?>([^<]+)<\/TargetFrameworks?>/g)) {
      for (const tfm of (match[1] ?? "").split(";").map((t) => t.trim()).filter(Boolean)) {
        if (tfm.startsWith("$(")) {
          out.push(unchecked(tfm, sourceOf(repoRoot, path, "TargetFramework"), "set from an MSBuild property"));
          continue;
        }
        const requirement = dotnetRequirement(tfm);
        if (requirement) {
          out.push({ kind: "version", toolchain: "dotnet", requirement: requirement, declared: tfm, source: sourceOf(repoRoot, path, "TargetFramework") });
        }
      }
    }
  }
  return out;
}

function javaAtLeast(text: string, source: string): Declaration {
  const major = javaMajor(text);
  return major ? versionOrUnchecked("java", `>=${major}.0.0`, text, source) : unchecked(text, source, "not a Java version");
}

async function readJava(repoRoot: string, dir: string): Promise<Declaration[]> {
  const out: Declaration[] = [];
  const names = await listDir(dir);

  const pomPath = join(dir, "pom.xml");
  const pom = await readText(pomPath);
  if (pom) {
    // The release (or source) level is a floor: a newer JDK compiles for an
    // older release. Only the first of these a pom sets is taken.
    for (const tag of ["maven.compiler.release", "maven.compiler.source", "java.version", "release"]) {
      const match = new RegExp(`<${tag.replace(/\./g, "\\.")}>\\s*([^<\\s]+)\\s*</${tag.replace(/\./g, "\\.")}>`).exec(pom);
      if (match?.[1]) {
        out.push(match[1].startsWith("${") ? unchecked(match[1], sourceOf(repoRoot, pomPath, tag), "set from a property") : javaAtLeast(match[1], sourceOf(repoRoot, pomPath, tag)));
        break;
      }
    }
    if (!names.includes("mvnw")) out.push({ kind: "command", command: "mvn", source: sourceOf(repoRoot, pomPath, "(no mvnw wrapper)") });
  }

  for (const file of ["build.gradle", "build.gradle.kts"]) {
    const path = join(dir, file);
    const gradle = await readText(path);
    if (!gradle) continue;
    // A toolchain asks Gradle for exactly that JDK, and Gradle will download
    // one if it is absent — so this one is an exact major, not a floor.
    const toolchain = /JavaLanguageVersion\.of\(\s*(\d+)\s*\)/.exec(gradle);
    if (toolchain?.[1]) {
      out.push(versionOrUnchecked("java", `${toolchain[1]}.x`, toolchain[1], sourceOf(repoRoot, path, "java toolchain")));
    } else {
      const compat = /sourceCompatibility\s*=\s*(?:JavaVersion\.VERSION_)?['"]?(\d+(?:[._]\d+)?)/.exec(gradle);
      if (compat?.[1]) out.push(javaAtLeast(compat[1].replace("_", "."), sourceOf(repoRoot, path, "sourceCompatibility")));
    }
    if (!names.includes("gradlew")) out.push({ kind: "command", command: "gradle", source: sourceOf(repoRoot, path, "(no gradlew wrapper)") });
  }

  const javaVersionPath = join(dir, ".java-version");
  const javaVersion = (await readText(javaVersionPath))?.trim();
  if (javaVersion) {
    const major = javaMajor(javaVersion);
    out.push(versionOrUnchecked("java", major ? `${major}.x` : null, javaVersion, sourceOf(repoRoot, javaVersionPath, "")));
  }

  const sdkmanPath = join(dir, ".sdkmanrc");
  const sdkman = /^\s*java\s*=\s*(\S+)/m.exec((await readText(sdkmanPath)) ?? "");
  if (sdkman?.[1]) {
    const major = javaMajor(sdkman[1]);
    out.push(versionOrUnchecked("java", major ? `${major}.x` : null, sdkman[1], sourceOf(repoRoot, sdkmanPath, "java")));
  }
  return out;
}

async function readGo(repoRoot: string, dir: string): Promise<Declaration[]> {
  const path = join(dir, "go.mod");
  const text = await readText(path);
  const match = text ? /^go\s+(\d+\.\d+(?:\.\d+)?)\s*$/m.exec(text) : null;
  if (!match?.[1]) return [];
  // The `go` line is the minimum. An older Go would fetch a newer toolchain
  // itself (GOTOOLCHAIN=auto), which is an install mid-run.
  return [versionOrUnchecked("go", `>=${semver.coerce(match[1])?.version}`, match[1], sourceOf(repoRoot, path, "go"))];
}

/** Dev container features whose tool is a toolchain this check compares by version. */
const FEATURE_TOOLCHAINS: Record<string, Toolchain> = {
  node: "node",
  python: "python",
  dotnet: "dotnet",
  java: "java",
  go: "go",
};

/** Dev container features that install one command, by the command they install. */
const FEATURE_COMMANDS: Record<string, string> = {
  terraform: "terraform",
  "docker-in-docker": "docker",
  "docker-outside-of-docker": "docker",
  "aws-cli": "aws",
  "azure-cli": "az",
  "github-cli": "gh",
  "kubectl-helm-minikube": "kubectl",
  powershell: "pwsh",
  rust: "cargo",
  ruby: "ruby",
  php: "php",
  maven: "mvn",
  gradle: "gradle",
};

/** Features that set up the container itself rather than a tool a test would call. */
const FEATURES_IGNORED = new Set(["common-utils", "git", "git-lfs", "sshd", "desktop-lite", "nix"]);

function featureRequirement(toolchain: Toolchain, version: string): string | null {
  if (toolchain === "node" || toolchain === "java") return majorRange(version);
  if (toolchain === "python") return minorRange(version) ?? majorRange(version);
  const coerced = semver.coerce(version)?.version;
  return coerced ? `>=${coerced}` : null;
}

async function readDevcontainer(repoRoot: string, dir: string): Promise<Declaration[]> {
  const candidates = [join(dir, ".devcontainer", "devcontainer.json"), join(dir, ".devcontainer.json")];
  for (const sub of await listDir(join(dir, ".devcontainer"))) {
    if (sub !== "devcontainer.json") candidates.push(join(dir, ".devcontainer", sub, "devcontainer.json"));
  }
  const out: Declaration[] = [];
  for (const path of candidates) {
    const text = await readText(path);
    if (text === null) continue;
    const config: unknown = parseJsonc(text);
    if (!config || typeof config !== "object") {
      out.push(unchecked("devcontainer.json", sourceOf(repoRoot, path, ""), "could not be parsed"));
      continue;
    }
    const { image, build, features } = config as { image?: unknown; build?: { dockerfile?: unknown }; features?: unknown };
    if (typeof image === "string") {
      out.push(unchecked(image, sourceOf(repoRoot, path, "image"), "the tools a base image carries are not checked"));
    }
    if (typeof build?.dockerfile === "string") {
      out.push(unchecked(build.dockerfile, sourceOf(repoRoot, path, "build.dockerfile"), "the tools a Dockerfile installs are not checked"));
    }
    if (features && typeof features === "object") {
      for (const [id, options] of Object.entries(features as Record<string, unknown>)) {
        const source = sourceOf(repoRoot, path, `feature ${id}`);
        const name = /([^/]+?)(?::[^/:]+)?$/.exec(id)?.[1] ?? id;
        if (FEATURES_IGNORED.has(name)) continue;
        const toolchain = FEATURE_TOOLCHAINS[name];
        const version =
          typeof options === "string" ? options : typeof (options as { version?: unknown } | null)?.version === "string" ? (options as { version: string }).version : null;
        if (toolchain) {
          const requirement = version ? featureRequirement(toolchain, version) : null;
          if (requirement) {
            out.push({ kind: "version", toolchain: toolchain, requirement: requirement, declared: version ?? "", source: source });
          } else {
            // "latest", "lts" or no version: all that can be compared is that it is there.
            out.push({ kind: "command", command: toolchain === "python" ? "python3" : toolchain, source: source });
          }
          continue;
        }
        const command = FEATURE_COMMANDS[name];
        if (command) {
          out.push({ kind: "command", command: command, source: source });
        } else {
          out.push(unchecked(id, source, "a feature this check does not recognise"));
        }
      }
    }
  }
  return out;
}

/**
 * Everything the repository declares about its toolchain, at the repository
 * root and in each surface's own directory. Project files (csproj) are walked
 * for only within a surface's directory, so another surface's projects in a
 * monorepo are not taken as this story's.
 */
export async function readDeclarations(repoRoot: string, surfacePaths: readonly string[]): Promise<Declaration[]> {
  const surfaceDirs = surfacePaths.map((p) => join(repoRoot, p.replace(/^\/+/, "")));
  const dirs = [...new Set([repoRoot, ...surfaceDirs])];
  const out: Declaration[] = [];
  for (const dir of dirs) {
    const walk = surfaceDirs.includes(dir);
    out.push(
      ...(await readNode(repoRoot, dir)),
      ...(await readPython(repoRoot, dir)),
      ...(await readDotnet(repoRoot, dir, walk)),
      ...(await readJava(repoRoot, dir)),
      ...(await readGo(repoRoot, dir)),
      ...(await readDevcontainer(repoRoot, dir)),
    );
  }
  return out;
}

// --- Comparing ---------------------------------------------------------------

export async function checkToolchain(declarations: readonly Declaration[], tools: SandboxTools): Promise<ToolchainReport> {
  const versions = new Map<Toolchain, readonly string[]>();
  const commands = new Map<string, boolean>();
  const findings: ToolchainFinding[] = [];

  for (const declaration of declarations) {
    if (declaration.kind === "unchecked") {
      findings.push({ problem: "unchecked", source: declaration.source, declared: declaration.declared, detail: declaration.reason });
      continue;
    }
    if (declaration.kind === "command") {
      if (!commands.has(declaration.command)) commands.set(declaration.command, await tools.hasCommand(declaration.command));
      if (!commands.get(declaration.command)) {
        findings.push({ problem: "missing", source: declaration.source, declared: declaration.command, detail: `no \`${declaration.command}\` command` });
      }
      continue;
    }
    if (!versions.has(declaration.toolchain)) versions.set(declaration.toolchain, await tools.installedVersions(declaration.toolchain));
    const installed = versions.get(declaration.toolchain) ?? [];
    const name = TOOLCHAIN_NAMES[declaration.toolchain];
    if (installed.length === 0) {
      findings.push({ problem: "missing", source: declaration.source, declared: declaration.declared, detail: `no ${name}` });
      continue;
    }
    const satisfied = installed.some((v) => {
      const coerced = semver.coerce(v);
      return coerced !== null && semver.satisfies(coerced, declaration.requirement);
    });
    if (!satisfied) {
      findings.push({ problem: "version", source: declaration.source, declared: declaration.declared, detail: `${name} ${installed.join(", ")}` });
    }
  }
  return { declarationCount: declarations.length, findings: findings };
}

/**
 * The assignment's paragraph about the sandbox, or null when everything the
 * repository declares is here. What to do about a gap is the specialist
 * definition's rule; this names the gaps and points at it.
 */
export function describeToolchain(report: ToolchainReport): string | null {
  if (report.findings.length === 0) return null;
  const gaps = report.findings.filter((f) => f.problem !== "unchecked");
  const notChecked = report.findings.filter((f) => f.problem === "unchecked");
  const lines: string[] = [];
  if (gaps.length > 0) {
    lines.push("Before you started, your sandbox was checked against what the repository declares, and it does not match:");
    for (const gap of gaps) {
      lines.push(
        gap.problem === "missing"
          ? `- ${gap.source} asks for ${gap.declared}; the sandbox has ${gap.detail}.`
          : `- ${gap.source} asks for "${gap.declared}"; the sandbox has ${gap.detail}.`,
      );
    }
  }
  if (notChecked.length > 0) {
    lines.push(gaps.length > 0 ? "These were not checked:" : "Before you started, your sandbox was checked against what the repository declares. These were not checked:");
    for (const item of notChecked) lines.push(`- ${item.source}: ${item.declared} — ${item.detail}.`);
  }
  lines.push(
    "Do not install or switch a toolchain or tool to get around this. Run what you can. Every suite that needs what is missing goes under Not run, with the gap as its reason, and a result from a different version than the one declared says which version it ran on.",
  );
  return lines.join("\n");
}

// --- The real sandbox ----------------------------------------------------------

const PROBE_TIMEOUT_MS = 15_000;

async function run(command: string, args: readonly string[]): Promise<string | null> {
  try {
    const { stdout, stderr } = await execFileAsync(command, [...args], { timeout: PROBE_TIMEOUT_MS });
    return `${stdout}\n${stderr}`;
  } catch {
    return null;
  }
}

/** Parses each probe's output into versions; exported for its tests. */
export function parseInstalledVersions(toolchain: Toolchain, output: string): string[] {
  switch (toolchain) {
    case "dotnet":
      return [...output.matchAll(/^(\d+\.\d+\.\d+\S*)\s+\[/gm)].map((m) => m[1] ?? "").filter(Boolean);
    case "java": {
      const match = /version "([^"]+)"/.exec(output);
      const major = match?.[1] ? javaMajor(match[1]) : null;
      if (!match?.[1] || !major) return [];
      // "1.8.0_392" is Java 8; report it as a version semver can compare.
      return [match[1].startsWith("1.") ? `${major}.0.0` : match[1]];
    }
    case "go": {
      const match = /go(\d+\.\d+(?:\.\d+)?)/.exec(output);
      return match?.[1] ? [match[1]] : [];
    }
    default: {
      const match = /(\d+\.\d+\.\d+)/.exec(output);
      return match?.[1] ? [match[1]] : [];
    }
  }
}

const PROBES: Record<Toolchain, { readonly command: string; readonly args: readonly string[] }> = {
  node: { command: "node", args: ["--version"] },
  python: { command: "python3", args: ["--version"] },
  dotnet: { command: "dotnet", args: ["--list-sdks"] },
  java: { command: "java", args: ["-version"] },
  go: { command: "go", args: ["version"] },
};

export const sandboxTools: SandboxTools = {
  async installedVersions(toolchain: Toolchain): Promise<readonly string[]> {
    const probe = PROBES[toolchain];
    const output = await run(probe.command, probe.args);
    return output === null ? [] : parseInstalledVersions(toolchain, output);
  },
  async hasCommand(command: string): Promise<boolean> {
    return (await run("sh", ["-c", 'command -v "$1"', "sh", command])) !== null;
  },
};
