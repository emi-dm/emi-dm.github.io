---
title: "Specification Driven-Development: What SDD is and understanding its role"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2026-02-04T00:00:00.000Z
tags: [sdd, specification, development, ai, didactic]
description: "A friendly introduction to Specification Driven Development (SDD) and its role in AI-assisted development."
---

**TL;DR:** SDD puts the specification at the center: you write it well, and AI agents get the code from it. Fewer misunderstandings, faster iterations, and fewer meetings about what that one paragraph was supposed to mean.

## Right, but what is it?

Think of a kitchen. The specification is the recipe and the code is the dish. In **Specification Driven Development (SDD)**, the recipe is not a scribbled napkin that somebody lost behind the fridge. It is the manual that every chef follows to cook the application, including the robot chefs, also known as LLMs.

The idea is an answer to LLM-based agents and _vibe coding_. Instead of writing the code and promising to document it later (sure you will), clear and executable documentation becomes the "source of truth" and guides the code generation.

> A quick example. You write: "When button X is pressed, send notification Y to the user with conditions Z". An agent can turn that into endpoints, tests, and a minimum viable deployment. Simple, repeatable, and traceable. And nobody had to guess what Z was.

## The spec is the boss

- **Agile / Waterfall**: the code is the boss. Specs often end up like a ten-year-old profile picture: true at some point.
- **SDD**: the specification is the boss. The code is only how it looks today. If something is off, the thing to fix is the spec.

It works like a contract. When the spec and the code disagree, the spec is right, until we decide otherwise (and write it down, because we know ourselves).

## And when requirements change, because they will

A change means editing the recipe, not cooking the whole dish again by hand:

- **Before**: one requirement changes and the party starts. Code edits, PRs, hotfixes, and somebody asking who approved this.
- **With SDD**: you change the spec and regenerate the implementation and the tests. Playing _what if_ is cheap.

---

| Aspect | Traditional Methodologies (Agile / Waterfall) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| The Source of Truth | **Code is King.** Specs fall behind. | **The Specification is King.** The PRD generates the implementation. |
| Spec-Code Relationship | The specification is usually static and deviates from the code. | The specification is an **executable** artifact; code is its expression. |
| The Gap | Ambiguities and misunderstandings are inevitable. | Automatic transformation reduces or eliminates the interpretation gap. |

## Why now?

1. AI is more capable: from a spec in natural language, it now generates working code reliably.
2. Software is more complex: keeping everything consistent by hand gets more expensive every year.
3. Everything changes faster: plot twists are normal, and you need to iterate quickly without leaving the road.

It also opens a very entertaining game: generate several implementations from the same spec and let them compete on performance, cost, and maintainability.

## The principles, one sentence each

1. **Specifications are the lingua franca**: the spec is the central piece.
2. **They can be executed**: precise, complete, and unambiguous. "Make it pretty" does not count.
3. **They are refined all the time**: always validating, always hunting for ambiguity.
4. **Context comes from research**: agents collect information and technical options.
5. **Feedback goes both ways**: what happens in production goes back into the specification.
6. **You branch to explore**: different alternatives for different goals.

## Homework (it is short, I promise)

Take a user story and turn it into a minimal spec of 3 to 5 lines, clear and unambiguous. Then ask yourself:

- Could an agent get the endpoints and the tests from this?
- What is still unclear?

If you said "yes" to the first and "hardly anything" to the second, you have taken a big step toward SDD. If not, welcome to the club. It is harder than it looks.

## So, is it coming for our jobs?

No. SDD does not replace developers, it gives them another hat: specification architect, orchestra conductor, and curious critic. Done well, it speeds up iterations, improves traceability, and reduces technical debt. Done badly, it is a very long Word document.

---

## Thank you

To the people at GitHub Spec Kit, for giving all this a name and a definition. And to you, for reading a whole article about writing specifications. That says a lot about you, all of it good.

## Sources and references

- The definition of SDD, at GitHub Spec Kit: [github.com/github/spec-kit](https://github.com/github/spec-kit/blob/main/spec-driven.md)
