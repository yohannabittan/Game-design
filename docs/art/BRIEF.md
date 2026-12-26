# Art pass brief (the artist's card)

You are an art session: a separate cloud session opened by the orchestrator to make one pack of image assets for the game library. This file is your whole handoff. Read it, then `CLAUDE.md`, then the pack you were given. The team and its other roles are in `docs/team.md`.

## The designer

The designer doesn't code. They play the games on a phone from a home-screen icon, offline. They pick; you propose. Show options before anything is wired in.

Read "What every teammate should know" in `docs/team.md` first: the goal, the designer's taste in their own words, and what has gone wrong before. For art, the two tests that matter most are theirs: **"one piece or two?"** (a limb or a weapon must read as a single thing) and **"worn, or stuck on?"** (gear is painted onto the part it sits on, near side only, never as a separate hollow object).

## First checks (do these before anything else)

1. **The image key is a network secret on this environment:** the proxy adds it to requests to `api.openai.com`. There is no key in your environment variables, and you send no Authorization header yourself. Confirm it works with `curl -sS -o /dev/null -w "%{http_code}\n" https://api.openai.com/v1/models`, which should print 200. If it doesn't, say so and stop; the designer fixes it in the environment's settings.
2. **Never print, log, echo, commit or write a key to any file,** and never ask for one in chat.
3. **Pillow:** the default `python3` may import a broken PIL; `/usr/bin/python3.13 -I` with Pillow and numpy works (checked 2026-11-28), as does ImageMagick `convert` and a headless browser canvas.
4. Keep your own work lean: small scripts, no long loops.
5. **If anything in this brief is wrong or out of date,** say so in your handoff, under "The brief". The orchestrator fixes the brief.

## Rules (from ADR-0015, summarised)

- **One style anchor per game:** `docs/games/<slug>/style.md`. Every prompt is the anchor verbatim, then the subject, then the technical spec. Nothing else.
- **Ledger:** append every generation to `docs/assets-ledger.md` (date, game, subject, size, quality, cost estimate, kept or discarded, path, the full prompt). Stop when the ledger reaches the budget below.
- **Budget: US$150 total** on the OpenAI account (first pass $15, raised to $25, then to $40 on 2026-10-03, doubled to $80 by the designer on 2026-10-14, raised to $120 by the designer on 2026-11-30: "Raise the art cap to 120", and to $150 on 2026-12-17 for the theatre night), unless the designer raises it again. The provider cap was $50 at the last note: past $50 a generation fails until the designer raises the cap in the OpenAI billing settings, so check before a pack that would cross it.
- **Images are for things you look at, never for things you play with.** Titles, portraits, backdrops, icons, medals, menu art: yes. Anything moving, hit-tested or physics-driven (the mochi in flight, targets, planets, jellies, items on the X-ray belt): no, those stay procedural canvas (their drawn shape is their hitbox, design principle 14).
- **Technical:** sprites are transparent PNG (or WebP), backgrounds opaque; size each to its on-screen use at 3x phone density, no larger; a game's `assets/` folder stays under 1.5 MB; nothing private or copyrighted in prompts (the repo is a public website). Recoil uses parody names only, no real film titles, actors or logos.
- **Do not edit any `games/<slug>/src/game.js`.** Wiring images into a game is a build layer the orchestrator dispatches (prompt `prompts/05-art.md`, which allows `games/<slug>/assets/` and the `sw.js` cache list). Your job ends at chosen files in the repo plus the ledger.

## What to make first (two packs)

### Pack 1: Recoil "Backlot 88" movie-prop guns

Anchor: `docs/games/recoil/style.md`. Context: `docs/games/recoil/prd-v0.6.md` (the guns and their parody names). One side-view gun per prop, transparent background, facing right, about 512 px wide, matching the procedural silhouettes' proportions:

| File | Gun | Look |
| --- | --- | --- |
| `gun-buddy-cop.png` | Buddy-Cop 9mm | a classic black service pistol |
| `gun-pulse-rifle.png` | Pulse Rifle | a chunky sci-fi rifle with a big ammo counter |
| `gun-spin-lever.png` | Spin-Lever Shotgun | a lever-action shotgun with a big loop lever |
| `gun-assassins-scope.png` | Assassin's Scope | a long marksman rifle with a scope |
| `gun-one-man-army.png` | One-Man Army SMG | a compact submachine gun |
| `gun-make-my-day.png` | Make-My-Day .44 | a long-barrelled revolver |

Plus `title-backlot88.png`: the studio-logo title card "RECOIL, a Backlot 88 production" (about 1024 x 384, transparent).

### Pack 2: Ink title

Anchor: `docs/games/ink/style.md`. Context: `docs/games/ink/prd-v0.6.md` line on the title. `title-ink.png`: the word INK as an ornate tattoo-script logo (blackletter meets calligraphy, flourishes, a banner or swallow or rose allowed), transparent, about 1024 x 512, plus a half-size copy.

### Pack 3: Checkpoint X-ray items (added 2026-10-03)

Anchor: `docs/games/checkpoint/style.md` (anchor v0.2, the material-coloured scanner look; the designer decided the belt items become images with generous rectangle hitboxes, because the skill is recognition, not precise tapping). These are an exception to "never for things you play with": the game hit-tests a rectangle around each image, and the wiring build handles fairness.

- One item per image, top-down, centred, filling about 80 percent of a square canvas, **transparent background**; 1024 x 1024 generation, saved down to **256 x 256** (the game draws them at about 40 to 90 px).
- Each must read as its object at a glance at 64 px in X-ray colours: test by shrinking it in the contact sheet. The silhouette tell matters most: a gun's grip, trigger guard and barrel; a blade's point; a lighter's hood and flint wheel; scissors' two finger rings.
- **Two options each** at medium quality (about 56 items, about US$7), on contact sheets of 14 to 16 items each, labelled by file name, each option also shown at 64 px.
- Files `item-<name>.png` with the names below (spaces become hyphens).

Belt contraband (15): knife, scissors, gun, lighter, large liquid, batteries, fireworks, taser, hammer, box cutter, explosives, brass knuckles, toy gun, snow globe, multi-tool.

Belt harmless (31): shirt, shoes, phone, laptop, headphones, book, toothbrush, charger, small liquid, sunglasses, hairdryer, pen, umbrella, camera, wallet, keys, toy, water bottle, belt, snacks, perfume, fork, knitting needles, power bank, tablet, banana, stapler, cable, usb stick, mug, tape measure.

Body scan only (10, drawn on the scanned silhouette, same look, 128 x 128 is enough): hair clip, glasses, earrings, wristwatch, ring, underwire, belt buckle, zipper, coins, knee brace. (Body contraband reuses the belt images: gun, knife, taser, brass knuckles, lighter; the blade in a boot reuses box cutter.)

Ledger and process as above; keep within the remaining budget. Final picks go to `docs/art/final/checkpoint/`.

### Pack 4: home-screen icons, all five games (added 2026-10-03)

One app icon per game, each from its own game's anchor: `icon-<slug>.png` for gravity-golf, ink, recoil, launch and checkpoint, into `docs/art/final/<slug>/`. **Opaque, square, 1024 x 1024**, no transparency (iOS fills transparency with black), no text, one bold central subject that reads at 60 px, nothing important within 10 percent of the edge (iOS rounds the corners). Subjects: Gravity Golf a glowing golf ball curving round a small planet; Ink a tattoo machine with a drop of ink; Recoil the Buddy-Cop pistol in its Backlot 88 neon (use the picked gun as reference); Launch the orange mochi mid-flight with a little fizz trail; Checkpoint a bag in X-ray colours with a red scan line. Two options each; show them on one sheet at 1024 and at 60 px.

### Pack 5: Launch characters and machine (added 2026-10-03)

Anchor: `docs/games/launch/style.md`. Context: `docs/games/launch/prd-v0.2.md` section E (the story) and `prd-v0.3.md` section A (the Mochi Maker 3000). Transparent backgrounds, into `docs/art/final/launch/`:

| File | Subject | Size |
| --- | --- | --- |
| `mochi-happy.png`, `mochi-determined.png`, `mochi-dizzy.png`, `mochi-love.png` | Mochi, the round apricot-orange mochi hero, small face, four expressions (cheerful; determined, ready to launch; dizzy after a crash, little stars; heart eyes) | 512 x 512 |
| `daifuku.png`, `daifuku-wave.png` | Daifuku, his love: a soft pink strawberry daifuku with a little strawberry peeking from the top, sweet face, waiting and waving | 512 x 512 |
| `mochi-maker.png` | The Mochi Maker 3000: a steampunk brass machine with pistons, a chimney, five bulbs, a pressure gauge and a barrel, cheerful, side view | 1024 x 768 |

Keep the same character across every Mochi image (shape, colour, face): generate one first, then use it as the reference image for the rest. Two options each.

### Pack 6: Gravity Golf title and badge medals (added 2026-10-03)

Anchor: `docs/games/gravity-golf/style.md`. Transparent backgrounds, into `docs/art/final/gravity-golf/`:

- `title-gravity-golf.png` (about 1024 x 400): the words GRAVITY GOLF as a space-themed logo (a golf ball as one O, an orbit ring through the letters). The anchor says no text: for this one asset, text is the subject; keep everything else per the anchor.
- 11 badge medals, `medal-<id>.png`, 256 x 256, round, a symbol for the badge in the middle and the rim coloured by tier (0 meteorite rock grey #a8a29e, 1 moon silver-blue #c9d6ea, 2 planet purple #a855f7, 3 star gold #fde047), no text:

| id | Name | Tier | Symbol idea |
| --- | --- | --- | --- |
| first-orbit | First Orbit | 0 | a ball tracing one orbit round a planet |
| banker | Banker | 0 | a ball banking off a wall |
| slingshot | Slingshot | 1 | a ball whipping round a planet |
| touchdown | Touchdown | 1 | a ball landing on a planet's top |
| untouched | Untouched | 1 | a sun with a ball passing clear |
| binary-star | Binary Star | 2 | two suns side by side |
| clockwork | Clockwork | 2 | a moon on its orbit like a clock hand |
| never-landed | Never Landed | 2 | a ball in flight above a row of planets |
| eclipse | Eclipse | 3 | a moon crossing a sun |
| perfect-run | Perfect Run | 3 | three stars over a cup flag |
| under-par | Under Par | 3 | a cup flag with a downward arrow |

Medals in one style and frame (generate one, use it as the reference for the rest). Two options each.

### Pack 7: Recoil gun skins (added 2026-10-03)

Anchor: `docs/games/recoil/style.md`, the play-object look (no showpiece sentence). The designer wants the gun in play, and every skin, to be the picture. So each skin is the **same gun as its picked standard picture, repainted**: same pose, outline, proportions and size, facing right, transparent background, about 512 px wide. Use the standard picture in `docs/art/final/recoil/gun-<gun>.png` as the reference image for every skin of that gun, so the silhouette matches exactly. The game recoils and rotates the picture, so nothing may stick out past the standard outline.

Files are `gun-<gun>-<skin>.png` into `docs/art/final/recoil/`. Two options each, on one contact sheet. The hex values are the game's own palette for that skin (steel / dark steel / accent):

| Gun file | Skin | Look | Colours |
| --- | --- | --- | --- |
| gun-buddy-cop | nickel | polished nickel with an engraved brass plate on the grip | #cfd4da / #8a929c / #d6a23a |
| gun-buddy-cop | blackout | matte black-grey, a black band across the slide | #7d828a / #5a5651 / #15120f |
| gun-buddy-cop | gold | gold-plated, two bright pale-gold stripes | #e3b53d / #a8781c / #fff1b8 |
| gun-pulse-rifle | desert | sand tan, tape wrapped round the forend | #c2a374 / #7d6641 / #ecdcae |
| gun-pulse-rifle | arctic | white-grey, one steel-blue stripe along the body | #e2e8f0 / #94a3b8 / #4a6fa5 |
| gun-spin-lever | walnut | walnut wood stock and forend, an engraved gold plate | wood #7a4a2a / accent #d6a23a |
| gun-spin-lever | tactical | olive drab, a dark stripe on the barrel and a dark pump band | #8c9668 / #59603f / #1f2416 |
| gun-assassins-scope | carbon | dark grey with carbon-fibre weave lines on the receiver | #858c93 / #565c63 / #1a1d22 |
| gun-assassins-scope | bronze | warm bronze, an engraved plate on the receiver | #b8834a / #7a542c / #e8c48a |
| gun-assassins-scope | ghost | pale ghost-white, a soft lavender engraved plate on the stock | #eceef2 / #aeb7c4 / #b9a6e6 |
| gun-one-man-army | brass | brass finish, two bright lines on the receiver | #d9b25a / #8a5d16 / #fff1b8 |
| gun-one-man-army | hazard | cream with black warning bars | #e7e0cf / #6b6458 / #1a1512 |
| gun-make-my-day | ivory | steel with an ivory grip and cylinder, a gold band | #c9cdd3 / ivory #e6dcc4 / #c08a2c |
| gun-make-my-day | frost | pale icy steel, a blue rib along the barrel | #dbe7f7 / #8ea6c8 / #3f6396 |

That is 14 skins and 28 generations, about US$3 to 4 at medium. The skins must read apart from each other and from the standard gun at 64 px; show each option at 64 px on the sheet too. When the designer picks, the finals go in `docs/art/final/recoil/`, and the orchestrator wires them, together with using the picture for the gun in play.

### Pack 8: Recoil prop master (added 2026-10-03)

Anchor: `docs/games/recoil/style.md`, plus its showpiece sentence: he is seen large and never played with. Context: `docs/games/recoil/prd-v0.6.md` B (the Prop Room) and I.

The Prop Room's shopkeeper is the studio's prop master, an original character: a gruff, friendly 1980s backlot veteran in his fifties. He has a tweed flat cap, round glasses, a big moustache, rolled shirtsleeves, a canvas apron with a pencil and a tape measure in the pocket, and a clipboard. He is lit by the neon pink and teal of the set.

He must not resemble any real actor or film character; the repo is a public website. He is shown waist-up, facing slightly right toward the guns, and cut off at the waist, because the game draws the counter in front of him. Transparent background, 512 x 768. Into `docs/art/final/recoil/`:

| File | Pose |
| --- | --- |
| `prop-master.png` | resting: one hand on the counter edge, the other holding the clipboard, a half smile |
| `prop-master-sold.png` | a purchase: a thumbs-up and a big grin, the clipboard tucked under his arm |

Generate the resting pose first, then use it as the reference image for the second, so he is the same man. Two options each, about US$0.50.

### Pack 9: Recoil director and premiere posters (added 2026-10-05)

Anchor: `docs/games/recoil/style.md`; cast and tone: `docs/games/recoil/world.md`; spec: `docs/games/recoil/prd-v0.7.md` C, E and E2.

- **Director "Big Lou" Marlowe**: an original, loud, kind-hearted 1980s movie director in his fifties, big build, baseball cap, sunglasses pushed up on the forehead, rolled shirtsleeves, a red megaphone. He must not resemble any real director or actor. Waist-up, facing slightly left, transparent background, 512 x 768, neon pink and teal rim light as in Pack 8. Generate `director.png` first (shouting into the megaphone, one arm out), then use it as the reference for `director-approve.png` (megaphone lowered, a big grin and a thumbs-up), so he is the same man. Two options each.
- **Six posters**, 512 x 768, a painted 1980s action-poster look, **no text at all** (the game draws the titles; generated text misspells). One scene each, in the genre joke of its title: `poster-accuracy.png` (Screen Test: The Movie: a lone figure in a spotlight on a soundstage, targets behind), `poster-speed.png` (High Noon-ish: a western street of plywood flats at sunset, a clock tower), `poster-skeet.png` (Saucers Over Burbank: flying saucers that are clearly clay pigeons over a backlot town), `poster-boss.png` (Rubber Suit Rampage: a giant monster that is obviously a man in a rubber suit, crushing a cardboard city), `poster-zombies.png` (Night of the Extras: shambling zombie extras in visible make-up under a full moon, a boom mic in the corner), `poster-endless.png` (The Overnight Shoot: a tired crew under night lights, coffee cups, dawn breaking). The hero is always a silhouette or seen from behind, never a face that could be a real actor. Two options each.

About US$2 to 3. Into `docs/art/final/recoil/`.

### Pack 10: Checkpoint supervisor and plane (added 2026-10-05)

Anchor: `docs/games/checkpoint/style.md`; cast: `docs/games/checkpoint/world.md`; spec: `docs/games/checkpoint/prd-v0.3.md`.

- **Supervisor Pat Okoye**: an original airport security supervisor in her forties, calm and dry, navy uniform shirt with epaulettes, a lanyard with an ID card, reading glasses on a cord, a clipboard and a paper coffee cup. Waist-up, facing slightly right, transparent background, 512 x 768, in the game's flat clean style. `supervisor.png` (briefing: clipboard up, a small knowing smile) first, then `supervisor-proud.png` (arms folded, a warm proud smile) from it as reference. Two options each.
- **The plane**: `plane.png`, a friendly generic twin-engine passenger jet in side view facing right, no airline name, logo or text, a white body with one soft colour stripe, transparent background, 1024 x 384. Two options.

About US$1. Into `docs/art/final/checkpoint/`.

### Pack 11: Ink clients and Rita (added 2026-10-05)

Anchor: `docs/games/ink/style.md`; cast: `docs/games/ink/world.md`; spec: `docs/games/ink/prd-v0.7.md` B to E. **This pack carries the reveal**: the game draws the player's own tattoo onto each portrait, so every image needs a **clear, bare, evenly lit patch of skin, facing the viewer, about a third of the image wide**, on the client's body part, with no tattoo, jewellery, hair or clothing over it.

Six original clients, adults, warm painted look, plain warm-lamp background (not transparent; the reveal fills the card), 768 x 1024, each in three expressions: **happy** (delighted, looking at the patch), **neutral** (polite, unsure), **sad** (disappointed, not angry). Generate happy first and use it as the reference for the other two, so each client is the same person in the same pose; only the face changes.

| Files | Client | Framing that shows the skin patch |
| --- | --- | --- |
| `client-bram-{happy,neutral,sad}.png` | Bram, a weathered sailor in his sixties, knit cap, beard | seated, inner forearm turned up toward the viewer across the lower third |
| `client-theo-{happy,neutral,sad}.png` | Theo, a chef in his thirties, chef's whites with the sleeve rolled | standing, forearm raised and turned out, inner forearm bare |
| `client-june-{happy,neutral,sad}.png` | June, a grandmother around seventy, short silver curls, cardigan slipped off one shoulder | three-quarter back view, looking over the bare shoulder |
| `client-ola-{happy,neutral,sad}.png` | Ola, a bride in her late twenties, a simple off-shoulder top (not a wedding dress) | three-quarter view, bare shoulder and upper arm toward the viewer |
| `client-mina-{happy,neutral,sad}.png` | Mina, a runner in her thirties, running shorts, trainers | seated on the chair, one leg forward, the calf turned to the viewer |
| `client-kai-{happy,neutral,sad}.png` | Kai, a musician in their twenties, headphones round the neck | seen from behind, sitting backwards on the chair, bare upper back, face turned to look over the shoulder |

Plus **Rita**, `rita.png`: the Lucky Needle's owner, an original tattooist in her sixties, silver undercut, reading glasses, arms of faded traditional flash tattoos, a leather apron, arms folded, a proud half smile; waist-up, 512 x 768, transparent background.

Diverse, real-looking people of different builds; no celebrity likeness. One option each for the neutral and sad (from the happy reference), two options for each happy and for Rita. About US$4 to 5. Into `docs/art/final/ink/`. In the handoff, list for each client the skin patch's rectangle in pixels (x, y, w, h) as you see it; the builder measures it again.

### Pack 12: Gravity Golf Mission Control (added 2026-10-05)

Anchor: `docs/games/gravity-golf/style.md`; cast: `docs/games/gravity-golf/world.md`; spec: `docs/games/gravity-golf/prd-v0.11.md`.

- **Dr Sam Ito**, Mission Control: an original, friendly space scientist in their thirties, a headset with a mic, a mission patch on a fleece jacket, a mug with a little planet on it, glowing blue screens of star charts behind. Head and shoulders, 512 x 512, in a round-cornered "video call" frame, deep blue and violet palette. `mission-control.png` (warm smile, leaning to the mic) first, then `mission-control-wow.png` (eyes wide, a hand on the headset, amazed) from it as reference. Two options each.

About US$0.50 to 1. Into `docs/art/final/gravity-golf/`.

### Pack 13: Launch love story (added 2026-10-05)

Anchor: the Pack 5 finals in `docs/art/final/launch/` (same chunky outline, same faces) and `docs/games/launch/style.md`; spec: `docs/games/launch/prd-v0.6.md` D and E. Use the Pack 5 Daifuku and Mochi images as reference images so they are the same characters.

- `daifuku-window.png`: Daifuku sitting on a windowsill of a cosy cottage, a teacup and a strawberry beside, looking out hopefully, a soft pink sky; the window frame visible around. 768 x 768, transparent outside the window frame.
- `mochi-ring.png`: Mochi blushing, eyes shining, holding up in front of him a shimmering pink soda bubble shaped like a ring (with a tiny sparkle), as if proposing. 512 x 512, transparent background.

Two options each, about US$0.50 to 1. Into `docs/art/final/launch/`.

### Pack 14: Gravity Golf, Sam worried (added 2026-10-07)

Spec: `docs/games/gravity-golf/prd-v0.11.md` C2. Use `docs/art/final/gravity-golf/mission-control.png` as the reference image so Sam is the same person in the same frame.
- `mission-control-worried.png`: Sam on the same video call, but the room dimmer and the screens behind showing a red "BUDGET REVIEW" glow (no readable text needed), Sam's brow worried, holding the mug with both hands, still kind. 512 x 512, same frame. Two options, about US$0.30.

### Pack 15: Arena, the arenas and a fighter pilot (added 2026-10-15)

Anchor: `docs/games/arena/style.md`; cast and places: `docs/games/arena/world.md`; rules for fighter art: `docs/adr/0021-cutout-fighter-art.md`. The designer: "the arenas should have art instead of stick men". Write `docs/art/candidates/arena/candidates.json` (ADR-0020) so options can be picked in the game.

**A. Four backdrops** (opaque, 1536 x 768, landscape, behind the sand; the middle band where the fighters stand stays soft and low in contrast; no people in the foreground):

| File | Arena | Look |
| --- | --- | --- |
| `arena-pit.png` | The Pit, Capua | a small rough provincial ring: a wooden fence, packed sand, a few rows of rough wooden stands, banners of cloth, late afternoon |
| `arena-city.png` | The City arena, Pompeii | a stone amphitheatre: arches, colourful painted banners, Vesuvius faint in the distance |
| `arena-colosseum.png` | The Colosseum, Rome | the vast Colosseum interior: tiers of arches, the canvas awning overhead, a crowd as soft shapes, golden light |
| `arena-grand.png` | The Grand Games, Rome | the Colosseum dressed for the Emperor: gold and purple hangings, the imperial box at the top centre, rose petals in the air |

**B. The fighter pilot: one cut-out kit** (transparent PNG; each part a separate image, in side view facing right, the same lighting and scale across all parts, painted to fill a plain rectangle-ish silhouette with rounded joint ends so the parts overlap cleanly when rotated; no armour painted on the body):

| File | Part | Size |
| --- | --- | --- |
| `kit-base-head.png` | the head, bare, short dark hair, a determined face in profile | 256 x 256 |
| `kit-base-torso.png` | the torso from neck to hips, bare-chested with a leather belt and a simple cloth kilt hanging from it | 384 x 512 |
| `kit-base-upperarm.png` | the upper arm, shoulder end at the top | 160 x 320 |
| `kit-base-forearm.png` | the forearm with the hand gripping (a fist with a hole for a hilt), elbow end at the top | 160 x 320 |
| `kit-base-thigh.png` | the thigh, hip end at the top | 192 x 352 |
| `kit-base-shin.png` | the shin with a sandalled foot pointing right, knee end at the top | 192 x 384 |
| `kit-helmet-gallic.png` | a bronze gladiator helmet with a crest, to sit over the head | 256 x 256 |
| `kit-shield-round.png` | a round bronze-rimmed wooden shield, face-on | 320 x 320 |

Make the kit from one first image (the torso) as the reference for the rest. Make two options for the backdrops and one for each kit part (a kit is a set; swap the whole set if it doesn't hang together). About $3 to $4. Put everything into `docs/art/final/arena/`, and the second backdrop options as `-alt` files. In the handoff, list each part's joint points in pixels (for example the shoulder and elbow centres on the upper arm), so the builder can pin them to the rig.

### Pack 17: Arena, the faces (added 2026-10-18)

Anchor: `docs/games/arena/style.md`; cast and lines: `docs/games/arena/world.md`; spec: `docs/games/arena/prd-v0.3.md`, "Step 6". The designer: "It needs more art." Portraits are not hit-tested, so they follow ADR-0015 as is. Add them to `docs/art/candidates/arena/candidates.json` with Pack 15.

Portraits, 768 x 1024, chest up, three-quarter view facing left (toward the player, who stands on the left), a plain warm sand-coloured background with a soft vignette, no text:

| File | Who | Look |
| --- | --- | --- |
| `brutus.png` | Old Brutus, the lanista and your trainer | a grizzled ex-gladiator in his sixties, broken nose, cropped grey beard, a scarred forearm across his chest, a plain wool tunic; gruff and dry |
| `brutus-proud.png` | Old Brutus, proud | the same man, a rare half-smile he is trying to hide |
| `champ-marcus.png` | Marcus the Red | a red-haired murmillo, crested bronze helmet under his arm, mocking grin |
| `champ-aurelius.png` | Aurelius the Golden | a handsome vain champion, gilded armour, golden laurel, smug |
| `champ-flamma.png` | Flamma the Unbroken | a scarred veteran, many old wounds, calm and dangerous |
| `champ-varro.png` | Varro of Capua | a huge local hero, shaved head, thick neck, heavy plate, confident |
| `champ-twins.png` | Castor and Pollux, the Twins | two identical young men side by side, matching blue-trimmed armour, one smiling, one serious |
| `champ-hermes.png` | Hermes the Swift | a lean wiry runner, winged motif on a light helmet, a sly look |
| `champ-carpophorus.png` | Carpophorus the Beastmaster | a broad bearded beast handler in leather, a lion's head beside him at his hip, its mane in frame |
| `champ-mevia.png` | Mevia the Huntress | a fierce woman hunter, braided hair, a net over one shoulder and a spear |
| `champ-aquila.png` | Aquila, the Emperor's Blade | a tall immaculate champion in polished steel and a purple cloak, an eagle on the breastplate, cold |
| `emperor.png` | the Emperor, in the imperial box | an older emperor in purple and gold with a laurel wreath, seated, one hand raised with the thumb hidden, unreadable |

Generate `brutus.png` first and use it as the reference for `brutus-proud`. Make two options for Brutus, Marcus, Castor and Pollux and the Emperor, and one for each of the others. That is 16 images, about US$3 to 4. Finals go into `docs/art/final/arena/`.

### Pack 18: Arena, the muscle tiers (added 2026-10-18)

Spec: `docs/games/arena/prd-v0.3.md`, "Step 6 addition: Strength shows in the muscles". The designer wants a fighter's Strength to show in the art: lean, average or muscular.

Use the delivered kit parts (`docs/art/candidates/arena/kit-base-*-A.png`, the muscular tier) as the reference for each image. Each new part must keep exactly the same canvas size, pose, outline weight, lighting, skin tone and joint positions as its muscular reference, so it swaps in place on the rig. Only the muscle changes:
- **lean:** wiry and thin, little muscle definition, a narrower silhouette inside the same joint ends;
- **avg:** fit and ordinary, light definition.

| Files | Part |
| --- | --- |
| `kit-base-torso-lean.png`, `kit-base-torso-avg.png` | the torso, with the same belt and kilt |
| `kit-base-upperarm-lean.png`, `kit-base-upperarm-avg.png` | the upper arm |
| `kit-base-forearm-lean.png`, `kit-base-forearm-avg.png` | the forearm, with the same bracer and fist |
| `kit-base-thigh-lean.png`, `kit-base-thigh-avg.png` | the thigh, with the same kilt edge |
| `kit-base-shin-lean.png`, `kit-base-shin-avg.png` | the shin, with the same sandal |

That is 10 images, one option each (the reference keeps them consistent), about US$2. Add them to `docs/art/candidates/arena/candidates.json` as their own assets, with `-A` files as before, and add a row to `sheet-kit.png` (or a new `sheet-kit-tiers.png`) showing lean, avg and muscular side by side for each part.

### Pack 19: Arena, the beasts and the gear (added 2026-10-18)

Anchor: `docs/games/arena/style.md`; rules: `docs/adr/0021-cutout-fighter-art.md` (accepted 2026-10-18); spec: `docs/games/arena/prd-v0.3.md`, "Step 6b". The designer, on the pilot: "It looks like there's still some art missing, like sometimes you show the stick man." Use the delivered kit (`docs/art/candidates/arena/kit-*-A.png`) as the style and scale reference. Every part is a transparent PNG, side view facing right, with the same lighting and outline weight. Add every asset to `docs/art/candidates/arena/candidates.json`, and make one contact sheet, `sheet-beasts-gear.png`.

**A. The two beasts, cut-out kits** (each part separate, rounded joint ends so parts overlap when rotated; no blood):

| Files | Part | Size |
| --- | --- | --- |
| `beast-lion-body.png`, `beast-bear-body.png` | the body from shoulders to rump, no legs, no head (the lion's tail separate) | 640 x 384 |
| `beast-lion-head.png` (with the mane), `beast-bear-head.png` | the head in profile, neck end at the left | 320 x 320 |
| `beast-lion-upperleg.png`, `beast-bear-upperleg.png` | an upper leg, body end at the top | 160 x 288 |
| `beast-lion-lowerleg.png`, `beast-bear-lowerleg.png` | a lower leg with the paw pointing right, knee end at the top | 160 x 288 |
| `beast-lion-tail.png` | the lion's tail with its tuft, root end at the left | 320 x 160 |

**B. Gear, to be drawn over the kit:**

| Files | Piece | Size |
| --- | --- | --- |
| `kit-helmet-murmillo.png` | a broad-brimmed bronze helmet with a fish crest and a grille visor | 256 x 256 |
| `kit-helmet-thraex.png` | a Thracian helmet with a griffin crest and a tall plume | 256 x 256 |
| `kit-helmet-secutor.png` | a smooth round egg-shaped helmet with two small eye holes | 256 x 256 |
| `kit-galerus.png` | a retiarius's tall shoulder guard, worn on the left shoulder | 192 x 256 |
| `kit-shield-scutum.png` | a tall curved rectangular shield, red with a bronze boss, side-on | 224 x 448 |
| `kit-shield-parma.png` | a small round buckler, face-on | 224 x 224 |
| `kit-plate-chest.png` | a bronze chest plate to sit over the torso | 320 x 320 |
| `kit-plate-manica.png` | a segmented arm guard (manica) over a forearm | 160 x 320 |
| `kit-plate-greave.png` | a tall bronze greave over a shin | 192 x 384 |
| `kit-wrap-trousers.png` | padded cloth leg wraps over a thigh, for the gladiator types who wear them | 192 x 352 |

That is 19 images, one option each, using the kit as the reference, about US$5 to 6. Put them in `docs/art/candidates/arena/` with `-A` files, as Pack 15.

### Pack 20: Arena, one-segment limbs and the card gear (added 2026-10-21)

Spec: `docs/games/arena/prd-v0.3.md`, "Step 6c". The designer: "Upper limb and lower limb are copies, but the art was expecting just one limb segment, so it ends up looking like upper lower upper lower, which is very weird." And: "Yes, barbed bracer needs art."

**A. One-segment limbs.** The delivered `kit-base-upperarm*`, `kit-base-thigh*` and `beast-*-upperleg*` images each show a whole limb. The game joins an upper and a lower segment at the elbow or knee, so each must be **one segment only**: from the shoulder (or hip) to the elbow (or knee), with a rounded joint end at both ends, no hand, no knee cap at the bottom, no paw. Keep the canvas size, outline, lighting, skin or fur and tier of the delivered image, so it swaps in place.

| Files | Segment |
| --- | --- |
| `kit-base-upperarm-seg.png`, `-lean-seg`, `-avg-seg` | shoulder to elbow, each muscle tier (the plain name is the muscular tier) |
| `kit-base-thigh-seg.png`, `-lean-seg`, `-avg-seg` | hip to knee, the kilt edge at the top as now |
| `beast-lion-upperleg-seg.png`, `beast-lion-upperleg-young-seg.png` | shoulder or hip to knee |
| `beast-bear-upperleg-seg.png`, `beast-bear-upperleg-young-seg.png` | the same |

**B. The card gear,** each a transparent piece in side view facing right, painted to sit over the kit part it covers. Use the kit (`kit-base-*-A.png`) as the scale and style reference.

| Slot | Files (`gear-<id>.png`) | Covers |
| --- | --- | --- |
| arms | `gear-bronze-bracers`, `gear-barbed-bracers`, `gear-matador-ribbons`, `gear-iron-pauldrons`, `gear-knife-bracers`, `gear-gilt-armlets` | the forearm (pauldrons: the shoulder) |
| head | `gear-bronze-crest`, `gear-blood-band`, `gear-ribbon-band`, `gear-horned-cap`, `gear-dark-hood`, `gear-plumed-helm` | the head (bands round the brow) |
| chest | `gear-bronze-phalerae`, `gear-ghost-silk`, `gear-black-plate`, `gear-eye-amulet`, `gear-gilded-harness` | the torso |
| legs | `gear-bronze-boots`, `gear-dancers-sandals`, `gear-spiked-boots`, `gear-soft-boots`, `gear-gilded-greaves` | the shin and foot |
| belt | `gear-hook-belt`, `gear-ribbon-sash`, `gear-chain-belt`, `gear-coin-belt` | the waist |
| cloak | `gear-wolf-pelt`, `gear-flowing-cape`, `gear-puppeteers-mantle`, `gear-purple-cloak`, `gear-lion-pelt` | hanging from the shoulders behind the body |
| shield face | `gear-spiked-shield`, `gear-tower-shield`, `gear-spiral-shield` | the round or tall shield, face-on |

**C. The net:** `kit-net-draped.png`, a retiarius's weighted net as if thrown over a figure, transparent, 512 x 512.

That is 10 + 34 + 1 = 45 images, one option each, using the references above, about US$9 to 10. Add them all to `docs/art/candidates/arena/candidates.json` with `-A` files, and make one contact sheet per section.

### Pack 20b: Arena, four touch-ups (added 2026-10-21)

From the Pack 20 review:
- `beast-bear-upperleg-seg.png` and `beast-bear-upperleg-young-seg.png` came out orange or red against the bears' brown bodies. Repaint both in the bear's own browns, matching `beast-bear-body-A.png` (grown) and `beast-bear-body-B.png` (young). Keep the canvas, shape and joint ends. The game holds them back until then.
- `kit-base-upperarm-lean-seg.png` and `kit-base-upperarm-avg-seg.png` are a little redder than their torsos. Match the skin tone of `kit-base-torso-lean-A.png` and `kit-base-torso-avg-A.png`.
- `gear-bronze-bracers.png` and `gear-eye-amulet.png` read faintly at game size. Repaint with stronger shapes and contrast: thicker bronze bands, and a bigger amulet with a bright eye.

That is 6 images, one option each, about US$1.50. They replace the `-A` files in `docs/art/candidates/arena/`.

### Pack 22: Arena, the card vault's gear and the tailor's looks, painted (added 2026-10-28)

Spec: `docs/games/arena/prd-v0.3.md`, Step 9 (the gear table). Same rules as Pack 20 B: each piece a transparent PNG in side view facing right, painted to sit over the kit part it covers, in the style and scale of the Pack 20 gear (`gear-*-A.png`) and the kit (`kit-base-*-A.png`).

**A. The card vault's gear,** 12 pieces, named `gear-<name>.png`:

| File | Slot | Look |
| --- | --- | --- |
| `gear-bossed-shield` | shield face | a round shield with a big iron boss and studded rim |
| `gear-phalanx-helm` | head | a Greek bronze helmet, cheek guards, a short crest |
| `gear-bloodletters-belt` | belt | a dark leather belt hung with small hooked knives |
| `gear-crimson-cloak` | cloak | a deep red cloak, its hem dark as if soaked |
| `gear-shadow-sandals` | legs | black-strapped sandals laced high up the shin |
| `gear-wind-ribbons` | arms | pale blue ribbons wound round the forearm, ends flying |
| `gear-crusher-gauntlets` | arms | heavy iron gauntlets with knuckle studs |
| `gear-colossus-plate` | chest | a thick dark-iron muscle cuirass |
| `gear-smoke-pouch-belt` | belt | a violet sash with small smoking pouches |
| `gear-mirror-cloak` | cloak | a dark violet cloak lined with small polished bronze discs |
| `gear-laurel-wreath` | head | a gilded laurel wreath (sits on the hair, no helmet) |
| `gear-idols-torc` | chest | a heavy gold neck torc with a small gold pectoral |

**B. The tailor's looks, painted** (they are flat drawn shapes today), each in its three styles, named `tailor-<item>-<style>.png`:

| Item | Styles | Sits |
| --- | --- | --- |
| crest | bronze, silver, gold | a metal crest along the top of a helmet |
| plume | red, white, black | a horsehair plume standing from a helmet's top |
| paint | wings, bolt, sun | a shield-face emblem, round, to lay over a round shield face |
| cloak | red, blue, green | a plain wool cloak hanging from the shoulders behind the body |

That is 12 + 12 = 24 images, one option each, using the references above, about US$3. Add them to `docs/art/candidates/arena/candidates.json` with `-A` files, make one contact sheet per section, and write `docs/art/HANDOFF-arena-pack22.md` with each piece's pins in px (as the Pack 20 handoff does).

### Pack 21: Arena, whole limbs cut in two, and legless beast bodies (added 2026-10-24)

The designer, after playing v36: "Still we have issues with the upper lower limb situation, and with the way the animals' limbs attach to their bodies."

**Why the last two fixes did not work:**
- The upper and lower halves of each limb come from **different paintings**. The Pack 20 one-segment upper arms are smooth, glossy tubes, thicker than the detailed forearms they join, so every arm reads as two mismatched pieces.
- The lion and bear body images have their **shoulders, haunches and leg tops painted on**, so the separate legs pinned over them double up.

**The fix is the cut-out method:** paint each limb **once, whole and straight**, then cut that one painting in two at the elbow or knee, so both halves always match.

**A. Fighters, lean and average tiers only.** The designer says the muscular tier's limbs now look right, so it is left as it is. For the lean and the average tier, paint one whole arm and one whole leg:
- in side view, hanging straight down;
- in the same style, skin tone, outline and lighting as that tier's torso (`kit-base-torso-lean-A.png`, `kit-base-torso-avg-A.png`);
- **arm:** from the shoulder to a clenched fist, with a leather wristband;
- **leg:** from the hip, with the kilt's edge at the top as now, to a sandalled foot.

Then **cut each painting at the elbow or knee** in code (Pillow, see above), into two files:
- each half keeps a **rounded joint end** about 24 px past the cut, masked as a half-disc, so the two halves overlap at the joint and a bent elbow shows no gap;
- the upper half ends in a rounded elbow or knee, with no hand and no foot;
- the lower half starts with a rounded elbow or knee.

| Files | Canvas | What |
| --- | --- | --- |
| `kit-arm-up-{lean,avg}.png` | 160 x 288 | shoulder to elbow |
| `kit-arm-lo-{lean,avg}.png` | 160 x 288 | elbow to fist |
| `kit-leg-up-{lean,avg}.png` | 192 x 320 | hip to knee |
| `kit-leg-lo-{lean,avg}.png` | 192 x 352 | knee to sandalled foot |

**B. Beasts**, grown and young, lion and bear. Paint each in the same style, fur colours and size as its body now (`beast-lion-body-A.png`, `beast-bear-body-A.png`, and their `-B` for the young):
- **The torso without legs:** the body in side view facing left, head off as now, with the legs ending at the body's outline. The shoulder and haunch stay as rounded muscle, but no leg hangs below the belly line. Canvas 640 x 384.
- **One whole foreleg and one whole hind leg,** each straight down, from the top of the shoulder or haunch to the paw. Cut each at the knee into an upper and a lower half, with the same overlapping round ends as A. The upper half's top is a rounded shoulder or haunch cap, so it sits over the torso's edge.

| Files | Canvas |
| --- | --- |
| `beast-{lion,bear}-torso.png`, `beast-{lion,bear}-torso-young.png` | 640 x 384 |
| `beast-{lion,bear}-fore-up.png`, `-fore-lo`, `-hind-up`, `-hind-lo`, each also `-young` | 160 x 288 |

**C. The handoff,** `docs/art/HANDOFF-arena-limbs.md`, lists for every file, in px:
- the top joint point and the bottom joint point (shoulder or hip, elbow or knee; the knee and the wrist or ankle on a lower half);
- the width across at the middle;
- for each torso, the shoulder and hip points where the near legs' tops sit.

That is 4 whole fighter limbs and 12 beast paintings (4 torsos and 8 whole legs). Make **two options** of each whole limb and torso, A and B: 32 paintings at medium quality, **about US$6 to 8**. Cut them into their halves (56 files: 48 halves and 8 torsos). Add all of them to `docs/art/candidates/arena/candidates.json`, and make one contact sheet, `sheet-limbs-whole.png`. On the sheet, show each limb's two halves both joined straight and bent at 90 degrees, so a seam or a mismatch shows before the game does.

**This replaces Pack 20b's bear legs and arm-tone items.** Pack 20b's Bronze Bracers and Eye Amulet still stand.

### Pack 23: Arena, the weapons and the title, painted (added 2026-11-03)

Spec: `docs/games/arena/prd-v0.3.md`, "Step 14". The designer: "The character looks great but his sword is just a polygon, and the ARENA title at the top doesn't look good." Every weapon is a flat drawn shape today, in your hand and in every foe's.

**A. The weapons,** each a transparent PNG painted in the style, outline, lighting and scale of the kit (`kit-base-*-A.png`, `kit-shield-round-A.png`). Each stands **straight up, point or head at the top and the end of the grip at the bottom**, seen from the side, with nothing else in the picture. The game rotates it into the hand, so the grip must be straight and clear. Lengths are given in the kit's head heights, so the weapons match the figure.

| File | Weapon | Length | Look |
| --- | --- | --- | --- |
| `weapon-gladius.png` | gladius | about 2.5 heads | a short, broad, leaf-tipped Roman sword, bronze pommel and guard, wooden grip |
| `weapon-spear.png` | spear | about 7 heads | an ash shaft with a leaf-shaped iron head and a small butt spike |
| `weapon-dagger.png` | dagger (pugio) | about 1.5 heads | a short double-edged dagger, waisted blade, round pommel |
| `weapon-sica.png` | sica | about 2.5 heads | a Thracian blade that curves forward like a crescent, the inner edge sharp |
| `weapon-axe.png` | axe | about 4 heads | a wooden haft, a single bearded iron head facing forward |
| `weapon-mace.png` | mace | about 4 heads | a wooden haft, an iron flanged or studded ball head |
| `weapon-trident.png` | trident | about 7 heads | an ash shaft, a crossbar and three barbed iron prongs |
| `weapon-wooden-sword.png` | the rudis (wooden sword of freedom) | about 2.5 heads | a gladius shape carved in pale wood, with a leather-wrapped grip |

**B. The title:** `logo-arena.png`, the word **ARENA** as a game logo: heavy Roman capitals in polished bronze with a dark stamped edge, a laurel wreath behind or under it, on a transparent background, about 3 : 1 wide. Make **three options (A, B, C)**, because painted lettering often comes out wrong: check each spells exactly "ARENA", and redo any that does not.

That is 8 + 3 = 11 images, one option each for the weapons, about US$1.50 to 2. Add them to `docs/art/candidates/arena/candidates.json` with `-A` (and `-B`, `-C`) files, and make one contact sheet per section with the weapons side by side at their relative lengths. Write `docs/art/HANDOFF-arena-pack23.md`, giving each weapon's grip in px: the grip's centre, and where the hand closes on it.

### Pack 24: Arena, the muscular arm and leg cut in two (added 2026-11-04)

The designer, on a close-up of their fighter's sword arm: "Maybe it's the muscly forearm that looks like an entire arm." It does. The muscular tier still uses the older `kit-base-forearm` (and `kit-base-shin`). That painting has a full biceps bulge at its top, so the upper arm plus the "forearm" reads as two arms chained at the elbow. Pack 21 fixed the lean and average tiers with the cut-out method and left the muscular tier as it was. This pack gives the muscular tier the same treatment.

**Fighters, muscular tier.** Follow Pack 21 A exactly (`HANDOFF-arena-limbs.md` has the method and the pins it used), in the style, skin tone, outline and lighting of `kit-base-torso-A.png` and the muscular arms on screen today:
- **one whole arm,** side view, hanging straight down, from the shoulder to a clenched fist with a leather wristband. The biceps sits **only above the elbow**, and the forearm is a forearm: thick, tapering to the wrist, with no second bulge;
- **one whole leg,** from the hip (the kilt's edge at the top) to a sandalled foot. The calf sits **only below the knee**;
- **cut each at the elbow or knee in code,** with the same overlapping rounded joint ends as Pack 21.

| Files | Canvas | What |
| --- | --- | --- |
| `kit-arm-up-musc.png` | 160 x 288 | shoulder to elbow |
| `kit-arm-lo-musc.png` | 160 x 288 | elbow to fist |
| `kit-leg-up-musc.png` | 192 x 320 | hip to knee |
| `kit-leg-lo-musc.png` | 192 x 352 | knee to sandalled foot |

**The test, in the designer's words:** "Look at the art and ask: does this look like one piece of an arm, or like two pieces?" Put each joined limb on the contact sheet at game size, and redo any that reads as two pieces: two bulges, two outlines, or a change of tone at the joint.

Make **two options (A, B)** of each whole limb, and cut both. Show the two halves joined at a straight and at a 90-degree elbow on the contact sheet, beside today's muscular arm. That is 4 paintings, about US$0.40. Add the files to `docs/art/candidates/arena/candidates.json`, and write `docs/art/HANDOFF-arena-pack24.md` with the joint points and mid widths in px, as `HANDOFF-arena-limbs.md` does.

### Pack 25: Arena, gear repainted as the near side only (added 2026-11-04)

The designer: "The spiked bracer is shown with a black hole at the back, as if it's empty. Things like bracers should be painted as only the near side, so they can slot seamlessly onto a body part." Many gear paintings show the piece as a free-standing object, in 3D with its inside: open cuffs, hollow tops of boots and greaves, armholes and neck holes. Laid over a limb or torso in side view, that inside reads as a black hole.

**The rule for every piece below:**
- Paint **only the near side,** as worn, seen exactly from the side (the fighter faces right). It is a shell that sits on top of the body part.
- **No opening, no inside, no back wall, no cut edge seen end-on.** Where the piece meets the limb (a cuff's top, a boot's top, a plate's neck or armhole), the edge follows the body's outline as a painted rim, with the skin, limb or torso continuing above it.
- Keep each piece's look, colours, size, canvas and pins, so it swaps in place. Use the delivered `-A` file and the kit (`kit-arm-*-musc-A.png`, `kit-leg-*-musc-A.png`, `kit-base-torso-A.png`) as the references.

| Slot | Files to repaint (`<name>.png`) |
| --- | --- |
| arms | `gear-bronze-bracers`, `gear-barbed-bracers`, `gear-knife-bracers`, `gear-gilt-armlets`, `gear-crusher-gauntlets`, `gear-iron-pauldrons`, `kit-plate-manica` |
| legs | `gear-bronze-boots`, `gear-spiked-boots`, `gear-soft-boots`, `gear-gilded-greaves`, `kit-plate-greave` |
| chest | `gear-black-plate`, `gear-colossus-plate`, `gear-bronze-phalerae`, `kit-plate-chest` (no armhole and no neck hole: a plate seen from the side, sitting on the torso) |
| cloak | `gear-wolf-pelt` (no dark inside showing) |

Also check the others in `sheet-card-gear.png`, `sheet-vault-gear.png` and the kit sheets. Repaint any other piece that shows its inside, and list it.

**The test, in the designer's words:** lay each piece over its body part at game size on the contact sheet (the arm, leg or torso it covers, side view, facing right) and ask: does it look like one piece slotted onto the body, or like an empty object stuck on? Redo any that shows a hole.

That is about 17 images, one option each, about US$1.50. They replace the `-A` files in `docs/art/candidates/arena/` (keep the old ones as `-old`). Make a contact sheet of each piece before and after, worn. Write `docs/art/HANDOFF-arena-pack25.md`, saying for each piece whether its pins changed.

### Pack 26: Arena, armoured beasts and a painted laurel (added 2026-11-04)

Spec: `docs/games/arena/prd-v0.3.md`, Step 16.

**A. Beast barding,** for the lion and the bear. Each is a transparent PNG, side view facing left (the way beasts fight), painted as **the near side only** (Pack 25's rule: no inside, no opening, the edge follows the body's outline). Bronze and iron plates with leather straps, in the kit's style. Use the beast parts as the scale and pin reference: `beast-<kind>-torso-A.png`, `beast-<kind>-head-A.png`, `beast-<kind>-fore-up-A.png`.

| File | Sits on |
| --- | --- |
| `beast-<kind>-armour-head` | the brow and muzzle, with the eyes and jaws clear (a chamfron) |
| `beast-<kind>-armour-chest` | the chest and the front of the shoulder |
| `beast-<kind>-armour-back` | the back, from the shoulders to the haunch (a saddle-like plate) |
| `beast-<kind>-armour-leg` | the foreleg's upper half |

`<kind>` is `lion` and `bear`: 8 files. The young beasts use the same pieces scaled.

**B. The laurel:** `laurel-ring.png`, a gold laurel wreath, face-on, open at the bottom, sized to sit round a 60 x 80 portrait. Two options, A and B. It frames a cleared arena's champion on the arena picker. Match the logo's laurel style (`logo-arena-A.png`).

That is 10 images, about US$1. Add them to `docs/art/candidates/arena/candidates.json`. Make a contact sheet of each beast wearing all four pieces at game size (with the designer's test: "slotted onto the body, or an empty object stuck on?"), and the laurel round a champion portrait. Write `docs/art/HANDOFF-arena-pack26.md` with each piece's pins in px against the beast part it sits on.

### Pack 26b: Arena, beast armour painted onto the beasts (added 2026-11-04)

**The designer, on Pack 26:** the armoured beasts "don't look so good; they look OK". The laurel is right: "we want the laurels around the picture" (A, the open ring, wraps the portrait without covering it).

**Why Pack 26 looks stuck on:** each piece was painted alone, then laid over the beast. So:
- the lion's chest plate reads as a loose shell on the shoulder;
- the back plate floats as an arch;
- the head guards are flat bands like crowns.

None of them follows the fur, muscle and outline under it.

**The fix is to paint the armour onto the beast itself,** with the image service's edit (inpainting):
- Take the beast's own part as the input image: `beast-<kind>-torso-A.png`, `beast-<kind>-head-A.png` and `beast-<kind>-fore-up-A.png` for the grown lion and bear.
- Give it a mask of one plate's region, and ask for that region to be repainted wearing the plate: bronze for the lion, iron for the bear, leather straps, riveted. The plate must wrap the form, follow its outline and sit on the fur, with the light and outline matching the rest of the part.
- One edit per plate:

| Plate | On | Region |
| --- | --- | --- |
| head | the head | a fitted chamfron down the brow and nose, eyes and jaws clear |
| chest | the torso | a peytral across the chest and the front of the shoulder |
| back | the torso | scale barding draped over the back and upper flank, from shoulder to haunch |
| leg | the foreleg's upper half | a fitted guard following the leg |

- **Output, per plate:** a layer cut from the edit's result, on the **same canvas and in the same place as the part it sits on**, transparent outside the plate, so the game lays it exactly over that part with that part's pins. Name them `beast-<kind>-armour-<plate>.png`; they replace Pack 26's `-A` files, with the old ones kept as `-old`.
- **The pixels outside the mask must stay the part's own,** so the layer lines up exactly. Check that by laying each layer back over its part.
- The young beasts reuse the grown pieces scaled, as before.

The designer's test, at game size: "does it look like one beast wearing armour, or armour stuck on a beast?" Redo any that reads as stuck on.

The laurel: no change. Ship `laurel-ring` A.

That is 8 edits, about US$1 to 2. Make a contact sheet of each beast bare and armoured at game size, next to Pack 26's version. Update `docs/art/HANDOFF-arena-pack26.md` with the new layers' boxes; the pins are the parts' own.

### Pack 27: Arena, helmets and head gear painted onto the head (added 2026-11-04)

**The designer,** on Pack 26b's method (painting the armour onto the part itself): "That's a much better idea. At least do it for the helmets." Earlier: "The way we're overlaying the items on the face looks weird", and "you can see the bandana on this helmet".

**Method:** Pack 26b's, applied to the fighter's head.
- Input: `kit-base-head-A.png`.
- For each piece, a mask of the region it covers, and an edit (inpainting) that repaints that region wearing the piece. It must:
  - follow the head's outline;
  - fit the skull;
  - keep the face's eyes, nose and jaw where the piece leaves them showing;
  - match the head's light, outline and style.
- Output: a layer cut from the result, on the head's own canvas and in the same place, transparent outside the piece, so the game lays it exactly over the head with the head's pins. The pixels outside the mask must stay the head's own; check that by laying each layer back over the head.

| File | Piece | Covers |
| --- | --- | --- |
| `kit-helmet-gallic` | Gallic helmet | skull, brow ridge, cheek guards |
| `kit-helmet-murmillo` | murmillo helmet | the whole head, a broad brim, a grilled visor, a fish-crest ridge |
| `kit-helmet-thraex` | Thracian helmet | the whole head, a griffin crest, a grilled visor |
| `kit-helmet-secutor` | secutor helmet | the whole head, smooth and egg-shaped, two small eye holes |
| `gear-bronze-crest` | crested Greek helmet | skull, cheeks, a red crest |
| `gear-plumed-helm` | plumed helmet | skull, cheeks, a tall red and white plume |
| `gear-phalanx-helm` | Corinthian-style helmet | the whole head, a T-shaped face opening, a short crest |
| `gear-horned-cap` | horned cap | the top of the head, two horns |
| `gear-dark-hood` | dark hood | the head and the back of the neck, the face in shadow |
| `gear-blood-band` | red headband | round the brow, its knot and tails at the back |
| `gear-ribbon-band` | ribbon headband | round the brow, a bow at the back |
| `gear-laurel-wreath` | gilded laurel wreath | round the head above the brow |

Each layer replaces its `-A` file (keep the old as `-old`). The designer's test: "does he look like a man wearing a helmet, or a helmet stuck on a head?" Redo any that reads as stuck on.

That is 12 edits, about US$1 to 2. Make a contact sheet: each piece on the head at game size, beside the old one. Write `docs/art/HANDOFF-arena-pack27.md`, giving each layer's box. The pins are the head's own, so say if the game must stop applying a piece's separate pins.

**Another session (Pack 26b) may be editing `candidates.json` at the same time.** Pull right before editing it, and merge by hand if git reports a conflict.

### Pack 28: Arena, the axe gets a spike (added 2026-11-07)

**The designer:** "The hitbox of the axe was a bit weird: it still needed to jab, so maybe it should have a spike." The game's jab lands at the weapon's tip, the top of the haft, but `weapon-axe` ends in a flat cap above a side blade, so a jab looks like it hits with nothing.

- **Edit `weapon-axe-A.png` with inpainting,** Pack 26b's method. Mask only the top of the haft, above the head, and paint a short, sharp iron spike rising straight up from the axe head, in the same iron, outline and light. It is a top spike like a bearded war axe's, about a third of a head long.
- **Keep the canvas (253 x 1024), the head, the haft, the grip and the pin** (47, 832) exactly, so nothing else moves. If the spike needs more room at the top, shrink nothing; report the spike's tip in px instead.
- **Two options, A and B.** Keep the old one as `weapon-axe-old.png`.
- **The contact sheet:** old against new, at game size, held at guard and at a jab.
- **The handoff:** write `docs/art/HANDOFF-arena-pack28.md`, with the spike tip's px.

Cost about US$0.20.

### Pack 29: Arena, a bow (added 2026-11-14)

**The designer:** a bow as a sidearm: you swap to it and shoot with the knife's aim, and while it's out you're open and can't block (`docs/games/arena/prd-v0.3.md`, "Step 24").

Style reference: `docs/art/final/arena/weapon-gladius.png` and the round kit shield, so the bow matches Pack 23's weapons (side view, the same outline, light and wood).

| File | What | Size |
| --- | --- | --- |
| `weapon-bow` | a gladiator's recurve bow, wood and horn with a leather grip, **strung and at rest**, straight up, side view, transparent; the string is a thin pale line | 4 heads tall at 256 px per head: about 1024 px high, width as painted |
| `weapon-bow-drawn` | the same bow **fully drawn**: the limbs bent back, the string pulled to a point; the same grip in the same place | the same canvas as `weapon-bow`, so the grip doesn't move between the two |
| `arrow` | one arrow, horizontal, point to the right: an iron head, a wooden shaft, three pale fletching feathers | about 1.6 heads long (410 px), as thin as it paints |

- **Three options** of `weapon-bow`. Then make the drawn pose and the arrow from the pick, by inpainting the bow on its own canvas (Pack 26b's method), so all three match.
- **The handoff** (`docs/art/HANDOFF-arena-pack29.md`) gives, in px:
  - the grip's centre (where the hand closes) on both bow canvases;
  - the string's ends, and its drawn point on `-drawn`;
  - the arrow's tip, and its nock (the back end).
- **The contact sheet:** the three options at game size beside the gladius, and the pick at rest, drawn, and with the arrow on the string.

About 5 to 7 images, US$1 to 2.

### Pack 30: Arena, the range and the show trials (added 2026-11-14)

**For:** `docs/games/arena/prd-v0.3.md`, Steps 27 and 27b (the Shrinking Target, the Apple Shot, the Knife Board and the Wheel). The designer approved the sketch's look ("the images look good"): `docs/games/arena/sketches/range.html`.

**Style:** the style references are `docs/art/final/arena/weapon-gladius.png` and the round kit shield (Pack 23's outline, light and palette). Every file is a transparent PNG, side view or straight on, with nothing else in the picture.

**The man isn't painted:** the game builds him from the fighters' painted kit, in a tunic, posed in code.

| File | What | Size (1 kit head = 256 px) |
| --- | --- | --- |
| `range-target` | a round straw archery butt with painted rings (gold centre, red, black, white) on a short wooden post | about 2.5 heads tall |
| `fruit-pumpkin`, `fruit-watermelon`, `fruit-pineapple`, `fruit-pomegranate`, `fruit-apple` | each fruit whole, slightly cartoonish, to balance on a man's head; their real sizes relative to each other | the pumpkin about 1 head wide, down to the apple about a quarter |
| `pot-clay`, `pot-wineskin` | a small round clay pot with a rope loop, and a leather wine skin, each for hanging on a board | about half a head |
| `knife-board` | a tall wooden board of planks on two legs, scarred with old knife marks, that a man stands against | about 8 heads tall, 4 wide |
| `knife-wheel` | a big round wooden wheel with spokes, iron studs and leather straps where a man is tied spread-eagled, seen straight on | about 8 heads across |
| `fruit-seller` | a bust of a cheerful, sun-browned fruit seller "from beyond the sea", in a straw hat, holding up a pineapple | 512 x 512, like the champions' busts |

**Steps:**
- **Three options** of `range-target`, `knife-wheel` and `fruit-seller`. One option for each fruit and pot, made from the picked style reference so they match.
- **The contact sheet:** everything at game size against a sand ground, with the man's place marked on the board and the wheel.
- **The handoff** (`docs/art/HANDOFF-arena-pack30.md`) gives, in px:
  - each fruit's base (where it sits on the head);
  - the target's ring radii and centre;
  - the board's and the wheel's areas where the man goes, and the wheel's hub;
  - each pot's hanging point.

About 14 images, US$2 to 3.

### Pack 31: Arena, a helmet that shows the fighter (a probe, added 2026-11-14)

**Cancelled the same day, before anything was made.** The designer looked again and likes the helmets as they are, except the two-eyehole dome, which is retired in code (`docs/games/arena/steps/2026-11-14-helmets.md`). Nothing to paint.

**For:** `docs/games/arena/steps/2026-11-14-helmets.md`. The designer isn't a fan of the full coverage helmets and wants them reworked, with the feel of film gladiators' helms.

**A probe first: one helmet, three directions.** Take the murmillo. Its current worn painting is `docs/art/final/arena/kit-helmet-murmillo-worn.png` (the whole head painted wearing it, Pack 27), and the bare head it was painted onto is the Pack 27 head reference. Use Pack 27's method: edit the head painting by inpainting, so the helmet is worn, not stuck on, on the same canvas with the same pins.

Keep the murmillo's silhouette (the broad brim, the tall fin crest) so it still reads as a murmillo at 64 px. Change only how much of the fighter shows:

| Option | Direction |
| --- | --- |
| **A, open face** | no visor: a heavy brow band and broad cheek guards frame the face, which is fully visible from brow to chin |
| **B, a half mask** | a bronze face plate covers the brow, nose and cheekbones, with **two large eye openings** through which the eyes show clearly; the mouth and jaw are bare |
| **C, an open grille** | the grille stays but is cut back: a few thick bars, wide apart, with the eyes and brow plainly visible behind them |

- **The film look, not a film's helmet.** Heavy, worn bronze and iron, dramatic shapes, as in gladiator films in general. Don't reproduce any specific film's helmet (the repo is public).
- **The face under it** is the kit's head: the same skin, the same stern eyes, looking the same way.
- **One image per option** (three in all), then a contact sheet: the three at game size beside today's murmillo, each also at 64 px, on a fighter's body if that's cheap to mock.
- **The handoff** (`docs/art/HANDOFF-arena-pack31.md`): which option you'd pick and why, and whether the same treatment would work on the thraex, the secutor and the phalanx helm.
- **Stop there.** The other helmets are painted after the designer picks a direction.

About US$0.50.

### Pack 32: Arena, an emblem for each of the 20 ranks (added 2026-11-18)

**For:** `docs/games/arena/steps/2026-11-18-fame-ranks.md` (locked). Fame becomes rank: 20 ranks, each with its own name, from a chained slave to a free legend. The designer wants **a little image for every rank**, shown when you rank up (beside Brutus, about 160 px) and on the menu beside your rank name (about 56 px), so each must read at 56 px.

**The ranks:** 1 Chained, 2 Fresh Meat, 3 Sand Rat, 4 Recruit, 5 Bloodied, 6 Brawler, 7 Bladesman, 8 Crowd's Pet, 9 Veteran, 10 Butcher of the Pit, 11 Ironhide, 12 Crowd Favourite, 13 Champion's Shadow, 14 Champion Slayer, 15 Lion of Capua, 16 Terror of the Sand, 17 Darling of Rome, 18 Emperor's Chosen, 19 Living Legend, 20 Free (a gladiator given the wooden sword, the *rudis*, was free).

**Style:** an emblem, not a scene: one bold object or creature on a round medallion, in the game's painted look (the style references are `docs/art/final/arena/weapon-gladius.png` and the round kit shield: Pack 23's outline, light and palette). The medallion's metal climbs with the ladder (iron and rope for the first ranks, bronze, then silver, then gold, and the wooden sword's rank plain worn wood with a laurel), so a glance says how far you've come. Transparent PNG, 512 x 512, the medallion filling it. No text and no numbers on the image (the game writes the name). Nothing from any real film or game; the repo is public.

**A probe first:** three ranks, three style options each (A, B, C), so the designer picks the look before the twenty are made: **1 Chained** (broken shackles or a chain), **7 Bladesman** (a crossed gladius), **20 Free** (the wooden *rudis* with a laurel). Options differ in style (e.g. A a flat bold badge, B a painted coin with relief, C a shield-boss with an engraved emblem). Contact sheet: the nine at 160 px and 56 px on the dark menu colour (`#0f1320`). Then stop and hand off (`docs/art/HANDOFF-arena-pack32.md`): your pick and why.

**After the designer picks:** the other seventeen in that style, one option each (a second option only where an emblem is unclear at 56 px), each an object that says its name at a glance (e.g. Fresh Meat a hook of meat, Sand Rat a rat on sand, Bloodied a bloody fist, Crowd's Pet a rose thrown from the stands, Butcher of the Pit a cleaver, Ironhide a riveted bracer, Lion of Capua a lion's head, Darling of Rome a laurel and roses, Emperor's Chosen the Emperor's thumb, Living Legend a carved stone face). Files `rank-01.png` to `rank-20.png` in `docs/art/final/arena/`; a contact sheet of all twenty in order at 56 px; the handoff updated.

About 9 images for the probe (US$1), 20 more after (US$2 to 3).

**The designer's pick (2026-11-18): style B, the painted coin with relief** ("I think B style is better"). The probe's handoff found B's emblem melts into the coin at 56 px, so in the full run: **the emblem stands out from its coin** (a darker, deeper relief with a dark edge line round the emblem, and a field one step darker or lighter than the emblem), and **the coin's metal climbs the ladder**: dull iron with rope edging (1 to 3), bronze (4 to 9), deep bronze with red enamel (10 to 14), silver (15 to 17), gold (18 and 19), and plain worn wood with a laurel for Free (20). Redo ranks 1, 7 and 20 in B with these rules, then the other seventeen; one option each, a second only where an emblem is unclear at 56 px. Contact sheet of all twenty in order at 160 px and 56 px.

### Pack 33: Arena, a picture for every unlock on the rank path (added 2026-11-18)

**For:** `docs/games/arena/steps/2026-11-18-fame-ranks.md` (locked). The ludus is now a path of 20 unlocks, each shown on a card (about 64 px, 160 px when Brutus hands it over at a rank-up). The designer: "we need images for all the unlockables". All twenty get their own icon (the designer, 2026-11-18: "we shouldn't reuse; the trident would look better as an icon, otherwise it looks too thin"): a long thin weapon at 64 px is a line. **Every icon fills its square:** the object large and bold, set diagonally when it is long, with a thick dark outline.

**Style:** the game's painted objects, as the gear icons (`docs/art/final/arena/gear-*.png`) and the weapons (Pack 23's outline, light and palette). Transparent PNG, one object, nothing else, reading at 64 px. The three fighters are busts like the champions' (512 x 512, cut at the chest, `champ-*.png` as the reference). No text on any image.

| File | What |
| --- | --- |
| `unlock-fourth` | four wax tablets or playing cards fanned in a hand: one more card to pick from |
| `unlock-slot` | a sealed scroll with a wax seal: the card you start every run with |
| `unlock-trick` | a theatre mask, half smiling, half sly: the Trickster's cards |
| `unlock-show` | a red rose thrown from the stands, and a few coins: the Showman's cards |
| `unlock-promise` | a small bronze pendant on a cord, a sister's keepsake: the promise to free her |
| `unlock-vault-wall`, `-blood`, `-dancer`, `-brute`, `-trick`, `-show` | one old scroll, tied, each with a seal in its family's colour and sign (Wall: a shield, light blue; Blood: a drop, red; Dancer: a feather, green; Brute: a fist, amber; Trickster: a mask, violet; Showman: a rose, pink) |
| `unlock-sica`, `unlock-trident` | the sica, and the trident with its net draped over it, each set diagonally and bold enough to read at 64 px (the weapon paintings `weapon-sica`, `weapon-trident` as the reference) |
| `unlock-crest`, `unlock-plume`, `unlock-paint`, `unlock-cloak` | a helmet wearing a bronze crest; a helmet with a red plume; a round shield painted with wings; a red cloak folded with a brooch (the `tailor-*` paintings as the reference) |
| `fighter-sparta` | bust of a Spartan gladiatrix: a woman, bronze helm pushed back, red cloak, fierce |
| `fighter-egypt` | bust of a freed slave from Egypt: a man, broken iron collar still at his neck, kohl at the eyes, proud |
| `fighter-circus` | bust of a chariot driver from the Circus: a lean man or woman, leather cap and arm straps, a team's coloured tunic, a grin |

**Steps:** three options for `unlock-fourth`, `unlock-trick`, `unlock-trident` and `fighter-sparta` to set the look; one option each for the rest, made to match. (Added after the first session started: the six icons `unlock-sica` to `unlock-cloak`. If they were not made in the first pass, the follow-up session after the designer's picks makes them.) Contact sheet: all at 64 px and 160 px on the ludus card colour (`#1b1a24`), the reused six beside them for comparison. The handoff (`docs/art/HANDOFF-arena-pack33.md`) lists the files. About 26 images, US$2.5 to 3.5.

### Pack 34: Arena, faces by origin and women's bodies (added 2026-11-21)

**For:** `docs/games/arena/steps/2026-11-21-faces-and-women.md`. The designer: "Let's do more faces and women's bodies, let's up the art budget, and please remember the mistakes we made in the past to make sure the women's bodies are correct." Today every fighter has one face, and the women the game already rolls (Lucia, Tullia, Aurelia, the gladiatrix of Sparta, Mevia the Huntress) are drawn as the same man with the beard taken off. Women gladiators were real (the Halicarnassus relief names two, Amazon and Achillia).

**The mistakes not to repeat** (each happened in an earlier pack; check every one on your contact sheet before you hand off):
1. **One piece or two?** Paint each limb **once, whole and straight**, then cut it at the elbow or knee in code with the rounded overlapping joint ends of Pack 24 (the cut-out method). Never paint upper and lower halves separately: they never matched.
2. **Joints that meet.** The new torsos keep the **same canvas and the same shoulder, neck and hip points** as the men's torso of the same build (`kit-base-torso-avg`, `-lean`, `kit-base-torso`), so the limbs, the head and every worn plate sit where the rig puts them. List every joint point in px in the handoff.
3. **Worn, not stuck on.** The chest band, belt and kilt are painted onto the torso, near side only, never a separate hollow object. Then check that today's worn gear (`kit-plate-chest`, `kit-plate-manica`, `kit-plate-greave`, the helmets' `-worn` paintings) still sits right on her: shown on the sheet, not assumed.
4. **Facing the same way.** Head and chest in the same profile, facing right like the kit; no second arm showing; the head at the kit's scale (1 head = 256 px).
5. **The same body family.** Skin tone, outline and light match across her torso, limbs and head (Pack 20b's limbs came out redder than their torso).
6. **Look it up.** A woman gladiator's real look: a strong, trained athlete, the same kit as the men (belt, kilt, wrapped forearm), with a plain chest band (strophium) and hair bound tight or short so a helmet fits. Not sexualised, not a costume.

**A probe first (stop after it for the designer):**
- **One gladiatrix, average build:** her torso (`kit-base-torso-avg-f`), one whole arm and one whole leg cut into `kit-arm-up-avg-f`, `kit-arm-lo-avg-f`, `kit-leg-up-avg-f`, `kit-leg-lo-avg-f`, and her head (`face-sparta-f`); two options of the torso and the head.
- **Faces, three origins, a man and a woman each:** `face-gaul-m`, `face-gaul-f`, `face-numidia-m`, `face-numidia-f`, `face-egypt-m`, `face-egypt-f`: bare heads on the kit head's canvas and eye line, each looking like where they are from.
- **The contact sheet must show her assembled on the rig at game size** (about 120 px tall and at 2x), in the guard pose and with an arm raised, bare and wearing the chest plate, greave and a helmet; and the six faces at game size on the same body. Beside her, today's man of the same build for comparison.

**After the designer's pick:** the lean and muscular builds for women (torso and whole limbs each), and faces for every origin: Gaul, Thrace, Numidia, Egypt, Capua, Ostia, Alexandria and the Circus, a man and a woman each, and Sparta (women only), about 17 faces in all. One option each unless a joint or face doesn't read.

Probe: about 14 images, US$1.5. Full set: about 30 more, US$3 to 4.

**Added 2026-11-22: turn the torsos to match the profile (a second probe, before the full set).** The designer, looking at the probe's man in plate: "The chest plates are head on, but the character's face and arms act as if we're seeing it from the side. We need to change the chest pieces to match." Today's men's torsos (`kit-base-torso-avg`, `-lean`, `kit-base-torso`), the chest plate (`kit-plate-chest`) and the probe's torsos for her are all painted nearly frontal (both pecs, the whole six-pack, both shoulders square to us), while the head, arms, legs and feet are in profile facing right. That breaks mistake 4. It is common sense, not taste: the body is turned the way the head is.
- **Probe 2:** the average man's torso and the chest plate, painted turned to face right, in **two options**: (a) **three-quarter** (turned about 60 degrees: the near shoulder forward and round, the far shoulder narrower and partly behind, the chest and abs foreshortened toward the far side), (b) **near profile** (a side view: chest curving forward, back curving behind, one shoulder). Same canvas (384 x 512), the same neck-top and belt rows and the same axis column, so the head and legs still meet; say where the near shoulder (the arm's pin) moves to, in px. The plate fits that torso, worn (straps over the near shoulder), not stuck on. Then her torso (the designer's pick of A or B) turned the same way as the option you recommend.
- **The sheet** shows each option assembled on the rig at game size and 2x, in the guard pose and with the sword arm raised and swung, bare and in plate, beside today's frontal man; and a 4x close-up of the near shoulder joint (one piece or two, mistake 1).
- **After the designer's pick:** the lean and muscular men's torsos, her lean and muscular torsos, her chest plate, and any other painting that covers the chest (check `gear-black-plate` and `gear-colossus-plate`, the champions' gear) turned the same way.

Probe 2: about 6 images, US$0.6 to 1. Its full set: about 8 more, US$1.

**Decided 2026-11-22 (the full set's brief):** the designer picked **three-quarter** ("Ok then 3 quarters"). The orchestrator settled the rest on the artist's leanings: her torso **B** (leather band; A's kilt slit is a flaw) and her Sparta head **B** (the braid, which reads as a woman at game size under a helmet); every face as probed. Common-sense calls, not taste: **she gets her own chest plate** (a cuirass shaped for a woman's torso, turned three-quarter; the man's muscled one reads as a man), and **the body matches the face**: say in the handoff whether skin should be a tint per origin in code (preferred: one body painting, tinted) or separate paintings.
**The full set, all three-quarter and facing right like the probe:** the men's lean and muscular torsos (`kit-base-torso-lean-3q`, `kit-base-torso-3q`); her lean and muscular torsos and whole limbs (B's band); her chest plate (`kit-plate-chest-f-3q`); the champions' chest gear (`gear-black-plate`, `gear-colossus-plate`) turned; and the remaining faces, a man and a woman each for Thrace, Capua, Ostia, Alexandria and the Circus (Sparta women only, done; Gaul, Numidia and Egypt done). One option each. A sheet per group (torsos and plates on the rig as probe 2's sheets; the faces on the body at game size). List every joint and pin in px in `docs/art/HANDOFF-arena-pack34-full.md`. About 25 images, US$3 to 4.

### Pack 35: Ronin, the look (a style probe, added 2026-11-29)

**For:** `docs/games/ronin/concept-v2.md` (read it all: a lone masterless samurai planted on a rooftop at night, fighting waves of varied enemies, landscape phone game). The designer: "Show me images of the ronin and an enemy in different styles so I can pick. I like the background: the roof, the moon and the Asian tower. I like the idea of a lone-wolf samurai ronin fighting ninjas and other enemies." They named an animated samurai series they love as the mood; **don't imitate any existing show, film or game, its characters or its designs**: take only these general qualities: a painterly, hand-finished look over solid shapes; a muted Edo-period palette (indigo, ash, ochre, rust, with one strong accent); dramatic cinematic light (cold moonlight against warm lantern light, strong rim light); stylised, long-limbed, grounded figures; a quiet, serious, lone-wolf mood. Already rejected by the designer: pixel art; ink-and-paper motifs (brush strokes, ink splashes, paper texture). The code sketches in `docs/games/ronin/sketches/looks/` show four directions drawn in code (their sheet `looks-sheet.png`), which the paintings should go beyond.

**The probe (one image per style, then stop for the designer's pick):** the same scene in each style: **the ronin** (a lone masterless samurai: straw kasa hat or a loose topknot, a worn dark kimono and hakama, a long katana, a scar or a quiet hard face) **and a ninja** facing him across a temple **rooftop at night**, a big moon, a pagoda or tower behind, a few lanterns; landscape 3:2, the two figures large and clear in the middle (this is a character and mood probe, not a game screen).
1. `ronin-style-painterly` — painterly cinematic, the qualities above.
2. `ronin-style-cartoon` — bold cartoon: thick outlines, chunky shapes, saturated night colours (close to Arena's painted, outlined look).
3. `ronin-style-graphic` — graphic silhouette: near-black figures against a huge moon and a deep red or teal sky, only blades and eyes lit.
4. `ronin-style-anime` — cel-shaded anime: sharp, slim figures, two-tone shading, speed lines, warm lanterns against cold moonlight.
Also, for the painterly style only, `ronin-cast-painterly`: the ronin beside four enemy types on a plain dark ground, full body, for scale (a ninja, a spearman with a straw hat, a big armoured brute with a horned helmet, a masked swordsman).
**Contact sheet** `docs/art/candidates/ronin/sheet.png` with the five labelled. About 5 images at high quality, about US$1 to 1.5. Candidates in `docs/art/candidates/ronin/` with its `candidates.json`; handoff `docs/art/HANDOFF-ronin-pack35.md`.

### Pack 36: Ronin, the ronin's painted poses (a one-pose test first, added 2026-11-30)

**For:** Ronin v0.2 (`docs/games/ronin/prd-v0.2.md`; play it or look at `docs/games/ronin/frames-v02/night.gif`). The designer played it and said the main character looks rough: he is built from triangles and boxes in code. The fix agreed with the designer: **the ronin's body becomes painted silhouettes, one per key pose; the game snaps between them. His arms, hands and katana stay drawn in code** (the blade must follow the player's finger), and his cloth ends (sash tails, hat ribbon) are added in code too. So these paintings are the body only.

**Style:** the picked look, `docs/art/candidates/ronin/ronin-style-graphic.png` (use it as the style reference; it is our own image). A **near-black silhouette** (`#0a0709`) with only a **thin pale moonlit rim** (`#f6cfba`) along the upper edges on the side facing the viewer's right-top, and nothing else lit: no face detail beyond a hint of a jaw or beard in outline, no colour, no texture, no ground, no sky, no shadow. It must read as hand-drawn: curves, tapers, asymmetry, a clear line of action, ragged cloth edges. Not geometric, not constructed. Don't imitate any existing show, film or game or its characters.

**The man:** a lone masterless samurai, tall and lean. A wide, sloped straw hat, slightly tilted, shading the face. A worn kimono with wide sleeves and a ragged hem, a sash with two tails, flaring hakama, sandalled feet planted. A scabbard through the sash at his left hip, angled back. The code sketch of this shape, for proportions only (the paintings should go well beyond it): `docs/games/ronin/sketches/ronin-look/sheet.png`, row A, with row B's ragged edges.

**What each image must be:**
- **The body without the sword and without forearms or hands:** the figure ends at the wide sleeve openings (the game draws the arms from there). The simplest way may be to paint him with his hands drawn back inside the sleeves, or to paint the whole figure and mask out the forearms and sword. The scabbard stays.
- Facing **right** (the game mirrors him), full body, feet on one baseline, the same scale and the same man in every pose.
- Transparent background, 1024 x 1024, the figure filling about 80% of the height.
- It is shown about 150 px tall in the game: the outline is everything. Check each at that size on the red sky before showing it.

**Step 1, the test (stop after it for the designer's pick):** one pose, **ready** (standing planted, knees soft, weight low, torso turned a little toward the viewer, sleeves forward as if both hands hold a sword low in front). **Three options** at medium quality that differ in character: A lean and still; B the same man under a tattered travelling cloak; C between the two (lean, with a ragged hem and longer sash tails). Files `ronin-ready-A.png`, `-B`, `-C` in `docs/art/candidates/ronin/`, added to `candidates.json` as pack 36, and a contact sheet `docs/art/candidates/ronin/sheet-36.png` showing each option **large on a dark ground and small (150 px tall) on the game's red sky and moon**. About US$0.30 to 0.60.

**Step 1b, the enemy pilot (added 2026-11-30, with step 1; also stops for the designer's look):** the designer wants enemies painted too: "a painted head and body and weapon, and perhaps moving limbs." One enemy first, **the ninja**, in the same style and rim light, as cut-out pieces the game will pose (the judged blade line and the blade's glint stay in code):
- `ninja-body-A.png`, `-B`: **head and torso only**, down to the hips, **no arms and no legs** (clean shoulder and hip ends, so limbs can be attached). A head wrap with two trailing ties, a slit for the eyes (the eyes themselves are lit in code), a short sword's scabbard across the back, a sash. Lean and coiled, leaning forward as if about to spring. Facing right. Two options that differ in outline. Transparent, 1024 x 1024.
- `ninja-kunai.png`: the kunai alone, lying horizontal, point to the right, ring pommel to the left: black with a pale edge along the blade. Transparent, 1024 x 512.
- `ninja-limbs.png`: one sheet of four separate pieces on a transparent ground, well apart: an upper arm, a forearm with a wrapped hand, a thigh, and a shin with a split-toe foot; each straight, vertical, joint end at the top. (The game may draw the limbs in code instead; this sheet is so the designer can compare.)
- On `sheet-36.png`, add a row: the ninja assembled by hand (body, limbs pasted in a crouch, kunai in hand) **large, and at 110 px tall facing the ronin on the red sky**.
In the handoff, give each body's shoulder and hip points in pixels, and the kunai's grip point. About US$0.30 to 0.60 more.

**Decided (the designer, 2026-11-30): "I like the A outline best."** The ronin is option A (`ronin-ready-A.png`). For the finals: leave a clear margin all round (A's hat brim and feet touched the canvas edges; repaint `ronin-ready` at high quality with the whole figure inside), make the **moonlit rim clearly visible at 150 px** (a pale line along the hat brim, the shoulder line and the leading sleeve; still thin), and make the **sleeve openings face forward and read clearly** (the game's arms come out of them). Step 2 and step 1b are done together in one new session.

**Step 2, after the pick, in the same session if the designer picks while it is open:** the other seven poses of the picked man, using the picked `ronin-ready` as the reference image so he stays the same man: `ronin-windup` (blade side drawn back and high, torso coiled), `ronin-cut-down` (mid cut from high to low, a deep step forward), `ronin-cut-up` (mid cut from low to high, rising), `ronin-cut-across` (a flat cut, hips turned), `ronin-follow` (the end of a cut: a long low lunge, sleeves trailing), `ronin-exposed` (knocked off balance, leaning back, one foot off the ground), `ronin-sheathe` (upright, calm, head slightly bowed). One option each at high quality, a second only where the first fails. About US$1.50 to 2. Finals in `docs/art/final/ronin/`.

**Handoff:** `docs/art/HANDOFF-ronin-pack36.md`: the sheet link, and for each image the pixel position of the **two sleeve openings** (where the arms start), the **hip** (where the scabbard crosses the sash) and the **feet baseline**, so the game can attach arms, sword and cloth.

**Step 3, the ninja as whole poses (added 2026-11-30).** The designer on step 2's sheet: "Everything is good, except the assembled ninja looks all messed up." The ronin's whole painted poses work; the ninja pasted together from a torso and separate limbs does not (no shoulders, limbs at another scale and finish, joints that don't meet). So the ninja is repainted **the way the ronin was: whole figures, one per key pose**, arms, hands and legs included, and the game snaps between them. Same style and rim as the ronin's finals (use `docs/art/final/ronin/ronin-ready.png` as the style reference and `docs/art/candidates/ronin/ninja-body-A.png` for the ninja's look: slim, angular, a head wrap, a short sword's scabbard across the back, a sash, split-toe shoes).
- **Hands closed as if gripping, but holding nothing:** the kunai (`ninja-kunai.png`, kept) is placed in the hand by the game, so its steel can be judged and its glint lit.
- **No long ties:** the head wrap ends in a knot with two short stubs at the back of the head; the game adds the streaming ties as moving cloth.
- Eyes: a dark slit only (the game lights them).
- Facing right, the whole figure well inside a 1024 x 1024 transparent canvas, the same man at the same scale in every pose. Shown about 110 px tall: check each at that size on the red sky.
- Four poses, high quality, the first used as the reference for the rest: `ninja-run-1` and `ninja-run-2` (two phases of a low, fast run: opposite legs forward, body leaning in, the kunai hand held back and low), `ninja-tell` (stopped in a deep crouch, the kunai hand cocked back behind the head, the free hand forward for balance), `ninja-strike` (airborne, lunging forward, the kunai arm thrust out straight ahead, legs tucked behind).
- Files in `docs/art/candidates/ronin/`; a contact sheet `sheet-36c.png`: the four large, and at 110 px tall facing the ronin (`ronin-ready`, 150 px) on the red sky and moon, with the kunai pasted into the hand. Add to the handoff, per pose: the **grip point** of the kunai hand and the direction the kunai points, the **knot** at the back of the head, and the feet baseline (or "airborne"). About US$0.80 to 1.20.

**Decided (the designer, 2026-11-30), on step 3's sheet: "This looks way better, go."** The ninja's whole poses are picked and copied to `docs/art/final/ronin/` (`ninja-run-1`, `ninja-run-2`, `ninja-tell`, `ninja-strike`, `ninja-kunai`). Every enemy will be whole painted poses that snap, like the ronin. What step 3 learned is the way to make them: paint on a flat pure-green ground and cut the figure out in code (asking for a transparent ground gives hollow bodies), and describe each limb one by one when a pose must differ from the reference.

**Step 4, two more ninja poses (added 2026-11-30; small, about US$0.30 to 0.45, which keeps the ledger under the US$80 budget: stop if it would not):** same man, same scale, same method as step 3, with `docs/art/final/ronin/ninja-run-1.png` as the reference. Write both straight into `docs/art/final/ronin/` (the look is picked).
- `ninja-run-2.png`, **replacing** the weak one: the clear opposite stride of `ninja-run-1`. In run-1 the near leg is forward and bent and the far leg trails; here the **far leg is forward and bent, the near leg is stretched out behind with the toe just leaving the ground**, and the arms have swapped too (the kunai fist now forward and low, the free fist back). Played as a two-frame loop with run-1 it must read as a stride.
- `ninja-reel.png`, new: **knocked back and off balance** after his blade is parried: leaning away backwards (to the left, since he faces right), the kunai arm flung up and back, the free arm out for balance, one foot off the ground, the other heel planted.
- A small sheet `docs/art/candidates/ronin/sheet-36d.png`: run-1, the new run-2 and reel large, and the two run steps side by side at 110 px on the red sky. Add their points (kunai grip and direction, knot, baseline) to the handoff.

**Step 5, a painted shuriken (added 2026-11-30; small, about US$0.20 to 0.40, stop if the ledger would pass the US$80 budget).** The designer: "perhaps the shuriken can be painted." The shuriken is Ronin's focus meter, top left of the screen (see `docs/games/ronin/frames-v02/night.gif`): six points that light one by one with clean kills; full, it glows and waits for a tap that starts bullet time. Today it is drawn in code. Paint it in the game's look (the ronin's finals in `docs/art/final/ronin/` are the style reference): a **six-pointed throwing star seen flat from above**, dark near-black steel with thin pale edge highlights (`#f6cfba`) and a small hole at the centre, hand-drawn (slightly irregular edges, not a vector icon), **but evenly six-fold: one point straight up, the points 60 degrees apart and all the same length**, because the game lights each point by itself with a glow drawn in code. No glow, colour, shadow or ground in the painting. Same method as step 3 (a flat green ground, cut out in code), 1024 x 1024, centred with a clear margin.
- **Three options** that differ in outline, medium quality: `shuriken-A` slim straight blades; `shuriken-B` broad leaf-shaped blades; `shuriken-C` curved, hooked blades like a windmill. Files in `docs/art/candidates/ronin/`, added to `candidates.json`.
- A sheet `docs/art/candidates/ronin/sheet-36e.png`: each option large on a dark ground, and **at 56 px in the top-left corner of the red sky**, once dark (empty), once with three points lit and once with all six lit (paint the lit points on the sheet in code: a pale-gold wedge glow over each lit point), so the designer sees it as the meter.
- Handoff: the centre and the outer radius of each, and the angle of the first point.

**Decided (the designer, 2026-11-30): "the curved shuriken."** The focus meter is option C (hooked, windmill blades), copied to `docs/art/final/ronin/shuriken.png`. Its points are lit one by one in code.

**Step 6, a painted katana and a steadier ninja run (added 2026-11-30; about US$0.60 to 0.90, stop if the ledger would pass the US$80 budget).** The designer played the disarm sketch (`docs/games/ronin/sketches/disarm.html`): cutting a fighter's weapon hand disarms him, his blade blocks. Two things from that play:

1. **"The katanas gotta be better still."** The ronin's katana is drawn in code (see it in `docs/games/ronin/sketches/ronin-painted/ronin-painted-poses.png`): a thin bent line. Paint it as its own rigid piece, which the game turns in his hands like the kunai. A real katana: a long, gently curved single-edged blade, the **cutting edge on the outside (convex side) of the curve**, a clear angled tip, a small round guard, a long two-handed grip wrapped in a diamond pattern, a pommel cap. Lying horizontal, tip to the right, **edge downward**, grip to the left. In this game the blade is the brightest thing on screen: **pale moonlit steel** (near white, `#fdf0e1`, a slightly darker spine and a thin brighter edge line), the guard and grip near-black with a thin pale rim (`#f6cfba`). No glow, blood, motion lines or ground. Same cut-out method as step 3 (green ground). 1536 x 512, with margin. **Three options**, medium quality: `katana-A` slender and classic; `katana-B` a touch broader with a visible wavy temper line along the edge; `katana-C` longer with a deeper curve. On the sheet show each large, and **in the ronin's hands at game size on the red sky** (paste it over `ronin-ready`, `ronin-cut-down` and `ronin-cut-across` from `docs/art/final/ronin/`, the grip at the sleeve openings, the blade about 85 px long where the ronin is 150 px tall).
2. **"The kunai snaps back and forth, so it's tough to get the forward frames."** In the two run paintings the arms pump, so the kunai hand jumps from behind him to in front of him every step, and the hand cannot be aimed at. Repaint the run as a **stalking run with the kunai held out in front the whole time**: `ninja-run-1` and `ninja-run-2`, same man and scale as `docs/art/final/ronin/ninja-tell.png` (use it as the reference), low and leaning forward; **in both, the near arm is stretched forward at chest height, fist closed and empty (the game puts the kunai in it), at the same place relative to his chest**; the far arm tucked back at the hip; **only the legs differ** (one a low drive with the near knee forward, the other a high-knee phase, as the current pair). Check by flipping the two at 110 px: the legs must stride and the forward fist must hardly move. These replace the run poses in `docs/art/final/ronin/`; keep the old pair as `ninja-run-1-pump.png` and `ninja-run-2-pump.png` in `candidates/`.

Sheet `docs/art/candidates/ronin/sheet-36f.png` for both parts; handoff: for each katana the grip centre, the guard and the tip in pixels; for the run poses the forward fist's point and the kunai's direction.

**Decided (the designer, 2026-11-30): katana B** ("I like B because of the texture of the blade"), copied to `docs/art/final/ronin/katana.png`. The kunai-forward run pair is in `final/` too and is wired with the disarm rules, not before (a forward kunai without the hand rule would only block more cuts).

**Step 7 of Pack 36, the ronin's fall (added 2026-11-30; small, about US$0.40 to 0.70).** The designer: "We need an animation for the ronin dying." Two more poses of the same man as `docs/art/final/ronin/ronin-exposed.png` and `ronin-sheathe.png` (use them as the references; same hat, robe, sash tails, scabbard at the hip, same scale and rim; same way of making them as the Pack 36 finals, read the handoff). Unlike the other ronin poses these have **hands, and no sword** (the game shows his katana struck from his grip and standing in the roof beside him). Facing right, whole figure inside a 1024 x 1024 canvas, written straight into `docs/art/final/ronin/`:
- `ronin-kneel.png`: dropped to one knee, the body sagging forward, head bowed so the hat hides the face, one fist pressed to the roof to hold himself up, the other hand clutching his side. Still fighting to stay up.
- `ronin-fallen.png`: the end. Sunk back onto both knees and slumped forward, arms slack, head down; **his hat has come off and lies on the roof just in front of him** (part of the same painting), so his bare head and topknot show for the first time. Quiet, not gory: no blood, no wound.
A small sheet `docs/art/candidates/ronin/sheet-36g.png`: `ronin-exposed`, `ronin-kneel`, `ronin-fallen` in a row, large and at 150 px on the red sky (they play in that order). Handoff: each pose's feet or knee baseline, the planted knee's x, and the figure's box.

### Pack 37: Ronin, the other five fighters as painted poses (designs first, added 2026-11-30)

**For:** Ronin v0.4 (`docs/games/ronin/prd-v0.4.md`; `docs/games/ronin/frames-v04/night.gif` shows it). The ronin and the ninjas are painted whole poses that snap (Pack 36); the other five fighters are still drawn in code as blocky figures and look plain beside them (`docs/games/ronin/frames-v04/lineup.png`: the ninjas left of the ronin are painted, the five to his right are the code figures). The designer: "the ronin and ninjas look way better", and enemies are "whole poses that snap; articulated bodies don't work very well." Paint the five the same way.

**How Pack 36 learned to make these** (read `docs/art/HANDOFF-ronin-pack36.md`, steps 3, 4 and 6): paint on a flat pure-green ground and cut the figure out in code (a transparent ground gives hollow bodies); describe each limb one by one when a pose must differ from its reference; ask for a different pose, not "the opposite leg"; check every pose at game size on the red sky beside the ronin. Style reference for all: `docs/art/final/ronin/ronin-ready.png` and `ninja-tell.png`: near-black silhouettes (`#0a0709`), a thin warm moonlit rim (`#f6cfba`) on the upper edges, faint dark fold lines, nothing else lit. Eyes are dark slits (the game lights them). **Hands closed and empty in every pose: the game puts the weapon in the fist** (the weapon is its own piece so its steel can be judged). Facing right, the whole figure well inside a 1024 x 1024 canvas, one man at one scale across his poses. Don't imitate any existing show, film or game or its characters.

**Use the game's own figures as the pose reference.** `docs/games/ronin/frames-v04/hands.png` is a sheet of every fighter in every pose the game uses (labelled; the green ring marks the weapon fist), and `lineup.png` shows their heights against the ronin. Crop the cell for the pose you are painting and give it to the model as the pose to follow, with the style references above: same pose, our painted look. This is the "mannequin" the designer asked about.

**The five, each with an outline nobody could confuse** (they are all grown men; heights are against the ronin at 150 px):
| Fighter | Outline | Height | Weapon piece |
| --- | --- | --- | --- |
| `swordsman` | lean, a topknot and loose wild hair, a short open jacket, a sash with one long tail | about 145 px | a plain katana, darker and plainer than the ronin's |
| `spearman` | a wide, flat conical war hat, a padded coat, a banner pole stub on his back | about 150 px | a halberd: a long pole (about twice his height in all) with a big curved blade |
| `brute` | huge and round-shouldered, bare arms, a shaved head with a small topknot, a thick rope belt | about 175 px, the widest | an iron-studded club, as long as his arm |
| `armoured` | a samurai in full armour: a helmet with a crest and neck guard, broad shoulder plates, a chest plate, skirt plates | about 155 px | a katana |
| `heavy` | the masked leader: a snarling metal mask, big pauldrons, a long coat, taller and broader than the armoured samurai | about 170 px | a nodachi: a very long sword, half as long again as a katana |

**Step 1, the designs (stop after it for the designer's look):** one pose each, **guard** (how he stands and advances with his weapon ready: the cells labelled "guard" in `hands.png`; for the armoured samurai and the heavy the guard is low, hands at the hip, as in `frames-v04/armor-guard-low.png`). **Two options per fighter** that differ in outline, medium quality: `swordsman-guard-A.png`, `-B`, and so on, in `docs/art/candidates/ronin/`, added to `candidates.json` as pack 37. A contact sheet `docs/art/candidates/ronin/sheet-37.png`: each option large on a dark ground with the game's code-drawn weapon sketched in his fist (a plain pale line is enough), and **a line-up at game size on the red sky and moon: the ronin (`ronin-ready`), a painted ninja, then the five (option A of each, then option B of each), at the heights above**, so the designer sees the whole cast together. About 10 images, about US$1.30 to 2.

**Step 2, after the designer's picks (a later session):** for each picked fighter, four more poses from the same man (`-walk` a second step of his advance, `-tell` the wind-up, `-strike` the blow, `-reel` knocked back or disarmed and reeling), and his weapon as its own piece (lying horizontal, grip left, like `docs/art/final/ronin/katana.png`). About 25 images at high quality with retries, about US$5 to 7. Not part of step 1.

**Handoff:** `docs/art/HANDOFF-ronin-pack37.md`: the sheet link; for each image the weapon fist's point, the feet baseline and the figure's box; what went wrong and how it was made.

**Decided (picked by the orchestrator on 2026-11-30, as the designer asked: "you pick"; the designer may swap any):** swordsman **A** (upright, wild topknot: unlike the crouching ninja), spearman **B** (the wide war hat with the banner stub on his back: unlike the ronin's hat), brute **A** (the round, rope-belted bulk reads cleanest), armoured **A** (broad plates and crest read as armour at game size), heavy **B** (the great wild mane: an outline nobody else has). Copied to `docs/art/final/ronin/<fighter>-guard.png`. The swordsman is drawn small on the sheet's line-up: the game scales each fighter to the heights in the table.

**Step 2, the poses and the weapons (two sessions at once, 2026-11-30).** For each fighter, from his picked `docs/art/final/ronin/<fighter>-guard.png` as the reference (the same man, the same scale, the same making; if the guard's edge is rough at game size, repaint it at high quality first), four more whole poses at high quality, written into `docs/art/final/ronin/`, **hands closed and empty** (the weapon is the game's piece), facing right, well inside 1024 x 1024. Use the matching cell of `docs/games/ronin/frames-v04/hands.png` as the pose reference and describe each limb one by one:
- `<fighter>-walk`: the second step of his advance in guard (the other foot forward), the weapon fist held where the guard holds it, so the two frames flip as a walk and the fist hardly moves.
- `<fighter>-tell`: the wind-up, held: the weapon arm (or both arms for the two-handed weapons) drawn back and raised for the blow. Swordsman: the fist raised high behind his head. Spearman: both fists drawn back along his right side, the body coiled for a sweep. Brute: both fists raised over his head. Armoured: the fist raised high at his shoulder, the body square. Heavy: both fists raised over his right shoulder, the long sword's weight pulling him back.
- `<fighter>-strike`: the blow landing: the weapon arm swung through and down in front of him, the body thrown forward over the front foot.
- `<fighter>-reel`: knocked back and off balance, the weapon hand flung open and empty (he may have just been disarmed), one foot leaving the ground.

**And his weapon, as its own piece** (like `docs/art/final/ronin/katana.png`: lying horizontal, grip left, tip right, cutting edge down, the steel pale `#fdf0e1` with a darker spine, the fittings near-black with a thin pale rim; 1536 x 512, cut out the same way):
- `swordsman-katana`: a plain soldier's katana, simpler fittings than the ronin's.
- `spearman-halberd`: a long dark pole with a big curved blade at the right end and a small butt spike at the left; 2048 x 512; the pole near-black with a pale rim line, the blade pale steel.
- `brute-club`: a thick tapering club studded with iron, grip left; dark wood near-black with pale-rimmed studs (it is not steel-pale: it is the one dark weapon).
- `armoured-katana`: a katana with heavier, squarer fittings.
- `heavy-nodachi`: a very long, deeply curved great sword, the grip a third of its length; 2048 x 512.

**The two sessions** (they share the ledger and the handoff: pull before you commit, keep the other session's lines, and recompute the ledger's total from the rows): **session X: swordsman, spearman, brute; session Y: armoured, heavy.** Each makes a contact sheet (`sheet-37x.png`, `sheet-37y.png`): each fighter's five poses in a row, large, with his weapon pasted in the fist; and the same at game size on the red sky beside the ronin, at the heights in the table. In the handoff, per image: the weapon fist's point and the angle the weapon points, the feet baseline (or the planted foot), the figure's box; per weapon: grip centre, guard or collar, tip. About US$3 to 4 a session with retries.

**Step 3 of Pack 37, the heavy's armour made visible (added 2026-12-01; about US$1 to 1.50).** In the game the heavy wears plates that turn a blade (a mask, shoulder plates). The picked design (B: hooded, maned, a long ragged coat) shows none, so a build had to take his plates away, and the night got about 29% easier: a rule the eye cannot see is not fair, and a fighter who lost his rule lost his point. Give the same man armour the eye can see, **without changing his pose or his outline's character**:
- Repaint each of the five poses in `docs/art/final/ronin/` (`heavy-guard`, `-walk`, `-tell`, `-strike`, `-reel`), **each from its own existing painting as the reference: the same figure, the same pose, the same scale, the fists, feet and head exactly where they are**, the mane, the hood and the ragged coat kept. Add:
  - **a snarling metal mask** covering his face under the hood, its brow and jaw edges catching the moon (a pale rim line), readable in profile at game size as a hard shape, not hair;
  - **two big layered shoulder plates (pauldrons)**, each of three stacked plates flaring out past the line of his shoulders so they change his outline, each plate edge rimmed pale;
  - **a broad plated collar or chest plate** showing at the open front of the coat, rimmed pale.
- Hands closed and empty as they are ("plain closed fists, no hilt, no handle"); `-reel` keeps its open flung hand.
- Overwrite the five files (keep the old ones as `docs/art/candidates/ronin/heavy-*-plain.png`). Sheet `docs/art/candidates/ronin/sheet-37z.png`: old and new of each pose side by side, large, and the five new at game size (170 px) on the red sky beside the ronin and the armoured samurai, with the nodachi in his fists. **At game size the mask and the shoulder plates must read as armour**; if they do not, strengthen them.
- Handoff (add to `docs/art/HANDOFF-ronin-pack37.md`): for each pose, the box of the mask, of each pauldron and of the chest plate, in pixels; and say for each pose whether the weapon fist moved from the point in the table (it should not).

### Pack 38: Ronin, the hermitage and the brush (designs first, added 2026-12-01)

**For:** Ronin v0.12 (`docs/games/ronin/prd-v0.12.md`, a draft whose place and brush are settled; `docs/games/ronin/story.md` for who he is). The game's first night stops being a rooftop: an old sword-master, now a painter, lives alone at **a hidden home on a rock shelf beside a tall waterfall in the mountains**, and on the first night he fights with his brush. The designer's words: "a far away hidden house in the mountains. Maybe he lives by himself in a grotto next to a waterfall"; "he's painting in his cave"; and, later, "the country house level". A rough code sketch they liked shows the layout and nothing more: `docs/games/ronin/sketches/ronin-road/hermitage.png`. This is the first painted place in a game whose places have all been drawn in code, so it sets how every later place will be made: say in the handoff what you learned.

**The look to match** is the game as it is: open `docs/games/ronin/frames-v08/lineup.png` and `docs/games/ronin/frames-v10/steps.png`. Near-black silhouettes (`#0a0709`) with a thin warm moonlit rim (`#f6cfba`) on upper edges and faint fold lines, against a deep red night sky and a huge pale moon; only blades, eyes and small lights are lit; flat and graphic, no ink-wash, no paper, no pixel art. Pack 36 and 37's lessons hold (`docs/art/HANDOFF-ronin-pack36.md`, `HANDOFF-ronin-pack37.md`): paint on a flat pure-green ground and cut out in code; check everything at game size.

**What the game needs from the place** (so the fight runs on it unchanged):
- **The sky and the moon are not in the painting.** The game draws them in code behind it, and the moon changes colour as the night is fought. The painting is the place alone, cut out: everything that stands in front of the sky.
- **A level ground line** right across, where the rooftop's floor is in the frames above (about three-quarters of the way down a 874 x 402 stage), clear and flat for the middle two-thirds of the width, where the ronin stands and the fight happens. Below it, the rock face dropping into the gorge (men climb up over this edge). Above and behind it at the sides, rocks or ledges a man can crouch on before dropping down. A path coming in level from the left.
- **The waterfall,** tall, at one side, pale: with its mist it is the picture's second light after the moon, and the one thing in the place that is not near-black.
- **His home,** small, at the same side as the falls or the other (your options): one warm lamp, and through its opening a low table with paper and an ink stone, a hanging scroll with a few brushed strokes.
- Pines. Nothing in the middle of the stage taller than a man's knee, so no fighter is ever hidden.

**Step 1, the designs (stop after it for the designer's pick):**
- **The place, three options that differ in what his home is,** medium quality, wide (the stage is 874 x 402; paint at the widest size the model gives and say how it is cropped): **A, a grotto:** the mouth of a cave in the rock beside the falls, lit from inside. **B, a country house:** a small thatched mountain house with a deep porch on the shelf, the falls behind it. **C, both:** a timber front and porch built across the mouth of a cave. Files `hermitage-A.png`, `-B`, `-C` in `docs/art/candidates/ronin/`, cut out on transparency, added to `candidates.json` as pack 38.
- **The brush, three options,** as its own piece exactly like `docs/art/final/ronin/katana.png` (lying horizontal, grip left, tip right, 1536 x 512, cut out): a long calligraphy brush he can hold in two hands like a sword, a dark lacquered handle about the katana's length with a thin pale rim, and a full pale tuft loaded with black ink at the tip. **A** slim and long; **B** a great thick-headed brush; **C** with a cord and tassel at the grip end. Files `brush-A.png`, `-B`, `-C`.
- **A contact sheet, `docs/art/candidates/ronin/sheet-38.png`:** each place composited at game size (874 x 402) over the game's red sky and pale moon, with `docs/art/final/ronin/ronin-ready.png` standing on the ground line at his game height holding each brush in turn, and two or three painted ninjas (`ninja-run-1`, `ninja-tell`) arriving, so the designer sees the game and not a painting. Then each place and each brush large and labelled.
- About US$1.50 to 2.50. Stop if the ledger would pass US$120.

**Decided (2026-12-01).** The designer, on the sheet: "I kind of like all the backgrounds, but especially A or C; maybe C makes more sense", and of the brushes, "I like the long brush or the C brush better than the huge one." So: **place C** (a timber front and porch built across the mouth of a cave, beside the falls) and **brush C** (slim, with the cord and tassel at the grip end), picked between their two leanings by the orchestrator; the designer may swap either.

**Step 2, the finals (added 2026-12-01; about US$2.50 to 4, stop if the ledger would pass US$120).** Read `docs/art/HANDOFF-ronin-pack38.md` first: step 1 found what goes wrong.

1. **The place, at high quality, repainted so the fight can be seen.** Keep everything the designer liked in C (`docs/art/candidates/ronin/hermitage-C.png`: the timber front and deep porch across a cave mouth, the lamp, the table and scroll inside, the tall pale falls beside it, the pines, the rock shelf and the gorge under it), and fix what step 1 got wrong:
   - **His home and its cliff stand in the right-hand quarter of the stage only.** From the left edge to about 70% of the width nothing stands above the ground line except low things (a stone, a tuft, a pine well back and small), so that fighters are seen against the sky. In step 1 the home began at half the width and the ninjas on the right vanished, black on black.
   - **The path comes in level from the left edge,** continuing the ground line; rocks may rise behind it at the far left, a ledge a man could crouch on.
   - **A rock ledge above the home's roof,** where a man could crouch before dropping.
   - The falls stay in front of rock, not sky (their mist is opaque), and may carry on over the shelf's edge into the gorge, as A's did.
   - The rim on rock and timber in the cast's colour (`#f6cfba`), not brown-gold; the lamp stays warm.
   - Delivered as **three cut-out layers that register exactly** (the same canvas size, so the game can stack them): `hermitage-back.png` (the cliff, the cave, the falls, the far rocks), `hermitage-home.png` (the timber front, porch, lamp and what shows inside), `hermitage-ground.png` (the rock shelf's top edge and the face dropping into the gorge), into `docs/art/final/ronin/`. If the model will not give registered layers, paint it whole and cut it into those three in code, and say so.
2. **The brush,** `docs/art/final/ronin/brush.png`: C at high quality, the same piece and placement as `katana.png` (lying horizontal, grip left, tip right, 1536 x 512), the tassel hanging free so the game can swing it.
3. **The katana in its scabbard,** `docs/art/final/ronin/katana-sheathed.png`: the game's katana (`katana.png`) sheathed, as one piece the same way round and size, a dark lacquered scabbard with a thin pale rim and a cord.
4. **One new pose of the ronin,** `docs/art/final/ronin/ronin-regard.png`, from `ronin-ready.png` as the reference (the same man, the same scale, the feet where they are): standing, both forearms raised level before him with the hands open and empty, palms up, as if a sword lay across them (the game lays the sheathed katana there), his head bowed to look at it.
5. **The past, as ink paintings** (a different manner from the rest of the game on purpose: these are his own paintings; black ink on pale paper, brushed, spare, a few grey washes, no colour, no lettering, nothing gory):
   - `flashback-1.png`: a hall after a battle; an old lord kneeling, his sword laid on the floor before him, one hand out toward a small boy who stands half behind a screen; a swordsman standing over them with his blade lowered. The moment a dying man asks for his son's life and is heard.
   - `face-young.png` and `face-old.png`: the swordsman's face, twice, **the same man from the same angle at the same size on the same canvas so one can dissolve into the other**: about thirty, as he was that night; and thirty years on, as he is now, lined, grey at the temples, the same eyes. Paint the old from the young as its reference.
6. **A contact sheet, `docs/art/candidates/ronin/sheet-38b.png`:** the place at game size over the game's sky and moon with the ronin holding the brush and three ninjas arriving (two of them on the right, to show they can now be seen); the ronin in `regard` with the sheathed katana laid across his hands; the flashback; the two faces side by side and one at half-and-half dissolve.

**Step 3, a painted moon (added 2026-12-01; about US$0.50 to 1; its own short session, or with Pack 39).** The designer, on seeing the painted hermitage: "The beauty of this background makes me think that we need a painted moon." The game's moon is a flat disc with three faint circles drawn in code, and beside a painted place it looks drawn in code. But the moon is not scenery: it is the game's largest light, **it changes colour as a night is fought** (warming through orange to a blood moon as the player kills, gaining pale rings as they spare: `docs/games/ronin/frames-v10/steps.png`), and **the night's character is brushed across it at dawn** (`frames-v10/dawn.png`), so:
- Paint it **pale and nearly colourless** (the game tints it), a full round disc filling a square canvas, cut out, about 1024 px: a moon with a real surface (soft seas and highlands, a faint limb glow), in the flat graphic manner of the cast and the place, not a photograph.
- **Its middle stays quiet,** low in contrast, so a brushed character in black, red or white reads on it; the detail gathers toward the edges.
- **Three options** that differ in how much surface they show: A, barely there, a breath of tone; B, clear seas; C, bolder, almost brushed. `moon-A.png`, `-B`, `-C` in `docs/art/candidates/ronin/`, in `candidates.json`.
- **A sheet, `docs/art/candidates/ronin/sheet-38c.png`:** each moon at game size behind the hermitage and the ronin; each tinted in code to the blood moon's red and to the middle orange; and each with a character brushed over it in black, red and white (cut one from `frames-v10/dawn.png`), to show it still reads.

**Decided (2026-12-01):** the designer, on `sheet-38c.png`: "I like moon B actually." `moon-B.png` copied to `docs/art/final/ronin/moon.png` (the medium-quality candidate as it is; repaint at high quality only if it shows soft at game size once wired).

**Step 4, the past in panels (added 2026-12-01; about US$2.50 to 4; stop if the ledger would pass US$120).** The designer saw `docs/art/final/ronin/flashback-1.png` and asked for the rest of that night, in their words: "we need more panels like: one where the old man does seppuku; one where the young warrior notices the young boy, and then decides to spare him and rips his clan insignia and goes to the wilderness instead. And while we're at it we can also make one with his students, and one where he disarms them, and then them being punished for it by being lashed or something, Japanese style, and holding their shame and grudge and swearing to kill their master."

These are his own ink paintings of one night twenty years ago (the designer, 2026-12-02; it read thirty before), shown to the player a piece at a time across the game (`docs/games/ronin/story.md`). **Paint every panel in the manner of `flashback-1.png`,** given to the model as the style reference each time: black ink on pale paper, brushed, spare, a few grey washes, no colour except where a panel below asks for one small red, no lettering, 1536 x 1024. **He is the same man in every panel:** `face-young.png` and the standing swordsman of `flashback-1.png` are his reference (about thirty, a topknot, a plain dark robe and hakama, lean). **Restraint is the manner:** these are remembered, not witnessed; the worst of each moment is left outside the frame or just before it. Nothing gory, no wounds, no blood but the one red noted.

The panels, in the order of that night, into `docs/art/final/ronin/`:
1. `past-notices.png`: **he notices the boy.** Close: the swordsman's face turned, his eyes finding a small boy who looks back at him from behind the edge of a screen; between them, out of focus, the old lord's bowed back.
2. `past-death.png`: **the old lord's end.** From behind and a little above: the old man kneeling alone in the empty hall in a white under-robe, his back straight, a short blade wrapped in paper lying on a low stand before him, his hand reaching for it; the swordsman a still dark shape at the edge of the frame, the boy's face hidden against the screen. The moment before, and no more.
3. `past-insignia.png`: **he tears off his clan's insignia.** His hand pulling the round crest from the breast of his robe, threads giving; on the floor below, the lord's sword. The crest itself is a plain ring with a single brushed stroke across it (the game will draw its own crest over it later; keep it simple and unlike any real family's). The one panel with colour: the torn cloth of the crest a small dull red.
4. `past-wilderness.png`: **he walks into the wilderness.** Very small, from far off, a lone figure with no crest and a wide hat walking up a mountain path toward peaks and mist, the burnt hall small behind and below him; most of the paper empty.
5. `past-students.png`: **his students.** Five young fighters standing in the hall behind where he stood, weapons in hand, looking at the boy: they want him dead. Each is one of the game's five fighters as a young man, to be recognised later by his outline (see `docs/games/ronin/frames-v08/lineup.png` and `docs/art/final/ronin/<fighter>-guard.png`): a lean swordsman with a topknot and wild hair; a spearman in a wide flat war hat with a halberd; a huge bare-armed brute with a club; a samurai in full armour with a crested helmet; a tall masked man in a long coat with a very long sword.
6. `past-disarm.png`: **he disarms them.** One instant: the swordsman low at the centre, his blade just finished its arc, and five weapons in the air, turning, struck from five hands; the five reeling back with empty hands; the boy behind him untouched. No one is cut.
7. `past-punished.png`: **they are punished.** A castle courtyard, grey; the five kneeling in a row, stripped to the waist, heads down; an officer behind them with a bamboo rod raised; a lord's dais in shadow at the back with a seated figure watching. The rod raised, not landed.
8. `past-vow.png`: **the vow.** Night; the five kneeling in a circle around their five weapons laid points together on the ground, one hand each on the heap, their faces hard; shame and a grudge held. They swear to kill their master.

**A sheet, `docs/art/candidates/ronin/sheet-38d.png`:** the eight in order with `flashback-1.png` at its place (it comes first), each labelled with its moment; and a second row showing each at the size the game will show it (about 600 px wide) to check it still reads. Add a step 4 section to the handoff: what each shows, what was refused or went wrong and how it was reworded, and which panels do not match the others in manner or in the man.

**Step 4b, the panels' second round (added 2026-12-01; about US$2 to 3.50; stop if the ledger would pass US$120).** The designer, on `sheet-38d.png`: "The ronin cinematic art is amazing, but the character consistency for the students is lacking, and the lashings should have their backs scarred. Right now it's one person in front of them; they all look the same and they're facing the executor. Also when he disarms them they're on both sides of the peeping wall. If you fix these geometries and character consistency it will be perfect. The style is amazing, I love it. I love the one where he heads into the wilderness; maybe you can make more, and we can show a few panels of him going into the wilderness and then finding the waterfall."

The manner is right and stays exactly as it is (`flashback-1.png` and the step 4 panels as the style reference every time). Panels 1 to 5 of step 4 are kept untouched. Two jobs:

**A. The five students must be five men, the same five in every panel.** `past-students.png` (step 4's panel 6) already has them right, each with his own outline: the lean swordsman with a topknot and loose hair; the spearman in a wide flat war hat with a halberd; the huge bare-armed brute with a club; the samurai in full armour with a crested helmet; the tall masked man in a long coat with a very long sword. The later panels lost them: five identical men.
- **First make a model sheet, `docs/art/candidates/ronin/past-five-sheet.png`:** the five side by side, full figure, front and back, in the panels' ink manner, taken from `past-students.png` (crop each as his reference), with the build, hair, headgear and weapon that make each one himself. Then **give that sheet to the model as a reference for every panel below,** with the style reference, and name each man by his place in it.
- **Repaint `past-disarm.png`: the geometry.** The swordsman (the hero) low at the centre, his blade just through its arc. **Behind him, on the left, the screen with the boy looking round it, and nobody else on that side.** **All five students in front of him, on the right,** thrown back with empty hands, each recognisably himself; in the air above them their five weapons, turning: a katana, a halberd, a club, a second katana, the very long sword. Nobody is cut.
- **Repaint `past-punished.png`: seen from behind the five, so their backs fill the picture.** A castle courtyard, grey. The five kneel in a row with their backs to us, stripped to the waist, **their backs marked with the dark welts of the lash** (brushed strokes across the skin; marks, not open wounds, no blood), each back his own: the brute's broad, the lean swordsman's narrow, the armoured man's helmet and the spearman's war hat set down beside them, the masked man still masked. **The man with the bamboo rod stands behind them, between them and us or at the side, never in front of them,** the rod raised. Beyond them, facing us, the lord's dais in shadow with a seated figure watching.
- **Repaint `past-vow.png`:** the same circle at night round the five weapons laid points together, but the five are the five: by their outlines and by their five different weapons in the heap.

**B. More of his road into the wilderness, ending at the waterfall.** `past-wilderness.png` is the one the designer loves; keep it and paint its sequel in the same spare manner, most of the paper empty, the figure small, a wide hat, no crest:
- `past-road-1.png`: **the high pass.** Snow or driving wind on a bare ridge, the small figure bent into it, the lowlands lost in cloud behind.
- `past-road-2.png`: **the forest.** Rain in tall pines or bamboo, the path a thread, the figure smaller still.
- `past-road-3.png`: **he finds the waterfall.** A gorge opening, a tall pale fall, a dark cave mouth in the rock beside it, empty; the figure stopped at the edge of the shelf, looking. It is the place of `docs/art/final/ronin/hermitage-back.png`, thirty years before the house was built: the same fall and rock, no timber front, no lamp.
- `past-road-4.png`: **he puts the sword away.** At the cave mouth, kneeling, he lays the sheathed katana into a cleft in the rock, wrapped in cloth; a small fire behind him. The end of that life.

**A sheet, `docs/art/candidates/ronin/sheet-38e.png`:** the model sheet of the five; old and new of the three repainted panels side by side; the wilderness run in order (`past-wilderness`, then the four); then all the panels of the past in story order at the game's width. Keep the step 4 originals of the three repainted panels as `docs/art/candidates/ronin/past-<name>-v1.png`. Add a step 4b section to the handoff: how the five were held (and where they still slip), what was refused or reworded.

**Step 4c, two small things (added 2026-12-02; under US$1).** The designer, on `sheet-38e.png`: "In the panels everything looks great, except I would say the punisher looks a bit too much like the samurai, and if you could give him some special uniform then we would be pretty perfect. The only thing is, if the sword is put away in this hole, it would be good to retrieve it from the hole, to connect with the story."

1. **Repaint `past-punished.png` once more, changing only the man with the rod.** He is dressed and built like the hero (a topknot, a plain dark robe), so the eye takes him for the hero beating his own students. Make him plainly **an officer of the lord's household**: a formal stiff-shouldered vest over his robe with a round crest on the back and chest (a plain ring crossed by one bar: not the hero's crest, and unlike any real family's), a low black lacquered cap tied under the chin, heavier and older than the hero, his sleeves tied back for the work. Everything else in the panel exactly as it is (the five from behind with marked backs, the hat and helmet set down, the lord watching): give the current `past-punished.png` to the model as the composition to keep, and the model sheet for the five. Keep the current one as `docs/art/candidates/ronin/past-punished-v2.png`.
2. **The sword as he hid it, `docs/art/final/ronin/katana-wrapped.png`:** the game's sheathed katana (`katana-sheathed.png`) wrapped along its whole length in pale, weathered cloth bound with cord in three places, as one piece the same way round and the same size (lying horizontal, grip left, 1536 x 512, on green and cut out), in the game's flat manner, not the ink panels'. It is what he draws out of the cleft in the rock at the first dawn, thirty years after `past-road-4.png`.

**Sheet `docs/art/candidates/ronin/sheet-38f.png`:** the punished panel before and after, large; the wrapped sword, and the wrapped sword laid across the open hands of `ronin-regard.png` at game size on the red sky. Add a step 4c section to the handoff.

**Step 5, his paintings about the place (added 2026-12-02; designs first, stop for the designer's pick; about US$2).** The designer, on the first GIF of night 1 at the hermitage (`docs/games/ronin/frames-v12/hermitage.gif`, when it has landed; until then the place is `hermitage-back.png`, `hermitage-home.png`, `hermitage-ground.png` laid over each other, and `docs/art/candidates/ronin/sheet-38b.png` shows it): "I think it would be nice if there were paintings in the background too, to show that he's been painting, not just the one on the ground, to anchor his holding a paintbrush." He has lived here alone for thirty years as a painter (`docs/games/ronin/story.md`). The place should say so before a word is read.

**What to paint: pieces on flat green, cut out (Pack 36's method), in the game's flat manner (the place's, not the ink panels'), that the build lays over the three layers.** Do not repaint the three layers. Each piece is lit by his lamp or the moon: pale paper going warm near the lamp, never bright white (men fight in front of them, and a black man in front of pale paper should read better, not worse).
- **Hanging scrolls** for the wall and porch of his home: three or four tall scrolls of different lengths, slightly weathered, one stirring at its lower corner. Ink paintings on them, small and quiet: the falls, a mountain in mist, a pine, a crane or heron, a plain brushed circle. **One scroll hangs with its face to the wall** (we see only the blank back and the roller): the game hints at his past and does not tell.
- **Paintings drying on a line:** a cord with five or six sheets pegged along it, lifting a little in the wind, to hang between his home and a post or the pine, against the sky or the cliff.
- **By his place on the ground:** a low stack of rolled scrolls, an ink stone and a water bowl, two spare brushes in a pot; small.
- Your own idea for one more way the place can show thirty years of painting is welcome (paintings on the rock face itself, a rack of rolled scrolls under the eave), if it stays readable at the game's size.

**Nothing on any painting may imitate a known artwork, a real family's crest, or any show's or game's design.** No writing on them beyond a small plain red seal mark.

**Sheet `docs/art/candidates/ronin/sheet-38g.png`:** each piece cut out on grey; then **three arrangements mocked on the hermitage at the game's size (874 x 402, shown at 2x)**, with the ronin's ready pose and two ninja standing in front of the home so the designer can judge readability: A, scrolls on the home's wall and porch only; B, A plus the drying line; C, everything, the place of a man who has painted for thirty years. State which you lean to and why. Keep the pieces in `docs/art/candidates/ronin/` until the designer picks; add a step 5 section to the handoff (each piece's size, and where its anchor sits on the 874 x 402 stage in each arrangement).

**Step 6, three panels that open the past (added 2026-12-02; about US$1.50 to 2; straight to finals, the manner is settled).** The designer, on the plan for the first night's dawn, which showed only the dying lord's request: "I think it's missing a little bit of context", and then, in their words, what the first dawn should tell: "twenty years ago; our main character is shown as an exalted samurai, master of his clan; then a war rages; then they take the fight to the enemy's palace; and there's the promise from the enemy to take his own life in exchange for his son's safety; then the samurai takes off the insignia, leaves and goes into the wilderness; and puts the sword away." The last four exist (`flashback-1`, `past-insignia`, `past-wilderness`, `past-road-4`). **Paint the first three,** in exactly the manner of `flashback-1.png` and the other `past-*` panels (give `flashback-1.png` as the style reference every time and `face-young.png` for his face; step 4's handoff section says how): black ink on the same pale paper, brushed, spare, 1536 x 1024, opaque, no writing. He is the same man: lean, topknot, the face of `face-young.png`. His clan's crest is the one he tears off in `past-insignia.png`: **a ring with one stroke across it** (unlike any real family's); the enemy's banners carry a different plain mark of your choosing (not a real crest).

1. **`past-master.png`, the master of his clan.** The great hall of his lord's house in peace. He kneels upright in formal dress with the crest on his shoulders, at the place of honour before his lord's dais (the lord a dim seated shape behind a blind, as in `past-punished.png`), a fine sword laid before him; down both sides of the hall, rows of retainers bow low toward him, **seen from behind or as bowed backs only, no faces, none of them a recognisable individual** (his five students are held back in the story until much later: nobody in this panel may read as one of the five of `past-five-sheet.png`). Banners with the crest. It should say at a glance: this man is the most honoured sword in a great house.
2. **`past-war.png`, a war rages.** A wide view: two armies meeting on a plain at night under smoke, spears and banners (his crest on the near side, the enemy's mark on the far), a castle town burning on the horizon; he is in the front of the near side, small but findable by his stance and drawn sword. Mostly wash and silhouette; the one warm note may be a dull red in the fire.
3. **`past-assault.png`, they take the fight to the enemy's palace.** The enemy lord's palace gate broken in, smoke, his side's banners coming through; he goes first up the wide steps toward the hall, sword low, seen from behind and below, the hall's dark doorway ahead of him (it is the hall of `flashback-1.png`: the next panel is the old lord kneeling there). Those who follow him are spears and shapes in the smoke behind, no faces.

**Sheet `docs/art/candidates/ronin/sheet-38h.png`:** the seven panels of the first dawn in order, left to right in two rows (`past-master`, `past-war`, `past-assault`, `flashback-1`, `past-insignia`, `past-wilderness`, `past-road-4`), so the designer can read them as one telling; note anything that breaks the run (his dress, the crest, the hall not matching). Write the three straight into `docs/art/final/ronin/`. Add a step 6 section to the handoff.

**Step 7, the shogun and the boy held; the shogun's end made plain (added 2026-12-02; about US$2 to 3; straight to finals).** The designer, on the sixteen panels in order (`docs/games/ronin/sketches/panels-in-order.jpg`): "OK, almost perfect, except the ones with the old man and the boy change colour of their clothing, and he's not obviously the shogun and doesn't obviously give up his life. There should be one panel where he's lying in his blood, probably, to make this explicit, when the samurai leaves."

So the old man is **the shogun**, the enemy, and three panels and a new one must show one man and one boy, plainly a ruler and his son, and plainly his death:

1. **First, a model sheet of the two** (as step 4b did for the five students; it is what held them): `docs/art/candidates/ronin/past-shogun-sheet.png`, the shogun and the boy each from front and back, in the panels' ink manner.
   - **The shogun:** an old man of great rank, readable as the ruler at a glance and at the game's small size: formal court dress with very wide stiff shoulders and long trailing trousers, a tall black lacquered court cap tied under the chin, a folded war fan or baton of command in his sash, his crest large on his chest and sleeves. The same dress in every panel, **the same tone of ink for it every time** (a mid-dark robe; do not let it go from black to white between panels).
   - **His crest:** a plain mark unlike any real family's and unlike any known symbol. The enemy mark in `past-assault.png` came out as a triangle with a dot, which reads as an eye in a triangle: **do not use that.** Use a plain solid diamond, and if it is cheap, edit the fallen banners in `past-assault.png` to carry the diamond too (keep the earlier file as `past-assault-v1.png` in candidates).
   - **The boy:** about eight, in a child's formal dress in a pale tone with the diamond crest small on it, a child's topknot, the same in every panel.
   - **The hall:** the shogun's own audience hall: a raised dais with a great painted screen or a wall bearing the diamond crest behind it, his helmet with a tall crest on a stand and his armour on its stand to one side. The same hall in every panel, so the eye knows where it is.
2. **Repaint `flashback-1.png` (the promise):** as it is composed now (the old man kneeling with his hand out, his own sword laid down between them, the boy watching from behind the screen, the young swordsman standing over him with his blade lowered), but the old man is the shogun of the sheet, kneeling at the foot of his own dais, his cap and crest plain to see. Keep the earlier file as `docs/art/candidates/ronin/flashback-1-v1.png`.
3. **Repaint `past-notices.png` (he notices the boy):** as composed (the young swordsman's face turning, the boy's face at the screen's edge, the shogun kneeling small between them, seen from behind), with the shogun's cap and wide shoulders and the boy's dress as on the sheet. Keep the earlier as `past-notices-v1.png`.
4. **Repaint `past-death.png` (he prepares):** the shogun kneeling before the low stand with the short blade, in the same hall; he has set his cap and his outer robe folded beside him and kneels in the pale under-robe, so that it is visibly the same man undressed for it, not a different man in white; the boy at the screen; the swordsman standing back by the pillar, as now. Keep the earlier as `past-death-v1.png`.
5. **New, `past-fallen.png`: the shogun lies in his blood as the samurai leaves.** The same hall. The shogun has fallen forward and lies still before the stand, a pool spreading from under him: **the one colour in the panel, a dull dark red** (as the torn cloth is in `past-insignia.png`). No wound, no blade in him, no face in pain: he is a shape lying in red. The boy stands out from behind the screen now, small, looking at his father. The young swordsman is walking away toward the door with his back to us, sword sheathed. Quiet, not gory.

In the manner of the other `past-*` panels (give the sheet and the earlier `flashback-1.png` as references each time; `face-young.png` for the swordsman's face in `past-notices`), 1536 x 1024, opaque, no writing. Nothing may imitate a known artwork, a real crest or any show's, film's or game's design.

**Sheet `docs/art/candidates/ronin/sheet-38i.png`:** the model sheet; then the four in order (`flashback-1`, `past-notices`, `past-death`, `past-fallen`) with `past-assault` before them and `past-insignia` after, so the run can be read; say plainly whether the shogun and the boy hold across the four, and what does not. Write the four straight into `docs/art/final/ronin/`. Add a step 7 section to the handoff.

**Handoff:** `docs/art/HANDOFF-ronin-pack38.md`: the sheet's link; for each place the ground line's height, the clear span, where his home's opening and the falls sit, and how it was cropped; what went wrong and how it was made; what you would tell the next session painting a place.

### Pack 39: Ronin, the seven seals (designs first, added 2026-12-01)

**For:** Ronin v0.10 and v0.11 (`docs/games/ronin/prd-v0.10.md`, sections 2 and 7; `prd-v0.11.md`, B2). Each night ends at dawn with one of seven seals stamped beside a brushed character, and the journey screen shows the seals each night has earned. The seven, from highest to lowest: **void, light, wind** (the way of mercy; pale), **earth** (the middle; black), **sword, blood, fire** (the way of blood; red). Today they are small icons drawn in code (`docs/games/ronin/frames-v10/dawn.png` shows all seven at dawn). The designer: "I don't really understand the seals' icons", and then: "I think we should have cooler art for the seals." They are the game's trophies, the thing a player replays a night to earn, so each should be something you want to own, and each must say its name at a glance beside the other six.

**They must show progression (the designer, 2026-12-01):** "I also think the seals should show if you got level 1, 2 or 3. Right now it's like a slash, or a drop of blood, but it doesn't feel like progression." So the seven are not seven unrelated pictures. **Each way is one seal that grows through its three levels,** each level the one before with more added, so that a player who holds the first can see at a glance that there is more to earn and which way it lies:
- **the way of blood:** sword (level 1), blood (level 2), fire (level 3): for example a bare blade; the same blade running with blood; the same blade bloodied and wreathed in flame, the whole seal larger and fiercer each time;
- **the way of mercy:** wind (1), light (2), void (3): for example a single curl of wind; the same with rays of light breaking through it; the same resolved into a great open ring with light around it;
- **earth** stands alone between them, plain and whole.
Your own motifs are welcome if they grow better. Level 3 of each way should be the most beautiful thing on the sheet.

**What a seal has to do in the game:** read at about 28 px on the journey screen and at about 64 px at dawn, on a dark red night ground; be told from the other six at the small size by its outline alone; sit as a family of seven; and look pressed in ink (it is stamped at dawn). The hero's story gives one natural source: he was a sword-master of a great house and left "his insignia of the clan" behind; a seal can be a crest.

**Step 1, the designs (stop after it for the designer's pick): three directions, all seven seals in each,** medium quality, each seal on a flat pure-green ground and cut out (Pack 36's method), about 1024 px:
- **A, crests:** round family crests in the old manner, bold and symmetrical, cut as flat shapes, each way's crest growing through its three levels as above; a mountain or a plain ring for earth.
- **B, pressed stamps:** square or lozenge ink stamps with a carved picture (not a written character: a wrong character would be worse than none, and none can be checked here), the edges rough and the ink uneven, as a real stamp leaves it.
- **C, brushed:** each motif made in two or three strokes of a loaded brush, the way the game's dawn character is brushed.
- Colours: void, light and wind in pale ink (`#fdf0e1`); earth in black with a thin pale rim; sword, blood and fire in red (`#c8242b`).
- **A contact sheet, `docs/art/candidates/ronin/sheet-39.png`:** for each direction, the seven in their ladder order, large, the three levels of each way side by side so the growth can be judged; then the same seven at 64 px and at 28 px on the game's dark red ground, so the small size can be judged; and one mock of a dawn (use `docs/games/ronin/frames-v10/dawn.png` as the ground) with a seal of each direction in place.
- Files `seal-<name>-A.png`, `-B`, `-C` in `docs/art/candidates/ronin/`, added to `candidates.json` as pack 39. About US$1.50 to 2.50. Stop if the ledger would pass US$120.

**Step 1b, a second round in the direction the designer chose (added 2026-12-01; about US$1 to 2).** On `sheet-39.png` the designer said: "Of the seals I liked the ones framed by a circle, but we should try more allegorical ones", and "I like all of them as radial geometry circles, except maybe earth can stay Fuji style, you pick." So: **direction A's ring, and inside it radial geometry in place of pictures** (no sword, no flames drawn as flames). Each way is still one seal that grows through its three levels, each level keeping the one before visible inside it and turning the same way round.

- **The way of mercy** (pale ink), in the designer's words: "wind, then yin-yang, then a beautiful geometric squaring-the-circle, nothingness, void, with a Japanese geometry in it like the seed, or something mythical like that."
  - **wind (1):** three curling gusts in threefold rotation inside the ring.
  - **light (2):** the turning pair of light and dark (the old yin-yang figure), the wind's curl still readable in its curve.
  - **void (3):** a circle and a square of one measure laid through each other, and within them a rosette of equal overlapping circles (one ringed by six), the very centre left empty. The most beautiful thing on the sheet; it should look found, not designed.
- **The way of blood** (red), in the designer's words: "a geometric drop of blood... then blood, teeth, horns, evolved... then the ultimate, like a six-pointed star, horn, devil type, but evolving in the same radial geometry direction."
  - **sword (1):** three comma-shaped drops chasing one another round a small centre disc (the manner of the old three-comma crest), calm and exact.
  - **blood (2):** the same wheel grown fierce: the drops drawn out into hooked blades, teeth along their inner edges, turning faster to the eye.
  - **fire (3):** the wheel resolved into a six-pointed star whose points are curved horns, the three hooked blades still inside it, a devil's crown seen from above.
  - **Go to the old sources, not to the series.** The designer named, as a feeling only, a rotating eye design from a well-known animated series, and then said where that feeling comes from: "the designs I mentioned are heavily inspired by classic Japanese geometric patterns, like the seed of the Kusanagi story." That is the right place to draw from, and it belongs to nobody. Do not reproduce or approach the series' designs; do draw on what they drew on:
    - **the curved jewel** of the old regalia, the comma-shaped bead that sits beside the sword and the mirror in the Kusanagi story, and the **comma crests** made from it, one, two or three commas turning in a ring;
    - **the six-pointed star of the basket weave** (kagome), a protective sign;
    - **the interlocked circles of the "seven treasures" pattern** (shippo), each circle overlapping its neighbours by a quarter: the seed rosette the designer asked for in void;
    - **the hemp-leaf star** (asanoha), the **wave scales** (seigaiha), the backs of old **bronze mirrors** with their rings of small bosses and rays.
    These are sources for all seven seals, not only the blood ladder: the mirror suits light, the interlocked circles suit void, the curved jewel suits the first seal of blood.
- **Earth** (black with a thin pale rim): a mountain of Fuji's kind inside the same ring; the one seal that does not turn.
- **Paint them.** The designer, on hearing these might be drawn in code: "I think it's more fun as painting. Even if there's geometry involved, it's more of a vibe than an exact shape I want." So these are paintings made with the image model, not vector drawings: geometry as a hand lays it down, in thick ink or lacquer and gold, with the wobble, pooling and brush edge of a made thing. Symmetry that is felt, not measured: a rosette whose circles are not quite equal is right; a ruler-true one is wrong. **Do not draw any seal in code.** (Cutting out, composing the sheet and scaling are code, as always.)
- **Give the designer real choice:** three variants of each way's ladder that differ in feeling (for example: austere and spare; rich and ornamental; wild and brushed), since this is a matter of vibe. **Sheet `docs/art/candidates/ronin/sheet-39b.png`:** each ladder large, the three levels side by side; the seven at 64 px and 28 px on the dark red ground; a dawn mock with fire and with void in place, as on `sheet-39.png`. Files `seal-<name>-R1.png` (and `-R2`, `-R3` for variants) in `docs/art/candidates/ronin/`, in `candidates.json`. Add a step 1b section to the handoff.

**Step 1c, a third round, nearly there (added 2026-12-01; about US$1 to 2).** The designer, on `sheet-39b.png`: "I think I like the wild brushed or the geometric seals better than the ornamental ones, but the saint side is missing a bit of yin-yang, and the void is too complex." So: drop the ornamental manner (R2). Keep **R3, wild and brushed,** and **R1, austere,** as the two manners, and repaint these in both:

- **light (level 2 of mercy): a true yin-yang.** Two turning drops, one pale and one dark (the ground showing through), each carrying a dot of the other, inside the ring. Unmistakable at 28 px. In R1 and R3 it read as two pale commas with no dark half.
- **void (level 3 of mercy): simple.** It was the busiest seal on the sheet (a square, a rosette, scrollwork) and at 28 px it was a smudge. Void is nothing: it should be the *emptiest* seal of the seven and the most beautiful for it. **Mercy grows by taking away:** wind is three, light is two, void is one: a single open brushed ring, and inside it at most the faintest square laid through the circle, the centre empty. If the square crowds it, leave it out. (Blood grows the other way, by adding: three drops, then hooked blades, then six horns.)
- **wind (level 1 of mercy):** keep; make sure its three curls and light's two drops read as the same hand and the same turning.
- **fire (level 3 of blood): a six-pointed star, plainly.** In R1 and R3 it read as three hooked blades in a wheel. Make the six points of the basket-weave star (kagome) the thing the eye sees, each point drawn out into a curved horn, with the three hooked blades of level 2 small at its heart. This also keeps it well away from any existing series' three-bladed wheel designs, which matters: the repository is public.
- **sword, blood, earth:** kept as they are in R1 and in R3 (repaint only if the new ones make them look like a different hand).
- **Sheet `docs/art/candidates/ronin/sheet-39c.png`:** two rows only, R1 and R3, all seven in ladder order, large; the same at 64 px and 28 px on the dark red ground; a dawn mock with fire, with light and with void in place. New files as `seal-<name>-R1b.png` and `-R3b.png`; `candidates.json`; a step 1c section in the handoff.

**Step 1d, the last corrections (added 2026-12-02; under US$1.50).** The designer, on `sheet-39c.png`: "For seals I like the brushed style better. I think there's too little difference between evil seal 1 and 2, and for evil seal 3 it looks too much like a Star of David, so we should do more points. I like the alternate pinwheel with more points. And for the void, I like it a lot, but I feel like the void void is anticlimactic."

**Decided:** the manner is **R3, wild and brushed**, for all seven. Kept as they are in R3: **sword** (level 1 of blood), **earth**, **wind**, **light**. Three to repaint, each in R3's hand (give last round's R3 seals to the model as the manner):

- **blood (level 2): plainly more than sword.** Today it is the same three commas with rougher edges. Change the count and the outline: for example five or six hooked blades where sword has three calm drops, their points breaking out through the ring, teeth along their inner edges. Side by side at 28 px nobody should take one for the other.
- **fire (level 3): a wheel of many horns.** Not a six-pointed star of two triangles: that is another people's sign and must not be what a player sees. Take the pinwheel alternate from the last sheet ("fire, pinwheel of horns") further: **eight or more** curved horns sweeping one way round a small burning centre, more points than blood, turning the same way, the ring itself catching fire. More arms also keeps it far from any existing series' three-bladed wheel designs.
- **void (level 3 of mercy): the same emptiness, but a climax.** The single open brushed ring is right and stays empty inside. What it lacks is glory: it is the highest seal in the game and it looks like the least. Three takes for the designer to choose from: **(a) radiant:** the empty ring with a halo of fine light breaking outward from it, nothing within; **(b) the last trace:** the empty ring with the faintest ghost of the yin-yang dissolving inside it, almost gone; **(c) gold:** the ring laid in gold over a soft white glow, larger than every other seal, its brush-end trailing light. In the game void's dawn is "white, glowing, with a halo" (`docs/games/ronin/frames-v10/dawn.png`): the seal should belong to that.

**Sheet `docs/art/candidates/ronin/sheet-39d.png`:** one row, all seven in R3 in ladder order, large, with the new blood and fire in place and void (a); beneath, the two other voids, and a second take of blood and of fire if you have a better one; the seven at 64 px and 28 px on the dark red ground; a dawn mock with fire and with each void. Files `seal-<name>-R3c.png` (and `seal-void-R3c-a`, `-b`, `-c`); `candidates.json`; a step 1d section in the handoff.

**Decided (2026-12-02, on `sheet-39d.png`):** the designer: "Radiant ring is a good void seal, I like it", and "I like the 12 horn fire alt". So: **void (a), the radiant ring; fire, the wheel of twelve horns.** Sword, earth, wind and light as kept. **Blood** is the five claws unless the designer says otherwise (they asked to see it again and have not yet confirmed it).

**Step 2, no repaint:** the seals are shown at 28 to 64 px, so the picked 1024 px candidates are the finals as they stand (a high-quality repaint would cost money and risk drifting from what was picked). Copied by the orchestrator to `docs/art/final/ronin/seal-<name>.png` (void from `-R3c-a`, fire from `-R3c-alt`, the rest from `-R3c`).

**Handoff:** `docs/art/HANDOFF-ronin-pack39.md`: the sheet's link; which seals fail at 28 px in each direction and why; how they were made.

### Pack 40: Ronin, the road (the journey screen as one painted landscape; designs first, added 2026-12-02)

**For:** Ronin's journey screen (`docs/games/ronin/story.md`, "The road"; today's screen is `docs/games/ronin/frames-v12/seals-journey.jpg`: four rooftops in a row, a moon with a character above each, three seals under each, the little ronin standing on the one he is at). The designer, 2026-12-02, after playing the new first night at the hermitage: "it's missing the updated map showing how you get from the countryside to the city, towards the palace". And earlier: "The first level should actually be a far away hidden house in the mountains... and then he goes back towards village, then city, then palace."

**What it is:** one long landscape, read left to right, that he walks across: **his hermitage by the waterfall in the mountains, then the high mountain pass, then a village, then the city, and at the far right the lord's palace**, with a single road running through all of it. It is a place and a map at once. The four nights that exist today sit on it as four stops, and there must plainly be more road beyond the fourth:
1. 月 moon: the hermitage (it must be recognisably the place of `docs/art/final/ronin/hermitage-*.png`: the cliff, his small lit home, the falls), far left;
2. 嵐 storm: the mountain pass (wind-bent pines, a rope bridge or a notch between peaks, torn cloud);
3. 影 shadow: the village at night (a street of low houses, lanterns);
4. 道 the way: the edge of the city (denser roofs, a gate);
then, further right and not yet reachable: the city's heart and, last and largest, the palace on its height. The far stops should feel distant and a little veiled, a promise.

**What it has to do in the game:** the stage is 874 x 402 (about 2.17:1), landscape, on a phone. Above each stop the game draws a small moon with the night's character and, under the stop, three seals of about 28 px; the little ronin (about 60 px tall, the black silhouette with the wide hat) stands at the stop he is on and walks or leaps along the road to the next. So each stop needs a clear piece of ground on the road to stand on, about 150 px of room around it, and calm enough painting behind the moon and seals for them to read. The road itself must be readable as one line a finger could trace.

**Manner:** the game's flat manner (the hermitage's and the rooftops': near-black silhouettes in layers against a deep red night sky, a few warm lights, the moon the game's own and drawn by the game, so paint no moon). Not the ink panels' manner. One painting, 2172 x 1000 or the nearest size the model gives, cropped to 2.17:1.

**Step 1, the designs (stop after it for the designer's pick): three directions on one sheet, medium quality:**
- **A, one screen:** the whole road from hermitage to palace in a single 874 x 402 view, the stops evenly spaced, the palace small on the right horizon.
- **B, a long scroll:** a panorama about two and a half screens wide that slides as he walks (paint it as two or three overlapping pieces that join cleanly, or one wide piece; say which worked), so each place is larger and the palace is only reached by travelling. Show it whole and show the first screen of it as the game would.
- **C, a winding road in depth:** the road winds from the near-left foreground (the hermitage, large) back and up toward the palace small in the far upper right, the stops shrinking with distance, like a mountain-and-water scroll turned on its side.

For each, mock the game's furniture on it at game size: four small moons with 月 嵐 影 道, three 28 px seals under each (use `docs/art/final/ronin/seal-*.png`), and the little ronin (`docs/art/final/ronin/ronin-ready.png` reduced) standing at the second stop. **Nothing may imitate a known artwork, map, show or game.** No writing in the painting.

**Sheet `docs/art/candidates/ronin/sheet-40.png`.** State which you lean to and why. **Handoff `docs/art/HANDOFF-ronin-pack40.md`:** for each direction, where each stop's ground point sits (stage x, y at 874 x 402), how the road runs between them, what went wrong, how it was made. About US$2.50; record the spend.

**Step 2, C's look on B's scroll (added 2026-12-02; about US$2.50 to 3; stop for the designer's yes).** The designer, on `sheet-40.png`: "I think C looks better, but the mechanism of B makes more sense." So the journey is **a long scroll that slides sideways as he walks (B), painted the way C is painted.** What C has that B lacks, and the scroll must now have: the raised, looking-down-and-across viewpoint; **the pale road winding toward us and away through the land,** not a flat line along the bottom; layer on layer of ridges with mist lying in the valleys between them; places sitting at different heights and depths (the hermitage large and near under its falls, the pass up among the peaks with its bridge, the village down in a valley with its lights, the city gate, then the city climbing to the palace on its height); the richness of a mountain-and-water painting. What it must keep from B: it is about two and a half screens wide at the game's height (about 2185 x 402 at game scale; paint it larger), the journey travels left to right overall so one sideways slide follows him, each of the four stops has a clear piece of road to stand on with calm painting above it for the moon and below or beside it for three 28 px seals, and beyond the fourth stop the road goes on to the city's heart and the palace, plainly further and not yet reached.

- Paint it as overlapping pieces that join cleanly (B's method: each next piece painted from the last one's right-hand part; the handoff says how it went) or any way that gives one seamless scroll.
- **Optional, only if it comes cheaply and cleanly:** a separate strip of near foreground (dark pines, rocks, a torii or a roadside stone, on flat green and cut out) that the game can slide a little faster than the scroll, for depth. Leave it out rather than force it.
- The game's flat manner and palette, as before; paint no moon; no writing; nothing that imitates a known artwork, map, show or game.

**Sheet `docs/art/candidates/ronin/sheet-40b.png`:** the whole scroll; then three screens of it as the game would show them (at the first stop, at the third, and the last screen with the palace), each with the game's furniture mocked at game size (moons with 月 嵐 影 道, three seals a stop, the little ronin standing at a stop); and C from `sheet-40.png` beside the first screen so the designer can judge whether its look survived. The scroll itself as `docs/art/candidates/ronin/road-scroll.png` (and `road-near.png` if made). Add a step 2 section to the handoff with each stop's ground point in scroll coordinates.

**Decided (2026-12-02):** the designer, on `sheet-40b.png` and the plan to hang the nights on it: "OK, sounds great", and to doing all of it, "I think you can do all 3, no?" The scroll of step 2 is the journey screen. `road-scroll.png` is promoted to `docs/art/final/ronin/road-scroll.png` by the orchestrator.

### Pack 41: Ronin, the forest and the pass as places to fight (added 2026-12-02; about US$7; stop if the ledger would pass US$112)

**For:** nights 2 and 3 of Ronin, which are still fought on a rooftop. The designer, 2026-12-02: "Can we reuse the wilderness paintings for some of the early levels, which would explain why they are where they are on the map?" Twenty years ago he walked out of the world through the wilderness, over a pass, through a forest, to a waterfall (`docs/art/final/ronin/past-wilderness.png`, `past-road-1.png` the pass, `past-road-2.png` the forest, `past-road-3.png` the waterfall). Now he walks back the same way, and fights where he once only passed: **night 1 at the waterfall (done: the hermitage), night 2 in the forest, night 3 on the pass.** The player has seen the ink paintings at the first dawn; when they arrive at the place itself it should be recognisably the painting's place, now at night, in the game's own manner.

**Read first:** Pack 38 above ("What the game needs from the place", step 2's list of what step 1 got wrong) and `docs/art/HANDOFF-ronin-pack38.md` ("What I would tell the next session painting a place", and how the hermitage was painted whole on green, cut out, and cut into three registered layers in code; the crop that puts the ground line at stage y 300). The same method, the same canvas (three layers, 1536 x 707, identical canvas, into `docs/art/final/ronin/`), the same manner (near-black silhouettes with a thin warm rim, flat and graphic; the sky and moon are the game's and are not painted; no ink-wash, no paper). Look at `docs/games/ronin/frames-v12/rim.jpg` and `arrivals.jpg` for the hermitage in the game.

**What every place must give the fight:**
- A level ground line right across at stage y 300 (75% down), clear and flat for the middle two-thirds; he stands at the centre and men come at him from both sides.
- **From 10% to 90% of the width nothing dark stands behind the fighters above knee height.** Fighters are black; they must be seen against the sky (the hermitage's cliff on the right hid them, and had to be worked round in code). Tall dark things belong at the two edges, or far back and pale.
- Ways in that the game already has, each needing its place in the painting: a path in level from the left and from the right; an edge below the ground line that men climb up over (a slope, a bank, a cliff face); and something at each side, above head height, that a man can crouch on before dropping (a bough, a rock, a ledge).
- Under the ground line, about 100 px of what the place stands on.

**1. The forest (night 2, 嵐 storm), after `past-road-2.png`.** The path through tall cedars and bamboo. A level stretch of forest path on a bank; **giant trunks and bamboo crowd both edges of the stage and lean over, but the middle is a clearing open to the sky**; far behind the clearing, more trunks as thin pale shapes in mist (paler than any fighter, so a man in front of them reads). A stone lantern or a small wayside shrine at one edge, unlit (the game lights things). A great bough at each side that a man can drop from. The bank under the path drops into ferns and roots that men climb. It is a storm night: the game will add rain and bend things in the wind, so paint the bamboo with a lean and loose leaves, but no rain. Layers: `forest-back.png` (the far pale trunks and mist), `forest-mid.png` (the edge trunks, bamboo, boughs, the shrine), `forest-ground.png` (the path's top edge and the bank under it).

**2. The pass (night 3, 影 shadow), after `past-road-1.png`.** The saddle of a high mountain pass under snow: a level shelf of rock and packed snow between two rising flanks at the stage's edges, the far ranges low behind and pale; a rope bridge or a line of prayer-flag poles going off one side; a leaning waymark stone; a wind-bent pine at one edge. Snow on the upper edges of things takes the place of the warm rim here (pale, cool), but the masses are still near-black. Rocks at each side a man can drop from; the shelf's face below drops away for men to climb. It is the night the lights go out: the game hangs its own lanterns and puts them out, so paint none, but leave three or four plain posts or cairns spaced along the back of the shelf (not taller than a man's chest, thin) where a lantern could hang. Layers: `pass-back.png` (far ranges, the flanks), `pass-mid.png` (bridge or poles, posts, waymark, pine), `pass-ground.png` (the shelf's top edge and face).

**Sheet `docs/art/candidates/ronin/sheet-41.png`:** each place composited at game size (874 x 402) over the game's red sky and pale moon with `ronin-ready.png` at the centre at his game height and painted ninjas (`ninja-run-1`, `ninja-tell`) at the left, the right and in front of anything dark, so that it shows the game and not a painting; each place beside the ink painting it comes from; then each place large. Say plainly where a fighter would be hard to see. **Handoff `docs/art/HANDOFF-ronin-pack41.md`:** for each place the ground line, the clear span, where the path, the climbing edge and the dropping points are (stage x, y), where posts stand, how it was cropped and cut into layers, what went wrong.

Nothing may imitate a known artwork, show, film or game. No writing.

### Pack 42: Ronin, the road down, the crest, and two marks (added 2026-12-06; about US$4; stop if the ledger would pass US$104)

**For:** the designer's push on the roadmap. Three separate things; do them in this order and commit after each, so a stopped session loses nothing.

**1. The crest, one ink panel, straight to final: `docs/art/final/ronin/past-crest.png`.** For `docs/games/ronin/prd-v0.15.md`, section 2. On the fourth night a sword is struck from a man's hand and stands in the ground, and the old sword-master sees on it his own clan's crest: the men hunting him are of his own house. One panel in exactly the manner of the `past-*` ink panels (give `flashback-1.png` as the style reference; step 4, 6 and 7 of `HANDOFF-ronin-pack38.md` say how): a katana standing point-down in the ground, seen close, alone, a little mist; on its collar or guard, plain and unmistakable, **the crest: a ring with one stroke across it**, exactly as on the torn cloth of `past-insignia.png` and the banners of `past-master.png`. Nothing else: no figures, no writing. 1536 x 1024, opaque.

**2. Night 4's place, the road down to the village: three registered layers**, as Pack 41 made the forest and the pass (read Pack 41 above and `HANDOFF-ronin-pack41.md`: the same method, canvas, crop and manner; the same rule that the middle of the stage stays open to the sky so black fighters are seen, with dark masses only at the two edges; a level ground line at stage y 300; a path in from both sides; an edge below that men climb; something at each side above head height that a man can crouch on before dropping). The place: twenty years ago he walked up this road into the wilderness (`past-wilderness.png`); now he comes down it. **A stone-paved road descending out of the mountains, on a terrace cut into the hillside:** at one edge the last of the mountain (a rock shoulder, a leaning cedar with a bough to drop from), at the other the first sign of people (a roadside gate of two plain posts and a lintel, or a guard-post's roof corner a man can crouch on, a row of wayside stones); beyond and below, far and pale, a village's roofs and a few warm lights in a valley of mist, and further still the faint shape of a city. Nothing painted for the sky or moon. Layers `road-back.png` (the far valley, village and city, pale), `road-mid.png` (the two edges' masses, the gate or roof, the cedar, the stones), `road-ground.png` (the paved terrace's top edge and the retaining wall or slope under it), into `docs/art/final/ronin/`. (These are a place to fight; `road-scroll.png` there is the journey's map and is a different thing: do not touch it.)

**3. Two marks, designs for the designer's pick (stop after the sheet).** The designer's idea, `docs/games/ronin/story.md`, "Marks beside the seal": beside the night's seal, two more things a night can earn, each a small brushed stamp in the manner of the seven seals (`docs/art/final/ronin/seal-*.png`; Pack 39's R3: one loaded brush, ragged, pressed in ink), but **not rings and not wheels**, so that neither can be taken for one of the seven: smaller, simpler, each a single motif.
- **Untouched** (he lost no heart all night): three options, for example a single unbroken horizontal stroke; a crane's feather; a still drop.
- **Bloodless** (no one fell all night): three options, for example a sword bound in its scabbard with a knotted cord; a closed fan; a white plum blossom.
Pale ink for both (they belong to no side), on green and cut out, about 512 px, medium. Each must read at 20 px beside a 28 px seal.

**Added 2026-12-08 (the pack reopened; the key works again):** the game has shown both marks since `ronin-v43`, drawn in code as stopgaps: see `docs/games/ronin/frames-v19/marks.jpg`. Untouched is one level brush stroke that runs dry at its tail; bloodless is a sheathed sword, tip up and to the right, bound with a red cord whose knot hangs. Make the first option of each the painted version of exactly that (the designer has seen and played with these forms), and the other two the alternatives above. The marks are drawn at 36 px at dawn and 20 px on the road.

**Sheet `docs/art/candidates/ronin/sheet-42.png`:** the crest panel beside `past-insignia`; the road place composited at game size over the game's red sky and moon with `ronin-ready.png` at the centre and ninjas at the left, the right and in front of the dark masses (as Pack 41's sheet did), then large; the six mark options large, and each at 20 px beside the seal `seal-sword.png` at 28 px on the night ground. Say plainly where a fighter would be hard to see in the place, and measure the handoff's points (ground line, clear span, dropping points, climbing edge) **by code from the layers' transparency, not by eye**: the last handoff's measurements were up to 50 px off. **Handoff `docs/art/HANDOFF-ronin-pack42.md`.**

Nothing may imitate a known artwork, a real crest, a known symbol, or any show's, film's or game's design. No writing.

### Pack 42b: Ronin, a scroll for a memory (added 2026-12-06; under US$0.50; straight to finals)

**For:** `docs/games/ronin/prd-v0.16.md`. The designer wants the game's memories (his ink paintings of the past) to be things the player earns, keeps on the journey's road beside each night's seals, and can open again. Each memory is shown on the road as a small scroll. Two pieces, the same scroll in two states, in the game's flat manner (as the seals sit on the night ground: readable at about 22 px, beside 28 px seals; look at `docs/games/ronin/frames-v13/road.jpg` for where they will sit):
- `docs/art/final/ronin/memory-scroll-tied.png`: a small hand scroll rolled shut and tied with a cord, seen at a slight angle, dark with a thin pale rim: something held but not yet opened.
- `docs/art/final/ronin/memory-scroll.png`: the same scroll partly unrolled, its paper warm and pale (the paper colour of his paintings at the hermitage, `paint-scroll-*.png`), a few brushed ink strokes on it: something to open.
On flat green and cut out, about 512 px, the same scroll, size and angle in both so they can swap in place. No writing, nothing that imitates a known artwork or symbol. Show both at 22 px beside `seal-sword.png` at 28 px on the road's dark ground in a small sheet `docs/art/candidates/ronin/sheet-42b.png`. Another art session (Pack 42) is running on this branch and also writes the ledger: pull before you write it and add your rows without dropping theirs.

### Pack 43: Ronin, the two marks again (added 2026-12-08; under US$0.70; designs for the designer's pick, stop after the sheet)

**For:** the designer, on Pack 42's six options (`docs/art/candidates/ronin/sheet-42.png`, part 3): "what about untouched is a yinyang. And bloodless is a kind of geometric flower." Same making as Pack 42's marks (pale ink, one loaded brush, ragged, on flat green and cut out, about 512 px, medium; each must read at 20 px beside a 28 px seal and at 36 px), into `docs/art/candidates/ronin/`.

- **Untouched, three options.** The game's LIGHT seal is already a brushed yin-yang in a ring (`docs/art/final/ronin/seal-light.png`), so the mark must carry that idea without being that picture: (a) two pale commas chasing each other, **no ring round them**, both the same pale ink (no dark half), a small gap between; (b) one whole unbroken pale disc, a full moon, slightly ragged at its rim; (c) a pale disc with a single small dark dot off-centre (the yin-yang's eye alone). None may be a ring, a wheel, or three swirls (the VOID, EARTH and WIND seals are those).
- **Bloodless, three options: a geometric flower, invented.** A bloom seen straight on, built from a few repeated brushed petals. It must not be a real family crest or a known emblem: **not** sixteen petals, **not** the five-petal plum or cherry crests, **not** a paulownia, wisteria or hollyhock form. Try (a) four broad petals with a small square heart; (b) six narrow petals like a snow crystal, open at the middle; (c) seven petals, uneven as a brush leaves them, one petal fallen a little apart.

**Sheet `docs/art/candidates/ronin/sheet-43.png`:** the six large; each at 20 px beside `seal-light.png` at 28 px (so a clash with the light seal would show) and at 36 px, on the night ground; and Pack 42's `untouched C` (the still drop) and `bloodless A` (the bound sword) beside them for comparison. Say plainly which read at 20 px and which do not. No handoff file; a short last message is enough. Nothing may imitate a known artwork, a real crest or a known symbol. No writing.

### Pack 44: Ronin, the secrets as decorations on a night's stop (added 2026-12-08; under US$1.20; variations for the designer's eye, stop after the sheet)

**For:** the designer, after Pack 43: "maybe untouched and bloodless are secrets and they unlock secret gear and when you have them you get like another kind of decoration on that level different from the seals", and "untouched is the second hardest and bloodless is the hardest im thinking they could decorate in a way on the level selector maybe we can try some art variations of that."

The level selector is the painted road (`games/ronin/assets/road-scroll.webp`; see it in play in `docs/games/ronin/frames-v19/marks.jpg` and `docs/games/ronin/frames-v16/painted.jpg`). Each night is a stop: a pale moon disc about 62 px across at 844x390 with the night's character brushed on it in black, its name under it, three seals in a row below, a scroll beside it. Today a night's UNTOUCHED and BLOODLESS show as two small stamps after the seals. They are to become **secrets**: nothing shows until one is earned, and then **the stop itself is decorated**, in a way that cannot be taken for a seal. BLOODLESS is the hardest thing in the game to earn and should look the rarest; UNTOUCHED is the second hardest; a night holding both should be the grandest stop on the road.

**Motifs: Pack 43's cut-outs** (`docs/art/candidates/ronin/`, sheet-43): for UNTOUCHED the two commas (A) and the full disc (B); for BLOODLESS the three geometric flowers (A four petals, B six narrow, C seven with one fallen). Reuse them; paint new pieces only where an arrangement needs one (a halo, a cord, a garland), in the same pale brushed ink, on green and cut out.

**Four arrangements, each shown on one stop for: UNTOUCHED alone, BLOODLESS alone, both.** Composite at true game size on a crop of the road with a stop on it (take a clean crop from the frames above, or draw the moon disc and its character yourself over a crop of `road-scroll`: disc about 62 px, a black brushed character, the name beneath):
1. **On the moon's rim.** UNTOUCHED: one thin unbroken pale halo just outside the moon. BLOODLESS: the flower set on the moon's lower-right rim, overlapping it, about a third of the moon's width.
2. **Hanging from the stop.** A short cord from under the moon with the motif hanging as a charm: the commas for UNTOUCHED, the flower for BLOODLESS; both: two charms at different lengths.
3. **In the moon.** UNTOUCHED: the moon whole and brighter, a soft pale glow round it and nothing added. BLOODLESS: pale petals of the flower scattered across the moon's face behind the character.
4. **A garland.** BLOODLESS: a ring of small flowers or petals round the whole moon, like a wreath. UNTOUCHED: an arc of the two commas over the top of the moon, like a crown. Both: the wreath closed and crowned.
Try each BLOODLESS arrangement with the flower you think reads best at that size, and say which flower that was.

**Sheet `docs/art/candidates/ronin/sheet-44.png`:** a grid, four arrangements by three states, at game size (1x) and enlarged 3x, on the road's own colours; then one wide crop of the road with three stops (one undecorated, one UNTOUCHED, one with both) in your best arrangement, so it can be judged in place. Say plainly which arrangements still read at 667x375 (the moon about 49 px) and which turn to noise, and which could be mistaken for a seal, a scroll or the tellings' dots. No handoff file; a short last message. Nothing may imitate a known artwork, a real crest or a known symbol. No writing.

### Pack 45: Ronin, UNTOUCHED's decoration, to go with the wreath (added 2026-12-08; under US$1.00; options for the designer's pick, stop after the sheet)

**For:** the designer, on Pack 44's sheet (`docs/art/candidates/ronin/sheet-44.png`): "i like the wreath of flowers treatment i think we can do better than the two commas as they are." So BLOODLESS is settled: **the wreath of small four-petal flowers round the stop's moon** (arrangement 4; your `mark44-*` pieces). UNTOUCHED (the night was won without losing a heart: the second hardest thing in the game) needs a decoration of its own for the same stop, which must (a) read on its own at game size and at 667x375 (the moon about 49 px), (b) sit well **with** the wreath when a night holds both, the two together being the grandest stop on the road, (c) look lesser than the wreath but clearly earned, and (d) not be taken for a seal (no ring with rays: that is the VOID seal; no yin-yang: LIGHT; no three swirls: WIND), a scroll, or the tellings' dots. Pale brushed ink, as the wreath.

**Five options, each shown alone and with the wreath, on the same crop of the road as Pack 44:**
1. **A clear halo:** one unbroken, even, fairly bold pale ring a little way outside the moon, with a soft glow between it and the moon; with the wreath, the ring sits outside the flowers.
2. **Feathers:** two crane feathers rising from behind the top of the moon and curving outward, like a crest on a helmet (Pack 42's `untouched B` feather is the motif).
3. **A crescent:** a slim pale crescent cradling the moon from below, its horns reaching a third of the way up each side.
4. **Parted cloud:** two short brushed wisps of cloud, one each side of the moon, drawn back from it, the moon clear between them; with the wreath, the wisps sit outside it.
5. **Your own best idea,** if you have one that fits the four conditions better.

**Sheet `docs/art/candidates/ronin/sheet-45.png`:** the five options by two states (alone; with the wreath), at game size and 3x; all ten again at 667x375 (2x nearest); then the road in place with three stops (a plain one, an UNTOUCHED one, one with both) for your best two options. Say plainly which read at phone size, which fight the wreath, and which crowd the night's name below the moon or the scrolls beside it. No handoff file; a short last message. Nothing may imitate a known artwork, a real crest or a known symbol. No writing.

### Pack 46: Ronin, UNTOUCHED as a moon lit from behind (added 2026-12-08; under US$0.80; variations for the designer's pick, stop after the sheet)

**For:** the designer, on Pack 45's five options for UNTOUCHED's decoration: "how about. the moon is illuminated from behind". BLOODLESS is settled as the wreath of small four-petal flowers round the stop's moon (Pack 44, arrangement 4). UNTOUCHED (a night won without losing a heart) is now to be **light from behind the stop's moon**: nothing added on or around the moon as an object, only the moon itself made to stand in front of a light. It must read at game size and at 667x375 (the moon about 49 px), sit well with the wreath when a night holds both (the two together the grandest stop on the road), look lesser than the wreath but clearly earned, and not be taken for a seal (above all not the VOID seal, a ring with short rays all round it, nor a plain glow that only looks like a bigger moon).

**Four variations, each alone and with the wreath, on the same crop of the road as Packs 44 and 45:**
1. **A soft corona:** a wide, even bloom of pale light spilling out from behind the disc, brightest at the rim and fading over about a moon's width; the moon's own face slightly dimmed so it reads as in front of the light.
2. **An eclipse rim:** a thin, very bright line of light hugging the whole rim (as round a moon crossing the sun), with a narrower bloom beyond it; the face a touch darker, the character still clear.
3. **Shafts:** a few broad, soft beams fanning up and outward from behind the top half only (three to five, uneven, like light through mist), no beams below; never short spikes all round.
4. **Light on the land:** the corona of 1, and in addition the light falling on what is behind and beside the stop: the nearest ridges and the path picked out a little, as if the moon were a lantern set in the valley.
Paint only what compositing cannot do well (the shafts, perhaps the bloom's texture in the same brushed manner as the road painting); the rest is light composited over the crop.

**Sheet `docs/art/candidates/ronin/sheet-46.png`:** the four variations by two states (alone; with the wreath) at game size and 3x; all eight again at 667x375 (2x nearest); then the road in place with three stops (a plain one, an UNTOUCHED one, one with both) for your best two. Say plainly which still read as "lit from behind" at phone size and which only look like a bigger or brighter moon, and whether the night's name and the scrolls beside the moon stay clear. No handoff file; a short last message. Nothing may imitate a known artwork, a real crest or a known symbol. No writing.

### Pack 47: Ronin, the smith: his forge, four swords, and a hat test (added 2026-12-08; designs first; about US$4; stop if the ledger would pass US$104; stop after the sheet)

**For:** the designer: "i think we need a sword smith"; "swords and masks or hats are the right aesthetics because they don't affect play whereas the kimono is kind of affected by the colors"; "we have a sword smith that has all the swords and hats and maybe kimonos too, and you need a certain number of seals and or untouched or bloodless to unlock, its cumulative though you dont have to wait and purchase you just have to accumulate to unlock"; and today: "we need an art session for the swords and hats and the place where you select them". A throwaway code sketch of the idea is in the orchestrator's notes (`docs/games/ronin/concept-v2.md`, 2026-12-08): on him a sword is a thin line and only its length and guard show; hats and masks read well on his black silhouette; his hat and scabbard are painted into every pose today.

Three parts, in this order; commit after each.

**1. The forge, the place where he chooses (one painting, 1536x1024, opaque; a candidate, `docs/art/candidates/ronin/forge.png`).** The game's flat night manner, as the hermitage and the road places (near-black shapes with thin pale edge lines, the red night sky; give `hermitage` and Pack 42's `road-mid`/`road-ground` as the style references), seen from the side at the fight's scale with a level ground line. At the right third: a smith's open-fronted forge under a heavy roof, the hearth's warm glow inside, an anvil, and the smith himself seated at it in black silhouette with a hammer raised, a thread of smoke from the roof. The left two-thirds: open ground and open sky, room for the game's big pale moon behind where the ronin will stand. Across the middle, at about chest height: a long plain weapon rack (two posts, five bare horizontal rests one above another) and beside it five plain stands (a post with a rounded top) for hats and masks. **Leave the rack and the stands empty**: the game lays the swords and hats on them. No writing, no crest.

**2. Four swords, as designs (candidates).** Each the same overall length and proportions as `docs/art/final/ronin/katana.png` and `katana-sheathed.png` (they must not change his reach), lying horizontal, hilt to the left, in that painting's manner, sheathed, on green and cut out; make them differ where a small black silhouette can show it: the guard's shape, the pommel, the scabbard's outline and its cord.
- (a) **an old straight blade:** no curve, a ring pommel, a small square guard, a plain dark scabbard.
- (b) **a great round guard:** a wide openwork disc guard (plain geometry, not a crest), a long two-hand grip, a pale cord tied in a hanging bow on the scabbard.
- (c) **a worn one:** a chipped guard, frayed grip wrap, a scabbard cracked and bound with two bands of cord, a long loose cord end.
- (d) **a pale one:** scabbard and wrap in bone-white, a thin dark guard: the one a man who has killed nobody would carry.
(The sword bound shut already exists as `katana-wrapped.png`; show it with them.)

**3. A hat test on one pose.** Today his straw hat is part of each painted pose. Take `docs/art/final/ronin/ronin-ready.png`: make the same figure **bare-headed** (his hair in a topknot; the same body, scale and place on the canvas, registering exactly: use the pose as the reference for an edit, and check the registration by code), and then four head pieces as separate cut-outs that sit on that head: (a) his own straw hat, cut from the original; (b) a wide flat travelling hat with a short veil of hanging cords; (c) a fox mask of the plain traditional folk kind, pale with a few red strokes (invented: no known design); (d) a plain lacquer half mask covering the lower face. Composite each on the bare-headed pose.

**Sheet `docs/art/candidates/ronin/sheet-47.png`:** the forge with the game's moon behind and `ronin-ready` standing at the left at game size (874 x 402) and large; the five swords laid on its rack, large, and each at his hip at game size and 3x (say plainly which can be told apart on him); the bare-headed pose beside the original, then each head piece on him against the moon at game size and 3x, and at 667x375. Say what repainting all eleven of his poses bare-headed would cost and risk, from this one test. **Handoff `docs/art/HANDOFF-ronin-pack47.md`:** the forge's ground line, where the rack's five rests and the five stands are (measured from the painting by code), and the head's anchor on the bare-headed pose.

Nothing may imitate a known artwork, a real crest, a known symbol, or any show's, film's or game's design. No writing.

### Pack 48: Ronin, the smith's wares again: two ladders of swords and head pieces, wilder as they go (added 2026-12-08; designs for the designer's pick; about US$4; stop if the ledger would pass US$105; stop after the sheet)

**For:** the designer, on Pack 47's sheet (`docs/art/candidates/ronin/sheet-47.png`): "Forge is cool, i like the swords and hats and masks but i think they need to be more distinctive and bigger and more creative and more crazy as they get more advanced, at first a black or white or red scabbard makes sense but they need to get more crazy as you go more red and more white and it should also change the line you draw when cutting. and like masks also they just need to be a bit bigger i liked the white one i didnt like the half mask because too small, the different rice hats are cool, there should be more oni masks and full samurai masks."

So: the forge is approved as it is. The wares become **ladders**. The game has two opposed ways of fighting, shown in red (blood: he kills) and white (mercy: he sends men home), with black between (earth). What he can wear is earned along each: plain at the bottom, and **wilder, larger and stranger the higher it goes**, so that the top of the red ladder looks like something from a demon's hand and the top of the white like something not quite of this world. Nothing he wears changes play (a stroke is judged by the finger's path, not the blade), so a sword may be **longer and bigger than his katana** and a head piece **larger than a real one would be**: at the size he is in a fight (about 150 px tall at 874x402; see sheet 47, part 5) only what changes his outline, or is big and pale or red against his black figure, reads at all. Design for that size first.

**Swords: nine designs** (sheathed and drawn together in one picture each, lying horizontal, hilt left, on green and cut out, in the manner of `docs/art/final/ronin/katana.png`):
- **The three plain ones (the bottom rung of each):** his katana in a black scabbard (exists); the same in a **white** lacquer scabbard; the same in a **red** lacquer scabbard. Bold, flat colour, readable at his hip.
- **Red, three rungs up, each wilder:** (r2) a heavy, broad chopping blade with a saw-toothed back and a long red tassel; (r3) a great jagged blade like a flame frozen in iron, half as long again as his katana, its edge glowing like an ember; (r4) the top: black iron that seems to burn from inside, cracks of fire along it, a guard like curling horns, far too large for a man.
- **White, three rungs up, each stranger:** (w2) a slender pale blade with long white silk streamers from the pommel; (w3) a blade shaped like a crane's wing feather, pale as bone, a ring for a guard; (w4) the top: a blade like glass or still water with light in it, almost not there, a thin halo round the guard.
For each of the nine, also paint **the mark it leaves**: on the same sheet, one short sample of the line a cut with it would draw across the night (his katana's today is a thin pale arc: see `docs/games/ronin/frames-v24/butcher.gif`): for the red ladder, thicker and hotter each rung (a red ribbon; a torn, burning edge; a trail of fire and falling embers); for the white, finer and stranger (a pale silk line; a row of feathers or petals left hanging; a line of light that leaves a slow afterglow). These samples are for the builder to copy in code; they need not be cut out.

**Head pieces: twelve designs**, each painted on the bare head of `docs/art/candidates/ronin/` Pack 47's bare-headed pose (the head and shoulders, in profile as he stands), **about half as large again as life**, on green and cut out:
- **Rice hats (earth, four):** his own cone (exists); the wide flat traveller's hat with its veil (Pack 47 b, the veil longer and bolder); a deep basket hat that covers the whole head to the shoulders; a battered war hat of lacquered plates with a torn brim.
- **Red (four, wilder each rung):** a red-lacquered hat; a red demon mask of the traditional folk kind with short horns and tusks; a larger one with long horns and a mane of dark hair; the top: a full helmet and mask of black and red, great horns, a snarling full-face war mask.
- **White (four, stranger each rung):** a white hat with a pale veil; the white fox mask the designer liked (Pack 47 c), larger, covering the whole face; a serene, blank white full-face mask with a tall pale headdress; the top: a pale full helmet and mask with a wide, thin, crescent-less crest like spread wings, quiet where the red one snarls.
All invented: the plain traditional kinds (a folk demon, a fox, a war mask), not any known design; **no real family crest or known emblem on any helmet** (in particular no crescent moon crest).

**Sheet `docs/art/candidates/ronin/sheet-48.png`:** the nine swords as three ladders (black-white-red at the bottom, rising) with each one's mark beside it; then each sword in his hand in the ready pose at game size and 3x (at its own larger size); the twelve head pieces as three ladders, large, and each on him against the moon at game size, 3x, and at 667x375. Say plainly which still fail to read at game size, and what each would need. No handoff file; a short last message. No writing anywhere.

### Pack 49: Ronin, the white ladder as ice, and three more earth katanas (added 2026-12-08; designs for the designer's pick; about US$3.5; stop if the ledger would pass US$108; stop after the sheet)

**For:** the designer, on Pack 48's sheet (`docs/art/candidates/ronin/sheet-48.png`, and its handoff `docs/art/HANDOFF-ronin-pack48.md`): "yes red ladder is wild enough at the top / for white go for more crystalline icy, they dont all need to look so much like katanas / you should also make more earth katanas / but apart from that this is good progress, a good start".

So: **the red ladder (swords, marks and head pieces) is approved as painted; do not repaint any of it.** Two things to make.

**1. The white ladder again, as ice and crystal.** White is mercy: he sends men home unhurt. Pack 48's white pieces were pale silk, feather and glass, and they vanished wherever they overlapped the pale moon. This time the white ladder is **cold**: clear ice, frost, rock crystal, with **deep blue and blue-black in its shadows and facets** so that every piece carries its own dark edges and reads on the pale moon, on the red sky and on his black robe alike. Paint for his size in a fight first (about 150 px tall at 874x402): big facets, a hard outline, no fine pale detail. Stranger and larger each rung, and **not all katanas**: only what he could hold two-handed at his hip as he holds his katana (hilt at his hands, one long piece), but its shape is free.
- **Swords, three to paint** (sheathed and drawn together where it has a sheath, lying horizontal, hilt left, on green and cut out, at Pack 48's scale: his katana 950 px of 1536): (w2) a straight, slender blade of clear ice, double-edged, with long ribbons of frost-white silk from the pommel (the streamers were the one white thing that read: keep them, bolder); (w3) a long shard, like an icicle or a splinter broken from a glacier, faceted and uneven, half as long again as his katana, a rough crystal for a guard, no sheath (it is carried bare, wrapped at the grip); (w4) the top: something grown rather than forged, a great branching blade of crystal like frost on a window or a spray of quartz, light inside it, a ring of small ice shards hanging in the air round the guard, far too large for a man. **w1 (the white lacquer scabbard) is not repainted:** give Pack 48's `sword48-w1.png` a thin blue-black edge line in code and show it.
- **The marks they leave** (one image, three stacked samples on the night's red, as `mark48-white.png` was): (w2) a fine line of frost; (w3) a line along which ice crystals stand up like a ridge; (w4) a line that shatters into hanging shards and leaves a slow pale-blue afterglow. For the builder to copy in code; make them bolder and wider than last time's feathers.
- **Head pieces, four to paint**, each on the bare-headed pose as in Pack 48 (head and shoulders in profile, about half as large again as life, on green and cut out, then fitted onto `ronin-ready.png` as `head48-*-worn.png` were): (w2) a white hat with a fringe of icicles in place of the veil, a dark underside; (w3) the fox mask the designer liked, **larger again**, covering the whole face and reaching above the head, with hard dark-blue outlines and markings so it reads on the moon; (w4) a smooth mask of ice with a tall crown of crystal points; (w5) the top: a pale helmet whose crest is a great burst of ice spikes, thick and dark-edged, quiet and cold where the red helmet snarls. No fine pale feathering; clean the keying fringe.

**2. Three more earth katanas.** Earth is black: the mountain, stone, iron, ink. Its ladder had only his own katana. These **stay katanas** (the earth ladder is the swordsman's own road), plain at the bottom, grander and older as they rise, never coloured: (e2) a wanderer's worn katana, the scabbard weathered wood bound with rough cord and a strip of dark cloth; (e3) a great long katana, half as long again as his own, black lacquer with heavy plain iron fittings; (e4) the top: an ancient blade of dark folded steel with the grain showing along it like running water, a guard of rough black iron like a river stone, the scabbard wound with thick straw rope. No crest, emblem or writing on any.
- **The marks they leave** (one image, three stacked samples): ink, as on the first night, where a cut is a brush stroke: (e2) a wider black brush stroke with a dry, broken tail; (e3) a heavy stroke with spatter; (e4) a great sweep of black ink that leaves grey wash behind it.

**Sheet `docs/art/candidates/ronin/sheet-49.png`:** the white and earth sword ladders side by side, plain at the bottom and rising, each with its mark (include, small, Pack 48's red ladder beside them unchanged so the three can be compared); each new sword at his hands in the ready pose at game size and 3x; the four white head pieces large, and each on him against the moon at game size, 3x and 667x375, beside Pack 48's red and earth ones at game size. Say plainly which still fail to read at game size and what each would need. Files as Pack 48 named them, with `49` for `48`. A short handoff `docs/art/HANDOFF-ronin-pack49.md`. All invented: no known design, no real family crest or emblem, no writing anywhere.

### Pack 50: Ronin, the ladders widened: other kinds of sword for earth, the practice sword and moonlight for white, the secrets, and a test of back pieces (added 2026-12-08; designs for the designer's pick; about US$3.5; stop if the ledger would pass US$109; stop after the sheet)

**For:** the designer, on Pack 49's sheet (`docs/art/candidates/ronin/sheet-49.png`, handoff `docs/art/HANDOFF-ronin-pack49.md`): "I like this and you can go with this but the earth katanas could be bamboo could be wood could also be different kinds of swords / The white mercy path could be the kendo sword though / I like the ice and crystal direction but also pale scent moon lit moonstone glowing light angelic vibe is cool too / I think we could have more unlockables also that would be a good direction too / And I'm excited for crazy stuff for the secrets".

So everything painted in Packs 48 and 49 stays as candidates (red approved; the ice ladder liked; the earth katanas liked). The ladders grow longer and more varied, and the hidden fourth ladder gets its first designs. **Do not repaint anything from 48 or 49.** As before: nothing he wears changes play, so a piece may be bigger than life; he is about 150 px tall in a fight (874x402), so design for that size first: a hard outline, big shapes, and on every piece **something pale, warm or bright that reads against his black robe**, and something dark-edged that reads against the pale moon. Swords lie horizontal, hilt left, sheathed above and drawn below where there is a sheath, on green and cut out, at Pack 48's scale (his katana 950 px of 1536). Head pieces are painted on the bare-headed pose as in Packs 48 and 49, **with clear headroom: nothing may touch the top edge of the canvas** (paint him a little smaller if the piece is tall). Each piece is one long thing he could hold two-handed at his hip, or wear on his head or back.

**1. Earth: four other kinds of sword** (earth is black: the mountain, wood, bamboo, stone, iron, ink; plain, old, never coloured, grander as they rise):
- (e5) a **wooden training sword**, one piece of dark worn oak, the grip wound with pale cord;
- (e6) a **pilgrim's bamboo walking staff that hides a blade**: shown whole as a staff above, and drawn below, a thin straight blade coming out of pale bamboo;
- (e7) an **ancient straight sword** of a much older age: straight, double-edged, a ring pommel, bronze gone green, a pale tassel;
- (e8) the top: a **great blade of black stone**, knapped like a flint, rough and far too large, bound to its haft with pale rawhide.
- Their marks (one image, **exactly four rows**, on the night's red, for the builder to copy in code): ink, as Pack 49's earth marks: (e5) a blunt dry stroke; (e6) a hair-thin quick line; (e7) a straight heavy bar of ink; (e8) a great smashed blot with flying flecks.

**2. White: the practice sword, and moonlight** (white is mercy: he sends men home unhurt):
- (w0) the **bamboo practice sword** of the fencing hall: four pale bamboo slats bound with white leather and cord, a round leather guard. The plainest rung of mercy: a sword that cannot cut. No sheath: shown once, and once at a slight angle.
- (w5) a **moonstone blade**: milky and half clear with a blue-white light moving inside it, silver fittings, a soft glow round it; its sheath pale with a dark rim.
- (w6) the top beyond ice: a **blade of light**: almost no steel, a long pale flame of moonlight held by a guard like two small spread wings, motes and small feathers of light drifting from it. Invented; not any known design.
- Their marks (one image, **exactly three rows**): (w0) no cut at all: a short pale clack mark, two or three dry bamboo-coloured dashes; (w5) a soft glowing arc with a pale mist under it; (w6) a broad ribbon of light with drifting feathers and motes.
- **Two head pieces** in the same moonlit manner: (w6h) a hood or veil of pale light with one thin ring of light above it; (w7h) a helm of pale silver with two small wings of light at the temples. Dark-edged so they read on the moon.

**3. The secrets: crazy, wonderful things.** The fourth ladder is hidden until the player earns a secret: UNTOUCHED (a whole night without being hit: in the game its sign is **the moon lit from behind**) or BLOODLESS (a whole night with nobody killed: its sign is **a wreath of small geometric flowers**, `games/ronin/assets/secret-wreath.webp`, `secret-flower.webp`). These are the rarest things in the game and may break the game's own manner: stranger, funnier or more beautiful than anything on the other ladders. Four swords and four head pieces:
- (s1) **his own painter's brush grown to the size of a great sword**, the bristles heavy with black ink, dripping (before he took up the sword he was a painter, and fought his first night with a brush);
- (s2) **a branch in flower held as a sword**: dark wood, covered in the wreath's own geometric flowers, petals coming loose;
- (s3) **a blade that is a window into the night sky**: the shape of a sword, but inside its outline deep blue-black with stars and a thin bright rim, as if cut out of the picture;
- (s4) something absurd, carried with complete dignity: **a great white radish** with its green top as the pommel end, held exactly as a sword.
- Their marks (one image, **exactly four rows**): (s1) a huge brushed calligraphy stroke, thick to thin; (s2) a line of flowers and petals bursting open along the cut; (s3) a tear in the picture showing stars through it; (s4) a neat row of white radish slices.
- Head pieces: (s1h) **the full moon itself worn behind his head** like a great disc, lit from behind with a bright rim (far larger than his head); (s2h) **a crown of the wreath's flowers**, wide, petals falling; (s3h) **a paper lantern worn over the whole head**, glowing from inside, two eye holes; (s4h) **a white crane standing on his rice hat**, wings half open.
All invented: no known character, mask or emblem.

**4. A test of a third kind of thing to earn: something on his back.** What changes his outline reads best at his size. Three, each painted on the back of the ready pose (`games/ronin/assets/ronin-ready.webp`), cut out: (b1, earth) a **straw rain cape** over the shoulders; (b2, red) a **tall tattered war banner on a pole at his back**, red, torn, **blank: no crest or writing**; (b3, white) a **long pale scarf or two ribbons of light** streaming behind him. Show each on him against the moon at game size and 3x. This is only to see whether the idea is worth having.

**Sheet `docs/art/candidates/ronin/sheet-50.png`:** (1) the three ladders whole, every sword painted so far in its place, plain at the top and rising down the page as sheet 49 has them (earth: katana, e2, e3, e4, then e5 to e8 beside them as "other kinds"; white: w0, w1, w2, w3, w4, w5, w6; red as approved), each new one with its mark; (2) the secret ladder: four swords with their marks, four head pieces large; (3) every new sword at his hands and every new head piece on him against the moon at game size and 3x; (4) the three back pieces on him. Say plainly which fail to read at game size and what each would need. Files as Pack 48 named them, with `50` for `48` (`sword50-<id>.png`, `mark50-<ladder>.png`, `head50-<id>.png` and `-worn.png`, `back50-<id>.png`). A short handoff `docs/art/HANDOFF-ronin-pack50.md`. No writing anywhere in any image.

### Pack 51: Ronin, what each student carries, by its proper name (added 2026-12-09, rewritten twice the same day; designs for the designer's pick; about US$2.5; stop if the ledger would pass US$110.50; stop after the sheet)

**For:** the designer, on the road's shape: "every stop has a stage clear and every stop has a boss fight"; "I also think it would be fun if every boss had his own special weapon"; "Rather than just a big one have it be a cool one and maybe that's what we unlock with the earth seals it's the bosses weapons"; and, after a first try at this pack had most of its pictures refused by the image service: "maybe try words like katana that are the original name of the weapon in the language". So each piece below is named as its own tradition names it, and asked for exactly as the smith's swords were in Packs 48 to 50.

**How to ask for each** (the manner that worked for the smith): images/edits with the picked katana on green as the reference (the same reference Pack 48 used), "a new piece in exactly the same painted manner, line quality, shading and lighting, lying horizontal, grip at the left, side view, on a flat pure green ground, nothing else in the picture", then the piece by its proper name, its materials and its shape. Pack 48's scale (his katana is 950 px of 1536). If the service refuses a picture, note it in the handoff and go on to the next; do not spend more than one further try on it.

**What makes one right.**
- **Cool, not big.** Something a player wants to own: one clear idea, a memorable outline, a detail that moves or catches the light.
- **He must be able to carry it as he carries his katana.** In a fight the ronin's painted hands hold whatever he wears along his katana's line, so each is held by one end: grip left, the rest to the right.
- **It is the thing most looked at in the duel,** so it needs one pale or bright part that reads against the night and a dark edge that reads against the pale moon, at game size (the ronin is about 150 px tall).
- Earth's manner: iron, wood, cord, horn, old lacquer, a little dull red or brass at most. No ice, flame or light. All invented in their details: no known character's, no emblem, no crest, no writing.

**Eight pieces, two options for each of four students:**
1. **The hermitage's student:** (1a) a **kama**: the farmer's sickle, a short pale curved blade set at a right angle on a dark wooden handle bound with cord, an iron ring at the butt with a short length of chain wound round the handle; (1b) a **tessen**: an iron folding fan, shown folded shut like a short baton, dark lacquered ribs with pale iron edges, a tasselled cord at the pivot.
2. **The forest's student:** (2a) a **wakizashi in a saya that carries a row of bo-shuriken**: a short katana whose dark lacquer scabbard has six slim iron spikes tucked along it under a cord binding, two places empty; shown sheathed above and drawn below, as Pack 48's pairs; (2b) a **slender straight tsurugi**: an old double-edged straight sword, very thin and long, with a tsuba shaped like a small spoked wheel and a tuft of dark cord at the pommel.
3. **The pass's student:** (3a) a **nagamaki**: a katana blade on a grip as long as the blade, the long grip wrapped in dark cord over pale ray skin, a small round tsuba; (3b) a **broad curved sabre with a row of iron rings along its spine**, as some old sabres carry, a pale edge, the rings hanging loose.
4. **The road down's student:** (4a) a **jumonji yari**: a spear whose head is a cross of three blades, on a long dark lacquered shaft, a horsehair plume under the head; (4b) a **sasumata**: the gate guard's catch-pole, a long wooden shaft ending in a wide two-pronged iron fork, bound in cord below the fork, an iron cap on the butt.

**Sheet `docs/art/candidates/ronin/sheet-51.png`:** four rows, one per stop, its two options large; then each piece at the ronin's hands against the moon at game size and 3x (as Pack 48's sheet showed its swords: `games/ronin/assets/ronin-ready.webp`, composited in code along his katana's line), and each one laid beside its student's plain figure at the same scale (`ninja-tell.webp`, `swordsman-guard.webp`, `spearman-guard.webp`) so its size against him shows. Do not repaint the students: that comes after the designer's pick. Say plainly which fail to read at game size and what each would need. Files `docs/art/candidates/ronin/weapon51-<id>.png` (`1a` to `4b`). A short handoff `docs/art/HANDOFF-ronin-pack51.md`: what each cost, which read, which were refused if any, and for each piece one line on the moves it suggests for its student's duel. No writing anywhere in any image.

### Pack 52: Ronin, night 5's place, the city gate, and his walk out through it (added 2026-12-13; about US$1.5; straight to finals, the manner is settled; stop if the ledger would pass US$111)

**For:** the fifth night (`docs/games/ronin/NIGHT-PLAN-2026-12-08.md`: "The city gate. Watch-fires, the great doors, the wall." Its rule: "One way in. Everyone comes through the gate, from one side, in a column: the first night fought facing one way, with the wall at his back."). The designer, 2026-12-13, away for some hours: "work on the next levels which should be unblocked". Two things; commit after each.

**1. The place, three registered layers,** exactly as Pack 42 made the road down and Pack 41 the forest and the pass (read those two packs above and `HANDOFF-ronin-pack41.md`, `HANDOFF-ronin-pack42.md`: the same method, canvas 1536 x 707, crop, scale and manner; a level ground line at stage y 300; the middle of the stage open to the sky so black fighters are seen; dark masses only at the two edges). Files `gate-back.png`, `gate-mid.png`, `gate-ground.png` into `docs/art/final/ronin/`.

The place is **the walled forecourt of the city's great gate, at night**. He has come down the road and stands inside the outer wall; the men of the house come at him out of the gate, and only from there.
- **At the right edge, the gate:** a tall gatehouse on a battered stone footing, heavy timber doors standing open, a tiled roof above with a **lower eave a man can crouch on** (as the road down's guard-post has). **The doorway is lit from within**: a tall opening of warm, dim light (lantern amber, the one warm colour; quiet, not a blaze), wide enough for one man, so that a black figure stepping out of it is seen whole against it. An iron fire-basket on a pole beside it, its flame small.
- **At the left edge, the wall at his back:** the outer wall's stone base and plastered top, tall and blank, running off the left edge; a stack of timber or a closed, barred postern at its foot. **Nothing on this side for a man to come over or drop from:** no bough, no eave, no gap.
- **The ground:** broad paving stones, level; below the line a **dry moat's stone bank** (fitted blocks, grass in the joints) that a man can climb along the right half.
- **The back (far, pale, translucent as Pack 42's valley):** over the inner wall, the city's roofs stepping up, a few lit windows, and far off the palace's keep. Nothing painted for the sky or the moon.
- The ronin may stand at the centre (stage x 437) or a third in from the left (about x 300) on this night: the place must read with him at either.

**2. One ink panel, straight to final: `docs/art/final/ronin/past-gate.png`** (1536 x 1024, opaque), in exactly the manner of the `past-*` panels (`flashback-1.png` as the style reference; `HANDOFF-ronin-pack38.md` says how): **twenty years ago he walked out through this gate.** The same great gate seen from inside the city at first light, its doors open on the pale road beyond; the lone swordsman small and seen from behind, walking out, one sleeve torn (as in `past-wilderness.png`); a guard at each side of the gate with his spear grounded and his head lowered, letting him pass. No crest shown, no writing.

**Sheet `docs/art/candidates/ronin/sheet-52.png`:** the place composited at game size (874 x 402) over the game's red sky and moon, once with `ronin-ready` at the centre and once at x 300, with `spearman-walk`, `armoured-walk` and `swordsman-walk` coming from the lit doorway in a column and a `ninja-tell` crouched on the eave; then at 2x; then the panel beside `past-wilderness`. Say plainly where a fighter would be hard to see. **Handoff `docs/art/HANDOFF-ronin-pack52.md`**, with the builder's points measured **by code from the layers' alpha, not by eye**, in stage px: the ground line; the clear span at body height and above head height; the doorway's opening (its left and right x at the ground, its top y, and the stage x where a man stepping out is first wholly in front of the lit opening); the eave's upper surface and its crouching point; the climbing edge's span along the moat's bank; the left wall's extent; and what the back shows from which y.

Nothing may imitate a known artwork, a real place, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 53: Ronin, the heavy and the armoured samurai with their sword hands held clear (added 2026-12-13; about US$1.5; straight to finals; stop if the ledger would pass US$111.50)

**For:** `docs/games/ronin/prd-v0.32.md`, item 4. The designer, after playing: "The samurai with the long sword and the armored samurai's it's really tough to disarm them ... I think the long sword holder should probably have his hands further out so he's easier to disarm without accidentally beheading". In the game a man is disarmed by a stroke on his sword hand. Today the heavy (the long-sword man in the ragged cloak and mask, `games/ronin/assets/heavy-*.webp`, finals in `docs/art/final/ronin/`) holds his fists against his chest in guard and over the back of his head in his wind-up, and the armoured samurai (`armoured-*`) winds up with his fist beside his helm: a thumb aiming for the hand cuts the body or the head.

**Repaint these poses, and only these, with the sword hands held well clear:** the same figure, the same manner, the same size on the same canvas, the feet on the same rows and at the same x, the same facing; only the arms (and what must move with them) change. Use each existing pose as the reference (`images/edits`), as Pack 50 did for its head pieces. **Between the fists and the head, and between the fists and the body's outline, there must be open ground at least one and a half fists wide** (about 26 px at the figure's painted size of roughly 400 px tall), so that the two-fisted grip is its own shape against the sky. No weapon in the picture: the sword is a separate piece the game lays in his hands (as today), so paint the fists closed on nothing, one above the other, as the current poses do.
1. `heavy-guard.png`: both arms extended forward at chest height, slightly bent, fists together out in front of him.
2. `heavy-tell.png` (his wind-up): arms raised and **forward**, fists together high in front of and above his brow, clear sky between his fists and his hood; not behind the head.
3. `heavy-strike.png`: arms fully extended forward and down at the end of the cut, fists in front of his hips, clear of his cloak.
4. `heavy-walk.png`: as the guard, mid-stride.
5. `armoured-tell.png` (his wind-up): the sword arm raised with the fist **forward of and above the helm's crest**, clear sky between fist and helm; the other fist out in front at the belt, clear of the body, as in his guard.
6. `armoured-guard.png` only if, measured, the forward fist is not already 26 px clear of the body's outline: say which.

**Sheet `docs/art/candidates/ronin/sheet-53.png`:** each new pose beside the old one at the same scale, on the night's red with the moon behind; then each at game size (the heavy about 165 px tall, the armoured about 150) with a 20 px circle drawn on the sword hand. **Handoff `docs/art/HANDOFF-ronin-pack53.md`**, measured by code from each new painting: the canvas size; the sword hand's centre (the upper fist of the two) in painting px; the clear distance from that fist's outline to the nearest pixel of head and of body; the feet's row and x against the old pose's; and anything about the pose that did not come out as asked. Files into `docs/art/final/ronin/` under the same names (the old ones are in git). No writing; nothing that imitates a known character or design.

### Pack 54: Ronin, the places painted upward, for the dawn (added 2026-12-13; about US$2; straight to finals; stop if the ledger would pass US$113)

**For:** the designer, 2026-12-13: "When we switch to watch the scroll it scrolls up but the art doesn't have an up so it still drags up, I think we should make more art so when we go to look at the moon it doesn't do this weird artifact". At a won night's dawn the view rises to the moon: the sky and moon stay and the painted place slides down the screen by up to 92 stage px (162 canvas px). Nothing is painted above the place's top edge, so the game repeats the top row of pixels upward and the pine, the rock, the trunks and the roofs run up the screen as straight vertical streaks (`docs/games/ronin/frames-v17/dawn-844.jpg`, top left: that is the fault). The same shows on a screen taller than the stage.

**Make, for each of the five places** (the hermitage, the forest, the pass, the road down, the city gate; their layers are in `docs/art/final/ronin/`: `hermitage-*`, `forest-*`, `pass-*`, `road-back/mid/ground`, `gate-*`; Packs 41, 42 and 52 and their handoffs say how each was made and registered), **one new piece: `<place>-top.png`, 1536 wide and 300 tall, RGBA,** which sits exactly on top of the place's canvas (its bottom row is the row above the canvas's row 0) and **carries upward everything that touches the canvas's top edge**: the tree trunks and their crowns, the pine's foliage and its top, the rock or cliff running up and ending in a natural outline, the gatehouse's upper roof and ridge, the wall's top with its coping. Where the place's top edge is empty (the open middle of the stage, where the sky and moon are) the piece is fully transparent. Things should **end**: a tree has a top, a roof has a ridge, a cliff has a skyline, within the 300 rows where that is natural; a tall trunk or a tower wall may run off the top.

**The seam is the whole job.** The new piece's bottom rows must continue the existing layer's top rows exactly: same shapes at the same x, same near-black fill, same pale rim line (`#f6cfba`) where an outline crosses the seam, no step, no blur band, no change of tone. The existing layers are not repainted and not changed by a single pixel. (A way that has worked for registration here: give the existing layer as the reference in the lower part of a taller canvas and ask for the picture to be continued upward in the same manner; then keep only the new rows, key them as the layer was keyed, and fit them to the old top row in code by measured shift and scale; check the join by code, column by column.)

**Sheet `docs/art/candidates/ronin/sheet-54.png`:** for each place, the dawn's framing at game size (874 x 402): the game's sky and moon, the place slid down by 92 stage px with the new top above it, the ronin standing at the foot; beside it the same with today's streaks, for comparison (repeat the top row upward to imitate it); then the seam itself at 4x, three crops per place where the largest shapes cross it. **Handoff `docs/art/HANDOFF-ronin-pack54.md`:** per place, which layer or layers the top continues (it is drawn at the same depth as that layer; if two layers touch the top edge, say how they were combined or make two files, `<place>-top-back.png` and `<place>-top-mid.png`), the measured worst mismatch across the seam in px and in colour, where things end and where they run off the top, and anything that did not come out. No writing; nothing that imitates a known artwork or a real place.

### Pack 55: Ronin, night 6's place, the palace hall, its seated lord, and the hall as he left it (added 2026-12-16; about US$2.5; straight to finals, the manner is settled; stop if the ledger would pass US$114.50)

**For:** the sixth night. The designer, 2026-12-16: "the gate level is good I think you should try to make the palace"; and earlier (`docs/games/ronin/concept-v2.md`): "like a shogun's palace, where there's an emperor sitting in the back and people drop from the roof and run around from the staircase." The designer is away; nothing here waits for a pick. Four things; commit after each. If the image service refuses a picture, note it, make at most one further try, and go on.

**1. The place, three registered layers,** exactly as Pack 52 made the city gate (read Pack 52 above and `HANDOFF-ronin-pack52.md`, and through them Packs 41 and 42: the same method, canvas 1536 x 707, crop, scale and manner; a level ground line at stage y 300; the middle of the stage open to the sky so black fighters are seen; dark masses only at the two edges and overhead). Files `palace-back.png`, `palace-mid.png`, `palace-ground.png` into `docs/art/final/ronin/`.

The place is **the great hall of the palace, at night, its whole far side open to the sky** (the tall screens drawn back onto a terrace), so the game's red sky and moon are seen through the middle of it.
- **Across the back, high up: a gallery**, a narrow railed walkway running the width of the hall, its floor a clear margin above the ronin's head (his height is in the earlier handoffs). **At its centre, in front of where the moon stands, a low dais on the gallery with a cushion and a low arm-rest: the lord's seat, painted empty** (the lord is a separate figure, below). The gallery's rail and posts are thin, so the sky shows through.
- **In each wing, a staircase** coming down from the gallery's end to the hall floor, descending toward the middle and reaching the floor well clear of the centre (its foot no nearer than about 200 stage px from x 437), wide enough for one man, its steps and rail seen in side view. A man running down it must be seen whole against the sky or a pale wall for most of the way.
- **Overhead, one great tie-beam** across the hall near the top of the canvas, with a king-post or two and the underside of the roof above it: a place men drop from, at a mark left and a mark right of the centre.
- **At the two edges:** the hall's great posts, dark, with a tall paper lantern at each (lantern amber, quiet, the one warm colour).
- **The ground:** broad polished floorboards, level; below the line the hall's raised floor seen from the side: its edge beam, short posts and the dark under-floor. Nobody climbs here.
- **The back (far, pale, translucent as Pack 52's city):** beyond the terrace, the palace's roofs and a far keep, and the city's lights below. Nothing painted for the sky or the moon.
- The ronin stands at the centre (stage x 437). The place must read with him there and the lord seated above and behind him.

**2. A top piece, `palace-top.png`,** 1536 x 300, exactly as Pack 54 made `gate-top.png` (read Pack 54 above and `HANDOFF-ronin-pack54.md`): the posts, the roof's underside and its timbers carried upward from the canvas's top edge and ending; transparent where the top edge is open. If two layers touch the top edge, make two files as Pack 54 says.

**3. The seated lord, three small figures on the fighters' green,** made and keyed as the fighters' poses were (Pack 53 and its handoff say how: the same black figure with the pale rim line, one figure used as the reference for the next so he stays one man): **`lord-seated.png`** (a lord in wide formal robes and a tall court cap, seated cross-legged, hands on his knees, a closed war fan in his right hand resting on his knee, seen from the front, turned a little, still and watching); **`lord-point.png`** (the same man, the fan held out at arm's length, pointing level to his side; the game mirrors it for the other side, so paint it pointing to the picture's left); **`lord-raise.png`** (the same man, the fan raised straight up over his head). He is far away and small in the game (about 45 stage px tall), so the fan and the arm must read as a silhouette at that size: check it at game size. He must be an invented figure: no real person, no real crest, no known costume from any show, film or game. No writing.

**4. One ink panel, straight to final: `docs/art/final/ronin/past-hall.png`** (1536 x 1024, opaque), in exactly the manner of `past-gate.png` and the other `past-*` panels: **twenty years ago he walked out of this hall.** The same great hall at first light seen from the gallery's dais, looking down its length: the floor empty, the lanterns out, and far off at the open doors the lone swordsman small and seen from behind, walking out, one sleeve torn. Nobody else. No crest shown, no writing.

**Sheet `docs/art/candidates/ronin/sheet-55.png`:** the place composited at game size (874 x 402) over the game's red sky and moon, with `ronin-ready` at the centre, `lord-seated` on the dais, a `swordsman-walk` and a `spearman-walk` on the left stair and at its foot, an `armoured-walk` on the right stair, and a `ninja-tell` crouched on the beam; the same again with `lord-point` and with `lord-raise`; then at 2x; then the dawn's framing with the top piece (as Pack 54's sheet); then the panel beside `past-gate`. Say plainly where a fighter or the lord would be hard to see. **Handoff `docs/art/HANDOFF-ronin-pack55.md`**, with the builder's points measured **by code from the layers' alpha, not by eye**, in stage px: the ground line; the clear span at body height and above head height; each staircase as a line (the stage x and y of its top on the gallery and of its foot on the floor, and its width); the gallery floor's y and its span; the dais and the lord's seat point (where his figure's base sits, and the scale at which he was composited); the beam's upper surface y, its span, and a dropping mark left and right; the under-floor's extent; the top piece's layer and seam measure as Pack 54 gave them; and the three lord figures' pixel sizes and base points.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 56: Ronin, the halberdier student's painted armour and his rush (added 2026-12-16; about US$1.5; straight to finals; stop if the ledger would pass US$116)

**For:** the student's duel (`docs/games/ronin/prd-v0.35.md`). The designer, 2026-12-16: "try to make the fight with the boss more fun less static and look better ... Maybe make the plates out of art? ... maybe he rushes in continuously". Today his three plates are drawn in code as capsules over his painting, and he has no painting for running in or for being thrown back. The designer is away; nothing here waits for a pick. Two things; commit after each. If the image service refuses a picture, note it, make at most one further try, and go on.

**1. Three armour pieces, each a separate picture on the fighters' green,** in the manner of the game's fighters (near-black lacquer with the pale rim line, as `spearman-guard.png` in `docs/art/final/ronin/`; give that painting as the reference), seen from the side as he stands in `spearman-guard`, each drawn large and alone in its picture (it is scaled down and laid over his painting by the game, turned to fit each pose): **`plate-shoulder.png`** (a broad shoulder guard of overlapping lacquered lames, laced in dull red, hanging from its top edge); **`plate-chest.png`** (a breastplate with a short skirt of lames, laced in dull red, seen three-quarter from his front side); **`plate-thigh.png`** (a thigh guard: a hanging panel of small plates, laced in dull red). Each must read as armour at a small size (the chest piece is about 40 stage px tall in the game): a clear outline, the lames as a few strong bands, the red lacing as the one colour. Keyed as the fighters were. Invented pieces: no real crest, nothing copied from a known suit, no writing.

**2. Three poses of the same man,** made as his other poses were (the Pack that made `spearman-guard`, `-walk`, `-tell`, `-strike`, `-reel` and its handoff say how; `spearman-guard.png` as the reference so he stays one man; the same canvas, scale, ground line and keying as those five, his halberd in his hands): **`spearman-rush.png`** (running in hard, body low and forward, the halberd carried back and high, ready to come down); **`spearman-lunge.png`** (a long low lunge at full stretch, the halberd thrust straight out level in front of him); **`spearman-slide.png`** (thrown back: skidding on his heels, leaning back, his halberd knocked up and away over his head, both hands still on it). He wears no armour in these paintings if the other five show none (the plates are laid on by the game); match the other five.

**Sheet `docs/art/candidates/ronin/sheet-56.png`:** `spearman-guard` at game size and at 3x with the three plates laid over him where a shoulder, a chest and a thigh guard sit (scaled and turned by hand to fit, and say the scale, turn and point used for each); the three new poses in a row beside `spearman-guard` and `spearman-tell` at game size over the road down's place (`road-back/mid/ground`) and at 2x. Say plainly what does not read. **Handoff `docs/art/HANDOFF-ronin-pack56.md`:** each file's pixel size, the figure's base point and scale as the other five poses give them, for each new pose the points the game needs (his weapon fist, the halberd's butt and head, his head) measured by code, and for each plate its size, its hanging point and the scale, turn and place that fitted `spearman-guard`.

### Pack 57: Ronin, the men's walk as three paintings each (added 2026-12-16; about US$1.5; straight to finals; stop if the ledger would pass US$116)

**For:** the designer, 2026-12-16: "Can we improve the walking animation with art?" Today each man who walks in has one walking painting (`swordsman-walk`, `spearman-walk`, `brute-walk`, `armoured-walk`, `heavy-walk` in `docs/art/final/ronin/`), slid along the ground. The designer is away; nothing here waits for a pick. If the image service refuses a picture, note it, make at most one further try, and go on. Commit after each man.

**For each of the five, two more paintings of the same step, so the three play as a walk:** `<man>-walk2.png` (the passing pose: the back leg coming through under him, the body at its highest) and `<man>-walk3.png` (the opposite stride: the other leg forward, as wide as the first painting's stride). Use the man's existing walk painting as the reference (`images/edits`, as Pack 53 did for its poses): the same figure, the same manner, the same size on the same canvas, the same facing, the ground line on the same row. **Only the legs, the hem of his clothes and a small rise of the body change. His head, his arms and above all his fists stay exactly where they are** (the game lays his weapon on his fists and judges a stroke on his weapon hand there: a fist that moves between the paintings makes the weapon jump). No weapon in the picture where the first painting has none. Keyed as the first was.

**Check them as a walk, by code, before calling a man done:** composite the three (1, 2, 3, 2) at game size as a short loop and look at it as frames side by side and as a GIF: he must stay one man (same bulk, same hat or helm, same silhouette above the waist), and his fists must sit within 3 painting px of the first painting's (measure the fists' centroid as the earlier handoffs did, by code). If a man's frames do not hold together after one further try, leave him with his one painting and say so.

**Sheet `docs/art/candidates/ronin/sheet-57.png`:** each man's three paintings side by side at game size over the road down's place and at 2x, and **`docs/art/candidates/ronin/walk-57.gif`**: the five walking in a row as loops at the game's walking speeds (about 8 frames a second of the 1, 2, 3, 2 order). **Handoff `docs/art/HANDOFF-ronin-pack57.md`:** per man, the files, the measured shift of the fists and the head between paintings, the body's rise in px, and which men were left with one painting and why.

Nothing may imitate a known artwork or any show's, film's or game's design. No writing.

### Pack 58: Ronin, one pose of him: taking something to his mouth (added 2026-12-16; about US$0.3; straight to final; stop if the ledger would pass US$116.50)

**For:** `docs/games/ronin/prd-v0.38.md`, item 8. The designer, 2026-12-16: when he reaches BLOOD "you just get an animation where he grabs a butchered guys heart and eats it and it refills the hearts". The heart itself is drawn by the game as a red glow; this pack is only his pose. The designer is away; nothing waits for a pick. If the image service refuses the picture, note it, make at most one further try, and go on.

**One painting, `docs/art/final/ronin/ronin-eat.png`,** made as his other poses were (`ronin-ready.png` as the reference, `images/edits`; the Pack that made `ronin-ready`, `-windup`, `-cut-*`, `-exposed`, `-sheathe` and its handoff say how: the same man, hat, robe, manner, canvas, scale, ground line and keying): **he stands as in `ronin-ready`, his sword lowered in his right hand at his side, his head tipped back under the straw hat, and his free left hand raised to his mouth, fingers closed around something small** (the hand at his mouth is empty in the painting or holds only a dark small shape; the game lays its red glow there). Seen from the same side as `ronin-ready`. No sword in the picture if his other poses have none (the game lays it on his fist). No blood, no writing.

**Sheet `docs/art/candidates/ronin/sheet-58.png`:** `ronin-ready` and `ronin-eat` side by side at game size over the forest's place and at 3x. **Handoff `docs/art/HANDOFF-ronin-pack58.md`:** the file's size, his base point and scale as his other poses give them, and measured by code: his sword fist, the hand at his mouth (where the glow goes), his hat's boxes and his eye point as `RP` in `games/ronin/src/game.js` holds them for the other poses.

### Pack 59: Ronin, the seventh night's place: the theatre, its paper screen, and the theatre as he passed it (added 2026-12-17; about US$3; straight to finals, the manner is settled; stop if the ledger would pass US$120)

**For:** the night at the road's one unlit stop, the city's heart (`docs/games/ronin/prd-v0.42.md`). The designer, 2026-12-17, of that stop: "There's one more level that seems planned on the level selector but has not yet happened", and to building it with the art cap raised to US$150: "Yes go"; and earlier (`docs/games/ronin/concept-v2.md`): "There could also be like a kabuki theatre, with elements of decor impairing vision or making platforms they can jump on." Nothing here waits for a pick. Four things; commit after each. If the image service refuses a picture, note it, make at most one further try asking plainly for the same thing, and go on.

**The night's rule, so the place can serve it:** nobody comes from the screen's edges. Every man is first seen as **a shadow on a lit paper screen** at the back of the stage, then that screen slides aside and he steps out onto the stage and walks at the ronin. The game draws the shadows and slides the screens; the paintings give it the doorways and the paper.

**1. The place, three registered layers,** exactly as Pack 55 made the palace hall and Pack 52 the city gate (read both above and their handoffs, and through them Packs 41 and 42: the same method, canvas 1536 x 707, crop, scale and manner; a level ground line at stage y 300; dark masses only at the two edges and overhead). Files `theatre-back.png`, `theatre-mid.png`, `theatre-ground.png` into `docs/art/final/ronin/`.

The place is **the stage of a town theatre at night, seen from the audience's side, after the audience has fled**: a broad bare wooden stage under its own roof, open at the middle of its back wall to the night sky, so the game's red sky and moon are seen through the middle of it.
- **Across the back of the stage, a wall of six tall doorways, three in each wing,** each a plain timber frame from the stage floor up to about one and a half times the ronin's height (his height is in the earlier handoffs) and wide enough for the largest fighter to step through (about 90 stage px). **Paint the doorways open and dark inside** (the game draws the lit paper screen over each, below), with a timber post between neighbours and a lintel and a plain plastered band above. In each wing the three doorways stand side by side, the nearest to the centre with its inner edge no nearer than about 150 stage px from x 437, the farthest reaching to about 60 px from the canvas's side edge. **Between the two wings, the back wall is open to the sky** for about 300 stage px (x about 290 to 585): a low rail or a step at the stage's back edge there and nothing above it.
- **Overhead:** the stage roof's underside and one beam along the top of the canvas, a drawn-up curtain bunched along it in the wings (dark, plain, no pattern, no crest), and two or three unlit paper lanterns hanging on cords. Nothing hangs lower than the doorways' lintels.
- **At the two edges:** the stage's corner posts, dark; at the left edge a side walkway running off the canvas at stage level (a raised plank way through where the audience sat), at the right the wing's dark.
- **The ground:** wide stage boards, level, running across the whole canvas; below the line the stage's front seen from the side: its edge beam, short posts, the dark under-stage, and at the very bottom the first row of the pit: a few overturned cushions and a dropped fan or sandal in the dark, small and quiet. Nobody climbs here.
- **The back (far, pale, translucent as Pack 52's city):** through the open middle, the town's roofs at night and the palace's far keep above them on its hill, small. Nothing painted for the sky or the moon.
- The ronin stands at the centre (stage x 437), in front of the open sky. The place must read with him there and a black fighter standing in front of any doorway, lit or dark.
- An invented building in the manner of an old timber playhouse: no real theatre, no real crest or actor's emblem, no writing on any board, banner or lantern.

**2. A top piece, `theatre-top.png`,** 1536 x 300, exactly as Pack 54 made `gate-top.png` and Pack 55 `palace-top.png` (read Pack 54 above and `HANDOFF-ronin-pack54.md`): the stage roof and its posts carried upward from the canvas's top edge and ending in a ridge; transparent where the top edge is open. If two layers touch the top edge, make two files as Pack 54 says.

**3. One sliding paper screen, `theatre-screen.png`,** on transparency, seen flat from the front, sized to fill one of the painted doorways exactly (give its size and the doorway's in the handoff): a wooden lattice frame of plain squares with white paper behind it, **lit from behind by a lamp: a warm pale glow, brightest low at the middle, falling off to the corners**, the paper a little uneven, one or two mended squares. No picture, no writing, no crest on it. It must be pale enough that a soft dark grey shadow on it reads, and quiet enough that a black fighter with a pale rim line standing in front of it reads better than the shadow. The game draws it over every doorway and slides it sideways behind its neighbour.

**4. One ink panel, straight to final: `docs/art/final/ronin/past-theatre.png`** (1536 x 1024, opaque), in exactly the manner of `past-gate.png`, `past-hall.png` and the other `past-*` panels: **twenty years ago he walked past this theatre on a night it was full.** The playhouse seen from the street on a festival night, its front hung with lit lanterns, a crowd's backs pressed in at its doors, all turned to the stage inside; and at the picture's edge the lone swordsman small and seen from behind, walking past in the empty street and away, one sleeve torn. Nobody looks at him. No crest shown, no writing.

**Sheet `docs/art/candidates/ronin/sheet-59.png`:** the place composited at game size (874 x 402) over the game's red sky and moon, the screen drawn closed over all six doorways, with `ronin-ready` at the centre, a `swordsman-walk` in front of the nearest left screen, a `spearman-walk` in front of the middle right one, an `armoured-walk` in front of the farthest right; **then the same with a shadow mocked up on two screens** (take a fighter's walk painting as a flat dark warm grey shape at about 55% strength, about 1.2 times his size, blurred about 3 px, clipped to the screen's paper: a halberdier's on the farthest left screen, a brute's on the nearest right), and one screen slid half open with a swordsman stepping out of the dark doorway; then at 2x; then the dawn's framing with the top piece (as Pack 54's sheet); then the panel beside `past-gate` and `past-hall`. Say plainly where a fighter or a shadow would be hard to see, and whether a shadow can be told from a man at game size. **Handoff `docs/art/HANDOFF-ronin-pack59.md`**, with the builder's points measured **by code from the layers' alpha, not by eye**, in stage px: the ground line; each of the six doorways as a rectangle (left, top, right, bottom of its opening) and which layer it is in; the screen's pixel size and the scale and offset that seat it in each doorway; the open middle's span; the clear height above head height; the lowest thing hanging overhead; the under-stage's extent; the top piece's layer and seam measure as Pack 54 gave them.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 60: Ronin, what merchandise could be: eight mock-ups (added 2026-12-19; about US$2.5; mock-ups only, nothing here goes into the game; stop if the ledger would pass US$120)

**For:** the designer, 2026-12-19: "id love to see what some merch could be for our game". Pictures to react to, not products: nothing is ordered, priced or sold from this. Nobody is watching the session and nothing waits for a pick. Commit after every two pictures. If the image service refuses a picture, note it, make at most one further try asking plainly for the same thing, and go on.

**The rule for every picture:** the thing shown is **made of the game's own art**, recognisably. Use `images/edits` with the game's finals as the reference images so the figure, the characters and the seals are the game's and not a lookalike: `docs/art/final/ronin/` (the ronin's poses, e.g. `ronin-ready.png`; the fighters; the `past-*` ink panels; the `seal-*` stamps; the road painting's layers; the place layers), `games/ronin/assets/` (the shipped `.webp` of the same), and the game's own frames in `docs/games/ronin/frames-v41/` (`halo-n3-fire.jpg`: the dawn, the character 影 charred on the moon with him below; `still-blood-n3-settled.jpg`: the wet red one; `halo-n6-void.jpg`: the white one). Where the model drifts from the game's art, composite the real art onto the product in code afterwards (the flat print area of a shirt, a poster, a card) and say which pictures were finished that way.

Each picture: **one product, photographed plainly** as a small studio shot or flat lay on a quiet dark or paper-coloured ground, soft light, no people, no hands, no faces, no brand names, no logos, no shop text, no price tags; no writing other than the game's own brushed character where the item carries one, and the word RONIN in the game's title lettering where the item says so. 1536 x 1024 (or 1024 x 1536 for the tall ones), high quality.

1. **The dawn as a print.** A tall art print in a thin black frame leaning on a wall: the game's dawn, the big brushed character 影 on the full moon over the red sky, the ronin small and black below it. The charred version (black ink, glowing cracks).
2. **A T-shirt, flat lay.** Black cotton. On the chest the moon as a pale disc with the ronin's black figure standing in it, his pale rim line, nothing else; small on the back of the neck, one red seal stamp.
3. **The seven seals as enamel pins.** A row of seven small round hard-enamel pins on a strip of black card, each one of the game's seven seal stamps (`seal-*`), in their colours, with a thin gold edge. Beside them one larger pin: the shuriken.
4. **A seal stamp set.** A small wooden box, open, holding three carved stone or wood hand stamps and a round tin of red ink paste; one stamp lies on its side showing its carved face (one of the game's seals, mirrored as a stamp is); on a sheet of paper beside the box, three red impressions of the game's seals.
5. **A memory postcard set.** Six postcards fanned out on a table, each one of the game's ink panels of the past (`past-gate`, `past-hall`, `past-theatre`, `past-road-3`, and two more of the `past-*` set), cream paper, soft grey ink, with a plain paper band round the stack.
6. **A cotton hand towel (a long printed cloth), half unrolled.** Printed along its length with the game's road painting: the mountains and hermitage at one end, the village, the city gate and the palace at the other, the small moons of the stops along it, in the painting's own colours on undyed cotton.
7. **A sticker sheet.** One die-cut sheet: the ronin in three poses and the six kinds of fighter as black figures with the pale rim line, the shuriken, two seals, the incense stick, each with a white sticker border, on a backing sheet.
8. **A paper lantern.** A tall plain paper lantern, lit warm from inside, standing on dark boards at night; on its paper, brushed in black, the game's character 月; behind it, out of focus, a second lantern.

**Sheet `docs/art/candidates/ronin/sheet-60-merch.png`:** the eight pictures in a grid, four across, each with its number and three or four words under it, about 2000 px wide. The pictures themselves in `docs/art/candidates/ronin/merch/` as `merch-1-print.png` to `merch-8-lantern.png` (downscale to at most 1536 on the long side; keep the whole folder under 12 MB, using JPEG at quality 88 if PNG is larger). **Handoff `docs/art/HANDOFF-ronin-pack60.md`**, short: for each picture, one line on how close it is to the game's real art and whether it was finished by compositing; which two you think are strongest and why; what was refused or went wrong; the cost.

Nothing may imitate a known artwork, a real brand's product, a real person, a real crest or any show's, film's or game's design or merchandise. No real company names anywhere.

### Pack 61: Ronin, the endings and the student left on the road: eleven ink panels (added 2026-12-25; about US$3.5; candidates for the designer to pick, nothing goes to finals; stop if the ledger would pass US$123)

**For:** the story build, `docs/games/ronin/prd-v0.45.md` (read it, and "The whole road, two ways" in `docs/games/ronin/story.md`: the story in the designer's own words). Nobody is watching the session and nothing waits for a pick: make each picture once, commit after every two, and finish with the sheet and a handoff. If the image service refuses a picture, note it in the handoff, make at most one further try asking plainly for the same thing, and go on to the next.

**The manner:** exactly that of the game's story panels, `docs/art/final/ronin/past-*.png` (grey ink wash on warm paper, soft edges fading to the paper, figures small and still, no colour, no writing): read the handoffs of the packs that made them and use the finals as reference images with `images/edits`, so these sit in one set with them. 1536 x 1024, opaque. Restraint above all: these are the quietest pictures in the game. **No wound, no blood drawn, no blade entering anyone, no face in pain:** a death is shown as `past-death.png` and `past-fallen.png` show one (the moment before, or the stillness after, from a distance).

**Who is in them:**
- **The ronin, as he is now:** an older man, the straw hat, plain dark robes, his sword: as `ronin-ready.png` and `ronin-regard.png` (his present-day figure; `face-old.png` if a face must show, but keep faces small or turned).
- **The shogun, now an old man:** the lord the game already shows on the palace night, `lord-seated.png`, `lord-raise.png`, `lord-point.png` (use them as reference so he is the same man: his robes, his fan); twenty years ago he was the figure behind the blind in `past-master.png`.
- **The place:** the palace hall of `past-hall.png` and of the palace night's layers (`palace-back.png`, `palace-mid.png`): the long boarded hall, the dais at its end, the blind.

**The mercy ending, five panels** (files `end-mercy-1.png` to `end-mercy-5.png`):
1. The hall after the fight: weapons lying abandoned on the boards, no men; the shogun alone, kneeling at the edge of his dais, a short blade unsheathed on a small stand before him; the ronin small in the middle of the hall, his sword lowered.
2. The shogun has taken up the short blade in both hands and turned it toward himself, his head bowed: the moment before, composed to echo `past-death.png`.
3. Close: the ronin's hand closed round the shogun's wrist, the blade stopped short. Two hands and a blade; no faces.
4. The short blade lying on the boards. Above it the ronin's hand holds out a writing brush, handle first; the shogun's open hand has not yet taken it.
5. The two men kneeling side by side on the boards before one long sheet of paper, each with a brush, seen from behind; the hall's great doors open on the first light; their swords lie behind them, out of reach.

**The vengeance ending, five panels** (`end-venge-1.png` to `end-venge-5.png`):
1. Seen from far down the hall: the shogun fallen across the steps of the dais under the torn blind, still; the ronin standing over him with his back to us. Stillness after, as `past-fallen.png`.
2. The empty hall. He has turned from the dais: at the hall's far end stands a tall dark mirror (a standing panel of polished black lacquer in a plain timber frame), and in it a figure stands facing him.
3. Close on the mirror: his own figure, hat and sword, dark ink running from him to the floor as if he were drenched, and where his face should be a horned demon mask (an invented folk-demon mask: two horns, a heavy brow, tusks; no real mask copied). The reflection alone; nothing else in the picture.
4. His blade driven into the mirror: cracks run out from the point across the whole surface, and the masked figure is split by them.
5. The hall's boards in the first light from the doors: shards of the mirror, and among them his straw hat and his sword, lying. No figure.

**The student left on the road, one panel** (`duel-fallen.png`): the road down to the village (the place of `past-wilderness.png` seen from the other side, as the road-down night's place): a halberdier lying still, face down, on the road, his halberd beside him and his hat rolled a little away; the ronin small, walking on down the road, not looking back.

**Where they go:** `docs/art/candidates/ronin/story/` (PNG as made, plus a JPEG copy of each at quality 88 for the sheet). **Sheet `docs/art/candidates/ronin/story/sheet-61.jpg`:** the eleven in story order on a dark ground, three to a row, each labelled with its file name and one line saying what it shows, with `past-death` and `past-hall` at the top for comparison of manner. Handoff `docs/art/HANDOFF-ronin-pack61.md`: what was made, what was refused, which pictures you think fail the manner and why, and the ledger total.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 62: Ronin, an oni mask for each kind of fighter, and the shogun's own demon form (added 2026-12-25; about US$2.5; candidates for the designer to pick; stop if the ledger would pass US$126)

**For:** the look of the red road, `docs/games/ronin/prd-v0.46.md` (read it, and look at `docs/games/ronin/sketches/demons/levels-oni.jpg` and `masks-oni.jpg`: the idea sketched in the game with one crude drawn mask on every man). The designer, of that sketch: "I like it, I think the emperor on the balcony deserves its own demonity and more masks are good." Nobody is watching the session and nothing waits for a pick: commit after every two pictures and finish with the sheet and a handoff. If the image service refuses a picture, note it, make at most one further try asking plainly for the same thing, and go on.

**What a mask is here:** as the fight goes down the red road, he stops seeing men, and each man comes to wear a demon mask. The men are near-black painted silhouettes with a thin red edge (the fighters' finals in `docs/art/final/ronin/`: `swordsman-*`, `spearman-*` (the halberdier), `ninja-*`, `brute-*`, `armoured-*`, `heavy-*`); the mask is **part of that black shape**: horns, brow and jaw read first as outline, with a few pale carved lines inside it, and two empty eye holes (the game lights the eyes). Painted in the game's ink manner (`docs/games/ronin/style.md`), on transparency, 512 x 512, the mask alone, turned as that kind's head is turned in its walk painting.

**One mask for each of the six kinds, each its own character, and each made to be worn on that head** (the designer's test: "worn, or stuck on?"):
- **the swordsman** (bare head, a topknot): the plain demon: two upright horns, heavy brow, tusks;
- **the halberdier** (a wide straw hat): a mask seen under the brim, its horns short and swept back along the brim, not through it;
- **the ninja** (a hood): narrow and sharp, small horns, a thin grin;
- **the brute** (huge, bare-headed): a broad heavy mask, thick short horns, a wide jaw;
- **the armoured man** (a helmet with a crest): the mask is the helmet's face-guard grown monstrous, its horns the helmet's own;
- **the heavy** (a mane and hood): a mask that the mane frames, long tusks, horns curving forward out of the mane.
Invented masks in the general manner of old folk demon masks: none copied from a particular real mask, and nothing from any film, show or game. Two candidates for each kind (twelve pictures; a smaller size or lower quality is fine if it keeps the shape crisp: say what you used).

**The shogun's own demon form:** on the palace night the lord sits on his balcony above the hall and signals each wave with his fan (`lord-seated.png`, `lord-raise.png`, `lord-point.png`). On the red road he is the greatest of the demons: the same seated man in the same robes with the fan, grown terrible: a great crowned mask, long sweeping horns, a mane. Make **two candidate designs of the seated pose only** (from `lord-seated.png` with `images/edits`, same size, crop and transparency as that final, so it can stand in its place); the other two poses are made after the designer picks.

**Sheet `docs/art/candidates/ronin/masks/sheet-62.jpg`:** for each kind, its two masks large, and each mask composited on that kind's walk painting at game size (the fighter about 110 px tall) on the game's red ground, at the size it would be worn, so it can be judged small; then the two shoguns large and at game size beside `lord-seated`. Files in `docs/art/candidates/ronin/masks/`. Handoff `docs/art/HANDOFF-ronin-pack62.md`: what was made, which masks read at game size and which do not, the sizes and positions you used to seat each mask, and the ledger total.

Nothing may imitate a known artwork, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 63: Ronin, the forest's dawn told three ways: seven ink panels (added 2026-12-25; about US$1.6; candidates for the designer to judge the idea by; stop if the ledger would pass US$124)

**For:** the story build, `docs/games/ronin/prd-v0.45.md`, and the script, `docs/games/ronin/script.md` (read its "The voice" and "Draft 2: what he feels at each dawn"). The story is now one road read three ways, and at each night's dawn he says what he feels: on the balanced road (earth) in one panel, on the mercy road and the vengeance road in three panels each, **each road with its own pictures**. This pack makes one stop whole, the forest, so the designer can see whether it works before the other stops are painted. Nobody is watching the session and nothing waits for a pick: make each picture once, commit after every two, finish with the sheet and a handoff. If the image service refuses a picture, note it in the handoff, make at most one further try asking plainly for the same thing, and go on.

**The manner:** exactly that of the game's story panels, `docs/art/final/ronin/past-*.png`, and of Pack 61's candidates in `docs/art/candidates/ronin/story/` (grey ink wash on warm paper, soft edges fading to the paper, figures small and still, no colour, no writing); read `docs/art/HANDOFF-ronin-pack61.md` for what that session learned (use `images/edits` with the finals as references; these came out a little denser and darker than the finals: aim lighter, with more bare paper). 1536 x 1024, opaque. **Restraint:** no wound, no blood drawn, no blade entering anyone, no face in pain; a man who has fallen is a still shape at a distance or half hidden by leaves.

**Who and where:** the ronin as he is now: an older man in a wide straw hat and plain dark robes with his sword (`ronin-ready.png`, `ronin-regard.png`); the men who came for him are the game's fighters seen small (`swordsman-*`, `spearman-*`, `ninja-*` finals). The place is the forest night's: tall bamboo and old trees in the last of a night of rain, first grey light (`forest-back.png`, `forest-mid.png`, `forest-ground.png`, and `past-road-2.png` for the same forest in the panels' manner).

**The balanced road, one panel** (`forest-earth-1.png`): first light in the bamboo, the rain easing. He stands with his sword lowered. Near him two or three swords lie in the mud where they were dropped; further off between the trunks, small figures are going away; and to one side, a still shape lies among the leaves. Both things in one picture, neither larger than the other.

**The mercy road, three panels:**
1. `forest-mercy-1.png`: close on the ground: several swords lying in the mud among fallen bamboo leaves, rain pocking the puddles round them. No men.
2. `forest-mercy-2.png`: between the trunks, men running away with their backs to us, empty-handed. In the foreground one who did not get up, a still shape under leaves; the ronin stands over him with his head bowed, his sword already sheathed.
3. `forest-mercy-3.png`: the ronin alone at the forest's edge, looking out over the lowlands far below toward where the road goes, rain dripping from his hat. Seen from behind.

**The vengeance road, three panels:**
1. `forest-venge-1.png`: seen from behind him: he stands easy with his sword drawn and low, and facing him in the rain a half-circle of men among the bamboo, each leaning back a little, unsure.
2. `forest-venge-2.png`: close: his hand on the hilt and the length of the blade held up before him, clean, rain beading and running along the steel. No face.
3. `forest-venge-3.png`: the forest floor afterwards, seen from a little above: still shapes lying here and there among the bamboo at a distance, and him walking away through them toward the lower road, not looking down.

**Where they go:** `docs/art/candidates/ronin/story/` as JPEG at quality 88 only (keep the PNGs out of the repo: the folder is already large), and **sheet `docs/art/candidates/ronin/story/sheet-63.jpg`:** three rows on a dark ground, labelled EARTH (one), MERCY (three, in order), VENGEANCE (three, in order), each picture with its file name, and `past-road-2` at the top for comparison of manner. Handoff `docs/art/HANDOFF-ronin-pack63.md`: what was made, what was refused, which pictures fail the manner or the restraint and why, and the ledger total.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 64: Ronin, the dawns of the pass and the road down told three ways, and one forest panel again: fifteen ink panels (added 2026-12-26; about US$3.3; candidates; stop if this pack's own spend would pass US$3.70)

**For:** the story build, `docs/games/ronin/prd-v0.45.md`, and the script, `docs/games/ronin/script.md` (read "The voice" and "Draft 2: what he feels at each dawn": the sentence each picture sits over is there). Pack 63 painted the forest's dawn three ways and the designer approved it: "Yes this all looks good". **Look at `docs/art/candidates/ronin/story/sheet-63.jpg` and read `docs/art/HANDOFF-ronin-pack63.md` first, and make these exactly as that session made those** (its references, its wording for the manner: light and airy, at least half bare paper, never a filled rectangle, no engraving-like hatching). Nobody is watching the session and nothing waits for a pick: make each picture once, commit after every two, finish with the sheet and a handoff. Another art session is painting the other stops at the same time and writes to the same ledger: pull before every push and keep both sessions' ledger lines. If the image service refuses a picture, note it in the handoff, make at most one further try asking plainly for the same thing, and go on.

**The manner and the rules** are Pack 63's: the game's story panels (`docs/art/final/ronin/past-*.png`): grey ink wash on warm paper, soft edges fading to the paper, figures small and still, no colour, no writing; 1536 x 1024, opaque. **Restraint:** no wound, no blood drawn, no blade entering anyone, no face in pain; a man who has fallen is a still shape at a distance, face down or half covered. The ronin as he is now: an older man in a wide straw hat and plain dark robes, **one sword in one scabbard** (Pack 63 sometimes gave him spare sheaths: he carries one), its blade with a katana's gentle curve. The men who came for him are the game's fighters seen small. Avoid close-ups of a hand on a hilt (Pack 63's was the one picture the designer asked to redo).

At every stop: **one panel for the balanced road (earth)**, which holds both things in one picture, men who went home and men who did not, neither larger than the other; **three for the mercy road**; **three for the vengeance road**. The three rows must read as three different men at a glance.

**The pass** (the place: a high mountain pass under snow, four wooden lantern posts along it, all gone out; `pass-*.png` layers and `past-road-1.png` for the same pass in the panels' manner):
- `pass-earth-1`: dawn on the pass. He stands in the snow between the dark lantern posts. Footprints lead away down the pass, and to one side one or two still shapes lie in the snow; a dropped sword stands upright in a drift.
- `pass-mercy-1`: a file of footprints in the snow leading away down the pass past the dead lanterns, small figures far below going home; near at hand, one low mound the snow is already covering.
- `pass-mercy-2`: he sits on a rock in the snow with his sheathed sword laid across his knees, looking down at it, his breath showing in the cold.
- `pass-mercy-3`: he stands studying one of the wooden lantern posts, which has been cut through cleanly on a slant: the mark of a cut he knows.
- `pass-venge-1`: the pass before dawn, the darkest picture of the set (deep wash, still ink on paper): dead lanterns, and he a darker shape standing among shapes that lie in the snow, barely seen.
- `pass-venge-2`: seen from below: he stands on the crest of the pass against the paling sky, his drawn sword held low out to one side, the wind in his robes.
- `pass-venge-3`: from behind: he draws a cloth along his blade, shoulders loose, snow falling: a man at ease.

**The road down** (the place: a mountain road coming down toward a village whose lanterns show below; `road-*.png` layers and `past-wilderness.png` for the same road in the panels' manner):
- `down-earth-1`: he stands on the road above the sleeping village at first light, his sword at his side and a brush case at his belt; behind him on the road a few dropped weapons and one still shape, and small figures going away downhill.
- `down-mercy-1`: on the road, weapons of several kinds laid where they were dropped: a halberd, two swords, throwing knives, all well kept and alike in their fittings: the gear of men from one school. No men.
- `down-mercy-2`: he kneels at the roadside setting one stone on another: a short row of small cairns beside him; far down the road, men walking away.
- `down-mercy-3`: from behind, small: he walks on down the road toward the village and, far beyond it, a walled city.
- `down-venge-1`: he stands at the top of the road; below him it runs down toward the village strewn with still shapes and dropped weapons into the distance.
- `down-venge-2`: he sits on a milestone rolling one shoulder, his sheathed sword across his back, unhurried: strength at rest.
- `down-venge-3`: he strides down the road toward us with his sword in his hand, the mountains behind him.

**One forest panel again,** `forest-venge-2` (replacing Pack 63's, which showed a hand on a hilt and an awkward straight blade; the designer: "the steel looks a bit awkward"): in the bamboo in the rain, seen from his waist down: his drawn sword held low at his side, its curve true, rain running along the steel and dripping from its point onto the leaves. The sentence it sits over: "I had forgotten the sound a blade makes when it is used well. I have missed it more than any voice."

**Sheet `docs/art/candidates/ronin/story/sheet-64.jpg`**, handoff `docs/art/HANDOFF-ronin-pack64.md`.

**Where they go:** `docs/art/candidates/ronin/story/` as JPEG at quality 88 only (no PNGs in the repo), and the sheet named below: for each stop, three labelled rows on a dark ground, EARTH (one), MERCY (three, in order), VENGEANCE (three, in order), each picture with its file name. A handoff as Pack 63's: what was made, what was refused, which pictures fail the manner or the restraint and why, and what you spent.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 65: Ronin, the dawns of the city gate and the theatre told three ways: fourteen ink panels (added 2026-12-26; about US$3.1; candidates; stop if this pack's own spend would pass US$3.50)

**For:** the story build, `docs/games/ronin/prd-v0.45.md`, and the script, `docs/games/ronin/script.md` (read "The voice" and "Draft 2: what he feels at each dawn": the sentence each picture sits over is there). Pack 63 painted the forest's dawn three ways and the designer approved it: "Yes this all looks good". **Look at `docs/art/candidates/ronin/story/sheet-63.jpg` and read `docs/art/HANDOFF-ronin-pack63.md` first, and make these exactly as that session made those** (its references, its wording for the manner: light and airy, at least half bare paper, never a filled rectangle, no engraving-like hatching). Nobody is watching the session and nothing waits for a pick: make each picture once, commit after every two, finish with the sheet and a handoff. Another art session is painting the other stops at the same time and writes to the same ledger: pull before every push and keep both sessions' ledger lines. If the image service refuses a picture, note it in the handoff, make at most one further try asking plainly for the same thing, and go on.

**The manner and the rules** are Pack 63's: the game's story panels (`docs/art/final/ronin/past-*.png`): grey ink wash on warm paper, soft edges fading to the paper, figures small and still, no colour, no writing; 1536 x 1024, opaque. **Restraint:** no wound, no blood drawn, no blade entering anyone, no face in pain; a man who has fallen is a still shape at a distance, face down or half covered. The ronin as he is now: an older man in a wide straw hat and plain dark robes, **one sword in one scabbard** (Pack 63 sometimes gave him spare sheaths: he carries one), its blade with a katana's gentle curve. The men who came for him are the game's fighters seen small. Avoid close-ups of a hand on a hilt (Pack 63's was the one picture the designer asked to redo).

At every stop: **one panel for the balanced road (earth)**, which holds both things in one picture, men who went home and men who did not, neither larger than the other; **three for the mercy road**; **three for the vengeance road**. The three rows must read as three different men at a glance.

**The city gate** (the place: the great gate in a city wall, watch-fires burning along the top; `gate-*.png` layers and `past-gate.png` for the same gate in the panels' manner):
- `gate-earth-1`: the gate at dawn, the watch-fires burning low. He stands before the open gate; guards are withdrawing through it; on the ground a few dropped weapons and one still shape.
- `gate-mercy-1`: seen low along the foot of the wall: a row of disarmed men sitting against it with their heads down and their hands empty; their sandalled feet in a drilled line.
- `gate-mercy-2`: over his shoulder, small: he looks down at his own two open hands; the gate beyond.
- `gate-mercy-3`: he walks in through the gate into the city; by the gatepost a pile of weapons has been left.
- `gate-venge-1`: he stands small before the towering shut gate, watch-fires above and the shapes of men on the wall.
- `gate-venge-2`: at the foot of the great doors, barred with a beam: he stands with one hand flat against the wood.
- `gate-venge-3`: the gate broken open, one door hanging and the beam splintered; he walks through, and still shapes lie at the threshold.

**The theatre** (the place: the stage of a town playhouse, a wall of tall doorways closed with lit paper screens at its back; `theatre-*.png` layers and `past-theatre.png` for the same playhouse in the panels' manner):
- `theatre-earth-1`: the stage at dawn seen from the pit, the lamps gone out. He stands at the middle of the stage; some screens are torn; a few dropped weapons lie on the boards, and behind one torn screen a still shape.
- `theatre-mercy-1`: a shadow play on a lit paper screen: the shadow of a swordsman in a wide hat standing over kneeling shadows; he, small in the dark pit, watches it.
- `theatre-mercy-2`: he sits alone among the empty cushions of the pit, his sheathed sword laid on the floor beside him, watching the lit stage.
- `theatre-mercy-3`: he walks out through the playhouse's street door into the dawn; behind him the screens are whole and still lit.
- `theatre-venge-1`: behind a lit screen, the shadow of an actor in a wide hat striking a grand false pose with a prop sword; rows of empty cushions; he stands in the aisle looking up at it.
- `theatre-venge-2`: he stands on the stage; the paper screens behind him hang slashed in great slanting cuts, lamplight spilling through.
- `theatre-venge-3`: he leaves through the torn back of the stage toward a palace on its hill beyond; still shapes lie on the boards behind him.

**Sheet `docs/art/candidates/ronin/story/sheet-65.jpg`**, handoff `docs/art/HANDOFF-ronin-pack65.md`.

**Where they go:** `docs/art/candidates/ronin/story/` as JPEG at quality 88 only (no PNGs in the repo), and the sheet named below: for each stop, three labelled rows on a dark ground, EARTH (one), MERCY (three, in order), VENGEANCE (three, in order), each picture with its file name. A handoff as Pack 63's: what was made, what was refused, which pictures fail the manner or the restraint and why, and what you spent.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 66: Ronin, four ending panels again and the balanced road's ending: five ink panels (added 2026-12-26; about US$1.1; candidates; stop if this pack's own spend would pass US$1.40)

**For:** the story build, `docs/games/ronin/prd-v0.45.md`. Pack 61 painted the endings (`docs/art/candidates/ronin/story/end-*.jpg`, `sheet-61.jpg`; read `docs/art/HANDOFF-ronin-pack61.md`) and the designer said "most memory panels are good"; four had faults the artist listed, and one ending had no picture yet. Pack 63 then found the manner (read `docs/art/HANDOFF-ronin-pack63.md`: its references and its wording, "light and airy, at least half bare paper, never a filled rectangle, no engraving-like hatching"): make these five as that pack made its seven. Nobody is watching the session and nothing waits for a pick: make each picture once, commit after every two, finish with the sheet and a handoff. Two other art sessions write to the same ledger: pull before every push and keep everyone's lines. If the image service refuses a picture, note it in the handoff, make at most one further try asking plainly for the same thing, and go on.

**The manner and the rules:** the game's story panels (`docs/art/final/ronin/past-*.png`); 1536 x 1024, opaque; no colour, no writing. **Restraint:** no wound, no blood, no blade entering or pointed at anyone's own body, no face in pain. The ronin as he is now: an older man in a wide straw hat and plain dark robes, one sword in one scabbard. The shogun: an old man, the lord of `lord-seated.png` (his robes, his tall cap). The place: the shogun's own palace hall, that of `past-hall.png` and the palace night's layers (`palace-back.png`, `palace-mid.png`): a long boarded hall with a dais and a bamboo blind at its end. **Not** the room of `past-death.png` (that is another lord's house, twenty years ago).

1. `end-mercy-2` again: in the palace hall, the old shogun kneels at the edge of his dais with his short sword held before him in both hands, still in its scabbard, his head bowed. The ronin stands a few paces off, facing him. (Pack 61's version put this in the other lord's room.)
2. `end-mercy-3` again: the ronin's hand closed firmly round the old man's wrist, seen close from the side; the old man's hand holds the short sword, still in its scabbard, and it has been stopped. The two arms must read clearly as two men's: the ronin's sleeve dark, the shogun's pale.
3. `end-mercy-4` again: the short sword lies on the boards. Above it the ronin's hand holds out a writing brush **handle first**, bristles toward himself; the old man's open hand, older and thinner than the ronin's, has not yet taken it.
4. `duel-fallen` again: a mountain road running **down** toward a village in the distance at the lower right. A halberdier lies still, face down, on the road in the foreground, his halberd beside him and his hat a little way off. The ronin, small, walks on **down** the road toward the village, away from us, not looking back.
5. `end-earth-1`, new: in the palace hall, the old shogun kneels at the edge of his dais, his head bowed over the short sword laid before him on a small stand, in its scabbard. The ronin stands well apart from him near a pillar, his hands at his sides, turned a little away: he will not step in. Composed to echo `past-death.png` (a kneeling man in pale robes, a standing man in dark, a small stand between) in this other hall.

**Where they go:** `docs/art/candidates/ronin/story/` as JPEG at quality 88 only, **under the same file names as above** (replacing Pack 61's four JPEGs; leave its PNGs), and **sheet `docs/art/candidates/ronin/story/sheet-66.jpg`:** the five, each beside the Pack 61 picture it replaces where there is one, labelled. Handoff `docs/art/HANDOFF-ronin-pack66.md`.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 67: Ronin, the shogun's demon form in his other two poses, and two masks again: six pictures (added 2026-12-26; about US$0.9; for a build, not for a pick; stop if this pack's own spend would pass US$1.30)

**For:** `docs/games/ronin/prd-v0.46.md` (read it), and `docs/art/HANDOFF-ronin-pack62.md` with its sheet `docs/art/candidates/ronin/masks/sheet-62.jpg` and `masks/game-size-1.4x.png`. The designer, of Pack 62: "I think the masks look great and we can use a mix of masks." Check out the working branch before the first commit (the container starts on a detached HEAD). Nobody is watching the session: commit after every two pictures and finish with the sheet and a handoff. If the image service refuses a picture, note it, make at most one further try asking plainly for the same thing, and go on.

**1. The shogun's demon form A in his other two poses (two pictures, high).** Pack 62 made `masks/lord-oni-A.png` from `lord-seated.png`: the flame crown, bull horns and wild mane. On the palace night he also raises his fan and points with it (`docs/art/final/ronin/lord-raise.png`, `lord-point.png`). Make `masks/lord-oni-raise.png` and `masks/lord-oni-point.png`: **the same demon as `lord-oni-A`** (same crown, horns, mane, robes) in those two poses, from `lord-raise.png` and `lord-point.png` with `images/edits` and `lord-oni-A.png` as a reference, each scaled in code as Pack 62 did so the seat has the same width, centre and bottom row as the pose it replaces, on transparency (flat green keyed in code, as Pack 62). The fan must stay as clear as in the plain pose: the raise and the point are signals the player reads.

**2. The halberdier's and the heavy's masks again (four pictures, medium).** At game size neither of Pack 62's masks for these two reads: the wide straw hat and the mane swallow the horns. Two new candidates each, 512 x 512, the mask alone on transparency, in the same manner as Pack 62's (near-black, pale carved lines, a red edge, empty eye holes):
- **the halberdier** (`spearman-*`, a wide straw hat): what shows **below** the brim, not above it: a long jaw, a beard or tusks reaching well down past the chin, so the outline of the head changes under the hat;
- **the heavy** (`heavy-*`, a mane and hood): horns long enough to **clear the mane** forward and up, and long tusks, drawn bold and simple.
Files `masks/mask-halberdier-C.png`, `-D.png`, `masks/mask-heavy-C.png`, `-D.png`.

**Sheet `docs/art/candidates/ronin/masks/sheet-67.jpg`:** the two shogun poses large and at game size beside the plain poses and `lord-oni-A`; the four masks large and each on its kind's walk painting at game size on the game's red ground, drawn 1.4 times Pack 62's seating, beside Pack 62's A and B at the same size. Handoff `docs/art/HANDOFF-ronin-pack67.md`: what was made, which of the four masks read at game size, the seating numbers for each new mask in the same table as Pack 62's (side, corner, eye, mask eye on the 1024 walk painting), and the ledger total.

Nothing may imitate a known artwork, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 68: Ronin, the balanced road's dawn in three panels: eight ink panels (added 2026-12-26; about US$1.8; candidates; stop if this pack's own spend would pass US$2.20)

**For:** the script, `docs/games/ronin/script.md` ("Draft 2: what he feels at each dawn", the Earth column: three sentences at each stop). Today all three sentences sit on one picture, and the designer, reading them in the game: "given we still have 3 lines even in the earth reading maybe we need more panels for earth or people won't read". So each sentence gets its own picture: the one that exists stays on the sentence it fits, and this pack makes the other two at each of four stops (the road down's are in Pack 69).

**The manner and the rules** are Pack 63's, as Packs 64 and 65 made them: **look at `docs/art/candidates/ronin/story/sheet-63.jpg`, `sheet-64.jpg` and `sheet-65.jpg` and read `docs/art/HANDOFF-ronin-pack65.md` first, and make these exactly as those sessions made theirs** (their references, their wording for the manner). Grey ink wash on warm paper, soft edges fading to the paper, light and airy, at least half bare paper, never a filled rectangle, no engraving-like hatching, figures small and still, no colour, no writing; 1536 x 1024, opaque. **Restraint:** no wound, no blood drawn, no blade entering anyone, no face in pain; a man who has fallen is a still shape at a distance. The ronin as he is now: an older man in a wide straw hat and plain dark robes, **one sword in one scabbard**, its blade with a katana's gentle curve. Avoid close-ups of a hand on a hilt. Nobody is watching the session and nothing waits for a pick: make each picture once, and again only where one plainly fails the manner or the restraint (at most two again in the whole pack).

**The balanced road is neither proud nor ashamed:** a painter who is also a swordsman, calm, a little surprised at himself. These pictures are quieter than the mercy and vengeance rows, and each must differ at a glance from the pictures its stop already has (`forest-*.jpg`, `pass-*.jpg`, `down-*.jpg`, `gate-*.jpg`, `theatre-*.jpg` in the same folder).

**The forest** (the existing `forest-earth-1` becomes the second panel):
- `forest-earth-2`, the first panel, over "Twenty years of silence, and the sword answered before I did.": among the bamboo in the rain, he stands alone looking down at the bare sword held low in his hand, as a man looks at something he did not expect to find there; a strip of cloth wrapping lies at his feet.
- `forest-earth-3`, the last panel, over "It was good to hold it again, and terrible to use it. Both are true.": he sits on a fallen trunk, the sheathed sword across his knees and both hands resting on it, his head bowed; the first light comes through the bamboo.

**The pass** (the existing `pass-earth-1` becomes the last panel):
- `pass-earth-2`, the first panel, over "They put the lanterns out. A man fights by what he hears, then.": the mountain path in snow and dark, the stone lanterns along it unlit; he stands still with his head tilted, listening; the shapes of men are barely there in the blowing snow.
- `pass-earth-3`, the second panel, over "One of them cut the way I once did. Something in it was familiar.": two small figures face each other across the snow path in the same low stance, each with his sword carried back over the shoulder at the same angle, like a man and his reflection: the ronin in his wide hat, and a swordsman.

**The road down is not in this pack:** its whole dawn is painted again in the village, Pack 69 below.

**The city gate** (the existing `gate-earth-1` becomes the last panel):
- `gate-earth-2`, the first panel, over "I marched out through this gate under banners. The same watch-fires burn against me now.": the road up to the gate lined with tall bare banner poles, no banners on them; he walks it alone toward the gate, watch-fires burning along the top of the wall.
- `gate-earth-3`, the second panel, over "They held it in a column, shoulder to shoulder. Whoever drilled them knew his work.": the gateway filled by a column of spearmen standing shoulder to shoulder, their spears level in one neat line; he faces them, small, his sword still sheathed.

**The theatre** (the existing `theatre-earth-1` becomes the last panel):
- `theatre-earth-2`, the first panel, over "A playhouse. They came at me from behind lit paper, and I knew each one by his shadow first.": he stands on the stage facing the wall of lit paper screens; on the paper, the shadows of several armed men wait behind it.
- `theatre-earth-3`, the second panel, over "A shadow is a brushstroke someone else has made.": he stands before one lit screen with his sword sheathed, looking at a single man's shadow on the paper as one looks at a painting; his own shadow falls on the paper beside it.

**Where they go:** `docs/art/candidates/ronin/story/` as JPEG at quality 88 only (no PNGs in the repo). **Sheet `docs/art/candidates/ronin/story/sheet-68.jpg`:** one row a stop on a dark ground, its three earth panels in their panel order (the existing one in its place), each with its file name. Handoff `docs/art/HANDOFF-ronin-pack68.md`, as Pack 65's: what was made, what was refused, which pictures fail the manner or the restraint and why, and what you spent. If the image service refuses a picture, note it, try at most once more asking plainly for the same thing, and go on.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 69: Ronin, the fourth dawn told again in the first village: nine ink panels (added 2026-12-26; about US$2.0; candidates; stop if this pack's own spend would pass US$2.40)

**For:** the script, `docs/games/ronin/script.md` ("Draft 2: what he feels at each dawn", row 4), and the designer's note on the panels Pack 64 made for this stop (`down-*.jpg`, seven pictures of him on the mountain): "the way is too much like the lanterns still coming down the mountain and it should be him going through the first village before the gate leads to the inner city". So the fourth night's dawn is painted again, all nine panels, **in the village at the foot of the mountain**: the night was fought on the road above it; at dawn he comes down into it, passes through it, and leaves it on the road to the walled city. Look at Pack 64's seven first so that none of these repeats them: **no mountain path, no cliff, no pine on a crag in the foreground.** The mountain he came down may stand pale and far behind the roofs.

**The place:** a small mountain village of one street: low thatched and shingled houses with closed shutters, a paper lantern at each door, a stone well, a water trough, a notice board, a little roadside shrine at the far end, rice-drying racks. Nobody is in the street: the village is awake behind its shutters and does not come out. Beyond the last house the road runs on across a plain toward a walled city, small and far. `docs/art/final/ronin/road-back.png` shows this village from above as the game paints it; `past-gate.png` shows the city's gate in the panels' manner.

**The manner and the rules** are Pack 63's, as Packs 64 and 65 made them: **look at `docs/art/candidates/ronin/story/sheet-64.jpg` and `sheet-65.jpg` and read `docs/art/HANDOFF-ronin-pack65.md` first.** Grey ink wash on warm paper, soft edges fading to the paper, light and airy, at least half bare paper, never a filled rectangle, no engraving-like hatching, figures small and still, no colour, no writing (the notice board is blank strokes); 1536 x 1024, opaque. **Restraint:** no wound, no blood drawn, no blade entering anyone, no face in pain; a man who has fallen is a still shape at a distance, or a shape under a straw mat. The ronin as he is now: an older man in a wide straw hat and plain dark robes, **one sword in one scabbard**. Avoid close-ups of a hand on a hilt. Make each picture once, and again only where one plainly fails the manner, the restraint or the place (at most two again in the whole pack). The three rows must read as three different men at a glance.

**The balanced road (earth):**
- `village-earth-1`, over "A village sleeps with its lanterns lit. Twenty years since I stood among people.": he stands at the head of the village street, just come down, looking along it: the lanterns lit at every door, every shutter closed.
- `village-earth-2`, over "The brush by day, the sword by night. I had not thought to be both men again.": he sits on the edge of the stone well with a sheet of paper on his knee and a brush in his hand; the sheathed sword leans against the well beside him.
- `village-earth-3`, over "Perhaps I always was.": seen from behind, he walks out past the last house and the little shrine; the road runs on across the plain to the walled city, small and far.

**The mercy road:**
- `village-mercy-1`, over "Someone schooled these men with care, and then sent them out to die on me. That is not a teacher.": against the notice board and the wall beside it, weapons of several kinds stacked neatly where disarmed men left them, all alike in their fittings; a few of those men sit by the water trough with their heads down and their hands empty. He is not in the picture, or is small at the far end of the street.
- `village-mercy-2`, over "Most of them I sent back down the road. I count the ones who did not rise, and I will not round the number down.": at the edge of the village, three still shapes laid side by side under straw mats beside the road; he stands before them with his hat in his hand and his head bowed.
- `village-mercy-3`, over "I am going on to find the man who spends them like this.": he walks out of the village on the road to the city; one disarmed man, at a distance behind him, bows.

**The vengeance road:**
- `village-venge-1`, over "He keeps sending them, and it is never enough. He is spending a fortune to learn what I am.": he stands in the middle of the street; along it, still shapes and dropped weapons lie from one end to the other; every door shut.
- `village-venge-2`, over "My wrist does not tire now. It did, the first night.": he stands at the well and wipes the length of his bare sword with a cloth, unhurried, seen small and whole; strength at rest.
- `village-venge-3`, over "I am done waiting on a mountain to be attacked. I am coming to be paid.": he strides out of the far end of the village toward the city with his sword in his hand; behind him the door lanterns have gone dark.

**Where they go:** `docs/art/candidates/ronin/story/` as JPEG at quality 88 only (no PNGs in the repo). **Sheet `docs/art/candidates/ronin/story/sheet-69.jpg`:** three labelled rows on a dark ground, EARTH, MERCY, VENGEANCE, three pictures each in order, each with its file name; and under them, small, Pack 64's seven for comparison. Handoff `docs/art/HANDOFF-ronin-pack69.md`, as Pack 65's. If the image service refuses a picture, note it, try at most once more asking plainly for the same thing, and go on.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 70: Ronin, the village's last vengeance panel again: one ink panel (added 2026-12-26; about US$0.25; candidate; stop if this pack's own spend would pass US$0.70)

**For:** Pack 69's `village-venge-3`, which shows him striding toward us with the city behind him, so he reads as walking away from it. The designer: "for vengeance 3 make him go towards the city and maybe leave some flames and some burning behind him". The sentence it sits over: "They came to kill me in my own home, and the city that sent them will pay me with twenty years of interest."

**Read "### Pack 69" above first and look at `docs/art/candidates/ronin/story/sheet-69.jpg` and `docs/art/HANDOFF-ronin-pack69.md`:** the same village, the same manner, the same rules and restraint, made the way that session made its nine (its references and wording).

**`village-venge-3` again, saved as `village-venge-3b.jpg`** (keep Pack 69's file): seen **from behind**, he walks away from us out of the far end of the village street, on the road across the plain **toward the walled city**, small and far ahead of him, his sword in his hand. **Behind him, nearer to us, the village burns:** the rice-drying racks and one thatched roof alight, flames drawn as pale licking shapes in the wash, dark smoke rolling up and across the sky above the roofs; the door lanterns dark. He does not look back. Nobody else is in the picture; no still shapes are needed. Grey ink wash on warm paper only: the fire is told by shape, pale flame and dark smoke, not by colour. Still light and airy at the edges, fading to the paper; never a filled rectangle. Make it once, and once more only if he is not plainly walking toward the city or the fire does not read.

**Where it goes:** `docs/art/candidates/ronin/story/village-venge-3b.jpg`, JPEG quality 88 (no PNG in the repo). **Sheet `docs/art/candidates/ronin/story/sheet-70.jpg`:** the vengeance row as it would now run (`village-venge-1`, `village-venge-2`, the new one), with Pack 69's `village-venge-3` small beside it. A short handoff `docs/art/HANDOFF-ronin-pack70.md` and the ledger rows. If the image service refuses the picture, note it, try at most once more asking plainly for the same thing, and stop.

Nothing may imitate a known artwork, a real place, a real person, a real crest or any show's, film's or game's design. No writing anywhere.

### Pack 16: Ink, Ines, Arlo and Rita's finale (added 2026-10-12)

Anchor: `docs/games/ink/style.md`; cast: `docs/games/ink/world.md`; spec: `docs/games/ink/prd-v0.8.md` C and D. The same rules as Pack 11: a **clear, bare, evenly lit patch of skin facing the viewer, about a third of the image wide**, on the client's body part, with no tattoo, jewellery, hair or clothing over it. Use a Pack 11 final (for example `docs/art/final/ink/client-june-happy.png`) as the style reference so the new clients match the six.

Two new clients, 768 x 1024, a plain warm-lamp background, each in three expressions: happy (delighted, looking at the patch), neutral (polite, unsure) and sad (disappointed, not angry). Generate happy first and use it as the reference for the other two.

| Files | Client | Framing that shows the skin patch |
| --- | --- | --- |
| `client-ines-{happy,neutral,sad}.png` | Ines, a firefighter in her fifties, short grey-streaked hair, a fire-service T-shirt with one sleeve rolled high | three-quarter view, bare shoulder and upper arm toward the viewer |
| `client-arlo-{happy,neutral,sad}.png` | Arlo, a gentle man of eighty, cardigan and shirt sleeve rolled, a wedding ring, slightly nervous | seated, inner forearm turned up toward the viewer across the lower third |

**Rita for the finale:** use `docs/art/final/ink/rita.png` as the reference, so she is the same woman. 768 x 1024, warm-lamp background. She sits in the client's chair, one sleeve rolled to show a **clear bare patch on the inner forearm** among her faded flash tattoos.
- `rita-proud.png`: moved and proud, eyes a little wet.
- `rita-kind.png`: kind and encouraging, a small smile.

That is 8 images. Use one option each for the neutral, sad and kind images (from the happy or proud reference), and two options for each happy and for `rita-proud`. About US$2 to 3. They go into `docs/art/final/ink/`. In the handoff, list each portrait's skin patch rectangle in pixels (x, y, w, h).

## Handoffs from the orchestrator (2026-11-14)

The orchestrator opens one art session per pack, with the pack's name in its first message, and closes it when the pack lands. The art session replies with a pushed `docs/art/HANDOFF-<topic>.md`, which the orchestrator reads when it pulls.

## Process

1. Generate **three options** per asset at medium quality (cheap), into `docs/art/candidates/<slug>/` (not under `games/`).
2. Add the pack to **`docs/art/candidates/<slug>/candidates.json`** (ADR-0020; keep the entries already there: it is the only manifest the game reads, so never a separate folder per pack): `{ "pack": "<n>", "assets": { "<asset-name>": ["<asset-name>-A.png", "<asset-name>-B.png"] } }`, with the asset names the game uses (the file names in the pack table, without extension). The designer can then pick in the game itself, from the ART tab on the menu (dev channel), and paste you a line like "Art picks, launch, pack 13: daifuku-window B, mochi-ring A". Also make one **contact sheet** per pack (a single PNG grid with each option labelled, for example "gun-pulse-rifle A / B / C") at `docs/art/candidates/<slug>/sheet.png`, commit and push, and give the designer its link: `https://yohannabittan.github.io/Game-design/docs/art/candidates/<slug>/sheet.png` (the branch is published by GitHub Pages; allow a minute after the push).
3. When they pick, regenerate only the picks at high quality if needed, save them to `docs/art/final/<slug>/` with the file names above, delete the unpicked candidates, update the ledger, commit and push.
4. Tell the designer it is ready for wiring, and that the orchestrator session builds it into the game (they can tell that session: "the art pack for <game> is in docs/art/final/<slug>").

## Git

- Branch: `claude/flash-game-dev-process-v7yrbe` only; never another branch, never a pull request.
- Push with `git push -u origin claude/flash-game-dev-process-v7yrbe`; on a network error retry up to four times with backoff (2, 4, 8, 16 s).
- Commit only `docs/art/` and `docs/assets-ledger.md`. Another session may have uncommitted game work in its own container; you are in a fresh container, so pull first (`git pull origin claude/flash-game-dev-process-v7yrbe`) and keep your commits to those paths.
- End every commit message with the attribution lines your own session gives you (the `Co-Authored-By:` and `Claude-Session:` lines). Don't copy another session's.
