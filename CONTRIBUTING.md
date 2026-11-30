# Contributing

This is an AI-assisted delivery framework, developed in the open. The design
decisions and the failures that forced them are recorded in
[`docs/design-ledger.md`](docs/design-ledger.md) — that file is the reasoning
behind most of what looks arbitrary here, and it is worth reading before
proposing a change to an agent definition or a skill.

## Before you open a pull request

```bash
node scripts/check-no-private-references.mjs   # must pass; see below
```

Each package (`webhook-listener/`, `dispatch-worker/`, `specialist-runner/`)
has its own `npm run typecheck` and `npm run test:unit`. Run both for whatever
you touched. They also run on every pull request that touches them
(`.github/workflows/unit-tests.yml`), so running them locally is for your own
loop rather than for the gate.

The repository-root `scripts/` are operator tools rather than application code,
so they carry their own tests beside them. Run the one you touched:

```bash
node --test 'scripts/*.test.mjs'          # also gated in CI, with the private-references check
```

Human-facing documents under `docs/` ship as PDFs; the Markdown they are
rendered from lives in `docs/source/`. If you edit a source, re-run
`python3 scripts/build-docs-pdf.py` (needs `pip install reportlab`) and commit
the PDF with it. Never edit a PDF by hand, and never give a source and its
output the same basename in the same folder. The design ledger is the one
Markdown file that stays in `docs/` itself: it is a working record read by
people and agents alike and changes every session.

## Releasing

Push a version tag on a commit already on `main`:

```bash
git tag v1.2.3 && git push origin v1.2.3
```

`.github/workflows/publish-images.yml` builds all three images and publishes
them to the GitHub Container Registry. A tag with a pre-release suffix
(`v1.2.3-rc.1`) publishes only its own version and leaves `latest` alone.

The registry creates each package as private the first time it is pushed, and
the workflow's token cannot change that. After the first publish to a new
owner, whether this repository's or a fork's, someone with admin rights on
that owner opens each of the three packages' settings once and sets their
visibility to public.


## No Private References

**This repository is open source. Nothing in it may reference a private artifact
— not in code, not in comments, not in tests, not in documentation, not in agent
definitions or skills.** This is a hard rule with no exemptions and no
"internal-only" directory. Every file here ships.

### What counts as a private reference

- **Tracker identifiers** — any issue, epic, story, or project key (`<LETTERS>-<n>`
  and anything shaped like it), and any tracker team name or key.
- **Organizations and repositories** — a client's or engagement's GitHub org,
  repo names, branch names derived from them, package names, or URLs.
- **People** — names, email addresses, GitHub logins, tracker user ids. Also
  attributed decisions: "confirmed with <name>" is a private reference even
  though it reads as provenance. And pronouns: refer to people by role — the
  architect, the designer, the PM, the developer, the reviewer — never as
  "she" or "he". A pronoun names nobody, but to anyone who knows the team it
  identifies them, and the roles are what carry meaning here anyway.
- **Deployed infrastructure identity** — cloud account ids, resource
  identifiers, Temporal namespaces, secret paths, or anything else naming a
  real environment.

The framework's own repository (`intent-to-production`, and its full
coordinate `kisasa/intent-to-production`, which the published images and the
getting-started steps name) is not a private reference, and neither is
deliberate authorship credit in `README.md`. Any other repository under the
same owner is. Everything
else on the list is.

### Placeholders to use instead

Use these, consistently, so examples read as obviously synthetic:

| Kind | Use |
|---|---|
| Issue keys | `PROJ-10` (epic), `PROJ-101` (story), `PROJ-42` (blocker) |
| Org | `example-org` |
| Repos | `example-web`, `example-api`, `example-infra`, `example-e2e`, `example-app` |
| Surfaces | `web`, `api`, `e2e`, `infra` — generic already, keep them |
| People | `Example User`, `user@example.com`, GitHub login `example-login` |
| User ids | `00000000-0000-4000-8000-000000000001` |
| Environment identity | `example-*` (e.g. `example-specialist-prod`) |

Deployment-specific configuration does not belong here at all, even with
placeholder values swapped in. The framework ships no deployment: how and
where it runs is each operator's own repository. Local secrets follow the same
shape — `docker-compose.override.yml` is gitignored, with a committed
`.example` beside it.

### Provenance without the anchor

The design ledger's provenance contract asks every rule entry to preserve the
observation that forced it. That contract is unaffected by this one, because
**the observation is the valuable half and the identifier never was.** Keep what
happened; drop the pointer:

> Bad: "Confirmed live (<KEY>, 2026-08-20): an architect posted a corrected
> `e2e` line and it silently didn't parse."
>
> Good: "Confirmed live (2026-08-20): an architect posted a corrected `e2e` line
> and it silently didn't parse."

Where entries need to refer to each other, name the thing by its role — "the
integration-test story", "the epic's E2E story", "the first live dispatch" —
which reads better than a key a reader cannot open anyway.

Attribution follows the same shape: replace a name with the role that made the
call — "the architect", "the designer", "the developer", "the reviewer". Who
decided is rarely the load-bearing fact; which role decided usually is.

### Enforcement

`scripts/check-no-private-references.mjs` fails on the patterns above and runs in
CI (`.github/workflows/private-references.yml`). It is a pattern check, not a
proof — it catches the shapes this repository has actually leaked, so **add a
pattern when you find a new leak** rather than fixing the one instance quietly.

That instruction is not boilerplate. The check has been widened nine times, and
every widening was prompted by something it had walked past: an enumeration that
missed a third name four lines from one it caught, a rule that missed an
interpolated variable because `${...}` is not a lowercase letter, a person rule
that matched full names and missed sixty-eight bare first names, a key rule that
was uppercase-only and missed thirteen branch names, another that required digits
after the hyphen and missed a `-XXX` placeholder, an org rule that caught a
product name in one casing and missed the same name as a lower-case surface
label. A rule precise enough to avoid false positives has repeatedly been
precise enough to miss the next instance. Assume yours will be too.

## Skills hold procedure; engagements hold facts

A skill in this repository is used by teams on products its author never saw.
So a skill says **what has to be accomplished and how to go about it**. It does
not say anything that is true of only one system.

**The test, for any sentence in a skill or an agent definition:** would this be
true for another team's stack? If not, it does not belong here.

What that keeps out:

- a product, framework, library or tool named as the thing to use;
- a command, an address, a port, a path or a file name from one system;
- test data, accounts or fixtures;
- a fact about how one system behaves, or what is retired or live in it;
- a rule about how willing one team is to change one part of its system;
- scripts and reference files that only work against one system.

A named technology is fine as an **example**, marked as one, when the sentence
still holds with a different example in its place.

**Where the facts go instead.** A skill reads them from the team's own
material, and asks when they are not there. Each kind of fact has a home, which
is the home of the role that owns the decision:

| The fact is about | Home |
|---|---|
| What the product must do, and for whom | The requirements document |
| How the product looks, reads and behaves for a person | The design evidence, and the design issue's description |
| How one surface is built, run, tested or changed | That surface's conventions file |
| Something true for every team using the pipeline | This repository, as an issue first |

There is no separate document for technical facts that span surfaces. A fact
about several surfaces is written into each one's conventions file.

**When a skill needs a fact it cannot find,** it asks the person, and offers to
record the answer in its home. It does not carry the answer itself.

**When you learn something on a real engagement** that every team would
benefit from, open an issue here with every detail of the product removed. Say
what happened and when, as "Provenance without the anchor" describes.

This rule is not the one above it. "No Private References" keeps out anything
that identifies a real team, client or person; a sentence can identify nobody
and still be true of only one system. It is also not pattern-checked: whether
a sentence is true of only one system is a judgment for the reviewer.
