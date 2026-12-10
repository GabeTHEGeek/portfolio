---
title: "WarrantyPilot"
slug: "warrantypilot"
description: "A pre-seed marketplace for extended car warranties. It grew to 200 to 300 quote requests a month with zero ad spend, and the conversion data led me to pivot the business model to lead generation."
heroImage: "../../assets/projects/warrantypilot-1.png"
tags: ["Marketplace", "Growth", "AI-assisted workflows", "Product analytics", "Pivot"]
status: "launched"
liveUrl: "https://warrantypilot.com"
featured: false
kind: "product"
company: "WarrantyPilot"
role: "Cofounder & Head of Product"
order: 3
publishDate: 2024-11-01
---

## Snapshot

**Role:** Cofounder and Head of Product
**Timeline:** November 2024 to present
**Stage:** Pre-seed, live product
**What I owned:** Product strategy and roadmap, provider partnerships, the marketplace, growth, and the AI work

## Impact at a glance

- **Raised pre-seed funding**
- **13+ warranty providers and 4 distribution partners** signed
- **200 to 300 quote requests a month** from organic traffic, with **zero paid marketing**
- **A pivot backed by data:** strong demand, weak conversion, so I'm moving the business model to lead generation

## The problem

Buying an extended car warranty means navigating three problems at once:

- **Dealer markups.** Most coverage is sold at the dealership, under time pressure, at a price the buyer can't check.
- **Scams.** The category is known for robocalls and "your warranty is expiring" pitches, so honest shoppers start out suspicious.
- **No transparency.** Prices for the same coverage vary widely, and there's no easy way to compare plans side by side.

WarrantyPilot lets a car owner enter their vehicle and see real quotes from multiple providers in one place, compare them openly, and buy online. Support is by email, and we never call first.

## Key product decisions

**1. Build the marketplace API first.**
Live quotes come from providers through one integration layer. Adding a provider means adding an integration, not rebuilding the product, which is how the catalog reached 13+ providers.

**2. Grow without buying traffic.**
Instead of paid ads, I built tools that people search for and that start a quote:

- A free VIN warranty check that shows whether a car is still under factory coverage
- 691 car-specific price pages, one for each make and model
- "Beat My Dealer Quote," for owners who already have a dealer price in hand

That combination brings in 200 to 300 quote requests a month with no ad spend.

**3. Use AI where it removes friction.**

- Recommendations that read the vehicle's data and match it to relevant coverage
- A Reddit growth agent that scans up to 1,000 posts a day, finds people asking about warranties, and drafts a personalized reply for review
- [Ari](/projects/tolara-voice-demo/), an AI assistant on the plans pages that answers questions about the plans shown and takes shoppers to checkout

## Measuring it

I track the funnel in Mixpanel: how shoppers arrive, how long they stay, which plans they look at, and how they use the AI assistant. That data showed both the strength of the demand and where it stopped converting, and it now drives the pivot.

## Craft details

- The vehicle list used to time out after 30 seconds. With caching, it now loads in under a second, and shoppers get a saved copy instantly while a fresh one builds in the background.
- If the email provider fails, a "Notify me" signup is still captured and routed to the team, so no lead is lost.

## What I learned, and the pivot

The demand was real. Hundreds of people a month found us without a dollar of ad spend, spent a long time on the site, and studied the plans closely.

But they rarely bought online. A vehicle service contract is a complex product, and it's sold in an industry where trust is everything. Most providers close sales over the phone. As an all-digital company with no call center, we were asking people to make a considered, high-trust purchase with no one to talk to.

So the asset isn't the checkout. It's the steady flow of informed, high-intent shoppers. I'm pivoting WarrantyPilot to lead generation:

- **Inform the shopper.** Keep the free tools and plan comparisons that build understanding and trust.
- **Find the intent.** Use the engagement data we already track, such as time on site and plans viewed, to identify the shoppers most ready to buy.
- **Route to a closer.** Hand those shoppers to partners with the call centers to close them.

The lesson I'm taking forward: measure where intent actually converts before scaling the funnel around it.
