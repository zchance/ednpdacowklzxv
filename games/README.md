# Ollie's Playground

Ten early reading and math games for young children: a hub, Sound Hunt, and nine games that share one game loop. Plain HTML/CSS/JS. No build step, no dependencies, no accounts, no network calls of its own. Works offline once the sounds are saved (see "Offline play").

## Players
A fresh device has no players. A grown-up adds one from the "New player" card (behind the grown-up gate): a short name for the profile card and greetings, an optional "say it as" spelling so the device voice says a nickname as a word, pronouns (she / her or he / him, kept for future lines about the player), a picture (a drawn animal or an uploaded photo, shrunk to a small square) and a starting level. The grown-up area can also hold a recording of each name, which Ollie then says in the greeting. Full name, photo and name recordings never leave the device except in its backup file. Nothing about any child is in the source code.

## Run locally
    python -m http.server 8765 --bind 127.0.0.1      # from the folder above games/, then open http://127.0.0.1:8765/games/
Opening index.html straight from disk also works, but the service worker and "install" only run over https or a local address.

While you are changing files, add `?nosw` to the address (`http://127.0.0.1:8765/games/index.html?nosw`). That turns the service worker off for that page and removes one that is already installed, so you always see the files on disk.

## Put it on GitHub Pages (a /games/ folder in an existing Pages repo)
1. Copy the contents of this folder into `games/` in the repo, so `games/index.html` exists.
2. Commit and push. It will be live at `https://<user>.github.io/<repo>/games/`.
3. All paths are relative, so any subfolder works.

The page carries `noindex, nofollow`, which is what keeps it out of search engines on a project site (a `robots.txt` in a project repo is not read by crawlers; only one at the root of the domain is). A public repository is still public: anyone with the address can open it and read its history.

## Install on a tablet
Open the address in Chrome (Android) or Safari (iPad) while online, then "Add to Home screen" / "Install app". The games are playable as soon as the page has loaded once.

## Offline play
`sw.js` keeps two caches:

- a small **shell** cache (`pip-v<N>`: the page, styles, scripts, fonts, icons; about 40 files) that is installed all at once, so an install either finishes or is retried as a whole;
- a separate **sound** cache (`pip-audio-v1`) that survives app updates. The page fills it in the background, a few files at a time, pausing while a round is being played, and it carries on where it left off after a dropped connection or a closed tab.

Grown-up area > "This device" shows how many sounds are saved, has a "Save all sounds for offline play now" button, and shows a warning if the browser's storage is full.

After you change any shell file, bump `VERSION` in `sw.js` (for example `pip-v36`), or installed copies keep showing the old one. New or re-recorded sound files do not need a version bump unless a file keeps its name and changes its contents; in that case bump `AUDIO` as well.

## Recorded audio
`js/audiopack.js` and `js/audiopack-games.js` fill `LG.audioPack` with the recorded clips in `audio/` (one voice throughout). A spoken line is a list of parts, each `{ k: '<clip key>', t: '<the words>' }`.

- When Ollie starts talking after more than 4 seconds of quiet (or for the first line after the page loads), a 0.7 s silent clip (`audio/lead_silence.mp3`) plays first, so a tablet or Bluetooth speaker that is waking up does not clip the first word. Parts inside a sentence are never padded.
- If a key has a clip, the clip plays. If the clip fails to load, the device voice says `t` for that part, once.
- If a key has no clip yet, the device voice says `t`. Lines added after the last recording session use keys that start with `new_`; they are listed with their words in `tools/NEW-CLIPS.md` (and per game in `tools/new-clips/`) so they can be recorded in one batch and added to the pack. All lines listed there so far are recorded.
- The character was called "Pip" until December 2026. The eight lines that said the name were re-recorded as "Ollie" under new keys ending in `_ollie` (`nlr_on_ollie`, `nlr_where_ollie`, `nlr_landed_ollie`, `nlr_win_ollie`, `nlr_how_ollie`, `new_nlr_here_ollie`, `spy_how_ollie`, `sw_how_ollie`), so devices that cached the old clips fetch the new ones. Internal names (CSS classes like `.nlr-pip`, `movePip`, the `pip-v…` cache names and the backup id `pips-playground`) keep the old name on purpose: changing them would break old backups and caches.
- Bare letter sounds (`ph_*`) are never spoken by the device voice, because a synthetic voice says the letter name or adds a vowel.
- "Slower speech" and the first hint play clips at a lower speed.

Stop consonants (`ph_b p t d k g`) were cut from the start of the picture-name clips; a little of the vowel still comes through. When a word is stretched for the child, stop sounds are bounced ("b-b-ball") and continuous sounds are held ("mmm-oon"), never the other way round.

## How every game treats an answer
These rules are the same in all ten games (`js/app.js` for Sound Hunt, `js/kit.js` for the rest).

- **One tap picks.** A corner speaker button says a word without picking it. Where hearing the word would give the answer away, the speaker counts as help.
- **A wrong tap** gets a short spoken reason, and the choices stay locked until it has finished, so tapping through the cards quickly does not work.
- **Hints climb three steps**, from the lightbulb or after a wrong tap: (1) the question again, slowly; (2) a clue that narrows the choice without showing the answer (one wrong choice may be taken away); (3) the answer is shown and named, and the child taps it.
- **Waiting is not a hint.** After a quiet spell the question is repeated, at most four times, with longer waits each time ("More time" doubles them). Hints never start by themselves.
- **A star** is earned only for an answer with no wrong tap and no step-2 or step-3 hint. Every finished question still gets the cheer.
- **A question that had to be shown** (step 3) comes back two questions later, and again in the next round if needed.
- **Three wrong taps on one question** make the next question an easier one.
- **A grown-up is playing along** (a per-player setting): some questions ask the child to say or read the answer out loud, and the grown-up taps the tick ("I heard it") or the round arrow ("try again"). These are the questions that cannot be guessed. With the setting off, every question is answered by tapping.

## Mastery and levels
Each game has five levels (Beginner, Kindergarten, 1st to 3rd Grade) and each level has named skills. A skill is mastered when first-try accuracy is at least 85% (Clock Detective 90%) over at least 20 scored questions on at least 2 different days; all three numbers can be changed under Grown-up area > "Mastery rule".

- A question is **first-try** (right with no wrong tap and no hint), **missed** (a wrong tap came first), or **practice** (right after a hint; counts neither for nor against).
- A question with several wrong taps is one miss, not several.
- Mastering every skill of a level opens the next level of that game. A grown-up can also mark a skill mastered or needing practice, hold a game at a level (up or down), or start a game over; each of these is written to "Level history".

## Warm-up check (placement)
A grown-up can start a short check for one game or for all ten: Grown-up area > "Warm-up check". To the child it is a "warm-up adventure".

- It starts at the level the grown-up picks (the level in use if none is picked). After at least five questions at a level, four right of the last five moves up a level; two wrong of the last three moves down.
- It ends after 25 questions, after 10 minutes, or as soon as the level is clear. For "all games" each game is a separate adventure, with a play button between them.
- Every answer, right or wrong, gets the same friendly line and a star, and the next question follows. There are no hints, and nothing says whether an answer was right.
- She is placed at the highest level where she got at least 80% of at least five questions. Levels below it are marked "shown in a check" (not "mastered") and stay open for practice.
- A check never lowers a level by itself. If it shows a lower level than the one in use, the result has a "Use this level" button for the grown-up.
- Check answers are kept apart from the answer history, so they do not count toward mastery, first-try percentages or mix-ups. Results (date, questions per level and skill, time, what was not right) are in each game's report. A check that is closed early keeps what was answered.
- The check uses only questions that are answered with one tap. Questions that need building, filling a frame or saying something aloud are left out of it.

## Grown-up area
Behind a gate (a multiplication sum, or a passcode once one is set; "Forgot the passcode?" asks three sums in a row and clears it). It shows per-skill progress for every game, the mix-ups to watch, play time, settings per player (sound effects, slower speech, reduced motion, bigger text, more time, a grown-up is playing along, daily play limit), the mastery rule, this device (offline sounds, storage), level history, names, and what is stored.

At the top is one table for all ten games: level, the skill being worked on, skills mastered, first-try percentage, last played, and minutes in the last 7 days, with play time per day and per game underneath. "Download this summary" saves the same as a text file. Each row has a "Report" button for that game: every skill of every level with its state (not started, practicing, mastered, shown in a check, needs review), what is going well, the questions missed most often in plain words, things to try away from the screen, warm-up check results and level changes. The code is in `js/report.js`.

Play time counts only while a game is on screen and someone has touched it in the last 90 seconds. When the daily limit is reached during a round, the round is finished first.

## Backup and restore
Grown-up area > Backup downloads one player's data as a JSON file. "Restore from a backup file" brings a player back from such a file on any device; if that player is already there, it asks before replacing. Two open copies of the app (a tab and the installed app, say) keep each other up to date rather than overwriting each other. If the browser's storage fills up, the oldest answer records are trimmed (the newest 200 per skill are always kept) and the grown-up area says so.

## Sound Hunt
Ollie names a sound; tap the pictures (from 1st Grade, the words) that start with, end with or contain it. From Kindergarten one of the wrong choices is a look-alike sound (b/p, d/t, g/k and so on), which is what shows up under "Mix-ups to watch". Review questions from an earlier skill are credited to that earlier skill.

With "a grown-up is playing along" on, each round has one thing to say instead of tap, after the second hunt. The two kinds take turns. In one, Ollie shows a picture and asks for its first (or last) sound; the grown-up taps the tick or the round arrow. The arrow is a miss and walks the three hint steps: the question again, the word stretched, then Ollie says the sound for her to echo. From 1st Grade she reads a word aloud instead. In the other, a real-world hunt, she finds something nearby that starts with the sound; the tick gives a star, the arrow skips it, and nothing is scored.

<!-- kit-games -->
## Ollie's Adventure Map (js/trail.js, js/aq.js, js/map/)
A wide tile at the top of the hub opens a painted map with seven places. Tapping a place opens its trail of stepping stones; the button at the top goes back to the map. Places that are not built yet are grey and say "coming soon".

- **The math trails** (Little Steps, Math Trail) are described below.
- **Feelings & Friends** (12 steps in three lands, ages 3 to 6): naming six feelings from faces, then from what happened and from body clues; calming down, comforting a friend, asking a grown-up for help; sharing, kind or unkind, saying sorry.
- **Words & Letters, Discover the World, Art & Music, Healthy & Safe**: not built yet.

A trail other than the math ones stands on its own. It has its own game in `js/map/<trail>.js` (played only from the map: no hub tile, not in the warm-up check), made from the two question kinds in `js/aq.js`: *pick* ("Who looks happy?": tap one of two to four pictures) and *scene* (a big picture of what happened, then picture answers with a word under each). Feelings that are fair answers to the same picture (surprised and happy, sad and angry...) are never offered together. Hints, stars and reports work as in every other game.

**Painted pictures.** The map, the lesson cards and every answer picture are paintings in `img/map/<id>.webp` (about 2 MB for the first trail). They are made on the owner's PC: the words for each picture are in `tools/map-art/<trail>.json`, `tools/map-art/render.py` paints them, `tools/map-art/sheet.py` lays them out to be checked by eye (rule QA-3 in `QA_LEDGER.md`: about a third of a first batch fails and is painted again), and `tools/map-art/build.py` shrinks the checked ones into the app. The service worker keeps each picture after it is first shown (cache `pip-img-v1`), like the sound clips. Before a picture is built in, a checker who did not choose it opens it alone at full size and goes down the QA-3 list in `QA_LEDGER.md` (whole bodies, things resting on something, sensible sizes, nameable objects, no scribbles).

### The math trails
Two trails: **Little Steps** (24 steps for Beginner and Kindergarten, in four lands: Counting Corner, Compare Cove, Pattern Pond, Shape Garden) and **Math Trail** (36 weeks of 1st grade, in four lands of nine: Number Meadow, Twenty Woods, Hundred Hills, Clock Tower Town). The suggested pace is 3 to 5 steps a week.

Every step is a short lesson built the same way:
- **The idea first.** The lesson card shows one picture (a ten frame, a number bond, a bar model, a number line, a clock...) and Ollie explains the idea in one or two sentences.
- **Objects, then pictures, then numbers.** Two to four short rounds follow, always in that order: things to count and move (Snack Shop, Make Ten counters), then pictures of the same idea (ten frames, number bonds, bar models, graphs), then the plain numbers (numerals, the number line). Each round is an ordinary round of a game, set to that step's skill and length (6 to 12 questions in all), so it counts toward the game's levels and shows in the report.
- **Mastery before moving on.** The step gets 1 to 3 stars from the answers found on the first try (80% or more: 3, 50% or more: 2). The next stone opens at 2 stars; with 1 star Ollie asks to practise the step again. Review steps close every land. A grown-up can open every stone, or start a trail over, in the grown-up area.

## Number Nook (js/games/nn.js)
The trail's own game, for the skills no other game covers; it has no hub tile. Beginner: find a numeral. Kindergarten: number words (one to ten); "still the same" (two rows, one spread out: which has more, or are they the same?). 1st grade: measuring with cubes and with a centimeter ruler, picture graphs (how many, most, fewest, how many more), comparing numbers to 100, and bar models drawn to scale (two parts and the whole, a missing part, how many more).

## The other games (js/kit.js)
Each game is one file in `js/games/` (plus its own stylesheet in `css/`) that plugs into `js/kit.js`, which runs the shared loop described above. A round is 5 to 8 questions depending on the game and ends on the shared sticker celebration. Answers are logged per game and per skill. Extra art is in `js/art-more.js` and `js/art-spec.js`.

The mascot is Ollie the owl (`mascot()` in `js/art.js`). The voice, captions and app title call the character Ollie too.

- **Rhyme Time.** Beginner: Ollie says a word and shows its picture; tap the one of three pictures that rhymes (two when the game eases off), and at most two questions in six are "Do they rhyme?" with thumbs up or down. Nothing is printed. Kindergarten: pick the rhyme from three pictures or tap the odd one out; word families start with -an -en -un and the others open as answers come right first try. 1st to 3rd: printed word families, rhyme chains, rhymes that are spelled differently, look-alike yes/no, finish the poem. With a grown-up: two questions in six become "Say a word that rhymes with cat" (made-up words count at Beginner and Kindergarten).
- **Word Builder.** Ollie says a word and the child changes one tile to make it. The word to make is never printed; she sees the start word and, where there is one, a picture. Beginner: change the first letter of a picture word (the place is already chosen). Kindergarten: first, last or middle sound; she picks the place, then the tile. 1st: digraphs, silent e, and free build. 2nd: vowel teams, r-vowels, endings. 3rd: prefixes, suffixes (with a meaning question), compounds, homophones. A wrong tile shows the word she made beside the picture she was asked for. With a grown-up she is sometimes asked to read aloud the word she just built. Older Beginner records are relabelled to the Beginner skill (`wb:bfirst`) the first time the game loads.
- **Sight Word Hopscotch.** Beginner: a 6-square board of the ten first words; first matching (hop to the word that looks the same, with me/my/we side by side), then Ollie says a word and she hops on it. Kindergarten: 8 squares, pre-primer then primer words, most frequent first, at most three new words a board. 1st to 3rd: grade words, phrases, sentences, and at 3rd the same sentence ending in . ? or !. Squares are asked in random order with no numbers; hopped squares stay in play, so three un-hopped squares always remain. Word squares have no speaker buttons on purpose (reading is the skill). With a grown-up, about one question in three shows the square big for her to read aloud.
- **Silly Sentences.** Beginner: Ollie reads "The pig is on the bed." and she taps the matching picture out of three (first the pictures differ in the animal, then in the place). Kindergarten: she reads a 4 to 5 word sentence herself and taps one of four pictures; Ollie reads it only if she asks for help or taps wrong. 1st: big/little, "Is the...?" questions, who/where answered from the sentence alone. 2nd: time and weather openers, two/three plurals, exclamations. 3rd: sentences joined with and/but, first/then order, the missing word. With a grown-up (Kindergarten and up), about one question in three asks her to read the sentence aloud. **Card piles:** about once a round (never the first question, never in a warm-up check) she makes her own silly sentence. She taps one picture card from each pile (Who, Did What, Where) or presses the spinner, then the green check. The sentence appears with a moving picture, Ollie reads it word by word, and a heart saves it to "my sentences" (up to 12, on this device). Then one picture question about her sentence is scored like any other; choosing cards is never right or wrong. Beginner: cards are pictures with speakers and no words. Kindergarten: cards also show their word, and with a grown-up she reads her sentence aloud first. 1st: on, in, under and next to. 2nd: extra Describing Word and When piles. Piles come on the who / where / when skills only (so not on every Kindergarten round, and not at 3rd). A picture of "in" shows the animal inside the box, cup, can or net, between its back and its front.
- **Snack Shop Counting.** Beginner: a customer orders 2 to 5 (then up to 10) snacks; tap snacks into a five- or ten-frame bag, then the green check. "Fix the bag": the bag arrives one or two off (or already right) and she adds or takes out until it matches. Also who has more or fewer, and matching a numeral to a plate (0 to 5, with an empty plate for zero). Kindergarten: orders to 20 in two ten-frames, add and take away within 10, "is the bag right?", who has more / fewer / the same, how many are hiding, numerals and ten-frames 0 to 10. After ten first-try answers on a counting skill the running number and voice count stop unless a hint is used. Older levels: coins, paying, sharing.
- **Number Line Race.** Every round is a race: a lane at the top shows Ollie one step nearer the flag for each finished question. Beginner: Ollie stands on a 0 to 10 stone path and a dot die shows how far to go; tap the next stone for each hop (counted aloud), then the green check where Ollie should stop; tapping the landing stone straight away also counts. Later: what comes after or before a number, and which number is hiding. Kindergarten: the same hopping with plus and minus within 10, counting on and back between 10 and 20, before/after/between to 20, first-second-third-last with five animals in a line, counting by tens to 100, which of two numbers is more. 1st: facts within 20, bridging through 10, tens and ones to 100. 2nd: two-digit jumps, skip counting, even or odd, hundreds to 1,000. 3rd: equal jumps (multiply, divide), rounding, fractions on a number line.
- **Make Ten.** Beginner: a five-frame with some red counters; tap the empty boxes to add blue ones, then the green check, and Ollie says "three and two make five" while the number bond fills in. Or a hand with some fingers up: tap the rest up, then pick the number. Also dots at a glance, a face-up pair match for 5, the same on a ten-frame, and "how many are hiding?" (five dots, some under a cup). Zero is included. Kindergarten: fill a ten-frame for every pair that makes 10, pair match for 10, show a number as two parts two ways, teen numbers as ten and some more, "how many are hiding?" with ten. 1st to 3rd: an equation with one blank; fact families show a number bond with the asked-for number empty. About one fact-family question in three is a house (1st "Fact families", 2nd "Quick recall within 20" and "Make 100 with tens", 3rd multiplication and division families): three numbers sit in the roof (3, 7, 10), inside are four facts with one empty box each, and she taps a number tile to fill one box at a time. A double (4, 4, 8) has two facts. A house counts as one question, first-try only if every box was filled right with no hint. At 3rd Grade the house holds an array of dots (3 rows of 4 for 3, 4, 12), other multiplication questions show an array beside the equation, and division facts show equal groups (rings of dots); the second hint lights up the rows or rings.
- **Clock Detective.** A detective case to find a missing cookie. Beginner (no clock times): which picture happens in the morning, afternoon, evening or night; when does this happen (never an arguable one); put three daily events in order; find a number on a clock face. Kindergarten (o'clock only): hear a clue and pick the clock, read a clock and pick the digital time, earlier or later, one hour before or after, and set the clock by tapping numbers to move the short hand, then the green check. 1st: o'clock and half past ("half past four" and "four thirty"). 2nd: five-minute times, a.m./p.m., quarter past and to. 3rd: to the minute, elapsed time. Clock speakers count as a hint. The mastery bar for this game is 90%.
- **Shape Spy.** Beginner: name and match circles, squares, triangles and rectangles; find all of one shape in a scene; finish a pattern (AB, then AAB/ABB); pick the one that does not belong, or tap all the shapes with corners; bigger/smaller, longer/shorter, taller/shorter, and the biggest, smallest or middle-sized of three. Kindergarten: name flat shapes in any turn and size, tell solid from flat, count sides and corners by tapping, continue ABC and AABB patterns or tap the one that does not fit, and tap the shape that is above, below, next to, inside or between. 1st and up: attributes, composing shapes, fractions of shapes. A square is never offered as a wrong answer for "rectangle".
<!-- /kit-games -->

## Tests
`tools/` holds checks that run in Node with no browser and nothing to install:

    node tools/t-shared.js        # the shared rules: mastery, stars, hints, backup, storage
    node tools/t-<game>.js        # one per game: rt wb sw ss snk nlr mt cd spy
    node tools/t-check.js         # the warm-up check, the reports, Sound Hunt with a grown-up
    node tools/t-upgrade.js       # older saved data still loads

`tools/harness.js` loads the real scripts in the order `index.html` does, against a stand-in page.

## Data and privacy
Everything is stored in this browser only (localStorage key `lg.v1`): short name, optional full name, how to say it, pronouns, the picture or photo, any name recordings, levels, stars, stickers, settings, one record per answer (game, skill, right or wrong, hints, the date), minutes played per day and per game, warm-up check results (the newest 30 per player). No location, no recordings of the child's voice, and no accounts; nothing is sent anywhere. Deleting a player removes everything stored about that player. A link that leaves the games can be put behind the grown-up gate under "Whole app".

## Licenses
All art is original inline SVG made for this project (`js/art.js`, `js/art-more.js`, `js/art-spec.js`). Sound effects are synthesized in code. The font is a subset of Andika (SIL Open Font License 1.1), renamed "Kid Reader"; see `fonts/OFL-NOTICE.txt`.
