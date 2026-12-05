# Pip's Playground — prototype (hub + Sound Hunt)

Plain HTML/CSS/JS. No build step, no dependencies, no network calls. Works offline after the first visit.


## Preset player
The first launch creates a player with short name **EV** (shown on the profile card and in greetings such as “Hi EV!”). The full name **Evelyn** is stored only on this device and can be edited in the grown-up area. You can still add other players.
## Run locally
    cd prototype
    python -m http.server 8765      # then open http://localhost:8765/
(Opening index.html directly also works, but the service worker and "install" only run over http(s) or localhost.)

## Put it on GitHub Pages (a /games/ folder in an existing Pages repo)
1. Copy the contents of this folder into `games/` in the repo, so `games/index.html` exists.
2. Commit and push. It will be live at `https://<user>.github.io/<repo>/games/`.
3. All paths are relative, so any subfolder works.

## Install on an Android tablet
Open the URL in Chrome while online, wait a few seconds, then menu (three dots) > "Add to Home screen" / "Install app". Open it once more from the icon so everything is cached.

## Recorded audio
`js/audiopack.js` fills `LG.audioPack` with the Samara X clips in `audio/`. Almost every spoken line is a Samara clip. The only planned device-TTS use is the player's short name in the hub greeting, which is built as the Samara clip `hi`, then the name, then the Samara clip `pick_a_game`. If an mp3 fails to load, `js/audio.js` logs a warning and may fall back to device TTS for that part only.

Celebration uses the six-sound clips when the round found six sounds, or numberless “You found the sounds…” clips otherwise. The first Sound Hunt round for a new player includes a Pip pointing-hand demo and the `tap_start` / `tap_end` clips.

Stop consonants (`ph_b p t d k g`) were cut from the start of the picture-name clips; they are marked weak because a little of the vowel still comes through. Each picture has one `stretch_*` clip (an initial-style stretch, except `fro-g` for frog), shared by ending-sound hunts.

The full key list is in `spec-hub-and-sound-hunt.md` section 6. If you replace clips, add or change the files in `FILES` in `sw.js` and bump `VERSION`.

## Sound Hunt taps
One tap on a picture picks it right away (the Samara name or stretch plays with the right/wrong feedback). A speaker button on the corner of each card says the word without picking it. Cards press down when tapped; there is no hover-only cue.

<!-- kit-games -->
## More games (js/kit.js)
Each game after Sound Hunt is a small file in `js/games/` that plugs into `js/kit.js`, which runs the shared loop: one tap picks, a corner speaker button replays a word without picking, Pip shows how with a pointing hand on a player's first round of each game, cards pulse and the question replays after a few quiet seconds, and the lightbulb (or a wrong tap) climbs the same 3-step hint ladder as Sound Hunt. A round is 5 questions and ends on the shared sticker celebration. Answers are logged per game (`g` = game id) and Kindergarten opens per game after 85% first-try over 20+ Beginner answers in 2+ sessions (or from the grown-up area). Extra art is in `js/art-more.js`, extra clips are listed in `js/audiopack-games.js`.

- **Rhyme Time** (spec 4.2): three item types. Pick: Pip says a word, tap the rhyming picture (Beginner 2 choices, Kindergarten 3 with one same-first-sound choice). Does it rhyme?: thumbs up or down. Odd one out (Kindergarten): tap the word that does not rhyme. Kindergarten uses 11 CVC word families (-at -an -ig -op -ug -et -en -ox -un -og -ap). Hint 2 says the ending ("It ends with -at") and fades one wrong choice.
- **Shape Spy** (spec 4.10 / 5.5): Beginner (circle, square, triangle, rectangle): name it, same shape, and a park scene where you find all the shapes of one kind. Kindergarten adds hexagon and turned shapes, a real-vs-not-quite shape (gap or curvy side), counting sides and corners by tapping each one, 3D solids (cube, cone, cylinder, sphere) and real objects (box, party hat, can, ball), and flat-vs-solid. Wrong taps say the shape name and a fact.
- **Snack Shop Counting**: an animal customer asks for some snacks; tap snacks into the bag (each one is counted out loud), then tap the green check. Beginner 2 to 5, Kindergarten 3 to 10. Tap a snack in the bag to take it back.
- **Make Ten**: a frame with some counters; tap how many more fill it. Beginner makes 5 (five-frame), Kindergarten makes 10 (ten-frame).
- **Number Line Race**: Pip races along a 0-10 number line to the flag. Beginner: "Hop to 6", tap the number. Kindergarten: "Hop two more", tap where Pip lands.
- **Sight Word Hopscotch**: Pip says a sight word; hop on the square that shows it. Beginner words: I, a, the, see, go, me, my, up. Kindergarten: and, is, can, we, you, like, it, in, look, play, said, here. Word squares have no speaker buttons on purpose (reading is the skill).
- **Word Builder**: build a picture's word from letter tiles. Beginner fills in the first letter; Kindergarten builds all three letters of a CVC word in order. Each tile says its sound; a finished word is blended sound by sound.
- **Clock Detective** (spec 5.4): a detective case to find a missing cookie, closed with a "Case closed!" ending. Beginner (no clock times): which activity happens in the morning, afternoon, evening or night; when does this happen; put three daily events in order (first, next, last); find a number on the clock face. Kindergarten (o'clock only): clue-based pick the clock (sometimes one clock has swapped hands, with a which-hand-is-which hint), set the clock by tapping the number for the short hand (minute hand stays on 12), read an analog clock as digital, earlier or later, one hour before or after. Wrong answers say "Your clock says ..." and repeat the clue.
- **Silly Sentences**: Pip reads a silly sentence; tap the picture that matches it. Beginner uses "on" and "in"; Kindergarten adds "under" and "next to".
<!-- /kit-games -->

## After you change any file
Bump `VERSION` in `sw.js` (e.g. `pip-v3`), or devices will keep showing the cached copy.

## Data and privacy
Everything is stored in this browser only (localStorage key `lg.v1`): nickname, avatar, levels, stars, stickers, settings, per-item results, minutes played per day. No names, photos, location, recordings or accounts; nothing is sent anywhere. Parent area > Backup downloads a JSON copy; deleting a player removes all of their data.

## Licenses
All art is original inline SVG made for this project (js/art.js). Sound effects are synthesized in code. The font is a subset of Andika (SIL Open Font License 1.1), renamed "Kid Reader"; see `fonts/OFL-NOTICE.txt`.
