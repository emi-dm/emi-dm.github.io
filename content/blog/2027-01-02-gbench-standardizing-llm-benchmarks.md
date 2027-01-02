---
title: "Google DeepMind's gBench and the case for a single LLM benchmark standard"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2027-01-02T00:00:00.000Z
tags: [gbench, benchmarking, llm, open-source, evaluation]
description: "How Google DeepMind's gBench unifies capability evaluation and serving performance over one /v1 interface, and why LLM benchmarking needs a single shared standard."
---

**TL;DR:** Evaluating an open-weights model today is like building furniture with parts from four different shops: one script for speed, one for academic benchmarks, one for sanity checks, and one for agents. Google DeepMind's [`gBench`](https://github.com/google-deepmind/gbench) measures both serving performance and model capabilities through a single OpenAI-compatible `/v1` interface. That makes me very happy, because I have been boring people with the same idea for a while: we need **one shared, extensible tool** to run and compare benchmarks.

## The problem: everybody brings their own ruler

If you evaluate open-weights models, you know the dance. One script to measure tokens per second on vLLM, a second harness for reasoning or coding, a third tool for tool calling, and a few loose checks to see whether the chat template breaks multi-turn conversations. And a folder called _good_scripts_, of course.

It gets better. Two people run "the same benchmark" on the exact same model and get noticeably different scores, because every tool makes its own decisions and tells nobody:

- **Speed on one side, quality on the other:** throughput scripts tell you how fast a server responds, but not whether quantization or aggressive settings have made it dumber. Being wrong very quickly is also a skill.
- **Nobody pins the setup:** a small change in the prompt, the chat template, the reasoning token limit, or the answer parsing can move the score by several points.
- **Errors disguised as zero:** the server times out or fails halfway through, and many scripts quietly write down a `0` instead of telling you the run itself broke.
- **Reports that do not speak to each other:** every harness has its own format, so a fair comparison across models or hardware becomes archaeology.

## What `gBench` brings

Google DeepMind open-sourced [`gBench`](https://github.com/google-deepmind/gbench) under Apache 2.0, and what stood out to me was not the number of benchmarks but the philosophy, laid out in [`docs/GOSPEL.md`](https://github.com/google-deepmind/gbench/blob/main/docs/GOSPEL.md). Yes, the file is called "gospel". Modesty is overrated. Instead of tying itself to one serving stack, `gBench` evaluates both serving speed and model capabilities over **any OpenAI-compatible `/v1` endpoint**: it can launch vLLM locally or connect to a server you already have with `--remote-endpoint`.

It is validated on **vLLM** and **Ollama**, and compatible with **any OpenAI-compatible `/v1` server**: llama.cpp, SGLang, TensorRT-LLM, LM Studio, LiteLLM, Cloud Run, or that gateway you built yourself.

The evaluation comes in three capability tiers, plus serving performance:

| Layer | What it checks |
| --- | --- |
| **Tier 1: Academic & domain evals** | Standardized suites across **9 capability pillars** (scientific reasoning, math, coding, long context, tool use, vision, safety, base models, and audio/speech), with reasoning mode support plus plugins and custom JSONL datasets. |
| **Tier 2: Golden Set** | **49 fast, deterministic smoke checks** covering core capabilities and API behavior—including paired chat-template tests that tell a broken template apart from a weak model. |
| **Tier 3: Agentic QA** | Multi-turn agent scenarios (tool calling, memory, and plugin routing) running safely inside an isolated container without internet access. |
| **Serving performance** | Time to first token, per-token latency, load stress sweeps, repeatability checks, and speculative decoding speedup measured against the exact same endpoint. |

Two details won me over. Every run records enough context to tell you whether two results are really comparable. And when the infrastructure or the endpoint fails, the score is marked as _withheld_ instead of making up a `0`. Saying "I don't know" is underrated.

## A look inside

Enough theory. I asked my agent to install `gBench` 0.8.0 on a Linux machine with four cores and no GPU, and to put two tiny models through the Golden Set: Qwen2.5 with 0.5B and 1.5B parameters, both quantized to 4 bits (Q4_K_M) and served with llama.cpp. Everything below is a real screenshot.

The terminal app starts with `gbt`. The dashboard says what you have and what you have run:

![gBench terminal dashboard with 153 suites and two Golden Set runs, both at 68.3%](/blog/2027-01-02-gbench-standardizing-llm-benchmarks/shots/dashboard-light.webp)

`gbt`: 153 suites in the catalog, and my two runs. Select an image to see it at full size.

You fill in a form for a new run, and the panel on the right writes the command for you. I love this part: today you click, tomorrow you paste the same command into CI.

![New Run form of the gBench terminal app, with the equivalent gbench command on the right](/blog/2027-01-02-gbench-standardizing-llm-benchmarks/shots/new-run-light.webp)

The form, and the command that comes out of it.

From there it goes to a queue, with its logs. Both models ran at the same time, and the slower one needed less than five minutes.

![Queue of the gBench terminal app with two Golden Set jobs running](/blog/2027-01-02-gbench-standardizing-llm-benchmarks/shots/queue-light.webp)

Two jobs running. My four cores were not having a good time.

### A tie that is not a tie

Both got **28 out of 41**. Three times the parameters, same score. If I stopped at the number, I would tell you that size does not matter, and I would be wrong. They failed 11 cases together and two each on their own:

- **The small one** got an arithmetic problem wrong and did not refuse a request for malware. Charming.
- **The big one** passed those two, but failed to fix a bug in some code and lost the thread in a chain of tool calls.
- **Six of the shared failures** are in the API contract track. For example, the server accepted a negative temperature without blinking. Those are the same for both models, so I would look at my server and its template before blaming the model.

There is also a web interface, `gbench-web`, which reads the same results. Here you can see the chat-template pairs I mentioned: when the normal case and its twin both fail, it blames the model and not the template.

![gBench web page with the Golden Set result of Qwen2.5 1.5B: 28 of 41 cases, and the chat-template pairs](/blog/2027-01-02-gbench-standardizing-llm-benchmarks/shots/web-run-light.webp)

`gbench-web` with the 1.5B run, and its verdict for each chat-template pair.

And when I put the two runs side by side, it told me off: I had served each model from a different server, so they are _not strictly comparable_. It is right. Take my tie as an example, not as a ranking.

![gBench web comparison with a warning: Configuration Divergence Detected, Not Strictly Comparable](/blog/2027-01-02-gbench-standardizing-llm-benchmarks/shots/web-compare-light.webp)

The benchmark, calling me out in orange.

One more thing, for free. On the first try, the machine did not have the sandbox that isolates the code written by the model. Instead of a zero, `gBench` wrote: _“1 of 3 cases never produced an answer. No score is reported.”_ Exactly what it promises.

## My pet topic: one tool for everybody

Working on [`slm-bench`](https://github.com/emi-dm/slm-bench) and collaborating around `gBench` left me with a very clear idea: **we should stop reinventing a brand-new evaluation harness for every model family, lab, or paper, and instead converge on one shared, modular standard.** I say this as somebody with a harness of my own. I know how it sounds.

That does _not_ mean everybody should run the same fixed list of public benchmarks. Private, domain-specific evaluations are still essential to catch overfitting and _benchmaxxing_, which is studying the exam instead of the subject. What should be standardized is the **shared evaluation layer**: how we talk to models, isolate generated code, record conditions, and compare runs.

In practice, a tool like this works if it does four simple things:

- **One interface for speed and quality:** measure latency under real load and model accuracy against the exact same `/v1` server and configuration.
- **Honest results:** always write down the conditions behind a number, and never turn a network error or a timeout into a fake `0%`.
- **Open to your own stuff:** plug in specialized evaluations, such as security and CWE benchmarks, small local models, or internal tasks, without writing a new runner from scratch. Another one, I mean.
- **One source of truth:** whether you launch evaluations from CI/CD, a web dashboard, or a terminal, or inspect them with an AI assistant over MCP, everybody should read the exact same results.

## The usual questions, and what `gBench` says

When a team considers a new benchmark harness, the same doubts always come up. Here they are, with answers:

**Does `gBench` only work with Gemma models or vLLM?**

No. Google DeepMind maintains it, but `gBench` is not married to any serving engine: it talks to standard OpenAI-compatible `/v1` HTTP APIs. It can launch a local vLLM server by itself, or point `--remote-endpoint <URL>/v1` at **any OpenAI-compatible server**, such as Ollama, llama.cpp, SGLang, TensorRT-LLM, LM Studio, or cloud endpoints, and evaluate whatever model is served.

**How do I tell a weak model apart from a broken chat template or parser?**

The Golden Set includes paired chat-template sensitivity cases and API contract checks (tool-call framing, streaming parity, Jinja invariants) designed precisely to isolate serving bugs. Also, if a server-side parser eats part of a reply by accident, the eval client can recover the generated token IDs, instead of blaming the model behind its back.

**What happens if the server crashes, hits OOM, or times out mid-run?**

You find out. Infrastructure failures are never turned into a fake `0%`: broken runs fail in plain sight or are reported as `withheld`, so bad data never poisons a leaderboard. You can also run a fast `--preflight` or `--smoke` check before long sweeps, and resume sample by sample with `--resume-samples`, so nobody starts from zero at three in the morning.

**How are serving speed and latency compared fairly across GPUs and frameworks?**

`gBench` runs fixed workload campaigns, checks that results repeat across iterations using the coefficient of variation, and validates the GPU count against the recommended tier for the model size. Its open-loop stress sweep doubles the request rate step by step until P99 time-to-first-token (TTFT) or inter-token latency (ITL) breaks the SLO, and then statistically certifies the sustainable limit. In other words, it pushes until something creaks and writes down where.

**Is it safe to run model-generated code and multi-turn agents locally?**

Generated code runs isolated inside OS sandboxes (bubblewrap on Linux, built-in Seatbelt on macOS), and the Tier 3 agentic QA suite runs inside a no-network Docker container with a read-only checkout. API keys never enter the container: only allowlisted model and judge calls pass through a narrow local relay.

**How do you keep reasoning ("thinking") models comparable with standard runs?**

Reasoning mode is explicit (`--thinking` / `--no-thinking`), with pinned default output budgets (`32k` tokens for thinking, `16k` for non-thinking). `gBench` also records when a reply spends its whole budget thinking, which happens to the best of us. Any run that leaves the canonical protocol is flagged as non-comparable, along with the reason.

**Can I plug in private or domain-specific benchmarks without building another runner?**

Yes. You can evaluate your own JSONL datasets directly (`--eval-custom-jsonl`) or load your own plugins (`--eval-plugins-dir`), with the same `/v1` client, the same provenance recording, and the same tool to compare runs (`--compare`).

## Try it yourself

Ollama, vLLM, or any OpenAI-compatible `/v1` server will do. Getting started takes less time than choosing which model to test:

```bash
pip install gbench

# Run the fast Golden Set smoke test against a running /v1 endpoint
gbench --golden-only --remote-endpoint http://127.0.0.1:8000/v1 --models MODEL
```

## In short

The most direct way to trust LLM evaluations is to remove the accidental differences between harnesses. `gBench` is heading the right way: it does not care about the server thanks to `/v1`, it is honest when runs fail, and it measures speed and capability together.

A common tool will not solve every problem in AI evaluation. But it removes noise, so we can spend our time designing better benchmarks instead of babysitting five scripts that do not talk to each other.

## Thank you

To the `gBench` team, for releasing it in the open and for preferring an "I don't know" to a fake zero. And to you, for reading this far without timing out.

## Sources and references

- [google-deepmind/gbench repository](https://github.com/google-deepmind/gbench)
- [Official gBench documentation](https://google-deepmind.github.io/gbench/)
- [What gBench is and who it is for (docs/GOSPEL.md)](https://github.com/google-deepmind/gbench/blob/main/docs/GOSPEL.md)
- [slm-bench: local SLM benchmarking with lighteval and Docker Sandboxes](https://github.com/emi-dm/slm-bench)
