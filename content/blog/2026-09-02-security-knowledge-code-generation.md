---
title: "Nuestro artículo sobre conocimiento de seguridad y generación de código, aceptado en ReSAISE 2026"
authors:
  - name: "Emi"
    url: "https://emi-dm.github.io"
date: 2026-09-02T00:00:00.000Z
tags: [research, security, llm, code-generation, resaise-2026]
description: "Nuestro artículo sobre el nivel de abstracción del conocimiento de seguridad para generar código con LLM ha sido aceptado en ReSAISE 2026."
---

**TL;DR:** They said yes! Our paper, _“Assessing the Proper Abstraction Level of Security Knowledge for Code Generation,”_ will be presented at [ReSAISE 2026](https://resaise.github.io/2026/index.html), co-located with ISSRE 2026. Yes, the title is long. It is a scientific paper, it came like that.

## What it is about, without the lab coat

When you ask an LLM for code, you can also give it security advice. What is less clear is how detailed that advice should be. We study how this level of abstraction affects the code it generates, and we use the **Common Weakness Enumeration (CWE) hierarchy**, which goes from the general to the very specific.

> Does more specific security guidance necessarily lead to more secure generated code?

It is a better question than it looks. Saying "be careful" is not the same as pointing at one specific weakness with a name and a number. The level you choose may change how well the model understands the advice and how it applies it to the code. People are similar, except that they sigh.

## Is more detail better? Well, it depends

We tend to assume it is. But the model also has to connect that detail with the rest of the task, and that is where the trade-off lives. The paper explores it systematically, instead of assuming that the most specific guidance will always give the safest result.

What we want is to understand better how to represent security knowledge and how to give it to these systems, so that the guidance can be applied and has the right scope.

## Thank you, and I mean it

I did not do this alone. It is the work of a team: my colleagues at [i3 lab](https://i3lab.unex.es/), managed by the Quercus Software Engineering Group (QSEG), within the Instituto Universitario de Investigación en Tecnologías Informáticas Aplicadas (INTIA) at the Universidad de Extremadura. If you read all those names in one breath, you are almost one of us.

A huge thank you to all my co-authors and collaborators for the discussions, the revisions, the experiments, and the many iterations. Especially the iterations. And thank you for stopping by to read about it.

## See you in Cyprus

[ReSAISE 2026](https://resaise.github.io/2026/index.html) is the fourth edition of the IEEE International Workshop on Reliable and Secure AI for Software Engineering. It is co-located with the [37th IEEE International Symposium on Software Reliability Engineering (ISSRE 2026)](https://cyprusconferences.org/issre2026/) in Limassol, Cyprus. Science demands sacrifices.

I am looking forward to presenting the work and talking about the results. If you are going to be there, come and say hello.

## Links, if you want more

- [ReSAISE 2026](https://resaise.github.io/2026/index.html)
- [ISSRE 2026](https://cyprusconferences.org/issre2026/)
- [i3 lab by QSEG](https://i3lab.unex.es/)
- [Research institutes at the Universidad de Extremadura](https://www.unex.es/investigacion-y-transferencia/nuestra-investigacion/institutos-de-investigacion/)
