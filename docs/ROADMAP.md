# Rebuilding AfterHours

[Overview](../README.md) · [Art direction](ART.md) · [Feature inventory](PARITY.md)

**Sprint 1 · [Prototype and verification results](SPRINT-1.md).** Use two-week planning windows as a starting point. Eighteen windows would be 36 weeks for a team able to work on engineering and art in parallel. Re-estimate after the first export and again after the first playable build. A solo build may need to split the larger sprints. Each sprint below ends with a demonstration.

## Technical decisions to prove first

| Area | Proposed approach | What could change the plan |
| --- | --- | --- |
| Application | Pin [Blood v0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30). Native Linux server and [wasm32-unknown](https://github.com/anomalyco/blood/blob/v0.0.30/docs/targets.md) client share typed commands and public views. | Exercise [ui.web](https://github.com/anomalyco/blood/tree/v0.0.30/pkg/ui/web) with touch, text entry, keyboard and screen readers. Use semantic HTML controls around Wasm where needed. |
| Art build | Isolate [Bloodshot v0.1.2](https://github.com/anomalyco/bloodshot/releases/tag/v0.1.2) with its [Blood 0.0.23 pin](https://github.com/anomalyco/bloodshot/blob/v0.1.2/workspace.blood). Export GLB and stills through a versioned asset manifest. | Verify materials, pivots and animation on a phone. If rig export loses data, use separate rigid parts and animate their transforms in the browser. Upgrade toolchains independently after regression tests. |
| Rendering | Prototype a small Three.js / WebGL 2 adapter. Blood owns scene state, selection and interaction. Stream the current room after the join screen works. | Measure on a mid-range phone while voice is active. Drop reflections, shadow passes and distant geometry before compromising voice. Keep a full compact view. |
| Rooms | One authoritative process orders commands per room. Validate membership, action, phase and revision. Return a separate public or private view to each seat. | Socket.IO and raw WebSocket have different protocols. Introduce a versioned WebSocket endpoint on staging and ship its matching client. Keep legacy rooms on the original server. |
| Public traffic | Review the [tagged HTTP warning](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/http/README.md). Use established TLS, WebSocket termination and provider authentication at a trusted gateway. Keep experimental endpoints local. | Verify the entire production path, including upgrades, signing, session validation and outgoing database connections. Block public traffic until reviewed. |
| Data and media | Preserve SQLite and Supabase semantics, LiveKit plus relay, and guest access. Isolate vendor SDKs and browser permissions behind adapters. | Test with disposable data first. Document each remaining host dependency, its purpose, and how to replace it. Never send secret roles, votes or hidden choices to unrelated clients. |

## Phase A · Prove the stack

### 01 · Baseline and one exported object

- [ ] Pin the source revision from the [inventory](PARITY.md). Run its existing local checks with disposable data. Record failures separately from untested hosted paths. Capture invite, voice, reconnect and game timings on the same devices planned for release.
- [ ] Build a native Blood health endpoint and a Wasm button that changes a value through a browser host. Run checks and tests from a clean checkout in CI.
- [ ] Model one chai cup in Bloodshot. Export geometry, materials and a poster. Load it on iPhone Safari and Android Chrome, then disable WebGL and try the same control.
- [x] Connect two anonymous test clients through a local transport. Prototype mic permission, a LiveKit test-room join and an accessible text field.

**Exit** — Record versions, transfer sizes, timings, screenshots and adapter decisions. A second developer can repeat the demo. Resolve unsupported browser or toolchain paths before producing the asset library.

### 02 · Invite to occupied seat

Rebuild the landing page, group entry, hub, profile and solo navigation shell. Preserve invite links, guest names, room codes, public listing, private rooms, host transfer, capacity and reconnect. Add versioned commands, acknowledgements, a server clock, idempotency keys and seat-specific snapshots. Stub later destinations clearly in development.

**Exit** — Two browser profiles join by link and code. A duplicate join creates one seat. Refresh preserves it, a stale client resyncs and a full room explains how to recover.

## Phase B · One complete evening

### 03 · Voice, safety and booths

Implement the permission matrix before camera effects. Cover mute, listen-only, device selection, preview, opt-in sharing, active speaker, audio kit, health, resync, LiveKit and fallback audio/video. Add room blocks, reports, kicks, rate limits, ordinary chat and booth transitions. Recheck audience on every media change.

**Exit** — With three people, move one into a booth, block another, force a provider timeout and reconnect. Verify the allowed pairs in both directions on both transports. Denied permissions still allow play. No automatic camera restart.

### 04 · The first rooftop

Build the [monsoon roof](ART.md) with four seats, two original avatar variants, Mochi, weather and working seat controls. Add camera framing, speaking labels, keyboard navigation, compact mode and reduced motion. Make every object action available in a labelled list.

**Exit** — Two guests racing for one seat see the same winner. A third can use only the keyboard. Losing the graphics context keeps chat, voice and seat controls alive.

### 05 · Poison Cup from invite to rematch

Implement challenge, queue, accept, decline, timeout, spectators, private table, three cups, secret selection, scoring, reveal and rematch. Add a replayable test clock and a match result consumed by later progression features. Use the same game state for the 3D table and accessible controls.

**Exit** — Play to three points on phone and desktop. Rejoin mid-choice. Verify that the opponent and spectators cannot infer the cup from network payloads, model variants, loading order or labels. Confirm booth isolation during rematch. Compare join friction against Sprint 1.

## Phase C · The full house

### 06 · People, places and pets

Build all eight walkable destinations, six host venues and six UI themes. Add multiple sofas, map, tap and arrow movement, My Vibe, weather, local clock, idle poses, the 16 classic looks, snacks, gestures, invitations, Mochi toys, local sounds and optional surprises. Keep the shared cat separate from owned companions.

**Exit** — A 15-seat session can find everyone across sofas. Walking between rooms never changes voice audience. Invitations expire after 20 seconds. A sleeping Mochi stays asleep across a same-room refresh. Review all rooms in compact and still modes.

### 07 · Things to do between rounds

Add chat edits and deletion, polls, icebreakers, reactions, voice prompts, party moments, wheel, Quick-Draw, shared YouTube cinema and jukebox, sound controls, local study timer and karaoke spotlight. Restore queue history, shared versus personal volume, autoplay recovery, local selfie and session recap.

**Exit** — Two end signals advance the queue once. History retains the last 50 entries. A late joiner sees the current drawing without the secret word. Test a real permitted embed separately from the mocked player. Verify local mute survives room volume changes.

## Phase D · Every game

### 08 · Four more duels

Reuse the challenge system for Mind Meld, Fuse Rush, Infinity X/O and Radar Strike. Add private versus public result handling, winner challenges, camera layout, timing, reconnect, resign and rematch. Build one distinct interactive prop set per board.

**Exit** — Test simultaneous word entry, a last-tick answer, oldest-mark removal and a hidden fleet. A private match never appears in a public feed, award or recap.

### 09 · Nightfall and the squad framework

Implement readiness, opting out, spectators, settings, chaos modifiers, host and conductor controls, timed and manual phases. Port Mafia role assignment, restricted voice, night actions, detective casebook, last wills, dawn, debate, voting, ghost actions and end conditions.

**Exit** — Replay scripted wins for both factions and a disconnected conductor. Inspect every role and spectator view on both transports. On night entry cameras stop and require fresh consent later.

### 10 · Secrets and deduction

Build Undercover, Secret Council and Vibe Dial. Port deck selection, word visibility, clue order, team approval, missions, the target dial and private reveals. Create accessible alternatives to dragging and hidden-card gestures.

**Exit** — Rejoin during a clue, a mission vote and a dial guess. Check the exact information available to every seat before and after each reveal. Replay scoring with a fixed clock and seeded test inputs.

### 11 · Comedy and friendship

Rebuild Who’s Lying?, Bad Answers Only, Friendship Test and Distract Me. Preserve distinct prompts, private submissions, reveal order, timers, scoring, friendship cards, exit handling and opt-outs. Keep ephemeral answers out of durable records.

**Exit** — Complete all four with a late spectator. Exercise tied votes, absent players and timed-out answers. Compare public results and private replies to the reference fixtures.

### 12 · Solo Arcade and Solo Corner

Restore Rage Room, Focus & Study Loft, Midnight Alibi, Desi Word Pulse, Read the Room and Fakeout Reflex. Implement the daily boundary in India time, local preferences, score sharing, soundscapes and return to an active call.

**Exit** — Complete each game from the public route and from inside a room. Check midnight rollover, backgrounding, muted play, one deliberate score post and uninterrupted voice.

### 13 · Party Night and awards

Connect all eligible activities to Chill, Chaos, Detective, Competitive and Surprise Me. Recreate three-round playlists, fresh opt-ins, minimums, skipping, standings, host recovery, awards, tied leaders, match recaps and share cards.

**Exit** — Finish a mixed night, abort another and restore prior host settings. Competitive scores count one point for participation and two more for a win. Skips score zero. No private booth result enters the gallery.

## Phase E · Make it yours

### 14 · Identity and persistent data

Bring back optional Google sign-in through Supabase, guest saves, profile cards, stats, match history, Avatar Studio, Flex Closet, My Corner, effects and sync conflict resolution. Implement storage adapters, schema upgrades, guest import receipts and a stable mapping for legacy cosmetic IDs.

**Exit** — Run migrations twice on disposable SQLite and PostgreSQL copies. Check permissions, two-device conflicts, 12 saved outfits, hidden stats, a failed sync and one-time import. Preserve a guest’s separate social memberships.

### 15 · Rewards and companions

Connect verified game results to XP, daily puzzles, achievements, cabinet, adoption, Pet Den, eight companions, lounge interactions, visibility, names and sharing. Add the final wardrobe, trophy and companion models. Audit ownership on the server.

**Exit** — Replaying a result grants rewards once. Switch devices and verify inventory, equipped items, hidden names and quiet mode. An unowned item cannot be equipped. Confirm the crowded room stays within the frame budget.

### 16 · Friends, houses and Wrapped

Restore friend codes, requests, private favourites, opt-in presence, house invites, ownership transfer, RSVPs, milestones, decorations, trophies and wall posts. Rebuild timed portrait consent and anonymous-by-default Wrapped.

**Exit** — Schedule and reschedule across time zones. Verify RSVP reset, invite rotation, the 24-post limit and revocation when a member leaves the photo location. A visitor with a room code gains no house membership. Inspect exported images for unwanted identifiers.

## Phase F · Release safely

### 17 · Operations and rehearsal

Restore developer feedback, admin verification, notifications, stats, support packs and credit claims. Keep payments disabled by default. Test Razorpay only in a sandbox. Finish install, offline retry, headers, terms and privacy review, readiness and protected operations metrics. Rehearse a restore and a private-room restart.

**Exit** — Duplicate payment callbacks grant once. A restart returns verified guests muted with cameras off and interrupted rounds closed. No private response is cached. Document backups, retention, monitoring, quota alerts and an exercised rollback.

### 18 · Staged release

Run the full [comparison suite](PARITY.md) on real devices and hosted staging. Test sustained calls with 1, 4, 8 and 15 participants, both media paths and server interruption. Rehearse data migration against an anonymized copy. Compare counts, balances, memberships and sampled inventories.

**Exit** — Meet the targets below, review exceptions and obtain a release decision. Open an invite-only cohort first. Route only new rooms to the new stack, keep existing rooms pinned, and drain them before switching defaults. On failures, stop new admissions, route new rooms back and reconcile staged writes from a journal before restoring data. Never silently rewind user progress.

## What counts as better

These are proposed acceptance targets. Record the original and new measurements side by side. No baseline or speedup has been measured yet.

| Measure | Proposed target | How to check |
| --- | --- | --- |
| Joining friends | At least 9 of 10 new testers enter unaided. Aim to halve median invite-to-seat time. | Same task on both builds, counterbalanced order, report permission time separately. |
| First screen | Mobile p75 LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Start with repeatable cold loads and interaction traces. Validate with field data during rollout. |
| 3D and voice | 95% of frames within 33 ms on the reference phone and 16.7 ms on desktop | Record five minutes with 15 seats, camera changes and speech. Recheck on battery and after warming up. |
| Connectivity | p95 seat recovery ≤ 3 s after network returns on a running server | 30 controlled drops per device. Track provider handoff separately. |
| Privacy | Zero wrong-recipient media frames, secret reveals or duplicated rewards | Compare recipient logs using synthetic IDs, inspect client snapshots and run negative permission cases. Any failure blocks release. |
| Accessibility | Complete join, mute, booth, vote and leave by keyboard and screen reader | Test at 320 CSS px, at 200% zoom, with motion disabled and without WebGL. Target WCAG 2.2 AA. |
| Visual identity | At least 8 of 10 returning players identify the main interactions without a tutorial | Compare unlabeled stills, then observe taps on phone. Record missed targets and preference between builds. |

For each sprint, attach a demo, repeatable tests, device results and known gaps to the change. Update the inventory with evidence. A mock result never closes a live-service check.
