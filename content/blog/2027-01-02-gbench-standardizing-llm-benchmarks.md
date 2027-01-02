---
title: "Google DeepMind's gBench, my TUI contribution, and the case for one benchmark standard"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2027-01-02T00:00:00.000Z
tags: [gbench, benchmarking, llm, open-source, tui]
description: "How Google DeepMind's gBench unifies capability evaluation and serving performance, what went into my merged gbench-tui (PR #230), and why LLM benchmarking needs a single canonical standard."
---

**TL;DR:** Evaluating an open-weights LLM today usually means gluing together half a dozen incompatible scripts for throughput, academic evals, chat-template checks, and agent loops. Google DeepMind's [`gBench`](https://github.com/google-deepmind/gbench) tackles that fragmentation head-on by unifying serving performance and three capability tiers over one OpenAI-compatible `/v1` contract. Yesterday my optional Textual terminal interface (`gbench-tui` / `gbt`, [PR #230](https://github.com/google-deepmind/gbench/pull/230)) was merged upstream—and it reinforced a conviction I have been working toward across both `slm-bench` and `gBench`: the ecosystem needs **one canonical, extensible tool** to concentrate and standardize how benchmarks are run, verified, and compared.

## The problem: why LLM benchmarking feels broken

Anyone who has tried to evaluate an open-weights model seriously knows the ritual. You grab one script to measure tokens per second on vLLM, a second harness to run GPQA or LiveCodeBench, a third script to test tool calling, and an ad-hoc loop to check whether your chat template breaks multi-turn agents.

Even worse, two people running "the same benchmark" on the same checkpoint regularly get wildly different numbers because every harness quietly makes its own choices:

- **Disconnected speed and accuracy:** Serving scripts report throughput without checking whether quantization, KV-cache pressure, or speculative decoding silently degraded output quality.
- **Unpinned protocols:** Different chat templates, system prompts, reasoning-token caps, or response parsers turn small configuration drift into massive score swings.
- **Silent failure masking:** When an endpoint times out or drops malformed JSON, many ad-hoc scripts score the missing sample as `0` instead of flagging a harness failure.
- **Incompatible outputs:** Every tool invents its own CSV/JSON schema, making fair side-by-side comparisons across hardware or model versions painful.

## What Google DeepMind's `gBench` gets right

When Google DeepMind open-sourced [`gBench`](https://github.com/google-deepmind/gbench) (Apache 2.0), what caught my eye was not just the size of the catalog—it was the engineering discipline documented in [`docs/GOSPEL.md`](https://github.com/google-deepmind/gbench/blob/main/docs/GOSPEL.md). Instead of treating serving performance and model capability as separate worlds, `gBench` tests both through the exact same OpenAI-compatible `/v1` interface (either launching a local vLLM server or connecting to any remote endpoint such as vLLM, Ollama, or Cloud Run via `--remote-endpoint`).

| Layer | Flag | What it measures |
| :--- | :--- | :--- |
| **Tier 1: Academic & domain evals** | `--evals` | Canonical Python suites across **9 pillars**, with `--thinking` / `--no-thinking` budgets, custom plugins (`--eval-plugins-dir`), distributed `--shard`/`--merge`, and `--rescore-only`. |
| **Tier 2: Golden Set** | `--golden-only` | **49 deterministic checks** across `capability` (33 cases) and `api_contract` (16 cases), including 4 paired chat-template sensitivity tests. |
| **Tier 3: Agentic QA** | `--quality-only` | Pinned GemmaClaw / OpenClaw multi-turn scenarios running inside an isolated no-network Docker container where keys stay behind a unix-socket relay. |
| **Serving & SpecDec** | `--stress-test` / `--specdec` | TTFT, TPOT, ITL, open-loop Poisson stress sweeps with certified P99 SLO limits, repeatability gates (`--max-cv-percent`), GPU tier validation, and speculative decoding acceptance length (`tau`). |

Every run records a `scaffold_id` and `leaderboard_comparable` status so protocol deviations are clearly flagged, and harness or endpoint failures emit `null` (`withheld`) rather than silently logging a fake `0`.

## My contribution: bringing a keyboard-first TUI to `gBench` (PR #230)

After prototyping on my fork [`emi-dm/gbench`](https://github.com/emi-dm/gbench) (PRs #90 and #91), I submitted [**PR #230: `feat(tui): add optional Textual UI (gbench-tui)`**](https://github.com/google-deepmind/gbench/pull/230), merged into `google-deepmind/gbench` on **January 1, 2027** (`d04d9c7`, 34 files, 68 headless Textual pilot tests, 0 mypy errors).

Key architectural rules in `gbench-tui` (`gbt`):

1. **Zero core impact & strict lazy imports:** `textual>=3.0.0` lives strictly under the optional `[tui]` extra; `import gbench` and `import gbench.tui` never import `textual`.
2. **Canonical execution only:** Reuses `JobSpec` and `JobSpec.to_cli_argv()`, showing the exact canonical CLI preview before launching.
3. **Shared queue & safe multi-process locking:** Shares `.gbench_web.sqlite3` and `.gbench_web.scheduler.lock` with `gbench-web`, falling back automatically to read-only inspect mode if another instance owns the lock.
4. **Canonical artifacts & preflight ergonomics:** Reads `summary.json`, `metadata.json`, `eval_summary.csv`, and per-suite JSON artifacts, with 5 keyboard-first views (`Dashboard`, `New Run`, `Queue`, `Results`, `Suites`), `Preflight`/`Dry Run`, and local `docker build` guidance (including ARM64 `--platform linux/amd64` hints).

```bash
pip install "gbench[tui]"
gbt --results-dir ./results
```

## The bigger vision: one tool to concentrate and standardize benchmarks

Building [`slm-bench`](https://github.com/emi-dm/slm-bench) and contributing `gbench-tui` upstream reinforced my core conviction: **we should converge on one canonical, extensible evaluation substrate** rather than maintaining five incompatible harnesses. Private, domain-specific suites remain crucial to counter *benchmaxxing*, but standardizing the protocol (`/v1`), provenance (`scaffold_id`, `withheld ≠ 0`), plugin/sandbox isolation, and multi-interface core (CLI, Web, TUI, MCP) over one source of truth makes every benchmark reproducible and comparable.

## Sources and references

- [google-deepmind/gbench repository](https://github.com/google-deepmind/gbench)
- [Official gBench documentation](https://google-deepmind.github.io/gbench/)
- [PR #230: feat(tui): add optional Textual UI (gbench-tui)](https://github.com/google-deepmind/gbench/pull/230)
- [gBench Terminal UI documentation (docs/tui.md)](https://github.com/google-deepmind/gbench/blob/main/docs/tui.md)
- [What gBench is and who it is for (docs/GOSPEL.md)](https://github.com/google-deepmind/gbench/blob/main/docs/GOSPEL.md)
- [slm-bench](https://github.com/emi-dm/slm-bench)
