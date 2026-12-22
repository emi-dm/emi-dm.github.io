---
title: "Docker Sandboxes: let the agent loose without handing over your laptop"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2026-12-22T00:00:00.000Z
tags: [docker, sandboxes, ai-agents, security, local-development]
description: "What a coding agent can really reach from inside a Docker sandbox, with real tests, and how to set up yours in five minutes."
---

**TL;DR:** An agent inside a Docker sandbox works in its own virtual machine. It can install packages and start containers, but it does not see the rest of your computer and it connects only where you allow. The website you are reading was built that way, so this article shows what really happened, and how to set up yours in five minutes.

## "I cannot see your desktop"

While we were redesigning this site, I asked my agent to look at a screenshot on my desktop. I pasted the path and waited. It could not open it. This is what it found when it looked:

```text
$ ls /Users/emi/Desktop
emi-dm.github.io
```

The screenshot was on my real desktop, but not on this one. The agent was in a sandbox, and the only folder I had shared was the one with the project. For the agent, the rest did not exist.

It was a small annoyance, and also the best demonstration I could have asked for. I had not forbidden anything. I had not read a prompt and clicked "no". The file was simply **out of reach**.

## Change the question

A coding agent on your laptop leaves you with two bad options. You approve every command, and by the twentieth prompt you approve without reading. Or you turn the prompts off and hope that nobody suggests an adventurous `rm -rf`.

A sandbox replaces "is this command safe?" with a question you answer only once: **what can the agent reach?**

Each local sandbox is a *microVM*, a small virtual machine with its own system, its own network and its own Docker. Press the button to see what is exposed when an agent makes a mistake:

<figure class="fig" data-figure="blast">
<figcaption>What an agent can reach when it runs as your user, without confirmations, and when it runs in a sandbox with the default options.</figcaption>
</figure>

## Three tests from the inside

It is easy to write "isolated" in an article. I preferred to ask the agent to try to get out. These are the answers, from the sandbox where it was building this page.

**1. Connect to a site without a rule.** The request never leaves. The proxy answers and leaves the decision to me:

```text
$ curl https://example.com
Approval required for example.com:443.

Review and respond with:
  sbx policy approval ls
```

The package registry, which my rules allow, answered as usual with a `200`.

**2. Read my GitHub key.** The agent can push to my repositories, so there must be a token somewhere. There is, but it is a decoy:

```text
$ echo $GH_TOKEN
gho_sbxproxymana…
```

The real key stays on my computer. The proxy adds it when the request is already outside the virtual machine.

**3. Leave through another door.** Neither `ping` nor a direct DNS query over UDP to an outside server worked:

```text
$ ping 1.1.1.1
ping: socket: Operation not permitted
```

You can repeat these tests here. Choose a request and compare both sides:

<figure class="fig" data-figure="flow">
<figcaption>The path of a request. The sandbox side assumes the Balanced preset and an API key saved with <code>sbx secret set</code>.</figcaption>
</figure>

There is a limit to remember: the proxy decides by destination, not by intention. If you allow a host, the agent can also send it something it should not. Short lists of rules work better than generous ones.

## Yours, in five minutes

You need macOS 14 or later on Apple silicon, Windows 11 on a 64-bit Intel or AMD processor, or Ubuntu 24.04 or later with KVM. You do not need Docker Desktop. On macOS:

```bash
brew trust docker/tap
brew install docker/tap/sbx
sbx login
```

On Windows, run `winget install -h Docker.sbx`. For Ubuntu, follow the [installation guide](https://docs.docker.com/sandboxes-cli/install/).

Now go to your project and start an agent:

```bash
cd ~/my-project
sbx run --name my-project claude
```

The first time, `sbx` asks for a network preset. Choose **Balanced**: it allows common development services, such as package registries and code hosts, and blocks everything else until you approve it. Then sign in with `/login`, or save an API key first with `sbx secret set anthropic`.

One detail may surprise you: Claude Code starts with `--dangerously-skip-permissions`. On your laptop that flag deserves its name. Here, the virtual machine sets the limits.

## The decision that matters: how you share the code

You choose it when you create the sandbox, and you cannot change it later.

| Mode | What the agent changes | Use it when |
| --- | --- | --- |
| Direct (default) | Your folder, immediately | You are watching and want to see every edit in your editor |
| Clone | Its own copy of the repository | The task is long and you will review it at the end |
| Nothing shared | Only files inside the sandbox | You want to try something you do not trust |

Build your command here:

<figure class="fig" data-figure="builder">
<figcaption>Change the options and copy the result. Replace <code>my-project</code> with the name you prefer.</figcaption>
</figure>

This site was made in direct mode, so each change appeared in my folder immediately. It has a price: the agent could have deleted this article, or read a forgotten `.env` in the folder. Work on a clean branch and commit before you start.

With `--clone`, you collect the work as if it came from a colleague:

```bash
git fetch sandbox-my-project
git diff main..sandbox-my-project/feat/cart
```

Do it before you delete the sandbox, because the copy goes with it. And remember that your original folder is still readable, ignored files included.

## The three stones in the road

These are the problems you will find in the first week.

**"The page does not load."** A server inside the sandbox is not visible until you publish its port. The server must also listen on `0.0.0.0`, and many use `127.0.0.1` by default:

```bash
# Inside the sandbox
python3 -m http.server 8080 --bind 0.0.0.0

# On your computer
sbx port publish my-project 8080:8080
```

**"The agent says that there is no internet."** It has probably asked for a host without a rule. Look at the request and decide:

```bash
sbx policy approval ls
sbx policy approval respond <approval-id> --option allow
```

The approval covers that host and port, and only that sandbox. The original request has already failed, so ask the agent to try again. To see everything that was blocked, use `sbx policy log my-project`.

**"It cannot find my database."** For the sandbox, `localhost` is itself. A service on your computer is at `host.docker.internal`, and you have to allow its port:

```bash
sbx policy allow network --sandbox my-project localhost:5432
```

## What it does not protect you from

A sandbox reduces the damage an agent can do. It does not make its code good.

- **The shared folder is still yours to lose.** In direct mode, delete means delete.
- **The code can run on your computer later.** Read build scripts, CI files and editor tasks before you run them. Look at `.git/hooks` too: changes there do not appear in `git diff`.
- **Your SSH agent comes along by default.** The private keys do not leave your computer, but a process in the sandbox can ask to authenticate with them. In the sandbox of this site, it was connected.
- **An environment variable is not a secret.** The decoy works only with keys saved with `sbx secret set`. If you pass one with `-e`, the agent can read it.

## Cheat sheet

| I want to | Command |
| --- | --- |
| See my sandboxes | `sbx ls` |
| Stop one and keep what is installed | `sbx stop my-project` |
| Continue where I was | `sbx run --name my-project` |
| Open a terminal inside | `sbx exec -it my-project bash` |
| Delete it with everything it installed | `sbx rm my-project` |

## So, is it worth it?

Yes, and not only for security. When the agent cannot break your computer, you stop watching it. You let it install, try and fail, and you spend your attention on the only thing that a sandbox cannot do for you: reading the result.

Start with direct mode, a clean branch and the Balanced preset. Move to `--clone` on the day you notice that you have stopped looking.

After that, you can train your eye in [Proxy Inspector](/arcade/#proxy), a small game about deciding which connections to allow. Or find out in [YOLO Deploy](/arcade/#yolo) what happens when nobody reads the pull request.

*An agent drafted this article inside a Docker sandbox. The output of the three tests is real, shortened to fit. The commands come from Docker's documentation.*

## Sources and references

- [Docker Sandboxes documentation](https://docs.docker.com/sandboxes/)
- [Install the sbx CLI](https://docs.docker.com/sandboxes-cli/install/)
- [CLI usage guide](https://docs.docker.com/sandboxes-cli/usage/)
- [Git workflows with sandboxes](https://docs.docker.com/sandboxes-cli/workflows/git/)
- [Default security posture](https://docs.docker.com/sandboxes/security/defaults/)
- [Respond to approval requests](https://docs.docker.com/ai-governance/local/approvals/)
