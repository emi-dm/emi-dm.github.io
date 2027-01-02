---
title: "I put Blood in my website (and nobody got hurt)"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2027-01-02T00:00:00.000Z
tags: [blood, webassembly, javascript, agents, frontend]
description: "How a pre-alpha language called Blood ended up moving three things on this site, with live demos and a fair fight against JavaScript."
---

**TL;DR:** Blood is a programming language, so you can put the phone down. Three bits of this website now run on it, compiled to WebAssembly: a map of security weaknesses, my name falling to pieces, and the covers of the blog. All three together weigh 54 KB compressed. Against JavaScript it won by 20% in one test and by double in the other. You can play with everything below, and even run the fight on your own machine.

## It started, as these things do, with "I like the name"

[Blood](https://github.com/anomalyco/blood) comes from the people at Anomaly, the ones behind OpenCode. It compiles to native code and to WebAssembly, it checks memory ownership without a garbage collector, and its README opens with a warning that it is _"early pre-alpha and will change a lot"_.

A sensible person reads that and waits. I told my agent, more or less: "I like Blood, what could we do with it?". So the plan was born with the highest engineering standards: first the hammer, then we look for nails.

## Nail one: my name, in pieces

On the home page my name comes apart when you move the pointer over it. Every letter turns into little squares, each one tied to its place by a spring. Blood does the sums and JavaScript paints the squares. Here is a victim you can name yourself. Move over it, or click for the full drama:

_Interactive figure: When it calms down, the squares disappear and the real text comes back, so it stays sharp and screen readers never notice a thing._

## Nail two: covers that are secretly text

Every post now has its own cover. On one side there is a little emblem of its topic, like the drop up there. The rest designs itself, which is good news if you have seen my drawings. Each letter of the alphabet is a geometric piece, each word gets a colour, and vowels are drawn in negative. That pattern _is_ the title, in an alphabet nobody asked for. Write yours:

_Interactive figure: The colours come from the title too, so the same title always gives the same cover. If you do not like yours, blame your title._

I promise in a test that all 26 letters are different, and that test earned its salary on day one. It failed because **s** and **p** were practically the same dot. They now have a shape each and are no longer on speaking terms.

## Nail three: 939 ways to get it wrong

This is the big one. My research is about security weaknesses, and MITRE keeps a catalog of them called CWE. The [map on the home page](/#research) places all 939 of them in a tree, and Blood takes care of the layout, the physics, the camera, the clicks and the search. Press play and watch the bubbles grow with the real vulnerabilities of each year:

_Interactive figure: CVEs of the [NVD](https://nvd.nist.gov/), from 2008 to 2026, through a [public mirror](https://github.com/fkie-cad/nvd-json-data-feeds). The label marks the most common weakness of the year. Spoiler: you have heard of it._

My favourite bug lived here. Big bubbles push the small ones aside, and some of them kept pushing each other in circles. For ever. It looked perfectly still, but it was quietly burning battery, like that meeting you could have skipped. Now friction grows while nothing changes, and they all end up lying down.

The `cwex` terminal in the [tools section](/#repositories) uses the same engine. Its trees had to match the ones my Python package prints, so we compared 3,756 of them. Zero differences. We looked twice, because zero is a suspicious number.

## What it looks like inside

If you have seen Rust, you will feel at home, except that somebody has hidden the lifetimes. This is the spring that brings a particle back:

```rust
let fx: f32 = (hx - s.x[i]) * STIFFNESS * s.loose[i]
let fy: f32 = (hy - s.y[i]) * STIFFNESS * s.loose[i]
// …the pointer pushes here…
s.vx[i] = (s.vx[i] + fx * dt) * drag
s.vy[i] = (s.vy[i] + fy * dt) * drag
s.x[i] += s.vx[i] * dt
s.y[i] += s.vy[i] * dt
```

To call it from the page you write `@export` above a function, and lists travel as a pointer and a length:

```rust
@export("name_burst")
pub fn name_burst(h: u64, px: f32, py: f32) {
    let .Some(s) = std.hot.try_box_take<Swarm>(h) else { return }
    burst(mut s, px, py)
    let _ = std.hot.try_box_put<Swarm>(h, move s)
}
```

I should say who typed it. My agent wrote the code and I asked for things, which is the division of labour I always dreamed of. What surprised me is how well the compiler argues with an agent. It does not only say no. It says no and tells you what to write:

```text
rejected syntax_error: Blood has no `*%` operator;
write `a.wrapping_mul(b)` or mark the function `@overflow(wrap)`
```

That message fixed itself in one go. I have had code reviews with less tact.

## Right, but is it faster?

To find out, there is a twin in JavaScript of two of the routines, with the same algorithm and typed arrays, so nobody can say we sent a tired opponent. These are the results in Chromium 159, on the Linux machine where the agent works:

| Task | Blood | JavaScript | Difference |
| --- | --- | --- | --- |
| Move 20,000 particles | 0.33 ms | 0.40 ms | 1.2 times |
| Paint a 1200 × 600 cover | 8 ms | 17 ms | 2.1 times |

So Blood wins, but this is no knockout. JavaScript engines have spent years getting frighteningly good at loops full of numbers. Do not take my word for it, though. Your machine gets a vote:

_Interactive figure: It takes a few seconds. Each time is the median of 90 rounds, with both taking turns. The result depends on your browser, your computer and how many tabs you swear you are going to read._

## Did I need any of this?

No. Next question.

Fine, a longer answer. Moving 939 dots is something JavaScript does without spilling its coffee. If you only want speed on an ordinary website, start with your images: my portrait weighs 186 KB, more than three times the three engines together. Blood makes sense here because there are a lot of sums in every frame, and because it was fun, which is a perfectly valid technical requirement on a personal website.

What I would keep in mind if you want to try it:

- **Pin the version.** I use 0.0.30. It is pre-alpha, and they say it loudly.
- **Keep the compiled file in the repository.** That way the site does not depend on anybody having Blood installed, me included.
- **Always have a plan B.** If a module does not load, this site shows the plain version: a list instead of the map, the emblem without its pattern, and my name in one piece.
- **Respect those who ask for less motion.** The letters do not explode for them. Not everybody came here for the fireworks.

## Thank you

To the people at Anomaly, for making something this odd and giving it away. To MITRE and the NVD, for writing down everything we break. And to you, for getting to the end of an article about Blood without fainting.

The code is in [the `tools` folder of this site's repository](https://github.com/emi-dm/emi-dm.github.io/tree/main/tools): 1,691 lines of Blood and 18 tests. Since I started writing this, Blood also keeps track of what you have read and picks the posts at the end. It got a taste for it. If you break it, tell me how. With luck there is a CWE for it.
