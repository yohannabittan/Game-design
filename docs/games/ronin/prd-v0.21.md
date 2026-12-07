# Ronin v0.21: a memory can be told three ways

Status: locked 2026-12-07 for the designer's second push. The designer, 2026-12-01: "We can have memories that tell two stories." story.md: "The past is one night remembered two ways. Seals of the way of blood brush in one telling, piece by piece; seals of the way of mercy brush in the other. Which story the player ends up holding depends on how they fought."

## What it is

Each of the six memories keeps its panels and gains two more sets of captions: **the blood telling** and **the mercy telling**. The telling the player has today stays as the plain one.

- **Unlocking:** a memory's blood telling opens when the player holds the **blood** seal (or fire) on the night where that memory is kept (stop 1: night 1; stop 2: night 2; stop 3: night 3; stop 4: night 4). Its mercy telling opens when they hold **light** (or void) on that night. (Night 1's number only rises, so the blood telling of "Twenty years ago" opens with blood held on night 2: the one exception, in the table.)
- **Saying so:** at the dawn where such a seal is first earned on a night, after the seal's own business, a notice in the manner of "A MEMORY RETURNS": **ANOTHER TELLING OPENS**, with the memory's name; for each memory at that stop that is already earned. A memory earned later opens with its unlocked tellings already there.
- **On the road:** an earned scroll with more than one telling open carries one small dot under it for each extra telling, red for blood and pale for mercy.
- **Watching:** a tap on the scroll plays the memory as today in the plain telling. While it plays, small seals sit at the bottom of the screen, one for each telling open (earth for plain, blood, light), 44 px targets, the one playing lit; a tap on another starts the memory again from its first panel in that telling. With only the plain telling open, nothing is shown and it plays as today.
- The first showing of a memory is always the plain telling.

## The words (drafts; the designer's to change; one table in the code)

| Panel | Plain (today's) | Blood | Mercy |
| --- | --- | --- | --- |
| `past-master` | TWENTY YEARS AGO. THE FIRST SWORD OF A GREAT HOUSE. | THEY BOWED. YOU HAD EARNED IT IN BLOOD. | THEY BOWED TO THE SWORD, NOT TO YOU. |
| `past-war` | THEN WAR. | WAR ASKED, AND YOU ANSWERED. | WAR TOOK WHAT IT WANTED. |
| `past-assault` | YOU CARRIED IT TO THEIR GATES. | NONE STOOD BEFORE YOU. | YOU WENT FIRST, SO FEWER WOULD FALL. |
| `flashback-1` | A FATHER OFFERED HIS LIFE FOR HIS SON'S. | AN OLD MAN BEGGED. | A FATHER, ASKING AS FATHERS DO. |
| `past-notices` | THE BOY WAS WATCHING. | A WITNESS. A LOOSE END. | A CHILD, SEEING WHAT MEN ARE. |
| `past-death` | (none) | (none) | (none) |
| `past-fallen` | HE KEPT HIS WORD. | ONE DEATH, WHERE YOU WERE OWED TWO. | ENOUGH HAD DIED. |
| `past-insignia` | YOU KEPT YOURS. IT COST YOU YOUR NAME. | EVERYTHING, FOR A STRANGER'S CHILD. | A NAME IS LIGHTER THAN A LIFE. |
| `past-wilderness` | YOU WALKED UNTIL THE ROADS ENDED. | NO ONE FOLLOWED. NOT YET. | THE ROAD ASKED NOTHING OF YOU. |
| `past-road-1`, `past-road-2` (in "Twenty years ago") | (none) | (none) | (none) |
| `past-road-3` | WHERE THE WATER FALLS, YOU STOPPED. | YOU HID. | THE WATER ASKED NOTHING EITHER. |
| `past-road-4` | AND LAID THE SWORD TO REST. | THE SWORD WAITED. IT KNEW. | YOU GAVE THE SWORD ITS REST, AND TOOK YOURS. |
| The forest (`past-road-2`) | YOU CAME THIS WAY ONCE. | YOU RAN THIS WAY ONCE. | THESE TREES LET YOU PASS ONCE. |
| The pass (`past-road-1`) | THE WIND REMEMBERS YOU. | THE COLD NEVER LEFT YOU. | THE WIND CARRIED NOTHING OF YOU BACK. |
| The road down (`past-wilderness`) | THE ROAD BACK IS THE SAME ROAD. | EVERY ROAD LEADS BACK TO THEM. | THE SAME ROAD, AND A DIFFERENT MAN. |
| The crest (`past-crest`, or its line alone) | YOU KNOW THIS CREST. | YOUR OWN HOUSE. YOUR OWN BLADES. | THEY ARE YOURS. THEY ALWAYS WERE. |
| `past-students` | YOUR STUDENTS WANTED THE BOY DEAD. | THEY WERE RIGHT TO WANT IT FINISHED. | THEY WERE YOUNG, AND AFRAID OF WHAT MERCY COSTS. |
| `past-disarm` | YOU TOOK THEIR SWORDS, AND NOT ONE LIFE. | YOU SHAMED THEM BEFORE THE ENEMY. | YOU TOOK ONLY WHAT COULD BE GIVEN BACK. |
| `past-punished` | FOR YOUR MERCY, THEY PAID. | THEY BLED FOR YOUR CONSCIENCE. | THE DEBT IS YOURS, NOT THEIRS. |
| `past-vow` | THEY SWORE TO KILL THEIR MASTER. | YOU TAUGHT THEM THIS. | THEY COME AS STUDENTS STILL. |

## The save

Tellings open follow from the seals held and the memories earned: nothing new is stored, except which "another telling opens" notices have been shown (a list; a new save version if the builder needs one, with `migrate`).

## Scope fence

No new panels or memories; no change to a memory's first showing, to the fight, or to how memories are earned. The title's count stays a count of memories.

## Acceptance

1. `docs/games/ronin/frames-v21/tellings.jpg`: a scroll with dots on the road; a replay with the three small seals, in each telling (the same panel three times); the notice at dawn. At 844x390 and 667x375. `tellings.gif`: a replay switched from plain to blood to mercy, under 3 MB.
2. With no blood or light seal anywhere: memories replay exactly as today, no small seals, no dots.
3. Blood held on night 2 (and "The forest" and "Twenty years ago" earned): both show a red dot; the replay offers earth and blood; a tap on blood restarts in the blood words; back leaves. Light held on night 4: the three memories at stop 4 offer the mercy telling.
4. The notice shows once per telling opened, not again after a reload; a memory earned after its seal opens with the telling already there and no notice.
5. Taps on the small seals never start a night, slide the road or leave the replay; at 667x375 they are clear of the back button and the caption.
6. Your own check file and the `memories`, `road`, `story`, `powers` files pass; `npm run smoke` exits 0 (the landing runs the whole suite).
