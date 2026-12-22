# Ronin v0.44: the friends' kit: a way to tell us, an about scroll, a home-screen icon

Status: locked 2026-12-22. Built from `ronin-v71`. The designer, after playing v71: "The rest is good enough to publish to friends, with maybe a bit of social features so we can gather feedback"; "we should consider having the lesson be renamed tutorial and also having an info piece about the project and a how to add it as a mobile app using the iPhone add web app to desktop for offline play"; "for feedback we should consider multiple levels of detail like stars, what was the delighter, multi choice, text inbox is the highest cost"; "the qualitative multiple choice feedback should still be clearer"; of the icon, "I think I like sword the best maybe red on white".

The look and the flow were sketched and touched first: `docs/games/ronin/sketches/friends-kit.html` (stills in `sketches/friends-kit/`, the flow in `friends-kit.gif`). The build follows that sketch; where this page and the sketch disagree, this page wins. Every word a friend reads is a draft of the designer's to change, kept in one block of data.

No night, no stroke, no number and no power changes. This is the first build a newcomer meets, so a verifier checks it.

## What the player gets

1. **ABOUT, on the title.** One small button beside Sound and Flashes opens a wide hanging scroll (the turn card's paper, rods, cord and brush, `turnCard`), with three parts:
   - what this is, three brushed lines: "RONIN IS STILL BEING MADE." / "SEVEN NIGHTS. ONE BLADE. ONE THUMB." / "YOU ARE AMONG THE FIRST TO PLAY IT.";
   - **KEEP IT ON YOUR PHONE:** three brushed steps with their small pictures (the share mark, a plus in a square, a home screen with one red square): "TAP SHARE", "ADD TO HOME SCREEN", "OPEN RONIN FROM ITS ICON", and under them "IT PLAYS WITHOUT A CONNECTION." This part is not drawn when the game is already running from the home screen (`navigator.standalone`, or the `standalone` display mode); the first part then takes the room;
   - **TELL US**, a button into the feedback card.
   A way back (a tap on "back", top left) returns to the title. A tap on the scroll's paper is not "tap to begin".
2. **The feedback card,** the same scroll, in levels, each of which can be the last:
   - **One touch:** "HOW WAS IT?" and five brushed stars that fill red up to the one touched. About 0.3 s later: THANK YOU, with SEND IT, TELL US MORE and a small "done".
   - **Three plain questions, one to a screen,** each with "1 OF 3" dots, NEXT and a small "skip":
     1. "WHAT DID YOU ENJOY MOST?" (pick up to three; a fourth drops the oldest): CUTTING THEM DOWN, DISARMING THEM, SLOWING TIME, THE POWERS, THE BOSS DUEL, THE STORY, HOW IT LOOKS, HOW IT SOUNDS, each chip with its small brushed picture;
     2. "WHAT SPOILED IT?" (pick any, or NOTHING; NOTHING clears the others and any other clears NOTHING): TOO HARD, TOO EASY, I DIDN'T KNOW WHAT TO DO, MY CUTS DIDN'T LAND, IT GOT REPETITIVE, SOMETHING BROKE, NOTHING;
     3. "WOULD YOU PLAY IT AGAIN?" YES, MAYBE, NO: one touch moves on.
   - **Then SEND IT,** with one line under it: "ADD A WORD OF YOUR OWN IN THE MESSAGE." and a small "done".
   - **The end:** THANK YOU, "WE READ EVERY ONE.", the red seal; a touch returns to where the card was opened from.
   A chosen chip is red; every chip, star and button is a 44 px target or more at 667x375, 844x390 and 874x402.
3. **SEND IT opens the phone's own share sheet** with the answers as a short plain message, so the friend sends it to whoever gave them the game, in whatever app they use, and can type their own words above it there. No address is in the game and nothing leaves the phone unless the friend sends it. The message, a line each: `Ronin <build> (<channel>), <width>x<height>`; the stars as a number of five; "enjoyed: ..."; "spoiled it: ..."; "again: ..."; the nights that hold a seal and their deepest seals; the last night played (its number, level, fallen, sent home, seconds). A line with no answer is left out. Where the phone has no share sheet, the engine's copy panel (the one EXPORT uses) opens with the same text.
4. **The card offers itself once after a won night:** a short strip of the scroll at the foot of the dawn, once the dawn's buttons are up: "HOW WAS IT?", the five stars small, and "not now". A star opens the card at THANK YOU with that many stars. It is offered at the first won dawn of a save that has never answered, and again at most once more (after a later won night) if "not now" was touched; after an answer or a second "not now" it never offers itself again. It never covers the dawn's character, its seal, AGAIN or JOURNEY, and is not shown after a lost night, in the duel, or in the lesson.
5. **The road's button reads "tutorial"** where it read "lesson". Nothing else about the lesson changes; the documents go on calling it the lesson.
6. **The home-screen icon is the SWORD seal, red on warm paper** (`docs/art/final/ronin/icon-sword-1024.png`; the orchestrator makes `icons/icon-180.png`, `icon-192.png` and `icon-512.png` from it at landing: the builder leaves `games/ronin/icons/` alone).

## How it is built

- **The engine (ADR-0006's rule: in `skeleton/src/engine.js` with a short ADR, then copied to Ronin's `engine.js`):** `E.share(text)`: called inside a tap's own event, it calls `navigator.share({ text })` when the browser has it and falls back to the copy panel when it has not or when the call is refused for any reason but the friend closing the sheet. It reports back (shared, closed, copied) so the game can end on THANK YOU only when something was sent or copied. Nothing else in the engine changes.
- **Everything on the canvas** (hard rule 4): the scrolls, the stars, the chips. No text field: the friend's own words are typed in the message.
- **The words in one block** (`FRIENDS`, plain data near `STORY`): every line, question, chip and button label, and each chip's picture by name.
- **Numbers in `TUNING`** (`T.friends`): the scroll's size and place, chip and star sizes, the star wait (0.3 s), the strip's size and place, how many times the strip may offer itself (2).
- **The save:** what was answered and whether the strip may still offer itself is kept through `E.save` (stars, the three answers, times refused, answered or not). The save's shape changes, so `saveVersion` goes to 14 with a `migrate` that gives an older save the empty answers; a version-13 save loads with everything it had.
- **Scenes:** the about scroll and the card are their own small scene or a layer of the title and the dawn, whichever is less code; while either is up, nothing beneath takes a touch, and the turn-your-phone card still covers everything when the phone is upright.
- **The scroll sways and its strokes are laid as the turn card's are** only if it costs nothing in clarity; a still scroll is fine. The stars and the steps' small pictures are brushed with `tcBrush`.

## Not in this build

- No form, no server, nothing sent by the game itself (a later step if the designer wants answers to arrive without a message being sent).
- No sharing of a dawn's picture, no challenge links.
- No change to the title's "tap to begin", the lesson's steps, any night or the duel.

## Acceptance (real taps through the input path, literals; at 874x402, 844x390 and 667x375)

1. On the title, a tap on ABOUT opens the scroll; "back" returns; a tap on the scroll's paper does not begin the game; Sound and Flashes still work.
2. With the game running from the home screen (faked `navigator.standalone` or display mode), the about scroll draws no KEEP IT ON YOUR PHONE part; in a browser tab it does.
3. TELL US opens the card at the stars; a touch on the fourth star fills four and, after the wait, THANK YOU shows.
4. Question 1: a fourth chip drops the first chosen. Question 2: NOTHING clears the others, and another chip clears NOTHING. Question 3: one touch moves on. "skip" on each leaves that answer empty.
5. SEND IT calls the share sheet once with a message that holds the build, the stars and exactly the answers given, and no line for an answer not given (the check replaces `navigator.share` and reads the text); with no share sheet the copy panel opens with the same text; a closed sheet leaves the card where it was.
6. After a won night on a save that has never answered, the strip shows once the dawn's buttons are up, covers none of the character, the seal, AGAIN and JOURNEY, and AGAIN and JOURNEY still work under a second finger as v0.43 left them. "not now" twice (two won nights) and it is never offered again; after an answer it is never offered again; never after a lost night, in the duel or the lesson.
7. The road's button reads "tutorial" and opens the lesson as before.
8. A version-13 save (every night sealed, memories earned, weapons, tune) loads into version 14 with everything it had and the empty answers; a fresh save boots to the lesson as before. The release channel's save (`game:ronin.release`) behaves the same.
9. Held upright with the about scroll or the card open: the turn-your-phone card covers it, and turning back shows the scroll where it was.
10. `engine.js` equals `skeleton/src/engine.js`; the ADR is in `docs/adr/` and its index. `RULES.md` (sections 2, 13, 16 and 17) and `CODEMAP.md` are updated; RULES section 16 still says the theatre's switch is "on as shipped": it ships off (0), correct it.
11. Stills of the about scroll (in a tab and from the home screen), each level of the card and the dawn's strip at 874x402, the about scroll and question 1 at 667x375, and one GIF of the flow, in `docs/games/ronin/frames-v44/`.

## v0.44.3: after the designer's first use on the phone (2026-12-22)

The designer, with two screenshots of `ronin-v72` on their phone (the card after the stars, and the about scroll as it shows from the home screen): "The text can be improved and it should go to tell more straight away after you click stars I think with a way to send it at any point."

1. **A star goes straight to the first question.** The screen between them (NOW SEND IT TO US, with SEND IT, TELL US MORE FIRST and done) is gone. From the title's TELL US: the stars, then about 0.3 s later question 1. From the dawn's card: a star opens the card at question 1 with those stars given.
2. **SEND IT is on every screen after the stars:** on each of the three questions, beside NEXT, and it sends what has been given so far (the stars alone, if nothing else). The five stars stay visible, small, on each question's screen, so the friend sees what they gave and can change it with a touch.
3. **The last screen** (after question 3, or after "skip" on it) keeps SEND IT as its one large button, the line about adding a word, and a small "done". THANK YOU and its line come only after something was shared or copied, as today.
4. **The words** (drafts; the designer picks, from stills):
   - the about scroll's three lines become, in the game's own voice: "TWENTY YEARS AGO HE LAID DOWN THE SWORD." / "TONIGHT THEY HAVE FOUND HIM." / "SEVEN NIGHTS. ONE BLADE. ONE THUMB.", and under them, smaller: "RONIN IS STILL BEING MADE, AND YOU ARE AMONG THE FIRST TO PLAY IT.";
   - TELL US becomes "TELL US HOW IT WAS";
   - the last screen's heading: "SEND IT TO US"; its line: "IT OPENS A MESSAGE. ADD A WORD OF YOUR OWN IF YOU LIKE.";
   - question 3's hint "ONE TOUCH" is dropped.
5. Nothing else changes: the offer's place and count, the message's lines, the save (version 14, same shape).

Acceptance: a star from the title's card and from the dawn's card both reach question 1 with the stars given and shown; SEND IT on question 1 with nothing chosen sends the build line, the stars and the seals and last-night lines only; SEND IT on question 2 sends what question 1 held; a touch on a small star on a question's screen changes the stars and stays on that question; NEXT, skip, back, the fourth-pick rule and NOTHING are as before; every target is 44 px or more and nothing overlaps at 874x402 with a notch (insets 62/62/20), 844x390 (47/47/21), 667x375 and 874x340; stills of the stars, each question, the last screen, THANK YOU and the about scroll (in a tab and from the home screen) in `docs/games/ronin/frames-v44/`.
