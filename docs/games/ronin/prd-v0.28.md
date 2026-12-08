# Ronin v0.28: the past at the reader's pace, and the whole scene kept in its scroll

Status: locked 2026-12-08. From a first-time player's evening with v53 (`playtests/2026-12-08-v53-phone-two-players.md`), through the designer:

> "The seppuku is not explicit in the images so we should explain that a bit more"
> "when she replayed level 1 she wanted to see the whole fetching the sword but all it did was the cutting of the flame very fast"
> "She felt the memory went by too fast"

What is true today (`RULES.md` sections 12, 13, 14): night 1's first won dawn plays the whole scene once (the thirteen panels of the past at 2.6 s each, then he draws the wrapped sword, unwraps it, the long look, the cut through the candle's flame, the sheathe); a touch does nothing. Every later won night 1 shows only the short form, about 3 s. The scroll TWENTY YEARS AGO at the hermitage replays the panels alone, a tap turning each. Night 4's first won dawn shows four panels at 2.8 s each, untouchable. The panel where the father kneels in white (`past-death`) has no words in any telling, and no painting shows the blade in his own hands.

## What changes

1. **A panel of the past waits for its reader.** In night 1's first-dawn scene and in night 4's first-dawn panels, a panel with a caption stays until the player taps, and never less than a short lock after its caption has finished brushing (so a tap meant for the panel before cannot turn two). If nobody taps, it turns by itself after a long hold (a number in `TUNING`, about 7 s): a phone left alone still reaches the end, and nobody who reads slowly loses a line. Panels with no caption that are told as one run (the three of the walk into the wilderness) keep their own short timing and turn together. After a couple of seconds on a waiting panel a small quiet mark breathes in a lower corner, the same on every panel: the only hint that a touch turns it. No words.
2. **The first-dawn scene after the panels** (his face, the sword drawn, unwrapped, the look, the cut, the sheathe) keeps its timing and still cannot be skipped or hurried the first time.
3. **The scroll keeps the whole scene.** A tap on the earned scroll TWENTY YEARS AGO replays everything the first dawn showed: the panels (a tap turns each, as today, and the telling's seals at the foot still choose a telling), and then, in place of ending on the last panel, the present: him kneeling at the rock, the wrapped sword drawn and unwrapped, the look, the cut through the flame, the sheathe, as the first dawn played them. BACK leaves at any moment, and in the replay a tap during the present part ends it (it is a memory looked at again, not the first telling). Nothing is saved or earned by a replay.
4. **The father's death is said** (changed 2026-12-08 23:10 by the designer: "we can change the line to explicitly say he promised his life in exchange for his sons life"). In the plain telling: `flashback-1` reads "A FATHER PROMISED HIS LIFE IN EXCHANGE FOR HIS SON'S." (it was "A FATHER OFFERED HIS LIFE FOR HIS SON'S."); `past-death`, silent until now, reads "HE TOOK IT HIMSELF, BY HIS OWN HAND."; `past-fallen` stays "HE KEPT HIS WORD." `past-death` in the other tellings (drafts, the designer's to change): blood "HE SPARED YOU THE WORK."; mercy "HE CHOSE HIS DEATH, SO THE BOY MIGHT LIVE."
5. Every later won night 1 keeps the short form as it is.

No change to the save. No change to a fight.

## Out of bounds

New paintings; the words of any other caption; the road's three paintings (forest, pass, road down) and the crest's moment; the lesson; the dawn's other notices; sound.

## Open questions, with the simplest answer taken

- The long hold: 7 s. The lock after a caption: 0.5 s. The corner mark appears at 2 s.
- Whether the replay's present part can be hurried: yes, by a tap (the first telling cannot).

## Acceptance (real taps through the input path, literals)

- A fresh save, night 1 won: the scene's first panel is still showing 5 s after its caption finished with no touch; a tap then turns it; a tap during the lock does not turn two; with no touch at all the scene reaches its end and `dawnSeen` is saved and TWENTY YEARS AGO earned (the whole of it takes longer than today's 45 s and less than two minutes).
- The three uncaptioned walk panels turn together without a tap.
- Night 4's first won dawn: each of the four panels waits, turns on a tap, and turns by itself; `dawn4Seen` saved at the end as today.
- `flashback-1` shows its new caption; `past-death` shows its caption in the plain, the blood and the mercy telling (the latter two where the telling is open).
- The scroll: with TWENTY YEARS AGO earned, a tap on it at the hermitage shows the panels and then the present part through to the sheathe; BACK leaves from a panel and from the present part; a tap in the present part ends it; the save is unchanged by any of it; the other five scrolls replay as today.
- A later won night 1 still shows the short form.
- At 844x390 and 667x375, nothing drawn overlaps the corner mark or a caption.
- `dawn-scene`, `verify-v43-dawn`, `story`, `memories`, `tellings`, `tied`, `lesson`, `poem`, `secrets` pass, changed to the new truth where they pinned a panel's timing, and named; `RULES.md` sections 12, 13 and 14 rewritten where they change (`node tools/codemap.mjs ronin --check` passes); `npm run smoke` exits 0 (the landing runs the whole suite).
- A GIF in `docs/games/ronin/frames-v28/`: a panel waiting with its mark, then turned by a tap; and the scroll's replay reaching the cut through the flame.
