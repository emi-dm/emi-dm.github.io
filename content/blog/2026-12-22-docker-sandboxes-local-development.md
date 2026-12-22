---
title: "Docker Sandboxes: let the agent loose without handing over your laptop"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2026-12-22T00:00:00.000Z
tags: [docker, sandboxes, ai-agents, security, local-development]
description: "How to use Docker Sandboxes and the sbx CLI for local development: workspaces, ports, network rules and secrets."
---

**TL;DR:** Docker Sandboxes runs a coding agent inside a lightweight virtual machine with its own filesystem, network and Docker daemon. You install the `sbx` CLI, run `sbx run claude` in your project, and the agent can install packages and start containers without touching the rest of your computer. Your project folder is the exception: by default it is shared with write access, so use `--clone` when you want to review changes first.

## The problem: approve, approve, approve

A coding agent on your machine leaves you with two options. You approve every command, and by the twentieth prompt you are approving without reading. Or you turn the prompts off and trust that nobody ever suggests an adventurous `rm -rf`.

A sandbox changes the question. Instead of deciding whether each command is safe, you decide once **what the agent can reach**.

## What a sandbox isolates

Each local sandbox is a *microVM*: a small virtual machine, not just another container on your host. Inside it, the agent has `sudo`, can install whatever it needs and can run Docker Compose. Those containers never appear in your own `docker ps`, and they disappear when you remove the sandbox.

The difference shows when something goes wrong: a misread instruction, a malicious package or a web page that tells the agent what to do.

<figure class="fig" data-figure="blast">
<figcaption>What an agent can reach when it runs as your user, without confirmations, and when it runs in a sandbox with the default options.</figcaption>
</figure>

The project folder is exposed in both cases, and that is deliberate: the agent has to work on something. You will see how to protect it below.

## Follow the network traffic

All outbound TCP connections go through a proxy on your computer, outside the virtual machine. The proxy looks at the destination, applies your rules and decides. Choose a request and compare what happens with and without a sandbox:

<figure class="fig" data-figure="flow">
<figcaption>The path of a request. The sandbox side assumes the Balanced preset and an API key saved with <code>sbx secret set</code>.</figcaption>
</figure>

| The agent tries to | Without a sandbox | With a sandbox |
| --- | --- | --- |
| Install a package from npm | Install scripts can run on your computer | They run inside the virtual machine |
| Use an API key | It can read the key | It sends a placeholder and the proxy adds the key |
| Send data to an unknown host | Nothing stops it by default | Blocked until you approve the host |
| Use ICMP or UDP | No restrictions | Blocked by default |

There is an important limit: the proxy decides by destination, not by intention. If you allow a host, the agent can also send it something it should not. That is why short lists of rules work better than generous ones.

## Install it

You need macOS 14 or later on Apple silicon, Windows 11 on a 64-bit Intel or AMD processor, or Ubuntu 24.04 or later with KVM. Docker Desktop is not required.

On macOS:

```bash
brew trust docker/tap
brew install docker/tap/sbx
sbx login
```

On Windows, run `winget install -h Docker.sbx`. For Ubuntu and the virtualization settings, follow the [official installation guide](https://docs.docker.com/sandboxes-cli/install/).

## Your first sandbox

Go to a project you are comfortable sharing and start an agent:

```bash
cd ~/my-project
sbx run --name my-project claude
```

The first time, `sbx` asks for a network preset. **Balanced** is a sensible start: it allows common development services, such as package registries and code hosts, and blocks everything else until you approve it.

To sign in to Claude Code, enter `/login` with a supported subscription, or save an API key with `sbx secret set anthropic` before you start. Other agents work too, `codex` among them.

One detail worth knowing: inside the sandbox, Claude Code starts with `--dangerously-skip-permissions`. The flag deserves its name on your laptop. Here, the limits come from the virtual machine.

## Choose how to share your code

This is the decision that matters most, and it is made when you create the sandbox.

| Mode | Command | What the agent can change |
| --- | --- | --- |
| Direct (default) | `sbx run claude` | Your working folder, immediately |
| Clone | `sbx run --clone claude .` | A private Git clone, until you fetch it |
| No shared folder | `sbx create --name scratch claude` | Only files inside the sandbox |

**Direct mode** suits pair work: you watch the edits arrive in your editor and check them with `git diff`. Remember that the agent can also delete files and read hidden ones such as `.env`.

**Clone mode** suits longer tasks. Your repository is mounted read-only, the agent works on its own copy, and you collect the result as if it came from a colleague:

```bash
sbx run --clone --name feature claude .

# In another terminal, once the agent has committed its branch
git fetch sandbox-feature
git diff main..sandbox-feature/feat/my-feature
```

Read-only still means readable: the agent can see untracked and ignored files. And fetch or push your commits before you remove the sandbox, because the clone goes with it.

## See your app in the browser

A server inside the sandbox is not reachable from your browser until you publish its port. For a static site like this one, start the server inside the sandbox:

```bash
python3 -m http.server 8080 --bind 0.0.0.0
```

Then publish the port from your computer:

```bash
sbx port publish my-project 8080:8080
```

Now open `http://localhost:8080`. If the page does not load, check the address the server listens on. Many development servers use `127.0.0.1` by default, and in a sandbox they need `0.0.0.0`.

The opposite direction works as well. To let the agent use a service on your computer, such as a local model on port 11434, allow that port:

```bash
sbx policy allow network localhost:11434
```

From inside the sandbox, the address is `http://host.docker.internal:11434`.

## Control the network and the secrets

With the Balanced preset, a destination without a rule is blocked and becomes a pending approval. Review it from your computer:

```bash
sbx policy approval ls
sbx policy approval respond <approval-id> --option allow
```

The approval covers that host and port, only for that sandbox. The original request has already failed, so the agent has to try again.

When something cannot connect, look at the log before you blame the agent:

```bash
sbx policy log my-project
sbx policy allow network --sandbox my-project api.example.com
```

The `--sandbox` option keeps the rule in that sandbox instead of opening the host for all of them.

For GitHub, avoid copying a token into the sandbox. This command reads it from your authenticated `gh` when it is needed:

```bash
sbx secret set github --command 'gh auth token'
```

## A complete example

This is how I would hand over a medium-sized task in a web project, without letting the agent touch my folder:

```bash
# 1. Create the sandbox with its own clone and the port already published
sbx run --clone --publish 8080:3000 --name shop claude .
```

Ask the agent to create a branch, start the database with Docker Compose, run the tests and leave the server listening on `0.0.0.0:3000`. While its session is open, you can try the result at `http://localhost:8080`.

```bash
# 2. Review its work from your repository
git fetch sandbox-shop
git diff main..sandbox-shop/feat/cart

# 3. If you like it, keep the branch and remove everything else
git checkout -b feat/cart sandbox-shop/feat/cart
sbx rm shop
```

The database, the images and the packages disappear with the sandbox. Your computer keeps one branch.

## Stop, resume and clean up

```bash
sbx ls                        # list your sandboxes
sbx stop my-project           # stop it and keep what is installed
sbx run --name my-project     # pick up where you left off
sbx rm my-project             # delete the sandbox
```

Removing a sandbox deletes its packages, images and containers. In direct mode, your project folder stays as the agent left it.

## What it does not protect you from

A sandbox reduces the damage an agent can do. It does not review its code.

- **Your shared folder is still yours to lose.** Commit before you start, or use `--clone`.
- **Generated code can run on your computer later.** Check build scripts, CI configuration and editor tasks before you run them. Check `.git/hooks` separately, because changes there do not appear in `git diff`.
- **Broad network rules weaken the isolation.** Allow the host you need rather than a wildcard.
- **Your SSH agent is shared by default.** The private keys stay on your computer, but if your SSH agent is running, the sandbox can ask it to authenticate with them.

## Conclusion

My recommendation is to start with direct mode on a clean branch and the Balanced preset. Move to `--clone` when the task is long enough for you to stop watching. You will still have to review the code, but at least you can stop approving `npm install`.

*This article was drafted by an agent running inside a Docker sandbox, using Docker's official documentation as the source for its commands.*

## Sources and references

- [Docker Sandboxes documentation](https://docs.docker.com/sandboxes/)
- [Install the sbx CLI](https://docs.docker.com/sandboxes-cli/install/)
- [CLI usage guide](https://docs.docker.com/sandboxes-cli/usage/)
- [Git workflows with sandboxes](https://docs.docker.com/sandboxes-cli/workflows/git/)
- [Develop and test locally](https://docs.docker.com/sandboxes-cli/workflows/development/)
- [Security model](https://docs.docker.com/sandboxes/security/)
- [Default security posture](https://docs.docker.com/sandboxes/security/defaults/)
- [Local sandbox architecture](https://docs.docker.com/sandboxes/architecture/)
- [Respond to approval requests](https://docs.docker.com/ai-governance/local/approvals/)
