# Ronin v0.15: the story across the four nights

Status: locked 2026-12-06 for the designer's push ("before our credits refresh tomorrow we should do a big push on our roadmap"). It builds the part of `story.md` that was already agreed: every new night is a new part of the story; one brushed line before a night; the truth shown, not said (a sword bearing his own crest); the students' panels held back until the night of the crest. The words are drafts, the designer's to change, all in one table.

## 1. A line before each night

- The first time each night is entered (per save), as the night opens and before the first man comes, one line is brushed in small lettering (the dawn scene's caption manner), held about three seconds, and fades. He stands; nothing can hurt him while it shows. A touch ends it early. On later entries nothing is shown and the night opens as today.
- Drafts (second person, what he notices, not what it means):

  | Night | Line |
  | --- | --- |
  | 1 月 | AFTER ALL THESE YEARS, THEY HAVE FOUND YOU. |
  | 2 嵐 | THE BOY WOULD BE A MAN BY NOW. |
  | 3 影 | SOMETHING IN THAT CUT FEELS FAMILIAR. |
  | 4 道 | THE ROAD GOES DOWN INTO THE WORLD. |

- Night 1's line comes after the kneeling start has begun (he is at his painting; the line; then they come). The first lesson is not a night and has no line.

## 2. The crest (night 4)

- On night 4, the first weapon that comes to rest (a disarmed man's sword standing in the ground, or a fallen man's sword lying where it fell) **bears his clan's crest: a ring with one stroke across it** (the crest of `past-insignia` and the first dawn's banners), small and pale on the blade's collar or guard. Every weapon that comes to rest on night 4 after it bears it too.
- **The first time ever** (per save) that such a weapon comes to rest: the fight holds its breath (time slows to a stop over about a third of a second, men frozen, no one can strike), the ink painting `past-crest` (Art Pack 42: a sword standing in the ground, the crest plain on it) is brushed in with the panel presenter and the line **YOU KNOW THIS CREST.**, about three seconds, a touch ends it early; then the fight resumes exactly where it stopped, with a short grace before anyone can hurt him. It must never cost the player a heart.
- If `past-crest` is not there (not yet painted, or failed to load), the moment is the line alone over the held fight.
- Nothing explains it. That is the point.

## 3. The dawn of night 4: what was held back

- The first time night 4 is cleared (per save), before its character is brushed, the four held-back panels are brushed in one after another with a small caption each, on the first dawn's machinery (the list of panels becomes a list per night; the first dawn's is unchanged):

  | Panel | Draft caption |
  | --- | --- |
  | `past-students` | YOUR STUDENTS WANTED THE BOY DEAD. |
  | `past-disarm` | YOU TOOK THEIR SWORDS, AND NOT ONE LIFE. |
  | `past-punished` | FOR YOUR MERCY, THEY PAID. |
  | `past-vow` | THEY SWORE TO KILL THEIR MASTER. |

  About 2.8 s each; watched, not played, the first time (touches do nothing); later clears show nothing. Then the night's character and seal as every dawn.
- Nights 2 and 3 have no dawn panels: their part of the story is the line before them and the painting on the road.

## 4. Two rough edges of the first dawn, while the builder is in that code

- **The hat's shadow** that falls across his old face is a plain black dome. It becomes the shadow of his hat: the wide brim's curved edge, soft, coming down across the face from above until only the mouth and chin show, then all dark.
- **The panels' brushed edges** show hard horizontal streaks at their left and right ends. The reveal keeps its brushed feeling but ends in soft, irregular edges with no straight bands.

## 5. The save

One new version (9): which nights' lines have been seen, whether the crest's moment has been seen, whether night 4's dawn panels have been seen. Older saves have seen none (but keep `dawnSeen` and `roadSeen`).

## Scope fence

No change to the fight's rules, the balance, the seals, the road, the places, or the first dawn's order and words. No new nights. No student bosses.

## Acceptance

1. `docs/games/ronin/frames-v15/story.jpg`: each night's line as it shows; the crest on a standing sword and on a lying one; the crest's moment (the painting and its line); the four dawn panels with captions; the hat's shadow in three steps; a panel mid-reveal showing its edges. At 844x390, and the lines and the crest's moment at 667x375. `crest.gif`: the crest's moment from two seconds before to two after, under 2 MB.
2. Fresh save: each night's line shows on first entry and not on the second, across a reload. A touch ends it. No man reaches him while it shows.
3. Night 4, real strokes: the first disarm's sword stands with the crest and the moment plays once; a second run shows the crest and no moment. With only kills (no disarm), the first fallen sword bears it and the moment plays. No heart is lost within two seconds after the moment in an automatic run with waves on.
4. First clear of night 4: the four panels in order, touches do nothing, then character and seal; "again" and "journey" work; second clear: none.
5. A version-8 save loads with everything kept and has seen none of the new things. With `past-crest` blocked the moment is the line alone; with the four panels blocked the dawn is as today; no errors but the blocked requests.
6. The first dawn (night 1) still passes its checks; its length and order unchanged.
7. `npm run check ronin` and `npm run smoke` pass.
