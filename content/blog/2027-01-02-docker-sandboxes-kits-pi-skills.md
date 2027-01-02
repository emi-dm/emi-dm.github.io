---
title: "How to package your skills for Pi using Docker Sandboxes Kits (v3)"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2027-01-02T00:00:00.000Z
tags: [docker, sandboxes, ai-agents, pi, devops]
description: "A hands-on guide to workloads, mixins, and kit sets in Docker Sandboxes v3, with real examples for packaging skills, composing reproducible environments, and exposing arguments with --kit-arg."
---

**TL;DR:** With the **kits** in Docker Sandboxes v3, you stop setting up your coding agent from zero on every fresh sandbox. Put your _skills_ once in a lightweight `mixin`, test it live against Pi with `--kit`, and when you like it, compile a digest-pinned `set`: a reproducible environment, a single command, and only the `--kit-arg` inputs you choose.

Sandboxes are great until you open the fifth one of the week and have to explain to your agent, again, who you are, which _skills_ you use, and where the tools live. It is like having a colleague with amnesia, a very nice one. In **Docker Sandboxes v3**, the cure is called **kits**, and it comes in three flavors: `workload`, `mixin`, and `set`.

Here I go through what each one is for, when to mix them on the fly and when to publish a pinned set, how to package a _code review_ skill for **Pi** step by step, and how to let other people touch only the right buttons with `--kit-arg`.

## 1. The three flavors: `workload`, `mixin`, and `set`

A kit is a packaged image that describes one part of the environment through a YAML descriptor (`schemaVersion: "3"`). Yes, more YAML, I am sorry. There are three types, based on their `kind`:

| Criteria | `workload` | `mixin` | `set` |
| --- | --- | --- | --- |
| **What it is** | The primary environment or agent that runs. | A reusable add-on layered on top of a _workload_. | A composition recipe that bundles already-published kits. |
| **What it contains** | Base image, the agent (e.g., Pi, Codex, Claude Code), and its launch command. | Extra tools (linters, CLIs), config, static files (_skills_), network rules, or credentials. | Only a YAML descriptor (`kits:`). It does **not** allow a `Dockerfile`, `build:`, or local files. |
| **Count per sandbox** | Only **one** per sandbox. | As many as you need. | When built, it publishes as a `workload` (if it includes one) or as a `mixin` (if it only bundles mixins). |
| **How it is used** | `sbx run <ref>` | `sbx run <workload> --kit <ref>` | `sbx run <set-ref>` (with a workload) or `--kit <set-ref>` (mixins only). |

Switch between them to see how the layers come together inside the sandbox and what gets published in each case:

_Interactive figure: Interactive anatomy of `workload`, `mixin`, and both kinds of `set` in Docker Sandboxes v3._

### And when do I use each one?

- **When:** you are packaging your own agent, you need a specific version of an existing one on a hardened base image, or you want to control the exact launch command (`entrypoint`) when the sandbox boots.
- **Example:** a platform team publishes `docker.io/my-org/pi-workload:1.2.0` with a Node.js/Python base and Pi already configured. Everybody starts from the same square, and "it works on my machine" can finally retire.

- **When:** you want capabilities that work with several agents (Pi, Codex, etc.) without maintaining a _workload_ for every combination, because those multiply like odd socks.
- **Example:** a mixin `docker.io/my-org/pi-skills:1.0.0` with only your `SKILL.md` files and the agent instructions (`agent-context`), or a `docker.io/my-org/bandit-linter:1.0.0` that adds a static analyzer and its rules.

- **When:** you want to hand out a closed environment that starts with a single command and has its versions frozen by _digest_. It is perfect for teams, workshops, and CI/CD pipelines, and you can also add shared network rules or instructions.
- **Example A (set with a workload):** `pi-with-skills.yaml` combines `pi-workload:1.2.0` + `pi-skills:1.0.0` + `bandit-linter:1.0.0`. Build it and out comes a single `workload`, ready to launch with `sbx run`.
- **Example B (mixins-only set):** `team-tools-set.yaml` combines `pi-skills:1.0.0` + `bandit-linter:1.0.0`, without a workload. Build it and out comes a single `mixin` that people can add to their favorite agent with `--kit`. No holy wars.

## 2. Improvise with `--kit` in `sbx run` or publish a `kit set`?

What ends up running is very similar, but each option has its moment:

| Criteria | Composing with `--kit` in `sbx run` | Publishing a `kit set` (`kind: set`) |
| --- | --- | --- |
| **Ideal purpose** | Local development, quick experiments, and personal ad-hoc setups. | Sharing standardized environments across a team or in CI/CD. |
| **Reproducibility** | Depends on the tags/versions each user passes. | Freezes the exact _digest_ of every component at build time. |
| **File conflicts** | **Strict:** `sbx run` rejects sandbox creation if two kits collide on the same path. | **Layered:** later layers (by dependency order) overwrite earlier ones. Inspect collisions before publishing. |
| **Argument control** | Users can pass any argument declared by the component kits. | You decide which arguments stay **fixed** and which are exposed for users to override with `--kit-arg`. |
| **Network & instructions** | Each kit brings its own rules. | Lets you attach shared `capabilities` (network, `agent-context`) at the set level. |
| **Workflow** | Immediate (no build or push required). | Requires `docker buildx build` and `docker push` to a registry. |

**What usually works:** start improvising with `--kit` in `sbx run` while you test and debug. When the mix is stable and nobody steps on anybody, compile it as a `set` and publish it. First you cook, then you write the recipe.

See how each option reacts to separate paths, files that collide, and `:latest` tags that change when you least expect it:

_Interactive figure: Compare strict conflict checks and tag drift in `sbx run --kit` against layered builds and pinned digests in `kind: set`._

## 3. Getting our hands dirty: a `mixin` with a skill for Pi

A `kind: set` does not accept local files or a `Dockerfile`, so the first step is always putting your _skills_ in a **mixin**.

### The files you need

```text
pi-skills-mixin/
├── pi-skills.yaml
├── Dockerfile
└── skills/
    └── code-review/
        └── SKILL.md
```

### Step 1: Write the skill (`skills/code-review/SKILL.md`)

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

If your skill is only static files (Markdown, YAML, templates), starting from `scratch` gives you a tiny image that applies in no time. If you also need a CLI (such as `jq` or a Python linter), swap `FROM scratch` for `FROM alpine:3.21`.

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

dockerfile: Dockerfile

capabilities:
  - type: com.docker.sandbox/agent-context@1
    config:
      content: |
        You have the "code-review" skill installed at /opt/pi-skills/code-review/SKILL.md.
        Read it and follow its instructions whenever you are asked to review code.
```

Three lines deserve a moment:

- `# syntax=docker/sandbox-kit:3` looks like a comment, but it is required: it tells Docker Buildx to use the Sandboxes v3 frontend. Do not delete it in a cleaning frenzy.
- `provides` says what the mixin brings, and it detects the collision if another kit claims the same thing.
- `dockerfile` says which file has the contents. Without it, the kit builds without a complaint and without your skills. _Correction: the first version of this post had a `build:` block here, and it did not build. I found out when I took these screenshots. Sorry!_
- `com.docker.sandbox/agent-context@1` passes the instructions to the agent without choosing the filename, because that is the workload's business.

### Step 4: Build, test, and show off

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

Replace `NAMESPACE` with your Docker Hub username or organization and `WORKLOAD_REFERENCE_FOR_PI` with the Pi workload image (for example, `sbx/pi:latest`).

This is the real thing, with a local registry instead of Docker Hub:

![Output of docker buildx build for pi-skills.yaml, finished without errors](/blog/2027-01-02-docker-sandboxes-kits-pi-skills/shots/kit-build.webp)

The `sandbox-kit:3` frontend reads the YAML first and the Dockerfile second.

And what comes out is tiny: your skill and a copy of the recipe. The set further down weighs 1.32 GB, because it brings the whole of Pi along.

![The pi-skills image takes 58.5 kB and contains SKILL.md, kit.dockerfile and kit.yaml](/blog/2027-01-02-docker-sandboxes-kits-pi-skills/shots/kit-inside.webp)

58.5 kB of kit. I have email signatures that are bigger.

_Interactive figure: The whole process, step by step or in one go, from `SKILL.md` to a digest-pinned kit set._

## 4. The finishing touch: the `kit set`

Once the Pi workload and your mixin are both in a registry, put them together in a single descriptor (`pi-with-skills.yaml`):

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

Build it and push it:

```bash
docker buildx build ./pi-with-skills -f ./pi-with-skills/pi-with-skills.yaml \
  -t docker.io/NAMESPACE/pi-with-skills:1.0.0 --load

docker push docker.io/NAMESPACE/pi-with-skills:1.0.0
```

Because the set has a workload inside, it is automatically published as `kind: workload`, with the digest of every component pinned. From then on, anybody can start the complete environment with one command:

```bash
sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0 --name my-project
```

Here is Pi, started from that set. I opened it as an ordinary container with `docker run`, without `sbx` or a key, which is why it complains that it has no models:

![Pi 1.12.0 in the terminal, started from the kit set, with the warning No models available](/blog/2027-01-02-docker-sandboxes-kits-pi-skills/shots/pi.webp)

Pi 1.12.0, from the `pi-with-skills` set. With `sbx run`, the proxy takes care of the key.

Not ready to marry a specific version of Pi? Remove the workload from `kits:` and that is it. The set will publish as `kind: mixin`, and you can add it to any agent with `--kit`.

## 5. Which buttons people can touch: `--kit-arg`

Inside a `kit set`, you decide which options stay under lock and key and which ones can be changed by whoever creates the sandbox. A bit like the office thermostat.

### Option A: under lock and key

If you want a mixin (such as a linter) to run always in `check` mode, whatever its users say:

```yaml
kits:
  - ref: docker.io/my-org/linter-kit:1.0.0
    args:
      mode: check
```

### Option B: let people choose with `--kit-arg`

To let your team choose the mode at startup, declare the argument at the root of the set (matching the component's `default` and `enum`) and pass it on with `${{ kit.args.name }}`:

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

Rebuild the set, publish it, and that argument can be changed when creating the sandbox:

```bash
sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0 \
  --kit-arg lint_mode=fix \
  --name my-project
```

Whatever you do not expose in the `args:` section of the set stays hidden, and `--kit-arg` cannot touch it, not even if you say please. Try both options:

_Interactive figure: See how the set's root `args:` section acts as a gate between user `--kit-arg` flags and underlying component kits._

## To take away

Docker Sandboxes Kits (v3) turn your habits with agents into versioned artifacts that you can combine. Start by putting your _skills_ in a `FROM scratch` mixin, test it live with `sbx run --kit`, and promote it to a digest-pinned `kit set` when it is time to share. With `--kit-arg`, expose only what your team really needs to change.

Lost with the microVM, the network proxy, or the secret decoys? It is all in the previous post, escape attempts included: [Docker Sandboxes: let the agent loose without handing over your laptop](/blog/2026-12-22-docker-sandboxes-local-development/).

## Thank you

To the people at Docker and Pi, for the pieces. And to you, for surviving an article with this much YAML. You have earned a break, and a next sandbox that already knows who you are.

## Sources and references

- [Docker Sandboxes documentation](https://docs.docker.com/sandboxes/)
- [Docker Sandboxes Kits reference](https://docs.docker.com/sandboxes/kits/)
- [Pi workload kit on Docker Hub](https://hub.docker.com/r/sbx/pi)
- [Docker Sandboxes: let the agent loose without handing over your laptop](/blog/2026-12-22-docker-sandboxes-local-development/)
