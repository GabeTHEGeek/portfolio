---
title: "The Small Details That Make a Voice Agent Feel Off, and How I Keep Them Fixed"
slug: "ari-reading-what-the-agent-did"
description: "What reading my own voice agent's conversations taught me: small details break trust fast, and the way to keep them fixed is structure and tests, not a longer prompt."
aeoSummary: "A voice or chat agent loses trust through small details, such as repeated phrases, doubled names, and wrong grammar. The reliable fix is a loop of reading real conversations, fixing the cause, and adding a regression test, on an architecture that separates a business-agnostic engine from per-business files and lets deterministic code decide which actions are allowed."
faq:
  - question: "Why do small errors matter so much in a voice agent?"
    answer: "A voice agent has no screen or layout to distract from a mistake. A repeated phrase or a doubled name is noticed immediately and lowers trust in everything else the agent says."
  - question: "How do you stop a fixed conversation bug from coming back?"
    answer: "Each fix gets a regression test named after the conversation that exposed it, and the full suite runs before every deploy. A fix without a test can return the next time the prompt or engine changes."
  - question: "How can one conversation agent serve more than one business?"
    answer: "Keep the engine free of business facts and put each business's facts, questions, acknowledgements, knowledge, guardrails, and scheduling in its own tenant file. A test fails the build if business words leak into the engine."
coverImage: "../../assets/article-ari-voice-demo.webp"
category: "AI Agents"
order: 3
tags: ["AI Product", "Agents", "Voice AI", "Building in Public"]
publishDate: 2026-12-10
draft: false
relatedProject: tolara-voice-demo
author: "Gabriel Pendleton"
---

Ari is the AI agent on the Tolara site. It talks to a prospect by voice, chat, or email, asks a few questions, and offers a time to talk with me. It's a demo with sample data, so nothing is actually booked.

I expected the hard part to be the conversation itself.

It wasn't.

The hard part was the small stuff I only noticed when I read the transcripts.

## The details that make it feel off

I read the demo conversations, most of them my own test runs. Four things stood out.

I said my email name and then spelled it, "Gabriel, G A B R I E L," and Ari stored the name twice.

I typed my name with accidental caps lock, "gABRIEL," and it needed to come out as "Gabriel."

Ari said "off your plate" twice back to back. Each acknowledgement was fine on its own. Together they sounded like a script.

A recap said "starting 2 weeks" instead of "starting in 2 weeks."

None of these would survive a product review as a bug. Nothing crashed, and every step worked.

But a voice agent has no screen to hide behind. The person hears the doubled phrase and quietly trusts it a little less for the rest of the call.

## The loop

The way I handle this is closer to product discovery than to debugging.

**Read the conversation → find where it trips → fix the cause → add a test named after that conversation → run the suite → ship.**

The test is the part that matters. A fix without a test can come back the next time I change the prompt or the engine. A test named after the conversation that exposed it can't come back quietly. As I write this, 427 tests pass.

The demo page also says plainly that conversations are saved to improve Ari and deleted after 30 days. If I'm going to learn from real conversations, people should know that's what happens.

## Where the business facts live

The fixes only stay fixed if the architecture lets them.

Ari is built as an engine that holds no business facts, plus a per business "tenant" file. The tenant file holds the business's facts, its questions, its acknowledgements, its knowledge, its guardrails, and its scheduling.

A test fails the build if business words leak into the engine.

That sounds fussy until you consider the alternative. If the engine knows about one business, every new business means editing the engine, and every edit can break a fix you already made.

A deterministic controller also decides which actions are allowed. The model talks. It does not directly create bookings or change records. I wrote about that split in more depth in [Training an AI Agent to Do the Job](/writing/training-an-ai-agent-to-do-the-job/), so I won't repeat it here.

## Rules that are tests, not hopes

Every business's assistant has to follow a short set of rules, and each one is enforced by a test.

The greeting says it's an AI, is short, and asks one question.

It asks one question per turn.

It doesn't quote prices.

It doesn't use dashes in customer copy.

I used to think of rules like these as prompt instructions. A prompt instruction is a hope. A rule that fails the build is a constraint. When a rule matters to how the agent sounds, I would rather find out from a red test than from a customer.

## Adding a second business

The same engine now runs a second business, [WarrantyPilot](/projects/warrantypilot/), a company I cofounded. It went live there on December 6.

WarrantyPilot's assistant has its own setup. It answers shopper questions, answers questions about the plans shown on the page and offers checkout, and explains what happens after someone buys.

The core engine didn't change. The basics were a new tenant file, and the plans page answers needed new code in the layer above the engine.

That is the thing I was trying to prove to myself. If the boundary between engine and business is real, a second business should be mostly content and rules. For this one, it was.

## What I'm still working out

Tolara also publishes a Poppy discovery file, so personal AI agents can find the business and learn what it does.

One demo session looked like it might have been an agent. It asked for times first, then stalled at the email step. I can't say it was one. But it made me ask a design question I hadn't asked before: what does a conversation agent need to do differently when the caller might be another agent?

I don't have that answer yet. I'm reading more sessions.

## What I take from it

I came into this thinking a conversation agent would be mostly about getting the model to say the right things.

Now I think it's mostly about reading what it actually said, and turning each miss into something the system enforces.

**A conversation agent earns trust in the small details, and the only way I've found to keep them is to make every fix a test.**
