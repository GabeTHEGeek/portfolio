---
title: Tolara Voice Demo
slug: tolara-voice-demo
description: A voice and text demo of an AI worker handling an HVAC service booking while a live trace shows the decisions behind each step.
tags:
  - Voice AI
  - Agent systems
  - Workflow design
status: launched
githubUrl: https://github.com/GabeTHEGeek/tolara-voice-demo
featured: false
kind: ai
order: 3
publishDate: 2026-12-05
---

## Overview

Tolara Voice Demo explores what it feels like to let an AI worker handle an inbound service conversation. A customer can speak or type to describe an HVAC problem, check available times, and make a booking. A live trace shows what the system is doing along the way.

## The product idea

The conversational layer interprets what the customer means, while a deterministic controller decides which actions are allowed. Customer lookup, service-area checks, availability, booking, and confirmation all pass through explicit workflow rules and durable state. The model does not directly create appointments or change business records.

## Why I built it

Voice can make a service workflow feel natural, but it also has to be reliable. This demo makes the invisible decisions visible so people can see how an agent can own a conversation while the business keeps control of consequential actions.
