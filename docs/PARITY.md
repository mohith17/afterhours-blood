# What the rewrite must preserve

[Overview](../README.md) · [Sprint plan](ROADMAP.md) · [3D art direction](ART.md)

Reference build [mohith17/nightfall-party at 5d10d92](https://github.com/mohith17/nightfall-party/tree/5d10d92aeead22f99cc62f0180f3d3581f35d1c9). This inventory comes from source inspection. [Sprint 1](SPRINT-1.md) established the reference baseline. Full replacement checks are pending. Mark a row complete only with a linked test or device result. Document any deliberate behaviour change beside it.

## Routes and boundaries

| Entry | Sprints | Evidence required |
| --- | --- | --- |
| `/`, `/group`, `/group?game=…` | 2, 6, 9–11 | Guest entry, guides and rules, game deep links, starting page, themes, low effects and `?safe=1` |
| `/hub` | 2, 16 | Public directory and stats, member versus guest, friend presence, private invites and house planning |
| `/room/:code` | 2–13, 16 | Direct load, invite redirect, second tab, refresh, host transfer, private booth, waiting lounge, spectator and leave |
| `/solo` and in-room Solo | 12 | Same six activities, correct order on each surface, call survives, score sharing requires a tap |
| `/profile` | 14–15 | Guest versus signed-in sync, guest import, appearance, rewards, history, profile privacy, companions and settings |
| Install, offline, privacy, terms, unknown paths | 17 | Installable shell, offline retry, protected room data excluded from caches, unknown path returns home |

Keep the same meaning for HTTP health and readiness, protected `/ops`, `/api/room/update-profile` and the four `/api/payments/` operations — config, create-order, verify and claim-pack. Test anonymous access separately from member and admin access. Keep unavailable providers disabled and explain unavailable features to the user.

## All 19 activities

Compare against the [squad titles](https://github.com/mohith17/nightfall-party/blob/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/client/src/config/squadTitles.ts), [duel catalogue](https://github.com/mohith17/nightfall-party/blob/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/client/src/config/duoCatalog.ts) and [solo shelf](https://github.com/mohith17/nightfall-party/blob/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/client/src/pages/SoloPage.tsx). Each multiplayer game needs a normal finish, timeout, rejoin, spectator privacy check and abandoned-round test in addition to its specific case.

| Sprint | Mode | Game | Distinguishing check |
| --- | --- | --- | --- |
| 5 | Duel | Poison Cup | Only the chooser sees the poison before reveal. First to three wins. |
| 8 | Duel | Mind Meld | Both guesses lock before either is shown. |
| 8 | Duel | Fuse Rush | Apply prompt validation before resolving a deadline. |
| 8 | Duel | Infinity X/O | A fourth mark removes that player's oldest mark. |
| 8 | Duel | Radar Strike | Check three hidden ships on a 7×7 grid and the extra shot on hit. |
| 9 | Squad | Nightfall Mafia | Compare Mafia, doctor, detective, civilian, conductor and ghost audiences. |
| 10 | Squad | Undercover | Keep private words and Mr White’s reveal separate from public clues. |
| 10 | Squad | Secret Council | Preserve team votes, mission secrecy and final assassination. |
| 10 | Squad | Vibe Dial | The hidden target stays out of the guessers’ view until reveal. |
| 11 | Squad | Who’s Lying? | Only the voter recovers their secret ballot. Camera spotlight requires consent. |
| 11 | Squad | Bad Answers Only | Reject voting for oneself. Reveal aggregate votes and shared wins. |
| 11 | Squad | Friendship Test | A pass creates no scoring opportunity. Check the personal percentage. |
| 11 | Squad | Distract Me | Find 1–12 in 20 seconds. Hiding stickers keeps the board playable. |
| 12 | Solo | Rage Room | Reset targets and respect local sound preferences. |
| 12 | Solo | Focus & Study Loft | Verify timer and soundscape controls while a voice call is active. |
| 12 | Solo | Midnight Alibi | Keep the daily case stable across refresh. |
| 12 | Solo | Desi Word Pulse | Verify daily word selection and the first valid award. |
| 12 | Solo | Read the Room | Check deductions against known case outcomes. |
| 12 | Solo | Fakeout Reflex | Distinguish a false start from a valid reaction. |

## Real-time migration checklist

The [shared event contract](https://github.com/mohith17/nightfall-party/blob/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/shared/src/events/socketEvents.ts) declares 91 client-to-server and 27 server-to-client events. Direction matters for repeated names. Each row lists suffixes after its namespace. Use the source declarations to recover payloads and acknowledgements. Sprints own the behaviour even if message names change.

### Client to server

| Namespace | Sprints | Event suffixes |
| --- | --- | --- |
| `admin:` | 17 | `verifyPin`, `claimHost`, `replySummon` |
| `auth:` | 14 | `identify` |
| `avatar:` | 6, 14 | `equip` |
| `awards:` | 13 | `get`, `gallery` |
| `cabinet:` | 15 | `equip` |
| `chat:` | 3, 7 | `send`, `edit`, `delete` |
| `circle:` | 16 | `act` |
| `conductor:` | 9 | `advancePhase` |
| `dev:` | 17 | `summon`, `feedback` |
| `draw:` | 7 | `start`, `stop`, `pickWord`, `stroke`, `undo`, `clear`, `guess` |
| `duo:` | 5, 8 | `challenge`, `respondChallenge`, `cancelChallenge`, `action`, `rematch`, `challengeWinner`, `leaveMatch` |
| `game:` | 9–11 | `start`, `stop`, `resetToLobby`, `action` |
| `house:` | 4, 6, 14–16 | `effects`, `act` |
| `identity:` | 14 | `sync` |
| `lounge:` | 3, 7 | `createBooth`, `closeBooth`, `joinSpace`, `setTrack`, `jukebox`, `drawIcebreaker`, `requestToys` |
| `night:` | 13 | `act` |
| `party:` | 7, 9, 13 | `react`, `sound`, `toggleSus`, `ghostVote`, `anonWhisper` |
| `pet:` | 15 | `change`, `equip` |
| `player:` | 14 | `updateFlex` |
| `poll:` | 3, 7 | `createKick`, `createCustom`, `vote` |
| `profile:` | 14 | `publish` |
| `room:` | 2, 3, 9–11 | `create`, `join`, `reconnect`, `leave`, `safety`, `kick`, `transferHost`, `switchGame`, `setPublic`, `returnToLobby`, `bringAllToLobby`, `setChaosMutator`, `updateSettings`, `claimConductor`, `respondReadyCheck`, `launchReadySquad`, `cancelReadyCheck`, `toggleSpectateSquad` |
| `server:` | 2, 17 | `getStats`, `listPublicRooms` |
| `voice:` | 3, 9 | `relay`, `audio`, `camera`, `getToken`, `trackPublished`, `resync`, `reportSpeaking`, `toggleMute`, `reportHealth`, `nudgePlayer` |
| `wheel:` | 7 | `setOptions`, `spin` |
| `xp:` | 12, 15 | `open`, `active`, `puzzle` |

### Server to client

| Namespace | Sprints | Event suffixes |
| --- | --- | --- |
| `cabinet:` | 15 | `state` |
| `circle:` | 16 | `wall`, `room` |
| `dev:` | 17 | `adminSummon`, `adminReply` |
| `draw:` | 7 | `sync`, `stroke`, `clearCanvas` |
| `duo:` | 5, 8 | `challengePing` |
| `house:` | 4, 6, 14–16 | `scene`, `cue` |
| `identity:` | 14 | `changed` |
| `lounge:` | 3, 7 | `wheelSync` |
| `party:` | 7, 9, 13 | `reaction`, `soundCue`, `ghostOmen`, `recap` |
| `profile:` | 14 | `statsUpdated` |
| `room:` | 2, 3, 9–11 | `sync`, `error`, `toast`, `kicked` |
| `voice:` | 3, 9 | `audio`, `camera`, `matrixUpdated`, `nudged` |
| `xp:` | 12, 15 | `state` |

## Verification handoff

1. **Capture the baseline.** Follow the original [CI workflow](https://github.com/mohith17/nightfall-party/blob/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/.github/workflows/party-night.yml) with Node 24 in an isolated checkout. Record the actual passing, failing and skipped cases across all 22 [server test files](https://github.com/mohith17/nightfall-party/tree/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/server/test). Never use production credentials for replay.
2. **Compare outcomes.** Feed both implementations equivalent synthetic commands with fixed clocks and test randomness. Normalize IDs and times. Compare the host, player, spectator, blocked player and booth guest views independently, including rejected actions and retries. Check expected hidden fields are absent from the serialized bytes. Do not record real conversations.
3. **Port browser journeys.** Start with browser-check and lounge-fixes. Then cover house-tour, companion-house, companion-permissions, effects-smoke, identity-smoke, party-night-smoke, social-night, solo-corner and install-smoke from the [scripts directory](https://github.com/mohith17/nightfall-party/tree/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/scripts). Keep simulated media and live device results separate.
4. **Check durable state.** Use the [five SQL scripts](https://github.com/mohith17/nightfall-party/tree/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/server/sql) for XP, cabinet, identity, social and launch behaviour. Test rollback, service-only writes and repeat imports. Keep profile choices, verified rewards and house data. Discard interrupted rounds, chat, queues and media on restart. Reopen eligible private seats only.
5. **Run the hosted checks.** Follow the [launch notes](https://github.com/mohith17/nightfall-party/blob/5d10d92aeead22f99cc62f0180f3d3581f35d1c9/PHASE_8.md) on staging. Record voice latency, loss, provider failures, relay bandwidth, CPU, memory and recovery. Test Safari on iPhone, Chrome on Android, desktop Chrome, Firefox and Safari. Review operator contacts, retention and billing limits before release.

For each result, record the sprint, reference case, replacement test, device, build, observed result and evidence link. A planned check remains open until evidence exists.
