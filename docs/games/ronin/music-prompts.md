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

Later, when they are built: the city gate, the theatre, the staircase, the palace hall, and a duel theme for a student.

## Before a track goes in the game

- **Rights.** The repository and the game are public. Check that the plan the track was made on allows using it in a published game (generators' free plans are often for personal use only), and keep a note of which plan and date beside the file.
- **Form.** Any download works (MP3 or WAV). It will be trimmed to a loop of about a minute, levelled quieter than the sword sounds, and saved small (about 0.5 to 1 MB a track), because the game must still load and play offline.
- **Wiring.** The engine today only makes its sounds itself (short beeps and noise); it cannot play a file. Playing music is an engine change (an ADR, then a small build): about an hour, once the first track exists. The mute button must silence it, and it must not start before the player's first touch (phones forbid it).
