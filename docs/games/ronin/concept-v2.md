# Ronin, the second shape (concept, 2026-11-29)

**From the designer's conversation, 2026-11-29.** Ronin v1 (swipe to dash and cut, climbing) was fun for six runs, but moving and cutting with the same swipe is two jobs on one thumb ("in Fruit Ninja everything else is stationary; moving and cutting both is a lot to manage"), the cuts felt small, and falling ended the run. The designer remembers Fruit Ninja's peak (power-ups stacked into a 20-fruit combo) and wants Ronin's own peak, not a copy.

## The shape

- **Planted on a rooftop at night, the ronin holds his ground; the bandits come to him** in waves: leaping from the roofs, running along the ridge, arrows from archers. The player only cuts: each stroke is a cut through the air wherever the finger draws.
- **They cut at you.** A stroke through a bandit's **body** kills him; through his **sword** it parries and knocks him back (he comes again). A bandit who reaches you and strikes costs a heart; three hearts. Where you draw matters: body or blade.
- **Focus and the peak (stillness, not frenzy).** Clean cuts build focus; wild strokes waste it. When focus is full, the night goes quiet and time nearly stops as the gang leaps at once. You draw **one long stroke** through all of them; a breath of silence, the click of the sheath, and they all fall together. Ronin's own peak: patience and precision, the samurai "already cut" beat.
- **Between rooftops, a movement mode:** a short platformer run to the next cutting zone. One job at a time: when you run, you don't fight; when you fight, you don't run. Its controls are to be sketched separately (likely one simple input).

- **Bullet time** (the designer, 2026-11-29): full focus slows time to about a fifth for a few seconds; the player cuts inside it, each cut bandit freezes with a thin ink line through him, and when the slow ends the sheath clicks and they all fall at once.

## The minimum magical milestone

One rooftop, waves of bandits for about 45 seconds, strokes that kill on the body and parry on the sword, focus building to the one-stroke peak about once a run, a score and a chain count, a one-tap retry. No movement mode, no climbing, no unlocks, no story. **It passes if** the designer replays it to get the peak again and it makes them smile.

## Lessons it is built on

`docs/inspiration/fruit-ninja-requests.md`: the cut itself is the reward (sound, split, hit-stop); generous hit areas on things to cut, none on hazards; a mistake stings, it doesn't end the session; no interruptions.

## The designer on the rooftop sketch (2026-11-29)

"Love the GIF but it's not it yet. I don't understand why they hop high out of nowhere; I'd rather they be hopping and punching and attacking." So: the bandits are grounded fighters who come along the rooftop (and climb up over its edge), close in with short hops, and attack with moves you can read (a punch, a kick, a slash, a hop attack), each with its own tell. Nothing appears from the sky.

## The designer on round 2 (2026-11-29)

"Yes, this is way better." Changes asked: no black regions (the dark band of roof below the fight read as nothing); **landscape** ("might be better use of space to do it horizontal"); the ronin fighting different kinds of soldiers, one man against many, like the famous one-against-a-crowd fight in a samurai-film homage (inspiration for the feeling only: waves of varied fighters, escalating). Later stages: maps with platforms to jump from to attack (not in the milestone).

## The look: pixel art, not ink (the designer, 2026-11-29)

"We talked about ink in the past, but to be honest it's not hitting at all; it's the opposite actually." Ronin drops the ink-and-paper look. The direction is **pixel art** (low resolution, scaled crisply, chunky readable fighters), where `pixelfx` effects fit natively (`docs/inspiration/pixelfx.md`): slash smears, sword clangs, hit flashes, dust. The ink words above (ink line, ink splash) become their pixel equivalents. Next: a pixel-art style sketch of the rooftop once round 3's mechanics land.

## The designer on round 3 (2026-11-29)

"A number of the aspects are better, but the bullet-time one giant swipe is too easy if you can just cut everyone through the middle with one straight line, or 90% of people." The peak must ask for skill: the stroke has to find a path, not a line.

## The look, settled (the designer, 2026-11-29)

After the pixel-art sketch (`sketches/pixel/`): "I actually don't like the pixel art look at all; the last look was better." **Ronin keeps round 3's look** (`sketches/rooftop-wide.html`: clean flat shapes, the night rooftop, the village and moon behind). Pixel art and pixelfx are not for Ronin. The earlier "not ink" note stands for ink-and-paper motifs (brush strokes, paper texture); round 3's flat night look is the direction.

## The designer on round 4 (2026-11-29): bullet time is yours to spend

"Rather than going into bullet time every six kills and making that a whole wave all at once: you build up bullet time and you get to decide when to use it, and it doesn't bring waves of extra enemies." So focus is a charge the player banks (the shuriken fills) and triggers when they choose; bullet time slows the fight that's already on screen, and the skill is choosing the moment (when the most attackers are lined up, or to escape a bad spot).

## The designer on round 5 (2026-11-29)

"Yes, this is looking better." Banked bullet time spent on the fight on screen stays. Open: the look (one of the four in `sketches/looks/`), the trigger (tap anywhere or a shuriken button), and then the first build of the milestone.

## The look: paintings to pick from (2026-11-29)

The designer: "Show me images of the ronin and an enemy in different styles so I can pick. I kind of like the background idea: the roof and the moon and the Asian tower. I like the idea of a lone-wolf samurai ronin fighting ninjas and other enemies." They named an animated samurai series as the mood they love; Art Pack 35 (`docs/art/BRIEF.md`) takes only its general qualities (painterly, muted palette, cinematic light, stylised figures), never its characters or designs.

## The look, picked (the designer, 2026-11-29): style 3, graphic silhouette

From Art Pack 35 (`docs/art/candidates/ronin/ronin-style-graphic.png`): near-black figures against a huge pale moon and a deep red sky, a pagoda and lanterns behind, only blades and eyes lit. Known risk, from the code sketch of this look (`sketches/looks/`, look 2): figures that overlap merge into one black shape, and tells must read without colour. The fix to try first: every soldier type has its own unmistakable silhouette (hat, mask, horns, spear, bulk), a thin moonlit rim on every figure, colour only in small accents (eyes, a sash, a blade's glint), and each tell carried by a light (the blade's glint, a fist's flash).
- **The replay** (the designer, 2026-11-29, after recalling a bullet-time shooter whose levels replay at full speed): when bullet time ends, the player's own slow strokes replay at full speed — the ronin flashes along each, cutting each bandit as the stroke reaches him, in a fraction of a second — then the sheath click and the fall.

## The designer on the silhouette sketch (2026-11-29)

"I like this look and feel." Black, white and red with red-lit soldiers is fun. Two changes: **bullet time must not turn light like day** (it stays night: darker and redder, not brighter); and **the ronin himself moving with the sword** needs more feel (he should visibly swing along each cut, step into it, recover, sheathe).

## The designer on round 6 (2026-11-29)

"Quite good, but a bit boring: people only come from two sides, a couple at a time, and there aren't enough mechanics yet; the look and feel is good." Wanted: **more blades.** The ronin's sword should look like a katana. Many enemies carry blades, and bigger ones: ninjas with kunai, spearmen with halberds (more blade), and higher-level fighters with more blade and metal who take a second hit, where hitting their metal makes your sword bounce away. More directions and bigger crowds, still readable (nothing out of nowhere).

## The designer on round 7 (2026-11-29)

"Pretty good, except I didn't experience a punish from hitting the metal of the enemies' weapons; everything else was decent." Hitting an enemy's blade must cost something, not just knock him back.

## The designer on round 8 (2026-11-29)

"OK, we're getting somewhere special." The sketch `sketches/silhouette.html` (round 8) is the reference for the milestone.

## The designer on the first real build (2026-11-30)

`playtests/2026-11-30-v02-first.md`: "the base foundation is there". Wanted next: a tutorial, an end to the night, a way to make progress, more fighters at once so bullet time feels epic, and a better-drawn ronin and sword. Their idea for progress: **a jumping run from roof to roof unlocks the next level** ("jumping at the right time and catching and running roof to roof").

## The ronin, less rough (agreed 2026-11-30)

He looks rough because he is built from geometry. Agreed: his body becomes **painted silhouettes, one per key pose**, and the game snaps between them with a smear (held poses and sudden cuts); **the katana and arms stay in code** so the blade follows the finger; **cloth that lives** (sash tails, sleeve ends, the hat's ribbon, the hem as small chains that whip along each cut and settle); stillness with character (breathing, the hat tilting toward the nearest enemy, the eye lit only in bullet time); moonlight rims only the top edges, and the blade is the only pure white. The code sketch of three shapes is `sketches/ronin-look/` (A lean, B cloaked, C broad); the paintings are Art Pack 36 (`docs/art/BRIEF.md`), one pose tested first.

## Enemies, painted too (the designer, 2026-11-30)

"For enemies we should consider a painted head and body and weapon, and perhaps moving limbs." Direction: each enemy type gets a painted head-and-body silhouette and a painted weapon; limbs move (tapered black limbs in code, or painted pieces, to be tested); tells stay lights drawn in code (the blade's glint), and the judged steel line stays where the weapon is drawn. A pilot on one enemy (the ninja) follows the ronin's one-pose test, before any full pack.

**Picked (2026-11-30):** the painted ronin is option A of Pack 36 ("I like the A outline best"): lean, a ragged hem, two sash tails, flaring hakama.

## Where the cloth lives (agreed 2026-11-30)

The designer on the cloth sketch (`sketches/ronin-cloth/`): "I liked the cloth moving more than the stiff spikes, but unsure where and how moving cloth would look the best." Agreed: cloth only reads where it leaves his outline and crosses the sky, so **few, long pieces**: two long sash tails off the back hip (the main piece, about twice the sketch's length) and two thin hat cords; the ragged hem and sleeves stay painted and still. A slow drift while he stands, a whip against each cut, nearly frozen mid-whip in bullet time, settling as the sword clicks home. Around him: the ninja's head-wrap ties stream as he runs, and the lanterns sway in the same wind. Next: a GIF of the painted ronin (Pack 36) with tails and cords, which also tests code-drawn arms and katana on a painted body.

## Enemies are whole poses that snap (the designer, 2026-11-30)

On the ninja assembled from a torso and separate limbs: "the assembled ninja looks all messed up", then "let's do whole poses that snap; articulated bodies don't work very well." So every enemy is painted as whole figures, one per key pose, like the ronin, and the game snaps between them; weapons stay separate pieces placed in the hand (so steel can be judged and glint), and ties and tails are cloth in code. The ninja limb-rig sketch was stopped. The designer also asked whether sprites could be derived from a 3D body: possible, most useful as a pose reference for the painter; not needed for the milestone.

## After the painted figures (the designer, 2026-11-30)

"The ronin and ninjas look way better. Right now I'm interested in the cut style, also the point system, and perhaps the shuriken can be painted." Next looks to settle by sketch: how a cut looks (the slash, the split, the spray), what scores and how it is shown, and a painted shuriken for the focus meter (Art Pack 36, step 5).

## Scoring with meaning: the broken weapon, and the calligraphy (the designer, 2026-11-30)

- "Should we have a concept of a headshot, or a perfect chop in half, or something for breaking their weapon, to make the scoring fun? Maybe Musashi-style, breaking their weapon is actually even better, because not fighting is the ultimate goal of a great samurai."
- "Every level or map ends on a calligraphy drawing, and your points fill up the calligraphy drawing more or less and give you a skill level associated."

Direction (to be sketched and then written into a PRD): a ladder of cuts, from a kill (lowest) through a clean halving and a precise cut to **breaking his weapon so he flees, unharmed (highest)**; the night's score is brushed as a calligraphy piece that is more or less complete, with a named skill level. Open: what the calligraphy is (a circle that closes, or a character drawn stroke by stroke; real characters must be drawn from checked stroke data, never by an image model), how a weapon breaks (a tighter window inside the parry), and how bullet time fits a game whose best outcome is not killing.

## Disarming is hitting the hand (the designer, 2026-11-30)

"A fighter with a broken weapon runs away. I think we should think about hitting the hand as disarming, and like you said a master disarms, but it's risky to disarm because if you hit the blade itself it blocks." So one stroke at a fighter has three outcomes by where it lands: **the body kills** (safe, lowest score), **the weapon hand disarms** (the weapon flies from his grip, he runs away unharmed: the master's cut, highest score), **the blade blocks** (the existing steel punish: you are exposed). The hand sits right beside the blade, so the best cut is the riskiest. No new timing rule; the parry on the glint stays as the defence. Bullet time already treats blades as hard edges, so its mastery becomes a stroke that touches every hand and no blade. To settle by a touchable sketch: is the hand hittable with a thumb at game size, how big its zone is, and whether it needs a hint. Kept bloodless: the cut strikes the grip, the weapon spins away.

## Two ways to master it (the designer, 2026-11-30)

"I'm having funny ideas now: it's all about the masterful, peaceful avoidance of violence and death. Or maybe there's a mode where you try to minimize casualties, and a bloody mode where you try to maximize fancy cutting them in half." Proposed shape (not yet agreed): not two modes in a menu but two masteries of the same night, chosen by how you play: **the way of mercy** (disarm, nobody dies) and **the way of the blade** (clean halvings, precise cuts, big bullet times). Each rooftop has two seals to earn, one for each, and the night shows the path you are on (the moon stays pale on a bloodless night and reddens with each kill).

## The three ways (the designer, 2026-11-30)

"The way of the ronin: clear the game. The way of the samurai: clear with high points. The way of the sword saint: no casualties." These replace the two-seals idea and the five skill names: each rooftop has three seals to earn, and they stack (a night with no casualties is the highest). The calligraphy ending shows the highest way earned.

**Cut style (the designer, same day): "Quick impact frame sounds good."** From `sketches/ronin-cuts/`: style C, the impact frame, kept quick (one or two frames). To hold to when it is built: full-screen flashes are rate-limited (never more than three a second; kills close together share one frame), with a setting to turn them off.

**Picked (2026-11-30):** the painted shuriken is option C, the curved one (`docs/art/final/ronin/shuriken.png`).

## The ending: one character per night (the designer, 2026-11-30)

"The calligraphy should be one calligraphy character per night, more or less filled in, and maybe like you said: black for the ronin, red for the samurai, and a white glowing holy effect for the sword saint." So each night has its own character; the score earns its strokes in order (more or less complete), and the colour is the way: black, red, or shining white. Proposed canvas: the moon itself (black and red brushed across the pale moon; for the sword saint the sky darkens and the character glows white), so the ending stays in the game's look with no paper. Characters must be real and correct: drawn in code from checked stroke data (an openly licensed stroke-order set with credit, or hand-authored and checked by a reader), never by an image model. Candidate words: moon, wind, blade, shadow, stillness, heart, and "the way" for the last night.

## The disarm, played (the designer, 2026-11-30)

`playtests/2026-11-30-disarm-sketch.md`: they enjoyed disarming by the hand. Settled: a large hand target, no hint ring; the weapon hand must stay put while a fighter approaches (the ninja's run is repainted with the kunai held forward); the katana becomes a painted piece.

## Bullet time and the hand (the designer, 2026-11-30)

"Within bullet time, as long as you hit the hand it doesn't actually cut the person, even if the line went through them, and it only activates when it clangs or when it ends, and then if the hand is cut it disarms that person." So in bullet time each fighter gets one mark, and **the hand wins**: a stroke that touches his weapon hand marks him disarmed even if the same stroke also crosses his body (before or after); a stroke that only crosses his body marks him cut. Nothing happens until the stroke clangs on a blade or bullet time ends; then every mark resolves at once (the disarmed run, the cut fall). This makes the bloodless bullet time possible: touch every hand, touch no blade. Outside bullet time the first thing a stroke touches still decides.

**Picked (2026-11-30):** the painted katana is option B, for the texture of its blade (`docs/art/final/ronin/katana.png`).

## Call-outs, the chain, and rings in bullet time (the designer, 2026-11-30)

After surviving a night on the painted build ("I locked in and made it"; `playtests/2026-11-30-v031-painted.md`): "Maybe bullet time should show the rings for the hands. And yes, maybe like comic book style call outs for what the cuts are, and a more obvious multiplier chain thing will be more juicy, fun and interesting about the streak than the current +x." Written into `prd-v0.4.md`; the call-out look is sketched in `sketches/ronin-callouts/`.

## From the nights on the painted build (the designer, 2026-11-30)

"Now there are small enemies; variation is good, but it kind of makes them look like children's proportions. It's good for an easy or medium level to always have the armour in the same place, but maybe in future different characters have armour in different places, so it's not just that hitting the legs kills them. When someone hits you, maybe they jump some distance back and then come back and attack. And someone disarmed runs away invincible but can no longer block your blade."

- Into v0.4 build A now: adult proportions for every fighter; a fighter who lands a blow springs back before coming in again; a disarmed fighter is untouchable while he runs and has no blade to block with.
- **For later levels: armour that differs by fighter.** Easy and medium levels keep armour where it is today; later fighters wear it in different places (greaves, a gauntlet on the weapon hand, a gorget at the neck), so the open place to cut has to be read on each man and the same cut doesn't work on everyone.

## The dawn and the incense (the designer, 2026-11-30)

"When are you making the end of level screen? It was anticlimactic when I made it 60 s and it just said that the night was over. Also, rather than just the grey bar showing the night going away, it would be cool to have a burning stick of incense or something like that, or the phase of the moon." Chosen: the incense stick (the moon already carries the night's blood and the ending's character). Build B of `prd-v0.4.md` was started at once, in parallel with A.

## More levels: the journey (a start, 2026-11-30)

Talked through with the designer while v0.4 was building; their verdict: "I think this is a good start." Not a plan yet.

**Each night's character is its idea:** the brushed character that ends a night names the one rule that changes the fight that night, so each night teaches one thing and the ending shows the word for it. A sketch of seven nights on the way up to the castle (characters to be checked by a reader before any is shipped):

| Night | Character | The idea | Who arrives |
| --- | --- | --- | --- |
| 1 | 月 moon | The basics: body, blade, hand. The tutorial. | Ninjas |
| 2 | 風 wind | Things fly: gusts bend thrown kunai; cut them from the air. | Throwers |
| 3 | 影 shadow | The lanterns go out one by one; only eyes and the glint of steel show. | Swordsmen |
| 4 | 雨 rain | Reach: they keep their distance behind long weapons. | Spearmen |
| 5 | 火 fire | The town burns: the incense burns faster and a crowd comes, the last rush. | The brute |
| 6 | 鉄 iron | Armour somewhere different on each man; a gauntlet on some weapon hands. | Armoured samurai |
| 7 | 心 heart | A duel: the masked leader alone, feints, and only disarming him wins. | The heavy |

Then 道, "the way": an endless night for the score.

- **Constant:** the planted ronin, the controls, the three seals, the dawn, the brushed ending.
- **Changes:** the place (each night another rooftop, whose shape decides where they come from: a bridge, a pagoda), the run between rooftops (the jumping run), and difficulty by reading each man, not by more hits.
- **Cost, roughly:** about five paintings a new fighter (about US$1), a small build per night's idea, every character checked.
- **Open:** whether the character names the twist or is only poetry; how many nights make a first complete version (three would prove the shape).

**Agreed (the designer, 2026-11-30):** "New levels have new units and/or new mechanics, and some may be just one type of unit, but it's also cumulative of course." So each new night brings a new fighter, a new rule, or both; a night may be built around a single kind of fighter; and what earlier nights taught and who they introduced keep turning up later.

## Boss battles (the designer, 2026-11-30)

"For boss battles we can imagine that we have to either manage a movement also, and probably we have to break through multiple pieces of armour before we can actually cut him." Ideas talked through (none decided):

- **Armour in pieces:** helmet, shoulders, chest, the gauntlet on the weapon hand. A plate bounces your blade unless he is open (after a parry); then it cracks and falls. The gauntlet is the last piece, and once it is off the fight ends by the player's choice: cut him, or disarm him (the sword saint's ending).
- **Movement without two jobs on one thumb** (the lesson Ronin's planted fight came from): either (a) the fight is in phases joined by chases, where breaking a piece makes him leap to the next roof and the jumping run takes you after him (when you run you don't fight); or (b) a stroke that starts on the ronin himself steps him that way, to get clear of a blow that can't be parried, while a stroke that starts anywhere else cuts.

**The art cap (the designer, 2026-11-30):** "Raise the art cap to 120." Art Pack 37 (`docs/art/BRIEF.md`) paints the other five fighters as whole poses, designs first, using the game's own code-drawn figures as the pose reference (the "mannequin" idea).

## The fall and the reveal (the designer, 2026-11-30)

"We need an animation for the ronin dying. And I think we need to show the full character and only paint however far we get, because otherwise a failure is just one stroke and looks like nothing. And maybe after the black character is painted it then gets splattered in blood and goes red if it's the samurai's way, or it goes white and glowing if it's the sword saint's way. And probably the way should show up after the character is painted." Written as `prd-v0.5.md`.

**The sword saint's way, eased (the designer, 2026-11-30):** "Maybe it should be a certain percentage of disarmed and a certain score for sword saint, because getting everyone disarmed is going to be really hard." Now: cleared, at least 70% of those dealt with disarmed, and the samurai's score (`prd-v0.5.md`, 2b). A night with no casualties at all could become a rarer mark later.

## The night of 2026-11-30 (the designer)

"You pick. Builds go live. I know we said 2 builds, but here are two other things you should plan and build also: the tutorial, and some more levels." Planned as `prd-v0.6.md` (the journey: four nights, moon, wind, shadow, the way) and `prd-v0.7.md` (the first lesson); the order and state are in `NIGHT-PLAN-2026-11-30.md`.

## The morning after (the designer, 2026-12-01)

"Ok we're really getting somewhere amazing." After the night's four builds went live (the fall and the reveal, the journey, the first lesson, the five painted fighters) and a first play of night 1: cleared on the second try with 3534, at 60 frames a second on the phone (`playtests/2026-12-01-v08-journey.md`).

**Three details from that play (the designer, 2026-12-01; to be talked through and planned, not built yet):**

- "When I let go of the stroke, the samurai does a kind of downward swing which feels unnatural, since the end of the stroke is where I want it to end." (In the painted game: on release he snaps to the `ronin-follow` painting for 0.2 s, its blade fixed about 20 degrees downward wherever the stroke ended, then goes back to ready; the 30-degree carry-on in the code only moves the trail. Sketch: `sketches/ronin-release.html`, versions A today, B stops where you stop, C the same with a little weight.)
- "Selecting a rooftop, maybe it should make him jump from roof to roof."
- "The roofs all seem quite similar to each other. I haven't played them all, but have you done other styles, like multi-level, yet?" (Not yet: the four nights are one flat stage dressed four ways, with the same arrivals.)

**Agreed and added (the designer, 2026-12-01):** to the orchestrator's proposals ("the blade stops where your finger stops", held a beat, then back to guard; a flick finishes along its own line; the little ronin leaps roof to roof to the night you pick; places that change where fighters come from and at what height: the ridge, the stair, the bridge, the courtyard): "Yes, this sounds good to me." And three places of their own:

- "There could also be like a kabuki theatre, with elements of decor impairing vision or making platforms they can jump on."
- "There could be bigger areas with more space."
- "There could be a grand staircase where people come down from the left and the right towards a central platform."

Next, as sketches before any build: a touchable page for the end of a stroke (today's, and the proposals, on a switch), and stills of the places.
- "Or like a shogun's palace, where there's an emperor sitting in the back and people drop from the roof and run around from the staircase." (The palace hall: a lord seated at the back, watching; fighters from the beams above and from stairs in the wings. A natural last place: he could be who rises at the end.)

**The end of a stroke, picked (the designer, 2026-12-01):** "b is good." Version B of `sketches/ronin-release.html`: the blade stops where the finger stops, holds a beat, returns to guard unhurried; a flick finishes along its own line. Planned with the roof-to-roof leap as `prd-v0.9.md`.

**Art for the run (the designer, 2026-12-01):** "I think we should plan some new art for the full jumping mode." The playable roof-to-roof run between nights (first raised 2026-11-30: "a jumping game going from roof to roof to unlock the new level... something about jumping at the right time and catching and running roof to roof"). To plan, not yet to paint: art follows a PRD, and the run's shape comes first.

## What is missing: the story (the designer, 2026-12-01)

"I was thinking, and I think that actually the jumping can be something we do later. What's missing right now is narrative: why should I care, who am I, why should I play, why should I get points."

The jumping run and its art are set aside for later. Next is to find, with the designer, who the ronin is, why they come for him, and what the score means, and to tell it in the game's few words.

**The premise, picked (the designer, 2026-12-01):** "I like the sword-master of a great house, teacher hunted by his own students. I think there should be a bit of tension about why you're coming for the master. There has to be a tension with the lord as to why he wants to hunt you down." (The orchestrator's proposal: he was the sword-master of a great house; his lord gave an order he would not carry out and he walked away; the lord sends his own students after him each night as he walks back to the castle; the score is ink, one character a night of his answer to the lord; the counts at dawn become "went home" and "fell".) Still to find: what the order was, why the lord cannot let him live, and why he walks toward the castle instead of away.

## The story, in the designer's words (2026-12-01)

"Ok, let me share an idea with you.

You're the sword master of the shogun or some important character. You're known throughout the land as the greatest swordsman, but you are older now.

One night the enemy do a surprise attack, and only you and your elite students are there by chance (one of each enemy type? later bosses?).

You defeat the enemy forces despite overwhelming odds.

You are then sent to counter-attack the enemy.

When you get there the enemy acknowledges your superiority and asks you not to kill his son, and then performs seppuku.

Your team wants to kill him. You're honour-bound. You bullet-time disarm all of them and walk away, leaving behind your insignia of the clan.

You go home. And then your students start showing up.

You fight your way back to the palace. Disarming and killing.

Every time you face your student boss you can hit them multiple times in the hand to disarm them, and disarm and get the white victory. This makes a key mechanic and skill part around disarming bosses.

What do you think of this?"

This replaces the orchestrator's version of the order (a raid on a house that had surrendered; the lord as the first student). Kept from it so far, unless the designer says otherwise: the score as ink, one character a night; "went home" and "fell".

**The story, turned (the designer, 2026-12-01):** "Ok, let's change this up a bit. How about this all happened in the ronin's youth. And he's been living by himself for a while, and he's a bit older now. Now the first few rounds of enemies, we think, are the enemies of the grown son, to avenge his father. And then we eventually find out that it's actually his own students, shamed and spurned."

So: the attack, the counter-attack, the father's request, the bullet time on his own students and the insignia left behind are the past. The game is the present: an older man living alone, attacked at night; a false answer first (the son's revenge), then the true one (his students).

**On the lines (the designer, 2026-12-01):** "Rather than: one line: 'That cut. You taught that cut.', something like 'feels familiar' would be better. But I like this idea that every new night is a new part of the story." The working spine is `story.md`.

**The road (the designer, 2026-12-01):** "Ok, then I think that the first level should actually be a far away hidden house in the mountains. Maybe he lives by himself in a grotto next to a waterfall. And then he goes back towards village, then city, then palace. What do you think?"

**The opening (the designer, 2026-12-01):** "I think we should also have a starting scene where it's like: he's painting in his cave, he's a bit older. Then ninjas appear and you defeat them with your brush. At the end of the night you get the katana from its hiding place, and you flash back to long ago when you spared the enemy."

**The flashback, in pieces (the designer, 2026-12-01):** "Yes, I agree: we keep the flashback short at first, and then over time discover additional pieces of the flashback."

## Two opposed paths (the designer, 2026-12-01)

On the road and hermitage stills: "I like these sketches a lot, they're very cool."

"I have other ideas for the flavour of the game. I think that there are two paths that unlock different things: the path of blood and vengeance, and the path of mercy. Rather than being like one then the other, maybe they are opposed. And the more bloodthirsty and violent you are, the more you unlock kind of like the demon side of upgrades, which could just be aesthetic. And the more merciful and saintly you are, the more you get the holy sword saint upgrades. And maybe at the end, depending on which path you unlocked, there's an extra stage: in which the demon kills the shogun and fights himself, and the sword saint instead paints with the shogun."

**The shogun, and a question (the designer, 2026-12-01):** "The shogun in the mercy path learns mercy from the samurai. One question I have is: are we doing this like automatic alignment? But if we replay and do both paths, how do they coexist? That's a question I have."

**The balance (the designer, 2026-12-01):** on the two-paths still and the seals proposal (automatic within a night; a red and a white seal per night, earned on separate plays; looks and the last stage unlock from each colour's seals): "Ok, sounds good. But one thing I'd say is: you can start going red and then reverse and go white in a single night, because it's like bloody acts are a +1 and holy acts are a -1. 0 is the black ronin, and a certain +10 or -10 is the red or white seal."

**The look of the two paths (the designer, 2026-12-01):** "At a high level I agree with the path, but I think the demon's robe gets bloodied and the sword saint goes more white. I like the glowing red eyes and a red trail to the sword. I like flavouring the juice." Written up with the balance as `prd-v0.10.md` (no horns, spikes or flame; the robe is what changes most; the fight's effects take the side's flavour).

**Weights, tiers, powers, names (the designer, 2026-12-01),** answering the orchestrator's list of ambiguities: "I was thinking that a neck cut or a slashed in half is more bloodthirsty than needed. And a parry is also merciful, but less so than a disarm maybe. The number can grow depending on the night. His look shows the number he is on now. I like the idea that when you unlock more seals you can get more looks, at +10, +20, +30 potentially. Also, do you think we could have unholy abilities or holy abilities at +-10, +-20, +-30? Like a demon can heal by eating a heart or something, and a saint can launch a holy wave that disarms one side or something. Maybe we can borrow from Musashi and say something like: the way of darkness, the way of void, the way of light."

**The names are open (the designer, 2026-12-01):** "Ok, if void is the highest then ronin shouldn't be void. Maybe saint should be void. We can talk about different options like this." Until picked, the middle reads "the way of the ronin"; darkness and light are working names for the two ends.

**Fire, earth and void; seven levels (the designer, 2026-12-01):** "I like fire, earth and void. I think maybe we should make the red character more fiery and bloody both." Then: "Or maybe, depending on how negative or positive you end, there are levels to the character also. Like: white + glowing + halo; white + glowing; white; black; red; red + blood; red + blood + fire." Written into `prd-v0.10.md` as one ladder of seven levels that dresses both him, as the night is fought, and the dawn's brushed character, by where the number ends (the orchestrator read "the character" as both; to be confirmed).

The first v0.10 builder was stopped when the designer interrupted to add this (its work, nearly complete on the first draft of the PRD, is kept in `wt-ronin17` and the scratchpad). Not restarted without the designer's word.

**"I meant the brushed character" (the designer, 2026-12-01).** The seven levels (white + glowing + halo ... red + blood + fire) are the dawn's brushed character, by where the number ends; "the red character more fiery and bloody both" is the red brushed character. He himself stays as they first described him: the robe bloodied, the saint more white, the glowing red eyes and the red trail. `prd-v0.10.md` corrected.

**Seven seals, each with a name (the designer, 2026-12-01):** "I also think it's better to have these 7 levels of seals. But maybe the 7 each have their own names." Names to be picked; the v0.10 build stays stopped until the designer says to restart it.

**Seals (the designer, 2026-12-01):** "One per run, up to 3 per level." Read as: a cleared night gives the one seal of the level it ends on; each night holds up to three, one place for each way (fire's side, earth, void's side), a deeper seal replacing a shallower one of the same way. Working names: void, wind, water; earth; ember, blood, fire.

**The seven seals, named (the designer, 2026-12-01):** "How about: Ronin, base, earth. +1 wind, +2 light, +3 void. -1 sword, -2 blood, -3 fire." Adopted, with the signs as given here: up is toward void (a disarm, a parry), down is toward fire (a kill).

**On the plan's weak points (the designer, 2026-12-01),** answering the orchestrator's six: "Yes, neck cuts, head cuts, half cuts are needed for the deepest fire, I agree. I think we can forget about points, and if you make it to the end the character is fully painted, and how it's painted depends on the alignment valence. Yeah, parry can be a positive, but it ends that person, I agree. You're right, I should keep playing. Mm, so far in my replays of a night I didn't feel much staleness, but if you want to add a bit of randomising you can, just be careful about the rate of enemies coming. And yeah, if we have the way of the wind then we should not have a stage called wind."

Taken into `prd-v0.10.md`: the deeper fire needs neck cuts and halvings; points decide nothing and a cleared night's character is whole; a parry counts once a man; no shuffling for now; night 2 becomes 嵐, storm. And: stop after the balance and let the designer play what exists.

**Go, and the points (the designer, 2026-12-01):** "Ok, I think we're almost aligned and you can build. But now I'm thinking that the multiplier chain and points need to be rethought. Maybe we just drop them for now, or we use them to show alignment. We should have something that shows what is a +1 or +2, you know..." Taken as the word to restart the v0.10 build. In `prd-v0.10.md` 5b: the score and the chain numeral leave the screen; each call-out is in its side's ink with one or two brushed ticks for its weight; crossing a level brushes the seal's name where the chain was, and crossing through 0 shatters it.

## After the first play of the balance (the designer, 2026-12-01)

With an export of seven nights and five screenshots (`playtests/2026-12-01-v10-balance.md`): "Sometimes the cloud of the blade's trail stays on and obstructs my vision. It seems that the character draws over the placeholder of the moon character even if it's a different character. Parrying, at least parrying the kunai, is too hard, especially in the tutorial when you're playing for the first time. The tutorial should mention bloody activities and the paths, versus holy activities, and the non-path. Why is there a place just called the way? Apart from that, most everything is good and fun so far." And: "Why does it say the way of fire, blood? I thought it should just say the way of blood. The way of fire is for the actual fire." Fixes: `prd-v0.10.1.md`.

Then, to talk through: "I think for parrying the kunai it should be that they throw it instead of launching themselves towards you; to parry it, that would be easier. Also, I think that during bullet time there should be highlighting on the hand, the body and the head. Also, we should talk about cut versus clean versus the neck. I don't like the name 'the neck'; decapitation or something like that would be better, give me some ideas. Also, it seems a bit too easy to get the clean cut. Maybe there should be something for cutting someone three times in a row that then slices him, or something, you know; that would be better for more savage points, because the 50% cut is actually quite an easy cut."

**The lesson's words (the designer, 2026-12-01):** "I don't like: A KILL LEANS TOWARD FIRE. SENT HOME LEANS TOWARD VOID. A PARRY LEANS THAT WAY, A LITTLE. BETWEEN THEM IS EARTH. WHERE THE NIGHT ENDS IS ITS SEAL. I think we can be more allegorical, like: Mercy or revenge, that is your choice. You bear the weight of its consequences." A rule for every line in the game from now: allegory, not explanation of the rules.

**Decisions and three requests (the designer, 2026-12-01):** "Yes for beheaded and the ladder. I think kunai ninjas should throw kunai rather than jump at you, imo. I think there should be a way to pause and go to the menu. I don't really understand the seals' icons, and when you try to click it, it restarts the game. I'm gonna play the other levels now." Written up as `prd-v0.11.md`: CUT -1, BEHEADED -2, BUTCHERED (three cuts on one man) -3; bullet time marks the hand, the body and the head; ninjas throw and nobody leaps; a pause; seals shown with their names, a card of the seven, and a dawn that does not restart on a stray touch.

**"What about the narrative plan, with the country house level as a starting situation?" (the designer, 2026-12-01).** Written up as `prd-v0.12.md` (a draft: the first night at the hermitage, fought with the brush; the katana and the first piece of the past at dawn), with three points to settle; its art opened as Pack 38, step 1 (three options for the place, a grotto, a country house, or both; three for the brush).

**Taking up the sword (the designer, 2026-12-01):** "Maybe he should be wary of the sword when he picks it up, slowly looking at it with respect, and then he pulls it out of the scabbard quickly and it rings beautifully, and then he cuts the flame of a candle and puts it back in his sheath, showing his still well-honed mastery."

**The flame is his to cut (the designer, 2026-12-01):** asked whether the stroke through the candle should be the player's own: "Watch him, it's cinematic."

**The face (the designer, 2026-12-01):** "Also, we can have his face in the flashback melt away into his current face, showing he's aged."

**The opening, approved (the designer, 2026-12-01):** on the whole opening night as written (he kneels painting; the fight with the brush; dawn; he regards the sword, draws, cuts the flame, sheathes; in the dark, the dying man's request and the boy spared; his young face runs into his old one; the hat's shadow falls and he sets out): "That sounds great."

**Seals (the designer, 2026-12-01):** "I think we should have cooler art for the seals, and we should also think about some unlockables from the seals." Art: Pack 39, step 1, written into the brief (three directions: crests, pressed stamps, brushed), to open when a builder's slot frees. Unlockables: to talk through.

**What the seals unlock, and how they look (the designer, 2026-12-01):** "We can have memories that tell two stories. And we can have also the ground seals unlock normal stuff. And the demonic and saint ones unlock powers and crazy aesthetic stuff. I like the cave having the scrolls with all the characters, and maybe that should also be displayed somehow in a more fun way in the main menu. I also think the seals should show if you got level 1, 2 or 3 demonic; right now it's like slash, or drop of blood, but it doesn't feel like progression."

**Bullet time's length (the designer, 2026-12-01):** "I also think we need to talk about the length of the bullet time and how it's calculated; it feels a bit weird and perhaps bugged. Is it related to length of stroke in a way?" (It was: five seconds or about one screen-width of line in all, whichever came first.) Offered time only, ink only, or both shown clearly: "I think we need to keep the seconds and not the line." In `prd-v0.11.md`, A2b.

**The hermitage and the brush, picked (the designer, 2026-12-01),** on the Pack 38 sheet: "I like the long brush or the C brush better than the huge one. I kind of like all the backgrounds, but especially A or C; maybe C makes more sense." Taken as place C (a timber front across a cave mouth) and brush C (the cord and tassel); step 2 of Pack 38 opened: the place repainted with the middle of the stage clear, the brush, the sheathed katana, the pose in which he regards it, the first piece of the past, and his face young and old.

**A painted moon (the designer, 2026-12-01),** on the painted hermitage: "The beauty of this background makes me think that we need a painted moon, though." Added to the art brief as Pack 38, step 3: pale and nearly colourless so the game can still tint it with the balance, its middle quiet so the dawn's character reads on it; three options.

**More panels for the story (the designer, 2026-12-01):** "I actually asked the art department to do more panels for the story." Commissioned by the designer directly in an art session, after seeing the first piece of the past (`docs/art/final/ronin/flashback-1.png`). The orchestrator has not seen the request; what is painted will arrive on the branch with its handoff, and is to be placed in `story.md` (which moment each panel is, and which telling it belongs to) before any build uses it.

**The panels, in the designer's words (2026-12-01):** "Actually I can't see my message to it, but my message was: we need more panels like: one where the old man does seppuku to himself; one where the young warrior notices the young boy, and then decides to spare him and rips his clan insignia and goes to the wilderness instead. And while we're at it we can also make one with his students, and one where he disarms them, and then them being punished for it by being lashed or something, Japanese style, and holding their shame and grudge and swearing to kill their master." Written into the art brief as Pack 38, step 4 (eight panels in the manner of the first), and an art session opened for it.

**The seals, second round (the designer, 2026-12-01),** on the first sheet of painted seals: "Of the seals I liked the ones framed by a circle, but we should try more allegorical ones. I think for void we could have like wind, then yin-yang, then a beautiful geometric squaring-the-circle, nothingness, void, with a Japanese geometry in it like the seed, or something mythical like that. And for evil maybe a geometric drop of blood [like a rotating eye design from a well-known animated series], and then blood, teeth, horns, evolved, and then the ultimate, like a six-pointed star, horn, devil type, but evolving in the same radial geometry direction. I like all of them as radial geometry circles, except maybe earth can stay Fuji style, you pick." Earth: a Fuji-style mountain inside the same ring (the orchestrator's pick). The series' designs are not to be imitated (the repo is public): the general idea only, from traditional motifs. In the art brief as Pack 39, step 1b.

**The moon, picked (the designer, 2026-12-01):** "I like moon B actually." (Clear seas.) Final at `docs/art/final/ronin/moon.png`; to be wired on every night, tinted by the balance as the code moon is.

**Painted, not drawn in code (the designer, 2026-12-01),** on the orchestrator's suggestion that the radial seals be drawn in code for exact symmetry: "I'm surprised you told it to draw it in code. I think it's more fun as painting. Even if there's geometry involved, it's more of a vibe than an exact shape I want." The session was stopped, the brief changed (paint them; symmetry felt, not measured; no seal drawn in code), and a new session opened. A rule to keep: for this designer, art is painted for its feeling; code is for cutting out and composing.

**Where the seals' geometry comes from (the designer, 2026-12-01):** "I also think the designs I mentioned are heavily inspired by classic Japanese geometric patterns, like the seed of the Kusanagi story." Taken into the art brief as the sources to draw on, in place of the series: the curved jewel of the regalia and the comma crests made from it, the six-pointed basket-weave star, the interlocked circles of the seven-treasures pattern, the hemp-leaf star, the wave scales, the backs of bronze mirrors.

**On the eight panels (the designer, 2026-12-01):** "The ronin cinematic art is amazing, but the character consistency for the students is lacking, and the lashings should have their backs scarred. Right now it's one person in front of them; they all look the same and they're facing the executor. Also when he disarms them they're on both sides of the peeping wall. If you fix these geometries and character consistency it will be perfect. The style is amazing, I love it. I love the one where he heads into the wilderness; maybe you can make more, and we can show a few panels of him going into the wilderness and then finding the waterfall." In the art brief as Pack 38, step 4b: a model sheet of the five students; the disarm, the punishment (backs to us, marked by the lash) and the vow repainted; four more panels of his road (the pass, the forest, finding the waterfall, putting the sword away).

**The seals, third round (the designer, 2026-12-01),** on the painted radial seals (`sheet-39b.png`): "I think I like the wild brushed or the geometric seals better than the ornamental ones, but the saint side is missing a bit of yin-yang, and the void is too complex." In the art brief as Pack 39, step 1c: the ornamental manner dropped; light a true yin-yang; void the emptiest seal (mercy grows by taking away: three, two, one; blood by adding); fire plainly a six-pointed star of horns.

## The morning of 2026-12-02 (the designer)

"Show me the seals and the panels. Also, is the opening night in? I haven't seen it. The difficulty with the throwers: I just played, and I think that once you parry the kunai they should go away, because the way they pull their hand back before they throw, it's hard to disarm them."

The opening night had been waiting for a word the orchestrator asked for three times and did not get; this is taken as it. `prd-v0.12.md` locked and part A dispatched (the place and the brush), part B (the dawn) to follow. The throwers: `prd-v0.11.3.md` (a thrower whose kunai is cut from the air goes home; parries alone go no higher than wind).

**The seals, nearly settled (the designer, 2026-12-02):** "Ok, so for seals I like the brushed style better. I think there's too little difference between evil seal 1 and 2, and for evil seal 3 it looks too much like a Star of David, so we should do more points. I like the alternate pinwheel with more points. And for the void, I like it a lot, but I feel like the void void is anticlimactic." The brushed manner for all seven; blood to differ plainly from sword; fire a wheel of eight or more horns; void still empty but a climax (three takes). Art Pack 39, step 1d.

**The panels, two last things (the designer, 2026-12-02):** "In the panels everything looks great, except I would say the punisher looks a bit too much like the samurai, and if you could give him some special uniform then we would be pretty perfect. The only thing is, if the sword is put away in this hole, it would be good to retrieve it from the hole, to connect with the story." The officer repainted in a household uniform (Art Pack 38, step 4c); the dawn scene begins at the same cleft in the rock, with the panel of him laying the sword there, and he draws it out still wrapped (`prd-v0.12.md`, section 3).


### 2026-12-02 08:30 UTC: the seals' last corrections and the officer are back

- `sheet-39d.png`: blood as five claws, fire as a wheel of ten horns (twelve horns and eight fan blades as other takes), void in three takes (a radiant ring, b the last trace, c gold). Waiting on the designer's pick of void and a yes to blood and fire before the finals.
- `sheet-38f.png`: the man with the rod is a household officer (crested vest, lacquered cap); the earlier panel is kept as `past-punished-v2.png`. `katana-wrapped.png` is the sword as it comes out of the cleft, for the dawn scene (v0.12 B).

### 2026-12-02 08:58 UTC: v0.11.3 landed (v25); the hermitage's first build seen

- v25: a thrower whose kunai is cut goes home; parries alone stop at wind. A verifier found that one stroke through kunai and man no longer cut him; fixed before landing (the man's own judgement stands).
- v0.12 A first build: the place and the brush are in. The orchestrator's call, not yet the designer's: right-side throwers must not throw from 95 away (a third of a second to parry); men in front of the dark get a lamp-lit rim and throw from the usual distance (PRD 5c). Told to the designer with the preview GIF. The brush reads heavy in the swing; a slimmer repaint is offered.

### 2026-12-02 09:10 UTC: paintings about the hermitage

The designer, on the hermitage GIF: "The hermitage looks pretty good. I think it would be nice if there were paintings in the background too, to show that he's been painting, not just the one on the ground, to anchor his holding a paintbrush." Art Pack 38 step 5: cut-out pieces laid over the place (hanging scrolls, one with its face to the wall as a hint; a drying line; things by his place), three arrangements on a sheet for their pick; wiring is a small build after the pick.

### 2026-12-02 09:12 UTC: void is the radiant ring

The designer, on the three voids of `sheet-39d.png`: "Radiant ring is a good void seal, I like it, but for the blood you have to show me again and I'll confirm." Void (a) is decided. Blood and fire shown again, enlarged; waiting on their word before the finals.

### 2026-12-02 09:22 UTC: the hermitage night is live (v26); the paintings sheet is back

- v26 (v0.12 A): night 1 at the hermitage with the brush, joined onto v25, men in front of the dark lit by the lamp. A verifier passed it first time. Its note for later: a man who drops in close (106 away) leaves about 0.22 s to cut his kunai, the same on every night.
- `sheet-38g.png`: his paintings as pieces (five hanging scrolls, one face to the wall; a drying line of six sheets; a stack, ink stone, bowl, brush pot; a scroll rack of the artist's own) in three arrangements. Waiting on the designer's pick; wiring is a small build after it.

### 2026-12-02 09:27 UTC: fire is the twelve-horn wheel; the seals go into the game

The designer: "I like the 12 horn fire alt." With void (a) that settles six of seven; blood stays the five claws unless they say otherwise. No repaint for finals (shown at 28 to 64 px; the picked candidates are the finals). `prd-v0.12.1.md`: the painted seals replace the code-drawn icons, a look change only.

### 2026-12-02 09:51 UTC: the designer played the lesson and the hermitage; what is missing; two new marks

The designer: "OK so we're at a really good place. I played the tutorial, I played the first level, it's very nice and fun and well explained, etc. It's missing the narrative with the panels, it's missing the updated map showing how you get from the countryside to the city, towards the palace, etc. But apart from that we're now in a very good place. While we're finishing seals I realized something else that we could in theory have: an untouchable seal if you've never been hit; and maybe a special seal for 0 kills; and these seals, as we said, should unlock some aesthetics and stories and stuff." Then: "I am also curious why it says 5 shurikens under Ronin on the main menu." And on the painted seals in the game (v27): "Yes, the new seals look amazing."

- v27 live: the painted seals at dawn, on the journey, on the card.
- The narrative: v0.12 B (the dawn scene, the first panel) is dispatched; its PRD section 8 is locked. The other nights' panels and lines follow as the next build on the same presenter.
- The map: Art Pack 40, the road as one painted landscape, three directions for their pick.
- The two marks (untouched, bloodless): recorded in `story.md`, "Marks beside the seal", as an idea with the orchestrator's first thoughts. Not planned or built.
- The "5 shurikens": the best bullet time, a leftover of the score. Removed from the title in v0.12 B.

### 2026-12-02 10:10 UTC: the first dawn tells the whole outline

Asked what the first night's panels were, then: "I think it's missing a little bit of context." Offered three ways (a few words; a panel of who he was; showing the answer). The designer's own list: "I think it should be: like you said, 20 years ago; our main character is shown as an exalted samurai, master of his clan; then a war rages; then they take the fight to the enemy's palace; and there's the promise from the enemy to take his own life in exchange for his son's safety; then the samurai takes off the insignia, leaves and goes into the wilderness; and puts the sword away."

- Twenty years, not thirty (story and briefs corrected).
- Three new panels (Art Pack 38 step 6): the master of his clan, the war, the assault on the enemy's palace. Four exist.
- The orchestrator's ordering of the rest, told to the designer: the past first, ending on the sword laid in the rock; his face young to old as the bridge; then the present, his hands drawing that sword out, the regard, the draw, the flame, the sheath. About 35 to 40 seconds the first time.
- The builder of v0.12 B was told while building (same round): the panels are a list.

### 2026-12-02 10:12 UTC: he notices the boy is in the first dawn

The designer: "I think 'he notices the boy' doesn't need to be kept for later and hidden, imo, because the boy is known in the father's promise." `past-notices` goes after the promise: eight panels. Asked whether the old lord's end belongs there too.

### 2026-12-02 10:13 UTC: the road sheet is back

`sheet-40.png`: A, the whole road on one screen; B, a long scroll about two and a half screens wide that slides as he walks (three joined pieces); C, a road winding in depth to the palace in the far upper right. Sent to the designer for their pick. The orchestrator leans B.

### 2026-12-02 10:18 UTC: the road is C's look on B's scroll

The designer, on `sheet-40.png`: "I think C looks better, but the mechanism of B makes more sense." Art Pack 40 step 2: the long sliding scroll, repainted with C's raised viewpoint, winding road and layered depth; an optional near-foreground strip for parallax.

### 2026-12-02 10:18 UTC: the three opening panels are in

`sheet-38h.png`: `past-master` (he kneels honoured in his lord's hall, rows of bowed backs, the ring-and-stroke crest on the banners), `past-war` (two armies on a plain, a town burning), `past-assault` (he goes first up the steps of the enemy's broken palace). Finals in `docs/art/final/ronin/`. Sent to the designer; the v0.12 B builder told.

### 2026-12-02 10:22 UTC: all the old panels in order, the waterfall, captions

The designer: "OK, the new panels are good. Can you include the old ones in their correct order? Do we have one panel where he reaches the waterfall also? I think we could choose to have one small caption per panel if we wanted." Read as: the first dawn runs every panel up to the sword in story order (twelve; the pass and forest quick, as one walk), the four with his students still held back; each panel may carry one small caption, drafts written by the orchestrator and shown on `sketches/panels-in-order.jpg`. First-time length about 45 seconds. Told to the designer as a reading, to be corrected.

### 2026-12-02 10:24 UTC: the shogun and the boy must hold; his death made plain

The designer, on the sixteen panels in order: "OK, almost perfect, except the ones with the old man and the boy change colour of their clothing, and he's not obviously the shogun and doesn't obviously give up his life. There should be one panel where he's lying in his blood, probably, to make this explicit, when the samurai leaves." Art Pack 38 step 7: a model sheet of the shogun and the boy; the promise, the noticing and the preparing repainted with them; a new panel, `past-fallen`. The enemy's mark becomes a plain diamond (the triangle with a dot read as an eye in a triangle). The scene's list gains `past-fallen` after `past-death`; the caption "He kept his word." moves to it.

### 2026-12-02 10:36 UTC: the shogun panels and the road scroll are back; the dawn scene is built

- `sheet-38i.png`: a model sheet of the shogun (wide-shouldered court dress, tall black cap, a diamond crest) and the boy; `flashback-1`, `past-notices`, `past-death` repainted with them in the shogun's hall; new `past-fallen` (he lies in a pool of dull red, the boy stepped out, the samurai walking to the door); `past-assault`'s fallen banners now carry the diamond.
- `sheet-40b.png`: the road as one scroll about 2.2 screens wide in C's look (the winding pale road, layered ridges, the palace high at the far right). Waiting on the designer's yes.
- v0.12 B built by Opus in 41 minutes through three changes of the panel list; the orchestrator swapped the repainted panels in (five WebPs, `PAST_SOON` emptied, two check literals) and refilmed. With a verifier now.

### 2026-12-02 10:43 UTC: he walks back the way he walked out; all three

The designer, on the dawn scene, the shogun panels and the road scroll: "OK, sounds great. Can we reuse the wilderness paintings for some of the early levels, which would explain why they are where they are on the map?" Offered a mapping (night 2 storm in the forest, night 3 shadow on the pass, night 4 the road down) and three uses, cheapest first; the designer: "I think you can do all 3, no?"

- `prd-v0.13.md`: the journey screen is the road scroll, he walks it, the place's ink painting is brushed in at first arrival. Dispatched after v0.12 B lands.
- Art Pack 41: the forest and the pass as fight places, three layers each, about US$7 (US$96.04 of 120 spent before it).
- The scroll is taken as approved ("sounds great"); `road-scroll.png` promoted to finals.

### 2026-12-02 11:04 UTC: the first dawn is live (v28) and loved; a bigger candle, smoke, and the polygon mountain

v28 live. The designer: "I love the cinematic start. The only thing is I want the candle a lot bigger, and when you cut the wick it should smoke. Apart from that I love it, it's perfect." Then: "There's one tiny thing that's now slightly out of place, and it's the polygon mountain in the background." `prd-v0.12.2.md`, a look change, dispatched.

The designer's interrupt while typing stopped the road build (v0.13) eleven minutes in; its partial work is left in its worktree. Not restarted without their word.

### 2026-12-02 11:21 UTC: the forest and the pass are painted

`sheet-41.png`: the forest (giant trunks and boughs at both edges, pale bamboo in mist behind an open middle, a stone lantern, a bank of roots and ferns) and the pass (snow-edged flanks, a waymark stone and wind-bent pine, lantern posts, a rope bridge off the right, pale far ranges). Three layers each in `docs/art/final/ronin/`. Sent to the designer. The designer, told their interrupt had stopped the road build: "You pick, sorry I interrupted"; restarted at once alongside the candle build.

### 2026-12-02 11:55 UTC: v29 live; the forest and the pass approved

v29 (the bigger candle, its smoke, no polygon mountain at the hermitage) is live. The designer, on the candle's first look and the painted forest and pass: "Looks good to me." Read as a yes to both. `prd-v0.14.md` locked: nights 2 and 3 at their painted places, to be built once the road (v0.13) has landed, since both change `game.js`.

### 2026-12-02 11:56 UTC: the slice should be much faster

The designer, on v29: "The candle: can you make him slice it much faster?" Frame by frame, the draw already snaps in 0.08 s, but the blade then rests in the flame and the flame's top lifts off a quarter of a second later, slowly: it reads as a sword laid on a candle. `prd-v0.12.3.md`: the blade passes through and past, the flame is cut on the same frame, a one-frame arc, then stillness.

### 2026-12-02 12:15 UTC: v30 live (the slice is a blink); the road is built

- v30: the candle stands on the blade's path; the blade is through and past in one frame, the flame cut on that frame, then half a second of stillness. Built by Sonnet in ten minutes.
- v0.13, the road, built by Opus on the stopped builder's draft: 2109 checks, none failed, the two KNOWN rooftop overlaps gone with the rooftops. Stops at 172,321 (hermitage), 378,361 (forest), 548,302 (pass), 935,347 (the road down). Save version 8 (`roadSeen`); a fresh save now starts at the hermitage. With a verifier.

### 2026-12-02 13:26 UTC: v31 (the road) and v32 (the forest and the pass) are live

- v31: the journey is the road scroll. The verifier passed it and found three small things (buttons during the walk, a walk starting off screen, a painting counted seen too soon), fixed in v32.
- v32: nights 2 and 3 at their painted places, built by Opus in 34 minutes, passed by a verifier first time. Left for later: a man climbing onto the pass is unseen for the first half of his climb; a crouching man's head touches the top of the screen on the left bough and ledge; snow hardly shows in the dark; no rain (the game never drew any on the storm night); the near bamboo does not sway.
- The handoff of Pack 41 was off by up to 50 px on the lantern posts and left out a +26 offset; the builder re-measured from the layers.

### 2026-12-02 13:29 UTC: "even if I parry a kunai they don't leave"

The designer, on the storm night: "It looks like in the storm level even if I parry a kunai they don't leave." A clean cut does send him home on night 2 (probe: 19 of 19). A probe with the finger left down after the cut reproduced it: he goes home only when the stroke ends, so a resting thumb keeps him there, and he throws again. `prd-v0.14.1.md`: he leaves a fifth of a second after the cut at the latest.

### 2026-12-02 16:57 UTC: v33 live; "the first level was excellent"

v33 (a parried thrower leaves even with the thumb down) is live. The designer: "I just played the first level and it was excellent."

### 2026-12-03 14:45 UTC: the roadmap; paintings arrangement B

Asked "what else is on the roadmap", the designer was given it in six groups (ready to build; the story night by night; the two paths; the road beyond; never checked by a person; a suggested order). Then: "Show me the paintings to pick", and on the three arrangements: "B is good." `prd-v0.14.2.md`: the five hanging scrolls and the drying line at the hermitage.

### 2026-12-03 15:35 UTC: v34 live (his paintings); a phone export; every CUT should count

v34 is live. The designer sent an export of 26 entries and a screenshot of night 2's dawn in the forest: "Latest export, noticed one small bug but overall enjoying it a lot. Found that cut becoming worthless after a while actually makes it extra hard to go deeper, because you can still disarm by mistake, which works you down, so maybe cut should still be +1." Their last run: 52 fell, 9 went home, -20, sword. `prd-v0.14.3.md`: the CUT's cap goes; and the bug read from the screenshot (the forest's layers end in mid-air when the dawn's view rises) is fixed for every painted place. Playtest note: `playtests/2026-12-03-v33-phone.md`.

### 2026-12-06 23:00 UTC: a big push before the credits refresh

The designer: "Hey, before our credits refresh tomorrow we should do a big push on our roadmap." Started at once, in the order suggested on 2026-12-03 (which they had seen and not changed): the four nights as one told story first.

- `prd-v0.15.md` (Opus): a line before each night; the crest on night 4 and its moment; the students' panels at night 4's dawn; the hat's shadow and the panels' edges. Words are drafts.
- `prd-v0.15.1.md` (Sonnet): the pass climber, the road's faint marks and seals, his walking figure.
- Art Pack 42: the crest panel; night 4's place (the road down to the village); six options for the two marks (untouched, bloodless).
- Queued behind them: night 4 at its place; the two marks; then powers, which need the designer's word on how they are triggered.

### 2026-12-06 23:10 UTC: memories must be earned, kept and rewatchable

The designer: "I also think we need to be more explicit about the memories: earning them, being able to rewatch them from the level selector without doing the whole level again." `prd-v0.16.md`: six named memories; a notice when one is earned; a scroll for each at its stop on the road (tied until earned); a tap replays it over the road; a count on the title. Built after v0.15 and v0.15.1 land. Art Pack 42b: the scroll in two states.

### 2026-12-06 23:30 UTC: the image key is rejected; the art of the push is stopped

Both art sessions (Pack 42 and 42b) stopped at once: api.openai.com answers 401 with the saved key (confirmed from this session with a models request; a 401 is a rejected key, not spent credit). The designer was shown the secure form for a new key and dismissed it. No art until a new key is saved in the environment's settings. What waits on it: the crest panel (the crest's moment shows its line alone meanwhile), night 4's place, the two marks, the painted memory scroll (drawn in code meanwhile).

Order of the push without art: the story (building), the small fixes (built; its landing failed once under a shared machine and waits for the story build's suite to end), memories, then powers (`prd-v0.18.md`, a draft that fires by itself, since the question was not answered).

### 2026-12-07 00:10 UTC: v36 and v37 live; the story verified; powers begin

- v36 (the small fixes) and v37 (the story across the four nights) are live. v37 was landed on a clean full suite and verified straight after: the verifier found nothing a player would meet. Its notes: a first stroke during a night's opening line is spent ending the line; a player who quits during a line never sees it again.
- Ronin has a hand-kept `CODEMAP.md` and a generated `INDEX.md`.
- The memories build (v0.16) is running. The powers build (v0.18) starts now on the orchestrator's defaults, the designer not having answered.
- Art is still stopped (the image key).

### 2026-12-07 00:45 UTC: v38 live (memories); the art key comes tomorrow

v38 (memories earned, kept on the road, rewatchable) is live, landed on a clean suite with a verifier run after. The designer, on the stopped art: "I will give you a new art key tomorrow." Waiting on it: Art Pack 42 (the crest panel, night 4's place, six mark options) and 42b (the memory scroll, two states), both briefed and ready to reopen; then v0.17 (night 4 on the road down), the marks, and the painted pieces swapped in for their stopgaps (`PAST_SOON`, `SCROLL_SOON`).

### 2026-12-07 01:00 UTC: memories verified; one real gap

The verifier of v0.16 found nothing broken in normal play (426 hit checks at three sizes; replays, old saves, blocked images). One gap worth fixing at once: skipping the first walk to a stop strands that stop's memory (it can then only be earned by walking there again from elsewhere, and nothing says so). `prd-v0.16.1.md`: the painting shows whenever the night is entered with it unseen; and the crest's notice is owed from the moment's start.

### 2026-12-07 01:45 UTC: v39 and v40 live: the memory fix and the first powers

- v39: a night entered from the road shows its unseen painting first, so skipping his walk no longer strands a memory.
- v40: the first powers (blood: a heart from the butchered; light: the wave; fire and void stronger), on the orchestrator's defaults. A verifier is run after landing.
- Landings failed twice tonight under two suites at once and passed alone: the machine holds one full suite at a time.

### 2026-12-07 02:15 UTC: powers verified; a heart in flight did not save him

The verifier of v0.18 found nothing broken and one unfair case: with one heart left, a blow in the second while a taken heart is flying kills him; and a heart earned in a night's last second is lost. `prd-v0.18.1.md`: the heart counts the moment it is given. Also checked there: the wave at the painted places (the verifier only tried the rooftop), and void's dawn line off the roofline. Its automatic player never filled the ring in natural play, so whether the wave is too strong is still the designer's to feel.

### 2026-12-07 03:20 UTC: the push, as it stands

Seven builds live since 23:00 UTC: v36 (small fixes), v37 (the story across the four nights), v38 (memories), v39 (no memory stranded), v40 (the first powers), v41 (a heart taken is his at once). Each verified by an independent agent, three of them after landing; the verifiers' findings became v39 and v41. Waiting on the designer: the art key (the crest panel, night 4's place, the marks, the painted scroll), their play of the powers (is the wave too strong; is the ring seen), and the levels' numbers now that every CUT counts.

### 2026-12-07 15:05 UTC: a second push: unlockables

The designer: "Hey, we have a bunch more usage and it resets in 1 hour, so what's more that you can work on for me now with this 50 minutes, frontloading the credit usage, unlockables?" Three builds started at once on Opus, none needing art: `prd-v0.19.md` (the two marks: untouched, bloodless), `prd-v0.20.md` (the wild looks unlocked by the deep seals), `prd-v0.21.md` (each memory told three ways: plain, blood, mercy; the words drafted by the orchestrator). The image key still answers 401 ("Missing bearer authentication in header"): the saved value lacks the word Bearer.

### 2026-12-07 18:40 UTC: the second push, landed

- Live as `ronin-v42` (the tellings) and `ronin-v43` (the marks, the wild looks, the title as his home, landed together). Four Opus builders in parallel worktrees, each inside 20 minutes; all four passed their own checks first time. A verifier follows the landing (the save went to version 11 and the title is the first screen).
- Sent to the designer as stills and GIFs: the tellings, the marks, the wild looks, the title; and a throwaway sketch of the storm night's weather (A quiet rain, B driving rain with gusts, C the same with far lightning), waiting for their pick.
- Unjudged, for the designer's play: whether the looks are wild enough (the builder doubled them once; `TUNING.wild` holds the dials); the marks are small at 36 and the sword's knot hardly shows on a small phone until they are painted; red characters on the title's ochre scrolls are faint at 667 wide; he stands ready on the title, not at rest.
- The landings: two died for memory before the runner was changed to share one browser (retro inbox).

### 2026-12-08 08:10 UTC: "why do I have the seals and not the memory?"

- The designer, with a screenshot of the road on `ronin-v43` (night 1: two seals held, its scroll tied; night 2's scroll open): "can you explain to me why in the first level i have a fire and earth seal but i dont have the memory? also i will fix the art so we can make the scrolls better looking".
- Why: TWENTY YEARS AGO is earned by watching night 1's dawn scene to its end (`dawnSeen`), not by a seal. Their save holds the seals and not `dawnSeen`: night 1 was cleared before the scene existed, or the scene was cut short. Orchestrator's reading, not seen in the save itself.
- The finding: nothing on the road says how a tied scroll is earned. `prd-v0.21.1.md`: a tap on a tied scroll writes one line saying where it waits. How a memory is earned is left alone.
- The art key still answers 401 ("Missing bearer authentication in header") at 08:05 UTC.

### 2026-12-08 09:20 UTC: death poems for the fallen night; what the models cost

- The designer: "insetad of the night took you i think we should contemplate having some haikus about death". Read as: when he falls, the dawn's one line ("the night took you") gives way to a short death poem, three brushed lines, his own (first person, the one place the words are his and not said to him). Originals only: no existing poem or translation is used. Drafts offered in chat, one or two for each place; a throwaway still shows how three lines sit on the fallen frame before anything is built.
- The designer asked what the strongest model costs against the usual. From the ledger: the builds have been on Opus 5.5 throughout (yesterday's four: 9 to 19 minutes and US$2.60 to US$4.24 API-equivalent each); this conversation has been on Fable 5.2 since 2026-11-14, about US$0.25 a call against US$0.18 on Opus, and on 2026-12-07 it cost more (US$68) than the day's thirteen agents together (US$42). The ledger had no price for Fable 5.2 and counted it as nothing; it now takes 5.1's price, which the session's own cost figure agrees with.

### 2026-12-08 09:50 UTC: one poem a night; butchery; the cost of coming back

- The designer: "i like this idea to have one haiku per level, can be more appropriate than chosoing from a random set, i like it." Then, on the sketch: "italic haiku i think your logic is good" (arrangement A; the count line dropped on a fallen night so the poem can be larger). `prd-v0.23.md`, with one draft poem for each of the four nights.
- The designer, with an export from a desktop session on v43: "it was good, i think there may be a bug with butchering or you need to explain to me better how to trigger buthcering." Not a judging bug: butchery needs three separate touches inside 0.45 s each, and a scribble with the finger down is one stroke. `prd-v0.24.md` makes the scribble count; `playtests/2026-12-08-v43-desktop.md`.
- The designer: "is there a way to help with the rewarming that you can think of ?" Answered in chat: the lever is a smaller conversation (compact before stepping away, or a fresh session from the handoff file), coming back with one message, and changing model only at the start of a block.

### 2026-12-08 09:45 UTC: a sword smith; four things from the desk

- The designer: "and when we talked about unlockables you only made the memories unlockable right or other things as well". Answered in chat: what each seal, mark and story beat opens today (tellings, looks, powers, marks, memories, the title's scrolls).
- The designer: "i think we need a sword smith". Not yet a decision: the orchestrator reads it as a place where what has been earned is put on the blade (looks and powers are worn automatically today, with no choosing), and asked what they picture before sketching.
- The designer: "issues im having, kunai throwers on the first night keep throwing if they hit, they should only get one even if they hit they should then run away otherwise it snwoballs and gets overwhelming"; "als oon computer there should be a way to trigger bullet time like with spacebar or something"; "Also in bullet time we should be able to see where the blades are to not hit them, and i just got in a situation where i couldnt disarm kunai throwers because they had thrown". `prd-v0.25.md`, to be built after the butchery step lands (both are in the fight).
- `ronin-v44` (the tied scroll's line) is live.

### 2026-12-08 10:10 UTC: the rules in writing; swords and hats; armour in bullet time

- The designer: "I think were coming on an important piece of machinery here ... Do you think we could improve how this checking works by maintaining a detailed explanation not in code but in writing of every mechanic maybe so we can perhaps plan on this basis rather than by looking at code every time which could be less effective more long or more confusing?" Yes: `RULES.md`, owed since the 2026-11-14 guard rails, written today from the code by a fresh reader (340 lines, twenty sections, with "what the player is never told"). Each PRD step is a change to it and each build updates its sections; `tools/codemap.mjs --check` fails when it names code that is gone.
- From writing it: FIRE and VOID need their side's seal held on three nights, and night 1 cannot give a red seal, so fire is not only a matter of the number. The orchestrator had told the designer that butchery would carry night 4 from -64 to fire; corrected in chat.
- The designer: "We talked about aesthetics i think swords and masks or hats are the right aesthetics because they don't affect play whereas the kimono is kind of affected by the colors. Also I think it makes more sense like you said that when you hit a certain level for the first time the power auto triggers". Powers stay automatic. A sketch of the smith on the road, his rack of swords and a row of hats and masks went to the designer (`smith-sheet.jpg`): on him a sword is a thin line and only its length shows, hats and masks read well; the hat and scabbard are part of every painted pose today.
- The designer: "another thing to add to the buidl where you will make the bhlade visible in bullet time we also need the armor to be visible in bullet time". In `prd-v0.25.md`: what is lit is what ends bullet time.
- `ronin-v45` (the death poems) is live.

### 2026-12-08 11:00 UTC: the verifier on butchery; the one-throw landing

- `ronin-v46` (butchery by one hand) went live at 10:20 and its verifier (a fresh Opus, 40 minutes) came back with two blockers: a W through men standing close butchers some of them (-3 nobody meant; bad for an earth or void night), and a slow or wide scribble (a careful mouse) still never butchers because 0.6 s has passed before the finger is back. `prd-v0.24.1.md` rewrites the further cut: a later leg must come back to where he was cut; a leg that struck a living man cuts no fallen one; a scribble has 1.2 s between passes. The verifier's two failing check files are the acceptance. Told to the designer at once; v46 was left live (the harm is to mercy play, the designer plays blood today) and fixed forward.
- The v0.25 landing stopped on three older checks that pinned "a thrower stays" (`butcher`'s literals, `painted`, `ways`); the orchestrator changed them to the new truth and landed again. The landing tool now prints the FAIL lines, which is how this took minutes.

### 2026-12-08 12:10 UTC: v47 and v48 live; the verifier on the one-throw step

- `ronin-v47` (one throw; Space; lit blades and armour) and `ronin-v48` (butchery only when meant; a slow scribble butchers) are live. The butchery fix passed both of its verifier's files (36 and 15 failing before).
- The v47 verifier (a fresh Opus): nothing blocks. Every night ends; no thrower throws twice or sticks; nights 1 and 2 send 51 and 62 throwers and every level is still reachable on both (disarming each before he throws reaches VOID; cutting kunai alone stops at WIND, as the parry's rule has it; killing each reaches FIRE on night 2). Three small findings (`prd-v0.25.1.md`): the lit line is narrower than the steel that ends bullet time; a thrower can be cut for six frames after his kunai lands; bullet time with nobody left in it runs out and fizzles.
- For the designer's eye, not yet decided: a slow butchery's later cuts land where he stood, after his pieces have fallen; armour lit as outlines looks like a diagram; whether FIRE and VOID should stay behind three nights' seals; the levels' numbers now that fewer men stand at once.

### 2026-12-08 12:50 UTC: v49 live; the designer wants to talk

- `ronin-v49` is live (what is lit is exactly what ends bullet time; a thrower no target once his kunai lands; empty bullet time ends; no chest mark over a whole plate; Space sheathes).
- The designer: "we should talk about the sword smith. And we should talk about the powers also". A conversation, not yet a decision; the orchestrator laid out what is built (`RULES.md` section 9) and its questions.

### 2026-12-08 13:12 UTC: the art key works again

- The designer asked what was wrong with the network secret. Found by test: the proxy was sending the saved value as the whole `Authorization` header and the value was the bare key, so OpenAI answered "Missing bearer authentication in header" even to a request that carried its own Bearer header. The designer saved it again with `Bearer ` in front; the models request answers 200 at 13:11 UTC.
- Told to the designer: the environment also carries a plain variable `art_key` (164 characters, not read or printed), readable by every session and command; nothing uses it; delete it, and for care issue a fresh key into the secret alone.
- Art Packs 42 (the crest, night 4's road place, six mark options) and 42b (the two scrolls) reopened as two artist sessions; a check-in in 25 minutes.

### 2026-12-08 13:20 UTC: the designer thinks aloud about powers

The designer, in full: "so for the powers im hesitating to say its a refillable power like the shuriken that we show that triggers similarly to the shuriken bullet time and maybe it could even reuse the look of the blood and fire seals and light and void / or its a power that triggers once when you reach that level / we have to think about this and how it affects balance and enjoyment / currently just saying blood or fire is not a big pay off, having distinct memories per seal will help but powers i think would be more fun / i am also thinking. one time like even if you go blood sword blood you dont get the blood power twice its at most one per run / these are ideas but also like in fruit ninja the fun came from the power synergizing into something crazy / We should also contemplate like the first one is a helper like life back or instant disarm / but what about the second seal, should the fire seal make it so you can no longer disarm you roast people with your fire sword / or should the void seal make it so you can no longer cut you just disarm ? / that would be a nice way to make it so if you reach that then you cant just lose it"

- Not a decision yet. The orchestrator's reading and proposal, given in chat: the second level (blood, light) as a moment, once a night, at the first crossing (life back; everyone on the roof sent home); the third (fire, void) as a change that lasts the rest of the night and cannot be lost (fire: whatever the blade touches falls; void: whatever it touches goes home). It answers their complaint of 2026-12-03 (a disarm by mistake works you back up) and gives the level's name a payoff. Open: whether the moment's men count toward the number (that is where the chain into the third level would come from), whether the three-nights lock stays, and whether bullet time should change with the level instead of adding a second meter.

### 2026-12-08 14:05 UTC: the marks again; the smith holds everything; the art is in

- The designer, on the six mark options: "what about untouched is a yinyang. And bloodless is a kind of geometric flower". The LIGHT seal is already a brushed yin-yang, so the mark must carry the idea without being that picture; a geometric flower must be an invented one (most real crests are geometric flowers). Art Pack 43: three of each, for their pick.
- The designer, on the smith: "and then i think actually we have a sword smith that has all the swords and hats and maybe kimonos too. and you need a certain number of seals and or untouched or bloodless to unlcok, its cumulative though you dont have to wait and purchase you just have to accumulate to unlock". So: one craftsman, everything worn is his, unlocked by totals (seals up to 12, UNTOUCHED up to 4, BLOODLESS up to 3), nothing spent. A first table of thresholds went to the designer in chat; kimonos held for later (his robe already changes with the fight; a chosen one would be a cut or a pattern and means every pose again).
- Art Packs 42 and 42b came back in ten minutes (ledger US$98.11). `ronin-v50` wires the crest's painting and the painted scrolls; night 4 on the road down (v0.17) is built and lands as v51.
- Waiting on the designer for the powers step: whether the men a moment sends home count toward the number, and whether the three-nights lock on FIRE and VOID stays.

### 2026-12-08 14:40 UTC: the marks become secrets

- The designer: "maybe untouched and bloodless are secrets and they unlock secret gear and when you have them you get like another kind of decoration on that level different from the seals". Then: "untouched is the second hardest and bloodless is the hardest im thinkign they could decorate in a way on the level selector maybe we can try some art variations of that".
- Read as: nothing shows for a secret until it is earned (the road's faint places and the card's two rows from v0.19 go); once earned, the night's stop on the road is decorated in a way that is not a seal; the smith's secret gear appears only when earned. BLOODLESS the rarest, UNTOUCHED next, both together the grandest.
- Art Pack 43's sheet (two commas, a full disc, a disc with a dot; three invented geometric flowers) went to the designer. Art Pack 44: four ways of decorating a stop, by three states, on the road itself, reusing Pack 43's motifs.
- The v0.17 landing (night 4 on the road down) stopped twice: once on a one-line clash with v0.16.2 in `artLoad` (resolved), then on two older check files the builder had not run: `verify-p-second` (an armoured or heavy man up on a perch is struck where he is not drawn) and `verify-painted` (its auto-player's night on the road has no bullet time). A fix round is with a fresh builder. v50 stays live meanwhile.

### 2026-12-08 14:50 UTC: the wreath is BLOODLESS's decoration

- The designer, on Pack 44's sheet: "i like the wreath of flowers treatment i think we can do better than the two commas as they are". Decided: BLOODLESS decorates a night's stop with a wreath of small four-petal flowers round its moon. UNTOUCHED's decoration is open: Art Pack 45 tries five (a clear halo, feathers, a crescent, parted cloud, the artist's own), each alone and with the wreath.

### 2026-12-08 15:50 UTC: night 4 is on the road; UNTOUCHED is light from behind the moon

- `ronin-v51` is live: night 4 on the road down. It took three builder rounds and four landings (139 minutes from dispatch): the build; two older checks that were wrong on a painted place; then a real fault they had hidden (men up on the perches cut off by the top of the screen, floating above the eave, and a slash at them starting on the pause button). As landed: on every painted place only the thrower waits up high, in his low lunge, whole on screen; the other five kinds climb instead; the perches sit 25 lower, on the painting; the pause button pauses on a tap. A verifier follows.
- The designer, on Pack 45's five options for UNTOUCHED: "how about. the moon is illuminated from behind". Art Pack 46 tried four (a soft corona, an eclipse rim, shafts, light on the land), each alone and with the wreath; the sheet is with the designer. The orchestrator's read: light on the land is the one that is unmistakably "lit from behind" on the road itself, with the eclipse rim's bright line to carry it at small size; in these composites the wreath lost its white and must stay on top of the light.
- For the retro: each of the three landing stops was an older check the builder had not been told to run. The suite is too long to hand to builders (22 minutes), so a builder's named list is the orchestrator's guess; a cheap "which check files mention the thing I changed" lookup would catch most of these before landing.

### 2026-12-08 15:55 UTC: light on the land

- The designer, on Pack 46: "i like light on land but the wreath is showingup not well its overlapped". Decided: UNTOUCHED lights the night's moon from behind and the light falls on the land; BLOODLESS wreathes it; the wreath always sits on top in its full white. `prd-v0.26.md` (the secrets): hidden until earned, decorating the stop on the road, and arriving on the dawn's own moon when earned. The small stamps of v0.19 and the card's two rows go.

### 2026-12-08 16:35 UTC: the verifier on night 4

- The v51 verifier (a fresh Opus): one thing to fix, nothing blocking. A thumb that lands on the pause button's edge and lifts just off it starts bullet time (or sheathes it) where it used to pause. Also: men who now climb can come up on top of one another (the five kinds share climb spots); the halberdier's blade runs off the side of the screen in his wind-up (older than v51). Held: no man runs off the top of the screen; every perched thrower is whole; a slash at the man on the eave never pauses; every night is lost the ordinary way. `prd-v0.17.1.md` for the first two.
- Its count of men by way and side, for tuning later: night 2: 24 walk, 14 climb, 24 from above; night 3: 23, 23, 15; night 4: 33, 26, 13 (twelve of the thirteen from above fight on the right).

### 2026-12-08 17:05 UTC: the designer's list; v52 live

- `ronin-v52` is live: the secrets (v0.26) and the pause and climbers fix (v0.17.1), landed together after the landing stopped once on `dawn-scene` (its hands-off dawn now earns UNTOUCHED and has light where it measured sky).
- The designer's list: "ok so it sounds like we need an art session for the swords and hats and the place where you select them / and we need to program the unlocking and selecting / and we need to program the levels to the palace / and plan some bosses / and test the balance".
- Done against it today: Art Pack 47 (the forge; four swords; one pose bare-headed with four head pieces; ledger US$100.03), its sheet with the designer and four picks asked (the forge; which swords; hats only or a mask kept as a secret; repaint all eleven poses bare-headed, about US$4). Found: on him, what changes his outline reads (hats, a great guard, a pale scabbard) and what sits on his face does not (masks are a speck). `NIGHT-PLAN-2026-12-08.md`: four more nights (the gate, the theatre, the staircase, the hall), one rule each, a student at each end fought to a white or a red victory; one night and one student to be built whole first. A balance table is being measured.
- Still waiting on the designer: the powers' two questions (do a moment's men count; does the three-nights lock stay); who waits in the hall; whether six students or four.

### 2026-12-08 17:10 UTC: the wares get wilder as they rise

- The designer, on Pack 47: "Forge is cool, i like the swords and hats and masks but ithink they need to be more distinctive and bigger and more creative and more crazy as they get more advanced, at first a black or white or red scabbard makes sense but they need to get more crazy as you go more red and more white and it should also change the line you draw when cutting / and like masks also they just need to be a bit bigger i liked the white one i didnt like the half mask because too small, the different rice hats are cool, there should be more oni masks and full samurai masks".
- Decided: the forge as painted. Swords and head pieces are ladders: plain at the bottom (a black, a white, a red scabbard; rice hats), wilder and larger up the red side and the white side. Masks stay, larger than life; the half mask goes; more demon masks and full war masks. A sword also changes the line a cut draws. Because a stroke is judged by the finger's path and not the blade, a sword may be bigger than his katana without touching play.
- Orchestrator's reading, to confirm: what opens a rung is how many seals he holds on that side (red seals for the red ladder, white for the white, any for the hats), and the secrets open the rarest. Art Pack 48: nine swords with the mark each leaves, twelve head pieces, as three ladders.

### 2026-12-08 17:20 UTC: three ladders, and what each rung needs is shown

- The designer: "I think we also need to show whats needed and there should probably be different ladderes yeah like the earth ladder the white ladder and red ladder". Decided: three ladders at the smith (earth, white, red), and a piece not yet earned shows what it needs.
- Orchestrator's proposal for how, to go in the smith's PRD: no numbers or words; under a piece not yet earned, the seals it asks for are drawn as small seal pictures, dim until held (two dim blood seals under the third red sword: hold a blood seal or deeper on two nights). A rung asks for more seals, then deeper ones, as it rises. Pieces opened by a secret show nothing until earned, as the secrets themselves do.

### 2026-12-08 17:25 UTC: a fourth ladder, hidden

- The designer: "the secret ladder should be revealed only once you have achieved your first bloodless or untouched". Decided: four ladders at the smith. Earth, white and red are there from the start and show what each rung needs. The secret ladder is not there at all (no empty rack, no dim shapes) until the first UNTOUCHED or BLOODLESS is earned on any night; from then it stands with the others, and its rungs show what they need in the secrets' own pictures (the lit moon for UNTOUCHED, the wreath's flower for BLOODLESS). Its pieces are not yet designed: an art pack after Pack 48's pick.

### 2026-12-08 17:50 UTC: the balance, measured

- `balance-2026-12-08.md`: a scripted player ran 39 whole nights through real strokes (`tools/checks/ronin/_balance.mjs`, run by hand). Its plain blood night 4 (-66) matches the designer's own -64, so the numbers are believable. What they say: with one set of thresholds for both sides, mercy reaches them about half again as easily as blood (a man sent home is +2, a CUT -1): night 1's VOID (45) falls to any mercy player who reaches half the men; night 2's FIRE (55) falls to plain cuts with no beheading; night 3's FIRE (65) cannot be reached by plain cuts at all; night 4's FIRE (80) needs about sixteen beheadings or butcheries on top of cutting every man, which is where the designer stopped. A player who reaches only 60% of the men loses 6 to 25 hearts: nobody survives playing that loosely, so real play sits near the top rows.
- Proposed by the measurer: one set, raised (night 1: 15/45/80; 2: 18/36/65; 3: 20/40/72; 4: 25/50/85). The orchestrator's recommendation to the designer instead: thresholds per side (the white side's higher than the red's), since no single set is fair to both. Not changed until the designer says; the powers' redesign would move these again.

### 2026-12-08 18:00 UTC: the powers, decided

- The designer's answers, in full: "i agree with once a night automatically / I agree with blood restores all your hearts, maybe light can put a circle on the hand to disarm ? because sending the whole roof home disarmed is good but its not a game long bonus its only as good as a shuriken well executed basically  and this way it also dosnt interaact with the score directly like with the healing / at fire you can no longer disarm and at void you can no longer cut / fire void blood and light should be reachable on the first night i think / i think we keep bullet time as it is right now".
- `prd-v0.27.md`: no lock; a power belongs to the level on the night and needs no seal; BLOOD restores all his hearts once a night; LIGHT circles every weapon hand from then to the night's end (the circle is the hand, half again as wide); at FIRE a stroke to a hand fells; at VOID a stroke to a body sends home; neither can be left; bullet time as it is; the looks follow the level; thresholds per side from the measurement. The wave, its ring and the hearts given back one by one go.
- Asked of the designer: "reachable on the first night" read as "nothing locked"; night 1 itself is the brush night, whose number cannot fall, so it has no red side. Whether night 1 should have one is theirs to say.

### 2026-12-08 18:20 UTC: the wares, first reaction

- The designer, on Pack 48: "yes red ladder is wild enough at the top / for white go for more crystalline icy, they dont all need to look so much like katanas / you should also make more earth katanas / but apart from that this is good progress, a good start".
- Decided: the red ladder (swords, marks, head pieces) as painted. The white ladder is ice and crystal, its shapes free of the katana (still one long piece held at his hip). The earth ladder gets three more katanas, and stays katanas. Orchestrator's reading: white's head pieces go cold too (the fox the designer liked stays, larger and dark-edged); earth's marks are ink, as on the first night. Art Pack 49.
- Night 1's red side: asked, not answered; it stays white-only (the brush night) until the designer says otherwise.

### 2026-12-08 22:30 UTC: played with a newcomer; the seppuku; the memories; music

- The designer, after playing v53 with a first-time player (`playtests/2026-12-08-v53-phone-two-players.md`): "I just played some more with my fiancée and I was able to get untouched in level 1 and also yin yang but not void yet / [she] had some good pointers / The seppuku is not explicit in the images so we should explain that a bit more / We should talk about what's in the different memories / It's good to see that for someone totally new not even doing the lesson can get earth on level 1 / One thing I'm thinking would be cool is if we make a prompt for suno and make some music for the game one per stage background music / Let me know what I have to pick".
- The father's death: two options put to the designer (a caption on the silent panel `past-death`; or that panel repainted with the short blade in his own hands). Not changed until they pick.
- The memories as they stand, for the talk: TWENTY YEARS AGO is thirteen panels (the whole past); THE FOREST, THE PASS and THE ROAD DOWN are one painting of his walk each, with one line; THE CREST is one panel; HIS STUDENTS four. Each has a blood and a mercy telling: other words on the same pictures.
- Music: prompts in `music-prompts.md` (the title and road, the four nights, the two dawns). The engine cannot play a file today; wiring is an ADR and a small build once a track exists.

### 2026-12-08 22:50 UTC: the memory too fast; the sword's fetching wanted again

- The designer, of the same first-time player: "Also when she replayed level 1 she wanted to see the whole fetching the sword but all it did was the cutting of the flame very fast / She felt the memory went by too fast".
- `prd-v0.28.md`: a panel of the past waits for a tap (and turns by itself after about 7 s); the scroll TWENTY YEARS AGO replays the whole first-dawn scene, the sword's drawing and the cut through the flame included; the father's death gets a line (draft words, the designer's to change). The repaint of that panel is held unless the words are not enough.

### 2026-12-08 23:00 UTC: what the memories hold

- The designer: "Yeah so the starting story is great but then a single panel is too small a reward and an addition to the narration / Also I think the mercy and blood telling should have more panels about mercy and blood from the past / But I like the idea of retelling the same panels also / So I'm not sure".
- The orchestrator's proposal (`MEMORIES-PLAN-2026-12-08.md`, a draft to react to; nothing briefed or built): a telling retells the same panels and adds one or two only it has (blood: what he did; mercy: what he spared); no memory stays a single picture (the road's three and the crest grow to three panels each). A first slice of eight panels fits the art budget beside the smith; the whole does not.

### 2026-12-08 23:10 UTC: three answers

- The designer: "1 seppuku we can change the line to explicitly say he promised his life in exchange for his sons life / 2 no red side for night 1 is normal that's when he was a painter before he picked up the sword / 3 show me the options again please for the layout".
- Decided: the father's death is said in words, plainly (`prd-v0.28.md` item 4, changed; no repaint). Night 1 has no red side, for good: he is a painter until the first dawn. The smith's layouts sent again, one picture each.

### 2026-12-08 23:20 UTC: the smith's layout

- The designer, on the smith's sketches (`sketches/smith-sheet.png`): "I think one ladder at a time". Decided: layout b: one ladder shown at a time, its pieces large, the ladders chosen by their marks at the top; the secret ladder's mark is absent until the first secret.
- Orchestrator's proposal for what a rung asks, put to the designer (a deeper seal counts as a shallower one; a rung opens both its sword and its head piece): earth 2, 3, 4: an earth seal on two, three, four nights; red 1: SWORD on one night; red 2: BLOOD on two; red 3: FIRE on one; red 4: FIRE on three (every night that has a red side); white the same with WIND, LIGHT, VOID.

### 2026-12-08 23:30 UTC: the wares, wider; the secrets, crazy

- The designer, on the white ladder as ice and the earth katanas (Pack 49): "I like this and you can go with this but the earth katanas could be bamboo could be wood could also be different kinds of swords / The white mercy path could be the kendo sword though / I like the ice and crystal direction but also pale scent moon lit moonstone glowing light angelic vibe is cool too / I think we could have more unlockables also that would be a good direction too / And I'm excited for crazy stuff for the secrets".
- Decided: Packs 48 and 49 stand as candidates (go with them). The ladders grow longer than four rungs. Earth takes other kinds of sword (wood, bamboo, an older age, stone). White begins with the bamboo practice sword (a sword that cannot cut) and goes on past ice to moonstone and light. The secret ladder's pieces may break the game's own manner.
- Orchestrator's reading of "more unlockables": longer ladders, and a test of a third kind of thing to wear (something on his back: it changes his outline, which is what reads at his size, and leaves his robe's colour to the wild looks). Art Pack 50. The requirements table put to the designer on 2026-12-08 23:20 is to be redone for the longer ladders.

### 2026-12-09 00:00 UTC: the order

- The designer asked "How can I access tge smith when it's live" and "When do you plan to build the next levels". The orchestrator's answer: the smith in two steps (swords first, head pieces after him repainted bare-headed); then the duel as a touchable sketch; then night 5, the gate; and that four new places cost more art than is left (about US$14 against US$12.55, with the smith's finals and the memory panels wanting the same money).
- The designer: "I agree this is good maybe you can do these in parallel to the smith". Decided: `prd-v0.29.md` (the smith, swords) and the duel's sketch go at once. The way in for now is a word button on the road (the orchestrator had said "the forge stands as a place on the road": that needs new art and comes with the finals).

### 2026-12-09 01:00 UTC: when the designer steps in

- The designer shared a talk on how a team settled a foundational system (five ways to settle a disagreement; working it through together is the best and the dearest), then: "I think we need to define when I step in and an aspect of that is cost", and, on the orchestrator's proposed thresholds: "Let's say art under 10$ for art / And under 5% of weekly usage / Or 3h of building / You can do without asking me".
- Written into `CLAUDE.md` ("Who decides, and when the designer is asked"). The plan's weekly usage cannot be read from here: until the designer gives the percentage their usage page shows, 5% is taken as about US$20 of the ledger's API-equivalent (the last seven days were about US$366).

### 2026-12-09 01:20 UTC: the duel, first reaction

- The designer, on the duel's sketch (`sketches/duel.html`): "The concept is good but the fight is too repetitive and the parrying point is a bit too tough if it comes at the end of the round if it's a separate boss fight that you can try again and again we should make it harder and longer with different moves and things / Apart from that this is a very good direction".
- Read as: parry-then-choose stays. A student is his own fight, apart from the night, retried at once when lost (so a loss never costs the night before it); because it can be retried it may be long and hard; it needs several different moves, each answered differently, and stages that change. A second sketch for the hand before anything is built (foundational: more than one try expected).


### 2026-12-09 04:30 UTC: the second duel sketch, first reaction

The designer, after playing `sketches/duel2.html`: "I've played some but I don't fully understand how to fight him." The finding: the sketch does not teach itself. Its only help is a small caption per move. A third sketch (`duel3.html`) teaches inside the fight: when to stroke the pole, what the opening is, what hand and body each do, one new move at a time.

The designer, a little later: "it feels like to me that there should be a way to export from these play tests so you can get more detail on what I'm doing don't you think? I was able to parry a bunch but I don't know what makes red vs white." So: the parry is learnable as sketched; the opening (hand fills white, body fills red, and what each ends in) is not. And a touchable sketch gets a COPY button on its end card that exports the try, as the game's own export does.

### 2026-12-09 04:50 UTC: how the student is fought (the designer's rule)

The designer: "I was thinking that you can parry and strike the weapon or hands for mercy and strike armor and then body for the end." The duel takes the nights' own grammar: a parry opens him; weapon or hands for mercy; armour off and then the body for the end. The third sketch is built on this (with a dial for whether a parry itself counts toward mercy). Foundational, so it is settled by play, not by this note.

The designer, on the parry: "Parry didn't have to be mercy like you said, it can be a part of getting him open." Settled: a parry only opens him; it adds to neither side. The dial is dropped.

The designer, on the armour: "Also armor doesn't have to break in one hit." A plate cracks, then comes off; how many strokes each takes is a first number to be felt in the sketch.

### 2026-12-09 11:40 UTC: the third duel sketch, and where the extra panels come from

The designer, after `sketches/duel3.html`: "At a high level yes this is a good fight worth practicing." And on the memories: "I also think we could have the stage give the main story and its multiple telling and the boss fight gives you the extra panels that are different."

Read as: a night gives its memory and the retellings of it (the same pictures, blood's words and mercy's words), as today. A student is his own fight, apart from the night and retried at will; ending it by mercy gives the panels only mercy has, ending it by blood gives the panels only blood has. This answers the "I'm not sure" of 2026-12-08 (`MEMORIES-PLAN-2026-12-08.md`): both things are kept, and each has its own place. The fight's rule stands as sketched: a parry opens him; weapon or hands for mercy; armour, cracked then off, and then the body for the end.

### 2026-12-09 11:55 UTC: every stop has its night and its student

The designer: "My thinking is every stop has a stage clear and every stop has a boss fight." So the road's shape is: at each stop, the night (cleared as today, giving the memory and its retellings) and that stop's student (his own fight, giving the panels only mercy or only blood has). Proposed, not decided: who stands where follows who comes on that night (the thrower in the forest, the swordsman on the pass, the halberdier on the road down); the hermitage's student is fought with the brush, so by mercy only, and is the short one that teaches the duel. Each student wants his own moves.

The designer, a little later: "I also think it would be fun if every boss had his own special weapon." Art Pack 51 asks for two weapon designs per student on a sheet, for the designer's pick (about US$2.5).

The designer, on the first weapon list: "Rather than just a big one have it be a cool one and maybe that's what we unlock with the earth seals it's the bosses weapons what do you think". Pack 51 was rewritten before anything was painted: each weapon is one cool idea, not a larger one, and is something the ronin can carry as he carries a sword, since it may become a rung of the smith's earth ladder. How it is unlocked is not decided.

2026-12-09, the first try at Pack 51: the image service refused seven of eight pictures. The smith's packs had two or three refusals each, which their artists reworded themselves. The designer: "maybe try words like katana that are the original name of the weapon in the language". The pack was rewritten so: kama, tessen, wakizashi with bo-shuriken in its saya, tsurugi, nagamaki, a ring-backed sabre, jumonji yari, sasumata.

### 2026-12-13: the first student is built

The designer: "Can you start building the next piece for ronin?" Taken as the go-ahead asked for on 2026-12-09: the halberdier's duel at the fourth stop, from the third sketch (`prd-v0.30.md`). Decided by the orchestrator and said to the designer: he can be fought as soon as the stop is open, not only after the night is won (the designer has not won night 4); the plates are drawn in code for now; the duel gives no panel and no weapon yet.

The designer, the same afternoon, flying for two hours: "Just go for it we have a lot of credits to use ... if you end earlier than expected work on the next levels which should be unblocked ... Even if you need to go over 2 hours of work as long as we mentioned it in the past or 5% just go you have my permission". Taken as: the duel first; beside it, the fifth night (the city gate, `NIGHT-PLAN-2026-12-08.md`), whose place is commissioned now (Art Pack 52) and whose build follows. The latest export (`playtests/2026-12-13-export.md`): night 4 is won.

### 2026-12-13, evening: mercy is too hard, and why (the designer, after playing on a flight)

"Hey so I played some on the plane and enjoyed it but we need to talk about achieving mercy which I'm having trouble with in some cases and some other annoying things: The samurai with the long sword and the armored samurai's it's really tough to disarm them even in bullet time you can waste a bullet time if you try to disarm then and then hit their blade or plates / There are characters spawning in the bullet time that I can't hit with bullet time but they can hit me as soon as bullet time ends, anyone entering the screen should immediately be disarmable / Also there should be a short grace period of like 0.5s after bullet or something where no one attacks so I don't get killed right after sheathing / Maybe the plates shouldn't end bullet time only the blade ? / Also we could consider adding more fodder kunai throwers which are easier to disarm to help fill up the shuriken bullet time and then use bullet time strategically to take out harder enemies / I think the long sword holder should probably have his hands further out so he's easier to disarm without accidentally beheading / I think it may be fine in episodes like the shadow episode to have some ennemies unseen in certain places if it's by design / I think sometimes the halberdiee has been spawning in range to hit me maybe that shouldn't happen"

Taken into `prd-v0.32.md` whole. The "maybe" (plates) and the "consider" (more throwers) are built as asked, each one number or one rule that can be turned back after play. The heavy's and the armoured samurai's hands are repainted held clear (Art Pack 53): today the heavy's fists are against his chest and over the back of his head.

The designer, a little later: "I have a thought maybe we could have some of the positive swords we unlock be incapable of cutting like the kendo sword and we can see what it is like. As in not cutting or marking like the brush in night 1, an unlockable that only can disarm or do nothing and we can see if that makes mercy too easy or just the right amount of challenging". Added to `prd-v0.32.md` as item 7, for the bamboo practice sword only: an experiment, and the first sword that is more than a look. The orchestrator's addition: BLOODLESS cannot be earned with it.

### 2026-12-13, later: the looks of the deep levels

The designer: "Ok all good changes / One thing to share with you I'd like to improve the burning effect when you get to the fire on the evil side we should discuss that / I am also not a fan of the bloody spatter effect on the character imo / These should be improved and maybe you can show me the mercy side effects also and we can discuss / I think an Amaterasu flame effect we should discuss what you could potentially do but the current one looks like I'm covered in candles".

A look question, so a sketch first: today's four deep looks shown large, and options for fire and blood (and the mercy side for comparison), as moving pictures. "Amaterasu" is taken as the idea of black fire, or of the sun's fire, made in the game's own manner: nothing copied from any show's design.

The designer, the same evening: "When we switch to watch the scroll it scrolls up but the art dosnt have an up so it still drags up, I think we should make more art so when we go to look at the moon it dosnt do this weird artifact what do you think? Or we recrop the background or just make the bottom go down". The fault is the place's top row repeated upward as streaks when the dawn's view rises (`RULES.md` 19). Taken: more art (Art Pack 54, a top piece per place), then a small build to draw it; recropping would cut the ronin's feet further or bring the character down onto him.

The designer, on the fire sketches: "So the flame tongues don't actually look like flames, they're all cut off and disconnected but making the outline burn is interesting and looks better I want you to try to be creative with particles maybe or read online about flame effects". Drawn tongues are dropped. A third round keeps the burning outline and tries three ways of making connected flame rise from it: a low-resolution heat field fed by his outline (the classic console fire: https://fabiensanglard.net/doom_fire_psx/), particles that fuse under additive blending and a blur-and-threshold pass, and scrolling noise cut by a mask of his outline; each as fire and as black fire.

The designer, on the third round: "Particle black is my favorite so far". So FIRE's look is black fire made of fusing particles shed from his burning outline. A fourth round refines it (wisps, his silhouette kept, its cost brought down to what a fight allows) and shows it with a candidate for blood (the red edge with a red blade, nothing spattered) and the quieter light and void, as one set to say yes or no to.

The designer, on LIGHT and VOID ("We should talk about light and void"), offered three directions (the mirror of the red side; moonlight; stillness): "Mirror can sound good let's try". So the white side mirrors the red, level for level, in the same two devices: an edge on his outline at the second level (red for BLOOD, pale for LIGHT), and flame of fusing particles at the third (black with a lit fringe for FIRE; white and cold with a cool fringe for VOID). To be seen in the set sketch before anything is built.

The designer, on the set (`sketches/looks2-set.gif`): "Ok I think the black flames are good but I feel it looks too chaotic for void you know i think we should have a more geometric beautiful light like maybe each cut leaves behind a sector lit up for a while like a sunbeam coming through or moonebeam". FIRE is settled as black flame of fusing particles. VOID is not its mirror in manner: it is geometry and light, and each cut leaves light behind it. A fifth sketch round shows three forms of that (the swept sector; a moonbeam through the cut; rays from the moon), with LIGHT as its first hint (a thin line of light a cut leaves).

The designer, on the fifth and sixth rounds (`sketches/looks2-void2.gif`, `looks2-void3.gif`): "Im thinking something like v2 but the cut extends to the screen and a sector going out is lit up try variations on that please"; then, of the five variations: "I feel like the cut should extend from the blade, more like S1 than like the others". So VOID's light is a thin beam that belongs to the blade: the blade carried on to the screen's edge. A seventh round (`sketches/looks2-void4.gif`) shows four forms of that (the beam at the cut's end; a beam that sweeps with the blade; the whole blade as light; the sweep gathered into the line) and the beam carried on from a finger's stroke, since in a fight the cut is the stroke.

The designer, on the seventh round: "I think b3 is my favorite". So VOID in a cut is the whole blade as light: white from the guard, carried on by a thin beam to the screen's edge. With FIRE (black fire of fusing particles) and the two candidates the set showed (BLOOD's red rim and red blade, LIGHT's pale edge and thin line), this is `prd-v0.34.md`. The beam is taken from his blade in the pose he cuts in, as the designer asked ("the cut should extend from the blade"), not from the finger's line.

The designer, 2026-12-16, after playing `ronin-v62`: "Hey we're doing good, the boss battle is not fun yet, it feels way too static apart from that the gate level is good I think you should try to make the palace and also try to make the fight with the boss more fun less static and look better, maybe have him switch sides? Maybe make the plates out of art? Maybe reconsider how we could make it more fun and feel more like a fight maybe he rushes in continuously and we need to hit back his blade when it comes in to push him back and only after doing it a few times so we get him open and then we can choose to disarm or slash"; and, boarding a flight: "just start building don't wait for more confirmation". Taken as: the duel reworked so he rushes, a parry throws him back, a few parries break his guard, and in the break the player chooses hand or armour and body, and he changes sides after each break (`prd-v0.35.md`); his armour painted and a rush, a lunge and a slide painted (Art Pack 56; wired in a step after); and night 6 as the palace hall after the designer's own picture of it, a lord seated at the back, men from the beam and down the stairs (Art Pack 55, then `prd-v0.36.md`). The orchestrator's choices, to be judged by play: night 6 is the palace hall directly (the night plan's theatre and staircase are not built; they can still be placed before it later); the hall's rule is the lord's fan, which shows where the next wave comes from.

The designer's notes of 2026-12-16 after playing `ronin-v62` are kept whole in `playtests/2026-12-16-export.md`. Taken up at once: the duel's amendment (fast attacks in slowed time, lessons that refuse nothing, a buzz), `prd-v0.37.md` (bullet time only from the shuriken, kunai that do not block, throwers that give time, straight kunai on night 2, the fallen burning at FIRE) and the walks painted as three (Art Pack 57). Held for a talk: a power for WIND ("stasis, or pacification, the current wave stops, giving you the chance to bullet time disarm two waves") and for BLOOD ("corrosion ... melting armor"), each with its own way of refilling; and "more memory work to make the memories more rewarding than just a single panel". "Fire feedback : the particle fire for fire mode is epic I love it."

The powers, worked through with the designer on 2026-12-16 (their words are quoted in `prd-v0.38.md`): a second button beside the shuriken, one icon that is merciful on the white side and bloodlusty on the red, appearing at the first level (WIND or SWORD, which gave nothing), filling only from its own side's acts. Mercy's is stasis: the men on screen stop and the next wave comes in, so two waves can be taken in one bullet time. Blood's is corrosion: "corrosion melts armors not blades so they still fight". Separate from bullet time, and strongest stacked with it. Asked what WIND's power was today: none; the white side's first power is LIGHT's circles.

The designer, 2026-12-16, on the second button: "I think having a new power on sword or on wind is a good idea but also I think that once you take a path you can't lose and reset it even if you drop below because otherwise the limit between two levels is too infuriating". And on BLOOD's hearts: "when you hit blood you just get an animation where he grabs a butchered guys heart and eats it and it refills the hearts obviously not that you need to do it by hand leaving yourself open". Both are in `prd-v0.38.md`: a path's power and its filling are kept to dawn whatever the number does; the eaten heart is BLOOD's moment, played by itself.
