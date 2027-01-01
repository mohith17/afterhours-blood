# The monsoon house

[Overview](../README.md) · [Sprint plan](ROADMAP.md) · [Feature inventory](PARITY.md)

**Concept brief · [First cup exported](../public/cup.glb) · Full room and cast pending**

Imagine a hand-built model of a rooftop apartment just after the rain. The parapet is dark green terrazzo, the cushions are quilted cotton and the city lights show up twice, once in the windows and once in little pools on the roof. From across the room, you can spot a friend’s seat by the small reading lamp glowing beside it. Up close, Mochi is pawing at a loose thread.

Keep the common rituals of the original site — gathering on sofas, passing snacks, talking privately, choosing games and looking after the cat. Give every object a fresh silhouette, surface and physical response. The reference tree contains illustrations and code-drawn scenes. Build the geometry from scratch without tracing those illustrations or projecting them onto flat planes.

## First camera and interaction

Start with a three-quarter view from above the stairwell. Leave the bottom quarter free for the call controls. A curved bench frames the left edge, the three-cup table fills the centre, and a lit doorway on the right leads to booths. A steel tiffin and a drying umbrella give the roof a sense of scale. Never move the camera just because another person joins.

| Moment | What moves | What stays legible without motion |
| --- | --- | --- |
| An invite opens | A paper ticket unfolds into the room name. | Join, display name and listen-only controls appear immediately. |
| A guest sits | A cushion compresses and a lamp turns toward them. | Occupant name, seat number and available seats. |
| Someone speaks | The woven shade brightens softly. | Speaker icon and name in the voice strip. |
| A cup is selected | A hand pauses, then withdraws. The public camera stays fixed. | The chooser receives private confirmation. Everyone else sees the same waiting state. |
| The round ends | The saucers rotate to reveal their undersides. | Text announces the outcome, score and rematch. |

Use indigo **#191B35** for distant structures, wet teal **#286662** for the roof, marigold **#FFBD57** for actionable lights, coral **#EE705A** for accents and warm paper **#FFF2D8** for labels. Test contrast against opaque backplates. Pair colour with an icon, shape or text. Keep Midnight as the default and preserve Pastel, Burgundy, Emerald, Cyber Dusk and Obsidian Gold through lighting and interface tokens.

## Eight destinations

| Place | Original centrepiece to model | Interaction and cue |
| --- | --- | --- |
| Lounge | A crescent cane sofa built around a rotating snack tray | Sit, send a snack, see the speaking lamp |
| Arcade | A fold-out mechanical game cabinet with illustrated ticket reels | Choose a duel or squad game by pulling a ticket |
| Cinema | A stitched sailcloth screen with a brass twin-reel projector | Open the synchronized player and see the queue |
| Kitchen | A chai cart with a dented kettle and stacked steel cups | Share a treat while steam curls toward a ceiling fan |
| Rooftop | A water-tank observatory with rain chains and a hinged skylight | Change the sky or pet the cat under the tank |
| Pet Park | A pocket garden of terracotta pipes and broad rain leaves | Play with Mochi and greet visible companions |
| Study | A roll-top desk with a flip clock and tiny green lamp | Start a personal focus timer |
| Karaoke | A scalloped fabric stage with a ribbon microphone | Step into a local spotlight while retaining existing mic permissions |

Keep the host’s six venue choices independent of where each person walks. Build a roof, sunken living room, camp lantern circle, beach pavilion, blanket den and late-night café as alternate gathering sets. Reuse modular furniture, trim and lighting rigs. Weather, clear-sky time, local effects and themed backgrounds can change without loading a second house.

## Cast and props

- **Guests.** Sculpt jointed figures with carved wooden faces, soft fabric torsos and chunky shoes. Build attachment points for hair, headwear, face details and outfits. Use one rig for idle, walk, sit, sleep, dance, wave, hug, high five, fist bump, throw and toy interactions. Test seated hands and paired actions from all camera angles. Map the 16 classic looks and custom combinations to new pieces.
- **Mochi.** Make a round, short-legged calico with a dark comma-shaped tail and one folded ear. Give the tail a separate chain and the paws clear contact points. Block out the laser, yarn, box, feather, roll and pounce sequences, plus treats, naps, a quilt and sofa perches. Retain the quiet mode and local sound controls.
- **Companions.** Mini Mochi is a pocket kitten with a bell. Biscuit has floppy ears, Pingu a stitched bib, Professor oversized leaf-shaped brows, Loki a brush tail, Boo a rippled hem, Chintu springy feet and Ember translucent wing tips. Make hidden, unnamed and quiet states testable independently.
- **Personal space.** Build modular wall pins, curtains, plaques, trophy stands and My Corner decorations. Render share images from safe avatar and prop data only. Keep names and private information out of model textures and metadata.

| Game family | Proposed model set |
| --- | --- |
| Poison Cup | Three identical fluted porcelain cups with brass foot rings. Keep the reveal stamp hidden until resolution. |
| Other duels | Mind Meld uses two type wheels, Fuse Rush a pressure gauge, Infinity X/O a sliding tile tray and Radar Strike a submerged light table. |
| Nightfall | A miniature city folds open between night and dawn. Make four role tokens — a signet, medicine case, folding lens and house key. |
| Undercover, Secret Council, Vibe Dial | A rotary clue carousel, a circular council table with mission seals, and a glass radio tuner. |
| Who’s Lying?, Bad Answers Only, Friendship Test, Distract Me | A witness lamp, a receipt printer, a linked charm press and a spring-loaded desk bell. |
| Solo | Breakable practice objects, a focus clock, an evidence drawer, letter blocks, a suspect lineup and a reflex shutter. |

## How models reach the browser

1. Sketch three silhouettes per hero object. Compare them at 64 px and in a 360 px wide room. Review the shape and purpose before surfacing.
2. Author parametric meshes and materials in Bloodshot. Standardize metres, Y-up orientation, floor origin and named interaction anchors. Keep a source recipe, seed and toolchain version per asset.
3. Produce a high-detail still, mobile and desktop GLBs, a low-detail variant and an accessible action description. Bake complex shaders into standard maps. Test the exported scene in the chosen browser renderer beside its reference still.
4. Check missing textures, invalid geometry, bounding boxes, joints, scale, texture memory, animation loops and chair contact. Validate filenames and metadata for secret state. Generate a manifest with sizes, hashes, fallback IDs and credits.
5. Load a poster first and fetch only the current room. Instance shared objects. Unload unused GPU resources on room changes. With reduced motion, use deliberate still poses. With graphics disabled, expose the same actions as semantic controls.

**Starting budgets for the first prototype** — Keep the roof and its furniture under 2 MiB transferred, the shared avatar kit under 1 MiB, and each additional prop under 150 KiB. Aim for at most 120,000 visible triangles and 80 draw calls in the full mobile view. Measure with 15 guests and pets present. Adjust detail levels from the [device results](ROADMAP.md#what-counts-as-better).

**Review order** — Cup and poster in Sprint 1, first occupied roof in 4, playable table in 5, rooms and cast in 6, boards in 8–13, wardrobe and companions in 14–15, keepsakes in 16. A model is complete when it works in the actual room and has a usable fallback.
