---
title: "How to package your skills for Pi using Docker Sandboxes Kits (v3)"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2027-01-02T00:00:00.000Z
tags: [docker, sandboxes, ai-agents, pi, devops]
description: "A hands-on guide to workloads, mixins, and kit sets in Docker Sandboxes v3, with real examples for packaging skills, composing reproducible environments, and exposing arguments with --kit-arg."
---

**TL;DR:** In Docker Sandboxes v3, **kits** let you stop reconfiguring your coding agent on every fresh sandbox. Package your *skills* once as a lightweight `mixin`, test it live against Pi with `--kit`, and compile a digest-pinned `set` when you want a reproducible one-command environment with controlled `--kit-arg` inputs.

If you work with coding agents inside isolated environments, you eventually hit the same snag: every time you spin up a new sandbox, you have to set up your *skills*, instructions, and tooling all over again. In **Docker Sandboxes v3**, the answer is **kits**: `workload`, `mixin`, and `set`.

In this post we break down what each piece does with concrete use cases, compare composing kits on the fly against publishing a pinned set, walk step by step through packaging a *code review* skill for **Pi**, and show how to expose configurable arguments with `--kit-arg`.

## 1. Comparison: `workload`, `mixin`, and `set`

In Docker Sandboxes v3, a kit is a packaged image that describes one part of the execution environment through a YAML descriptor (`schemaVersion: "3"`). There are three types based on their `kind`:

| Criteria | `workload` | `mixin` | `set` |
| :--- | :--- | :--- | :--- |
| **What it is** | The primary environment or agent that runs. | A reusable add-on layered on top of a *workload*. | A composition recipe that bundles already-published kits. |
| **What it contains** | Base image, the agent (e.g., Pi, Codex, Claude Code), and its launch command. | Extra tools (linters, CLIs), config, static files (*skills*), network rules, or credentials. | Only a YAML descriptor (`kits:`). It does **not** allow a `Dockerfile`, `build:`, or local files. |
| **Count per sandbox** | Only **one** per sandbox. | As many as you need. | When built, it publishes as a `workload` (if it includes one) or as a `mixin` (if it only bundles mixins). |
| **How it is used** | `sbx run <ref>` | `sbx run <workload> --kit <ref>` | `sbx run <set-ref>` (with a workload) or `--kit <set-ref>` (mixins only). |

### Detailed use cases and examples

#### When to create a `workload`
* **Use case:** You are packaging your own coding agent, shipping a specific version of an existing agent on a hardened base image, or controlling the exact launch command (`entrypoint`) when the sandbox boots.
* **Example:** A platform team publishing `docker.io/my-org/pi-workload:1.2.0` with a standard Node.js/Python base and a preconfigured Pi binary so every developer starts from the same baseline.

#### When to create a `mixin`
* **Use case:** You want portable, cross-cutting capabilities that work across different agents (Pi, Codex, etc.) without maintaining a separate *workload* for every combination.
* **Example:** A mixin `docker.io/my-org/pi-skills:1.0.0` containing only your `SKILL.md` files and agent instructions (`agent-context`), or `docker.io/my-org/bandit-linter:1.0.0` adding a static analyzer and its ruleset.

#### When to create a `set`
* **Use case:** You need to distribute a turnkey environment runnable with a single command and pinned by *digest* (ideal for teams, workshops, or CI/CD pipelines), while optionally adding shared network rules or instructions.
* **Example A (set with a workload):** `pi-with-skills.yaml` combines `pi-workload:1.2.0` + `pi-skills:1.0.0` + `bandit-linter:1.0.0`. When built, it publishes as a single `workload` ready to launch with `sbx run`.
* **Example B (mixins-only set):** `team-tools-set.yaml` bundles `pi-skills:1.0.0` + `bandit-linter:1.0.0` without a workload. When built, it publishes as a single `mixin` that anyone can attach to their favorite agent using `--kit`.

## 2. Compose with `--kit` in `sbx run` or publish a `kit set`?

Even though the runtime outcome looks similar, each approach fits a different stage of the workflow:

| Criteria | Composing with `--kit` in `sbx run` | Publishing a `kit set` (`kind: set`) |
| :--- | :--- | :--- |
| **Ideal purpose** | Local development, quick experiments, and personal ad-hoc setups. | Sharing standardized environments across a team or in CI/CD. |
| **Reproducibility** | Depends on the tags/versions each user passes. | Freezes the exact *digest* of every component at build time. |
| **File conflicts** | **Strict:** `sbx run` rejects sandbox creation if two kits collide on the same path. | **Layered:** later layers (by dependency order) overwrite earlier ones. Inspect collisions before publishing. |
| **Argument control** | Users can pass any argument declared by the component kits. | You decide which arguments stay **fixed** and which are exposed for users to override with `--kit-arg`. |
| **Network & instructions** | Each kit brings its own rules. | Lets you attach shared `capabilities` (network, `agent-context`) at the set level. |
| **Workflow** | Immediate (no build or push required). | Requires `docker buildx build` and `docker push` to a registry. |

**A practical workflow:** start by combining kits on the fly with `--kit` in `sbx run` while iterating and debugging; once the setup is stable and free of collisions, compile it as a `set` and publish it.

## 3. Hands-on example: a `mixin` with a skill for Pi

Because `kind: set` does not allow local files or a `Dockerfile`, the first step is always packaging your *skills* as a **mixin**.

### Project structure

```text
pi-skills-mixin/
├── pi-skills.yaml
├── Dockerfile
└── skills/
    └── code-review/
        └── SKILL.md
```

### Step 1: Define the skill (`skills/code-review/SKILL.md`)

```markdown
---
name: code-review
description: Reviews code changes for bugs, security issues, and maintainability.
---

# Code Review Skill

When the user asks to review code:
1. Analyze modified files for vulnerabilities (common CWEs) and logic errors.
2. Flag unnecessary complexity or dead code.
3. Propose concrete improvements with brief examples before editing any files.
```

### Step 2: Create the `Dockerfile`

If your skill consists solely of static files (Markdown, YAML, templates), starting from `scratch` keeps the image tiny and fast to apply. If you also need a CLI (such as `jq` or a Python linter), swap `FROM scratch` for `FROM alpine:3.21`.

```dockerfile
FROM scratch

# Use a dedicated path to avoid colliding with the workload or other mixins
COPY skills/ /opt/pi-skills/
```

### Step 3: Write the descriptor (`pi-skills.yaml`)

```yaml
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin
displayName: Pi Code Review Skill
version: "1.0.0"

provides:
  - pi-skills

build:
  dockerfile: Dockerfile
  context: .

capabilities:
  - type: com.docker.sandbox/agent-context@1
    config:
      content: |
        You have the "code-review" skill installed at /opt/pi-skills/code-review/SKILL.md.
        Read it and follow its instructions whenever you are asked to review code.
```

Three details stand out here:
* `# syntax=docker/sandbox-kit:3` is required so Docker Buildx uses the Sandboxes v3 frontend.
* `provides` declares what the mixin supplies and detects collisions if another kit claims the same capability.
* `com.docker.sandbox/agent-context@1` injects instructions into the agent without hardcoding an instruction filename (since the workload decides what filename it reads).

### Step 4: Build, test, and publish

```bash
# 1. Build locally
docker buildx build ./pi-skills-mixin -f ./pi-skills-mixin/pi-skills.yaml \
  -t docker.io/NAMESPACE/pi-skills:1.0.0 --load

# 2. Test on the fly against the Pi workload
sbx run WORKLOAD_REFERENCE_FOR_PI \
  --kit docker.io/NAMESPACE/pi-skills:1.0.0 \
  --name test-pi-skills

# 3. Push to your registry (required before referencing it in a kit set)
docker login
docker push docker.io/NAMESPACE/pi-skills:1.0.0
```

Replace `NAMESPACE` with your Docker Hub username or organization and `WORKLOAD_REFERENCE_FOR_PI` with the Pi workload image reference (for example, `sbx/pi:latest`).

## 4. The final step: compose the `kit set`

Once both the Pi workload and your mixin live in a registry, you can combine them into a single descriptor (`pi-with-skills.yaml`):

```yaml
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: set
displayName: Pi with skills
version: "1.0.0"

kits:
  - ref: WORKLOAD_REFERENCE_FOR_PI
  - ref: docker.io/NAMESPACE/pi-skills:1.0.0
```

Build and push the set:

```bash
docker buildx build ./pi-with-skills -f ./pi-with-skills/pi-with-skills.yaml \
  -t docker.io/NAMESPACE/pi-with-skills:1.0.0 --load

docker push docker.io/NAMESPACE/pi-with-skills:1.0.0
```

Because the set includes a workload, it is automatically published as `kind: workload` with every component's digest pinned. From then on, anyone can boot the complete environment with a single command:

```bash
sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0 --name my-project
```

And if you prefer keeping your skills portable rather than tied to a specific Pi version, simply omit the workload from `kits:`. The set will publish as `kind: mixin` so you can attach it to any agent with `--kit`.

## 5. Controlling and exposing arguments with `--kit-arg`

Inside a `kit set`, you decide which component options stay locked and which ones sandbox users are allowed to customize.

### Option A: Lock a value when publishing the set

If you want a mixin (such as a linter) to always run in `check` mode with no overrides allowed:

```yaml
kits:
  - ref: docker.io/my-org/linter-kit:1.0.0
    args:
      mode: check
```

### Option B: Expose the argument to users with `--kit-arg`

To let your team choose the mode when starting the sandbox, declare the argument at the root of the set (matching the component's `default` and `enum`) and forward it with `${{ kit.args.name }}`:

```yaml
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: set
displayName: Pi with skills and linter
version: "1.0.0"

args:
  lint_mode:
    default: check
    enum: [check, fix]

kits:
  - ref: WORKLOAD_REFERENCE_FOR_PI
  - ref: docker.io/NAMESPACE/pi-skills:1.0.0
  - ref: docker.io/my-org/linter-kit:1.0.0
    args:
      mode: ${{ kit.args.lint_mode }}
```

Once rebuilt and pushed, users can override that argument when creating the sandbox:

```bash
sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0 \
  --kit-arg lint_mode=fix \
  --name my-project
```

Any other component argument that you do not explicitly expose under the set's root `args:` section remains hidden and cannot be modified via `--kit-arg`.

## Conclusion

Docker Sandboxes Kits (v3) turn agent customization into versioned, composable artifacts. Start small by shipping your *skills* as a `FROM scratch` mixin, validate it interactively with `sbx run --kit`, and promote the combination to a digest-pinned `kit set`—exposing only the `--kit-arg` knobs your team genuinely needs.

## Sources and references

- [Docker Sandboxes documentation](https://docs.docker.com/sandboxes/)
- [Docker Sandboxes Kits reference](https://docs.docker.com/sandboxes/kits/)
- [Pi workload kit on Docker Hub](https://hub.docker.com/r/sbx/pi)
- [Docker Sandboxes: let the agent loose without handing over your laptop](/blog/2026-12-22-docker-sandboxes-local-development/)
