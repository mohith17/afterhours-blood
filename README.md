# AfterHours · Blood

**Sprint 1 · Working prototype · Midnight Chai**

A private rooftop for friends who said “one more round” an hour ago.

![Midnight Chai on the rooftop](docs/images/rooftop.png)

Rotate a hand-modelled cup, switch between four glazes and finish your chai in four sips. Select **Voice table** in the local app to join another browser, muted by default. [See the phone layout](docs/images/phone.png) or [download the model](public/cup.glb).

The first [AfterHours](https://github.com/mohith17/nightfall-party) prototype connects a native Blood probe, a Blood WebAssembly module, a Bloodshot model and local LiveKit audio. It has one shared test table. Invitations, game rooms, saved seats and the full house are future sprints.

## Run the interactive cup

Use Node.js 24 and npm. The model and Wasm are checked in.

```sh
npm ci
npm run standalone
```

Open `build/Midnight-Chai.html` in a modern browser. This single file includes the model, fonts, artwork and sip logic. Voice and the native probe require the local stack. With WebGL 2 off, the still view keeps the sip controls.

## Run the local stack

On Linux x86-64 with Clang 19, wasm-ld 19, curl, tar and sha256sum on PATH, run the following after `npm ci`.

```sh
npm run setup
npm run model
npm run dev
```

Open [127.0.0.1:5173](http://127.0.0.1:5173) in two tabs on the same computer. Use headphones. Pick two nicknames, join the voice table and unmute one at a time. Closing the panel keeps the call active. **Leave table** disconnects. Stop the local stack with Ctrl+C.

See [Sprint 1 results and test instructions](docs/SPRINT-1.md) for setup details, measurement limits and the remaining hardware checks.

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
