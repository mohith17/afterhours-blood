# Sprint 1 · Midnight Chai

[Run it](../README.md) · [Roadmap](ROADMAP.md) · [Cup source](../art/cup.blood) · [3D model](../public/cup.glb)

**Prototype working locally.** Physical phones and a hosted voice path still need verification. Keep this build on a development machine.

## What runs where

| Component | Implementation | Evidence |
| --- | --- | --- |
| Local health | [Native Blood 0.0.30](../server/main.blood) on loopback port 4100 | GET `/health` returns JSON. Other paths return 404. Request size and read time are bounded. |
| Cup state | [Blood 0.0.30](../client/cup.blood) targeting wasm32 | A 199-byte module exports sip and height functions with no host imports. Tests exercise depletion, refill and invalid levels. |
| Model | [Bloodshot 0.1.2](https://github.com/anomalyco/bloodshot/releases/tag/v0.1.2) compiled with Blood 0.0.23 | Nine named meshes, four materials, 4,270 triangles. GLB validated with zero warnings or errors. 151,144 bytes raw, 58,211 with gzip. |
| Browser | Semantic HTML, CSS, JavaScript, Three.js and procedural Canvas skyline | Keyboard and pointer rotation, glaze selection, sip meter, optional steam, reduced motion and five still states. The last sip sits below the line of sight. |
| Voice | Local LiveKit 1.14.1 with a [development host](../scripts/serve.mjs) issuing short-lived microphone-only publishing grants | Two guest browser contexts, a generated microphone stream, remote playback, mute, denied capture and leave. No account credentials required. |

The browser owns DOM accessibility, permissions, drawing and the LiveKit SDK. Blood owns the cup transition rules and probe. Bloodshot generates geometry offline. The model script builds the upstream core batch in an ignored staging directory, strips the Linux desktop link section from the staged UI manifest and omits the film host. This keeps the vendor source intact and avoids requiring a GPU to export the asset. The native server is a single-request development probe. Room authority, remote access and production authentication are outside this prototype.

## Reproduce the checks

Use a recent x86-64 Linux host with the [Blood CPU requirements](https://github.com/anomalyco/blood/tree/v0.0.30#get-started). On Ubuntu 24.04 install `clang-19` and `lld-19` and put `/usr/lib/llvm-19/bin` first on PATH. The [installer](../scripts/setup.sh) downloads roughly 357 MB, verifies each archive against its pinned SHA-256 and extracts into `.tools/`. Allow several GB for tools, compiler caches, npm and scratch builds.

```sh
npm ci
npm run setup
npm run model
npm run build
npm test
git diff --exit-code -- public/cup.glb public/chai.wasm
```

The clean setup and export reproduced both binaries byte-for-byte in a second directory and on the [GitHub Actions Ubuntu runner](https://github.com/mohith17/afterhours-blood/actions/runs/53143751089). The browser and voice checks passed on both machines. The build runs `blood check`, `blood lint` and `blood test` separately in the client and server packages. The JavaScript tests load the real Wasm and validate the GLB. Vite flags the large lazy chunks for Three.js and LiveKit. Measure load and memory on phones before increasing the scene budget.

Start `npm run dev` in one terminal. In another run `CHROME_BIN=/path/to/chromium npm run smoke`. This uses Playwright with fake capture and SwiftShader. To refresh fallback images, run `npm run smoke -- --posters`, inspect `build/shots/poster*.webp` and copy the approved files to `public/`. Rebuild the standalone edition after changing art.

The Vite and signalling endpoints bind to loopback. Keep TCP ports 4100, 5173, 7880 and 7881 and UDP 7882 available. LiveKit discovers local network interfaces for ICE. Each launch generates its own signing secret. Do not expose this shared development room or use it for private calls. Static distribution includes the cup only. The local dev host is needed for voice.

## Original site baseline

Inspected [nightfall-party at 5d10d92](https://github.com/mohith17/nightfall-party/tree/5d10d92aeead22f99cc62f0180f3d3581f35d1c9). The shared, server and client builds passed. All 126 server tests passed with zero skips. The original `scripts/lounge-fixes.mjs` passed its desktop and phone-width Chromium journeys with simulated providers.

With that revision installed and the disposable original server running at 127.0.0.1:4000, run `node scripts/baseline.mjs /path/to/nightfall-party`. The following are three local samples in milliseconds, taken on the Cloud Linux machine. They measure the old Socket.IO path with scripted clients, excluding reading, typing, device permissions and human decisions.

| Operation | Run 1 | Run 2 | Run 3 |
| --- | ---: | ---: | ---: |
| Join by code through first two-seat snapshot | 5.2 | 8.1 | 4.6 |
| Send first synthetic audio frame through relay | 4.3 | 3.0 | 2.6 |
| Poison Cup challenge through both active game views | 7.9 | 3.8 | 2.6 |
| Reconnect to the ongoing duel | 12.1 | 12.5 | 10.9 |

These timings establish a reference for Sprints 2–5. They cannot establish a speedup for the new site. Repeat against the matching new flows on the same hardware.

## Open checks

- [ ] On physical iPhone Safari and Android Chrome, test drag, rotation reset, tap targets, backgrounding, context loss, zoom and no-WebGL fallback. Capture render time, battery effects and memory. The checked-in images are Chromium viewport captures.
- [ ] Verify keyboard and screen reader navigation with assistive technology. Compare the semantic controls with Blood’s ui.web host before extending the interface.
- [ ] Test a secured staging voice room with real microphones across devices, headphones, denial, reconnect and provider failure. Local synthetic playback does not establish acoustic quality.
- [ ] Repeat the original invite, reconnect and game measurements on real devices. Record touch-to-interaction and audio latency separately.
