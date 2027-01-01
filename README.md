# AfterHours · Blood

**Work in progress · Planning · 0 of 18 sprints complete**

A private rooftop for friends who said “one more round” an hour ago.

Open an invite on your phone. Your friends are already on the roof, a little brass projector is warming up, and Mochi has stolen your seat. Tap the projector for a movie, pull up a chair for Mafia, or duck into a booth to talk. You can do all of it with the 3D view switched off.

This is the design for a new edition of [AfterHours](https://github.com/mohith17/nightfall-party). This repository contains the plan only. There is no runnable client, server, or model pack yet.

## Start here

| Document | What it answers |
| --- | --- |
| [Sprint plan](docs/ROADMAP.md) | What do we build first, what depends on it, and how will we prove it works? |
| [3D art direction](docs/ART.md) | How do we make a new house, cast and set of game props that still feel like AfterHours? |
| [Feature and test inventory](docs/PARITY.md) | Which routes, games, services and real-time messages need a replacement? |

## First playable milestone

Two friends follow the same link, take seats on a monsoon rooftop and play **Poison Cup**. Three porcelain cups turn over. Only one player knows where the poison is. The other can bluff on voice, refresh without losing their seat and ask for a rematch. A third guest in a side booth hears none of it.

That single evening tests the hard parts early — a working invite, voice privacy, private game state, an original 3D scene and a usable phone layout. Target demo in **Sprint 5**.

## Proposed build

- **[Blood](https://github.com/anomalyco/blood)** for the authoritative room server, game rules, shared contracts and browser logic compiled to WebAssembly.
- **[Bloodshot](https://github.com/anomalyco/bloodshot)** for procedural models, materials, lighting studies and stills. A browser renderer loads the exported assets.
- **Browser integration** for graphics, audio, video, accessibility and existing service SDKs. Keep adapters small and record what still requires JavaScript.

The original site stays available during development. No production accounts, payment credentials or user data belong in this repository.
