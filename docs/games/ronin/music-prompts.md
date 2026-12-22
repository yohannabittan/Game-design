# Ronin: music prompts (for the designer to generate; 2026-12-08)

The designer: "One thing I'm thinking would be cool is if we make a prompt for suno and make some music for the game one per stage background music".

Each prompt is a style description for a music generator's "style" box, kept under about 200 characters. Turn **instrumental** on (no lyrics, no voices). No artist or track names in any prompt: describe instruments and mood only. A night lasts sixty seconds and is played many times, so ask for nothing that tires the ear: no big melody hook, no long intro. A track of one to two minutes is plenty; it will be trimmed and looped.

| Where | Its feeling | Prompt |
| --- | --- | --- |
| The title and the road | a long way walked alone | `Solo shakuhachi over sparse koto, very slow, wide and lonely, mountain air, long silences, no drums, ink-wash calm, cinematic, instrumental` |
| Night 1, the hermitage (月, moon) | a man who does not want to fight | `Sparse koto and breathy shakuhachi, distant slow taiko heartbeat, restrained tension, moonlit stillness about to break, minimal, instrumental, 80 bpm` |
| Night 2, the forest (嵐, storm) | they come from everywhere | `Driving taiko ensemble with fast shamisen, urgent and relentless, storm in a bamboo forest, rising intensity, sharp accents, instrumental, 140 bpm` |
| Night 3, the pass (影, shadow) | something unseen is close | `Low biwa and dark bowed drones, cold wind, sparse wooden clappers, stalking tension, sudden deep taiko hits, snow mountain pass at night, instrumental, 100 bpm` |
| Night 4, the road down (道, the way) | his own students, a village asleep below | `Mournful shamisen melody over steady marching taiko, bamboo flute, sorrow and resolve, walking down toward lantern light, instrumental, 110 bpm` |
| Dawn, a night won | relief, and what it cost | `Single koto, slow rising phrase, soft strings swelling underneath, quiet relief and grief, first light after a long night, instrumental, 60 bpm` |
| Dawn, a night lost (under the death poem) | an ending accepted | `One shakuhachi, long fading notes, a single low bell, stillness, acceptance, very sparse, instrumental` |

**Added 2026-12-22, now that the gate, the theatre, the palace and the first duel are built** (the designer: "I would also be interested to look into using suno music for our game"):

| Where | Its feeling | Prompt |
| --- | --- | --- |
| Night 5, the city gate (門) | a wall that will not open for him | `Heavy slow taiko like a great door, low conch horn calls, tense shamisen ostinato, torches on stone walls, mounting siege, instrumental, 96 bpm` |
| Night 7, the theatre (座) | shadows behind paper, a play going on without him | `Sharp hand drums and a thin high bamboo flute, wooden clappers, long eerie pauses, ceremonial and stylised, shadows behind paper screens, no voices, instrumental, 90 bpm` |
| Night 6, the palace (殿) | cold splendour, an empty great hall | `Slow reed-organ chord clusters and a keening double-reed pipe over deep taiko, court music gone cold, dread and grandeur, vast empty hall, instrumental, 70 bpm` |
| A student's duel | two swordsmen who know each other's every move | `Solo shamisen, fast percussive strikes against one taiko, tense silences then sudden bursts, two swordsmen circling, raw and close, instrumental, 120 bpm` |

Later, when it is built: the staircase.

## Before a track goes in the game

- **Rights, as read on 2026-12-22 (check the generator's own terms page on the day; they changed during 2026):** a track made on the free plan is for personal use only and stays the generator's, and subscribing afterwards does not change that; a track made while on a paid plan carries commercial use rights, which are kept after the subscription ends, and newer terms tie those rights to tracks actually downloaded within the plan's monthly allowance. So: subscribe first, generate, download each keeper, and note the plan and the date beside the file. The repository and the game are public. Check that the plan the track was made on allows using it in a published game (generators' free plans are often for personal use only), and keep a note of which plan and date beside the file.
- **Form.** Any download works (MP3 or WAV). It will be trimmed to a loop of about a minute, levelled quieter than the sword sounds, and saved small (about 0.5 to 1 MB a track), because the game must still load and play offline.
- **Wiring.** The engine today only makes its sounds itself (short beeps and noise); it cannot play a file. Playing music is an engine change (an ADR, then a small build): about an hour, once the first track exists. The mute button must silence it, and it must not start before the player's first touch (phones forbid it).
