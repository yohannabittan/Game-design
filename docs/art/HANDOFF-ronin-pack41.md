# Handoff: Ronin Pack 41, the forest and the pass as places to fight

**Sheet:** https://yohannabittan.github.io/Game-design/docs/art/candidates/ronin/sheet-41.png (allow a minute after the push). For each place: at game size (874 x 402) over the game's sky and moon with `ronin-ready` at 150 px and `ninja-run-1` / `ninja-tell` (right one mirrored) arriving; the same with ninjas standing at the edges in front of the dark masses; the ink painting it comes from; then the place at 2x.

Files in `docs/art/final/ronin/`: `forest-back/-mid/-ground.png`, `pass-back/-mid/-ground.png`, each **1536 x 707 RGBA, identical canvas**, stack back, mid, ground, then fighters. Scale 0.569 to the 874 x 402 stage, no offset. Nine images, about US$1.18 (ledger total US$97.22; stop line US$112).

## How they were made
Near scenery (edges, bank or shelf, boughs, posts) painted whole on flat green, high, gpt-image-2; keyed in code; cropped so the ground line lands on canvas row 527 (stage y 300), raw ground row 727 (forest) and 711 (pass), level to about +-4 px so no levelling was done. **`mid` = everything above row 524, `ground` = row 524 down.** The far layer of each is a **separate painting** on green (pale trunks; pale ranges), made flat and opaque and turned translucent in code (forest 50% with a fade toward the top, pass 40%), its base hidden behind the ground. So `back` registers with the others only by horizontal position and by the ground line; it is not the same picture. **Flanks of the pass are in `mid`, not `back`** (they are part of the one near painting); `back` is the far ranges only.
Recoloured in code: forest root and fern lines came out orange-brown and were pulled to the rim colour (#f6cfba, darker where faint); the stone lantern came out lit and was made dark. The pass rim is pale cool snow (#d6e4f0) as asked.

## Forest (night 2)
- **Ground line** stage y 300, path level across the whole width, in from both edges. Bank under it: ferns and tangled roots down to the bottom (about 100 stage px), climbable along its whole width.
- **Edges:** giant trunks and leaning bamboo; the dark mass runs from the left edge to about **x 25 to 29%** (the bough and bamboo) and from about **70 to 73%** to the right edge. **Clear above knee height from about 29% to 73%**, not the 10 to 90% asked: the model overshot "outer 8%" the other way. The boughs are high (above head height), so below head height the open span is wider: about 19% to 75%, with only ferns and a small stone in it.
- **Dropping points:** left bough tip about stage (250, 110), top surface about y 105; right bough tip about (640, 90). Each is a thick flat limb a man can crouch on.
- **Shrine:** unlit stone lantern at the right, about x 770 to 800, standing on the line, at the foot of the right trunks (a man's hip high).
- **Back:** about twenty pale mauve trunks and bamboo across the whole width, running up out of the top, with a pale bank at their feet peeking about 30 canvas px above the ground line. They are translucent and **lie over the moon as faint stripes**; if that bothers, draw the moon above `back` (the game draws sky and moon first today).
- **Storm:** bamboo leans and leaves are loose; no rain painted.

## Pass (night 3)
- **Ground line** stage y 300; the shelf of snow and rock is level across; its face below drops in stepped dark strata with snow in the cracks, climbable the whole width.
- **Flanks:** left flank to about **x 8 to 12%** at the base and rising out of the top; right flank from about **88 to 92%**. **Clear above knee height from about 15% to 84%** (the pine and waymark at the left, the bridge ropes and post at the right are the intruders), and clear above head height from about 26% to 83%.
- **Dropping points:** a flat rock ledge sticks out of each flank: left tip about stage (134, 122), right tip about (738, 123).
- **Left:** a leaning waymark slab about a man's height at x 40 to 70, a wind-bent pine bending toward the middle at x 70 to 120 (its tip reaches about x 150).
- **Right:** the end of a rope bridge: a post at about x 770 and two taut ropes going out of the right edge, rising to about y 215.
- **Posts and cairns for lanterns:** four, evenly spaced along the back of the shelf, standing on the line, at stage x about **250, 330 (a small cairn), 480 (a post), 560 (a cairn)**; two posts about 40 px tall and two cairns about 30 px (nothing above a man's knee to chest). Good to about 20 px; measure in the layer before hanging anything.
- **Back:** three overlapping far ranges, pale cool lilac, peaks up to about stage y 175, 40% alpha. On the game's red sky they read as a pink-lilac haze band; they lighten the sky behind the fighters, which helps.

## Where a fighter would be hard to see
- **Forest:** in front of the great trunks and bamboo at both edges (left of about 25%, right of about 72%), black on black; a fighter on a bough is black against the red sky above but against the trunk behind them it vanishes. The lantern at the right and the bamboo behind it hide a man standing at x 770 to 830. The ferns at the line cover a man's feet in the middle only if the game draws him lower than the line. The pale trunks behind the clearing do not hide anyone (they are paler than a fighter); over the moon they are faint.
- **Pass:** anyone in front of either flank (left of about 12%, right of about 88%), and in front of the pine, waymark and bridge post (about x 40 to 150 on the left, 750 to 800 on the right), is black on black. In the middle the far ranges are pale, so fighters read.
- **Both:** the face under the ground line is near-black, so a man climbing up shows only once his head is above the line, against the sky.

## What went wrong, and what I would tell the next session
- The model gave **mid-sized masses at the edges** each time (about 25 to 30% of the width, not 8%) because boughs and bamboo reach inward; the clear middle is about 45 to 55% of the width. Asking for the boughs "short" or the masses "no more than 6%" would narrow them; I did not spend further tries.
- **Far layers cannot be asked for on the same painting.** A separate green painting of pale flat shapes, made translucent in code, worked and cost US$0.06; the first forest try was an even barcode of stripes, the second (more varied widths, bamboo joints, uneven gaps) was fine.
- **Colours:** asked for "no brown", the high forest still had faint brown lines; recolouring them in code was enough. A lit lantern arrived anyway (the brief says unlit): darkened in code.
- **Brief:** it says the layers "register"; the far layers do not register with the near painting by anything but the ground line (see above). Pack 38's handoff says the same of `home`.
- Not verified: the game itself; the layers are only composed on the sheet, with my own sky gradient (from `drawWorld`) and the painted moon at 300 px.
