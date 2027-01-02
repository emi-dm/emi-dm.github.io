---
title: "Skills: Using `find-skills` from VS Code"
authors:
  - name: Emi
    url: https://emi-dm.github.io
date: 2026-02-04
tags: [skills, find-skills, vscode]
description: "How to use the 'npx skills' CLI and discover/install skills from VS Code"
---

**TL;DR:** `npx skills` is like an app store, but for your agent. You find a skill, you install it, and your agent learns a new trick. All from the VS Code terminal, without leaving your chair.

## Why would I want this?

Because explaining the same thing to your agent every Monday gets old. Here is how to use `npx skills`, the skills manager, and how to make it part of your day in Visual Studio Code.

## What is `npx skills`?

`npx skills` is the CLI for the skills ecosystem. It helps you find, install, and update packages called _skills_ that extend what the agent can do. Think of Neo learning kung fu, but with a Markdown file.

Three commands will take you far:

- Search: `npx skills find [query]`
- Install: `npx skills add <owner/repo@skill>`
- Update: `npx skills update`

## Let's go, from VS Code

1. Open the integrated terminal (View → Terminal or `` Ctrl+` ``). Yes, the black screen that impresses your family.
2. Look for something useful:

```
# search for skills by keywords
npx skills find react performance
```

3. Have a look at the results and, if one makes you smile, install it:

```
# install a skill (global installation is optional, you can use npx directly)
npx skills add vercel-labs/agent-skills@vercel-react-best-practices
```

4. Optional: install it globally and never type `npx` again:

```
npm i -g @skills/cli
skills find "react testing"
```

### A small trick

If you are going to use skills a lot, keep the terminal pinned and search with specific words, such as `react testing`, `docs`, or `deploy`. Searching for "something that fixes my project" does not work yet.

## An example from start to finish

- Search: `npx skills find changelog`
- Install: `npx skills add composio/changelog-skill`
- Use it: what it does depends on the skill you installed, so check its documentation at skills.sh. Reading before installing is still fashionable, especially when you are handing it to your agent.

## Keep playing

- Website: [skills.sh](https://skills.sh/)
- Documentation and examples: `npx skills find` is the best way to discover specific skills.

---

**Thank you** to everybody who writes skills and shares them, because they save us from explaining the same thing a hundred times. And thank you for reading this far. If you find a skill that does the dishes, let me know.
