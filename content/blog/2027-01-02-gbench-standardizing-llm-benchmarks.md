---
title: "Google DeepMind's gBench and the case for a single LLM benchmark standard"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2027-01-02T00:00:00.000Z
tags: [gbench, benchmarking, llm, open-source, evaluation]
description: "How Google DeepMind's gBench unifies capability evaluation and serving performance over one /v1 interface, and why LLM benchmarking needs a single shared standard."
---

**TL;DR:** Evaluating an open-weights model today usually means stitching together several incompatible scripts for speed, academic benchmarks, sanity checks, and agent loops. Google DeepMind's [`gBench`](https://github.com/google-deepmind/gbench) addresses that gap by measuring both serving performance and model capabilities through a single OpenAI-compatible `/v1` interface. It aligns closely with an idea I have been exploring across my own benchmarking work: the ecosystem needs **one shared, extensible tool** to concentrate and standardize how benchmarks are run and compared.

## The problem: why LLM benchmarking feels fragmented

Anyone who evaluates open-weights models regularly knows the drill. You use one script to measure tokens per second on vLLM, a second harness to run reasoning or coding benchmarks, a third tool for tool calling, and an ad-hoc check to see whether a chat template breaks multi-turn conversations.

- **Speed separated from quality:** Throughput scripts tell you how fast a server responds without checking whether quantization or aggressive serving settings quietly hurt accuracy.
- **Unpinned setups:** Small differences in prompts, chat templates, reasoning token limits, or answer parsing can shift scores by several points.
- **Errors disguised as zero:** When a server times out or fails halfway through, many scripts quietly record a `0` instead of flagging that the run itself broke.
- **Incompatible reports:** Every harness outputs its own format, making fair comparisons across models or hardware unnecessarily painful.

## What Google DeepMind's `gBench` brings to the table

[`gBench`](https://github.com/google-deepmind/gbench) (Apache 2.0) evaluates both inference speed and model capabilities over the exact same OpenAI-compatible `/v1` server (local vLLM, Ollama, or remote endpoints), organized into three capability tiers plus serving performance:

- **Tier 1 — Academic & domain evals:** Standardized suites across 9 capability pillars, with reasoning mode support plus plugins and custom JSONL datasets.
- **Tier 2 — Golden Set:** 49 fast, deterministic smoke checks covering core capabilities and API behavior, including paired chat-template tests.
- **Tier 3 — Agentic QA:** Multi-turn agent scenarios running inside an isolated container without internet access.
- **Serving performance:** Latency, load stress sweeps, repeatability checks, and speculative decoding speedup against the exact same endpoint.

## The bigger idea: one tool to concentrate and standardize benchmarks

We should stop reinventing a brand-new evaluation harness for every model family, lab, or paper, and instead converge on one shared, modular standard. Private, domain-specific evaluations remain essential to catch overfitting and *benchmaxxing*, so the standard must be extensible—one `/v1` contract for speed and quality, honest comparable results (marking failures as *withheld* instead of `0%`), easy support for private/domain suites, and one source of truth across CI, web dashboards, terminals, and AI assistants.

## Getting started with `gBench`

```bash
pip install gbench

# Run the fast Golden Set smoke test against a running /v1 endpoint
gbench --golden-only --remote-endpoint http://127.0.0.1:8000/v1 --models MODEL
```

## Sources and references

- [google-deepmind/gbench repository](https://github.com/google-deepmind/gbench)
- [Official gBench documentation](https://google-deepmind.github.io/gbench/)
- [What gBench is and who it is for (docs/GOSPEL.md)](https://github.com/google-deepmind/gbench/blob/main/docs/GOSPEL.md)
- [slm-bench](https://github.com/emi-dm/slm-bench)
