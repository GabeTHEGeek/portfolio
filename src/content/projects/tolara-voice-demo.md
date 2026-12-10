---
title: Ari, Tolara's AI Agent
slug: tolara-voice-demo
description: An AI agent that talks to prospects by voice, chat, or email, asks a few short questions, and offers a time to talk. One engine now runs two businesses, each from its own setup file.
heroImage: ../../assets/article-ari-voice-demo.webp
tags:
  - Voice AI
  - Agent systems
  - Workflow design
status: launched
liveUrl: https://trytolara.com
githubUrl: https://github.com/GabeTHEGeek/tolara-voice-demo
featured: false
kind: ai
order: 3
publishDate: 2026-12-05
---

## Overview

Ari is the AI agent on the Tolara site. A prospect can talk to it out loud, type in a chat, or send an email. Ari asks what the business is, what they want off their team's plate, and how that work gets done today, then offers a time to talk with me.

The demo runs four scenarios (Receptionist, Speed to Lead, Upsell, and Form Follow-up) in three voice styles. It uses sample data, so nothing is actually booked.

## How it's built

Ari is an engine that holds no business facts, plus a setup file for each business. That file holds the business's facts, questions, acknowledgements, knowledge, guardrails, and scheduling. A test fails the build if business words leak into the engine.

The model handles the conversation. A deterministic controller decides which actions are allowed, so the model never directly creates a booking or changes a record.

The rules every assistant must follow are tests, not prompt instructions. The greeting says it's an AI, stays short, and asks one question. Ari asks one question per turn and never quotes prices.

## A second business on the same engine

The same engine now runs Ari for [WarrantyPilot](/projects/warrantypilot/), on its own deployment. There it answers shopper questions, answers questions about the plans on the page and offers checkout, and explains what happens after someone buys. The core engine didn't change to support it.

## How I improve it

I read the conversations, find where Ari trips, fix the cause, and add a test named after that conversation so the problem can't come back quietly. I wrote about that loop in [The Small Details That Make a Voice Agent Feel Off](/writing/ari-reading-what-the-agent-did/).

## How it started

The first version was a public HVAC booking demo, where a live trace showed the decision behind each step. That version is the GitHub repository linked above. Ari grew out of it into a sales intake agent that runs for real businesses.
