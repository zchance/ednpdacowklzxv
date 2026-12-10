# Ollie's Playground: Handoff

**Last updated:** 2026-12-09 · **Live version:** `pip-v49` (see `git log` for HEAD)

**Purpose:** the one document to read to resume this project cold.

**Maintenance rule:** update the snapshot sections and the date whenever the state changes or a batch of work ends. APPEND a row to the decision ledger the moment a durable decision is made. Ledger rows are never edited or deleted; to reverse one, add a new row that names the old one.

**This repo is public.** Nothing in it (code, commits, docs, this file) may contain the child's name or any other personal detail.

## 1. What this is (30-second version)

Ten learning games for one young child (reading and early math, levels Beginner, Kindergarten, 1st, 2nd, 3rd). It is a plain HTML / CSS / JS app with no build step, it works offline once installed on a tablet, and all progress stays on the device. The child it is built for tends to guess at words and has trouble with stop consonants, so the games are built to make guessing unrewarding and to have her say sounds and words aloud to a grown-up.

- Play it: `https://zchance.github.io/ednpdacowklzxv/games/`
- Everything about how the games behave: `games/README.md`

## 2. Current status

**Live and working (deployed 2026-12-07, commit `7be69c6`):**
- All ten games, with the shared hint ladder, star and mastery rules.
- Silly Sentences card piles (Who / Did What / Where), saved favourite sentences.
- Make Ten fact-family house, arrays and equal groups.
- Warm-up check (placement) across games, per-game reports and a downloadable summary in the grown-up area.
- Sound Hunt step where a grown-up confirms a spoken answer (off unless switched on).
- Pictures of "in" show the animal inside the box, cup, can or net (QA-1).

**Open, in the order they matter:**
1. **All spoken lines are recorded.** The 110 lines added in December (listed in `tools/NEW-CLIPS.md`) were recorded on 2026-12-07 and are in `games/js/audiopack-games.js` (see D17). Lines added later use the device voice until recorded the same way.
2. **QA-1 has not been confirmed by the owner** on the tablet yet. If the "in" pictures are accepted, record that as the baseline in `QA_LEDGER.md`.
3. **The character is Ollie everywhere** (D20): voice, captions, app title. Nothing open.
4. **Card piles do not appear on every round** (D9). Kindergarten rounds on other skills, and all of 3rd grade, have none.
5. **Not built, not requested:** test-out challenges and the hundred chart from the requirements spec (D12).
6. **Smaller gaps:** the report tips ("To try away from the screen") are skill-specific for every Beginner and Kindergarten skill, but 1st to 3rd grade skills still fall back to one tip per game (92 skills). Answer cards still hold their speaker button inside the card (a screen-reader issue only; near misses are handled, D19).
7. **Ollie's Adventure Map (D21 to D28).** The hub tile opens a painted map with eight places, and all eight trails are built and stand alone (none plays rounds of the older games): Little Steps (24 weeks, `games/js/map/ls.js`), Math Trail (36 weeks, `mt.js`), Words & Letters, Discover the World, Feelings & Friends, Art & Music, Healthy & Safe (24 weeks each), and Math Trail 2 for 2nd grade (36 weeks, `mt2.js`, D33). Every step is a week of five days (D28, QA-4): 2-3 activities and 10-14 questions a day, and days 4-5 bring back earlier weeks. A day ends with "Day N done!", its stars and five day dots. Deployed. Checked on screen on 2026-12-09: a sample of question types of every trail, one full day played through twice, and the new hands-on forms. **Not checked on the tablet by the owner yet.** Known soft spots: the painted thing in the Little Steps "where is it" cards is still small; the drawn clay card is flat next to painted cards; three recordings the speech check still flags are worth a listen ("You finished", "You learned", and the week 16 Words lesson "Sh, ch and th").
8. **Pinch-zoom** stays blocked (`user-scalable=no`): the owner said on 2026-12-08 that this is fine. Closed.

**Repo state:** everything on `fixes/review-2026-12` is committed and pushed to `main` (pushing `main` publishes). All 798 new trail lines are recorded (`node tools/map-clips.js` reports 0 not recorded); every trail picture is painted and passed QA-3.

## 3. Decision ledger (append-only)

| # | Decision | Why | Date |
|---|---|---|---|
| D1 | **No build step, no server, no accounts.** Plain files, offline through a service worker, progress in the browser's local storage only. | Must run from a static host and a tablet with no network; nothing about the child leaves the device. | before 2026-12 |
| D2 | **The repo is public, so the child's name never goes in it.** The full review that quotes her name is kept outside the repo. | The name was found in the repo during the review; older history still has it. | 2026-12-07 |
| D3 | **Fix order from the review: privacy, then the seven bugs, then guess-proofing the shared hint and star logic, then a parent-confirmed mode, then the missing math strands.** | Owner's choice of order. | 2026-12-07 |
| D4 | **One set of answer rules for every game:** a 3-step hint ladder; a star only with no wrong tap and at most the first hint; mastery = 85% first-try over at least 20 scored answers on at least 2 days. Every game reports through `api.right` / `api.wrong`. | A child who guesses must not collect stars or level up by tapping until something works. | 2026-12-07 |
| D5 | **The mascot drawing is Ollie the owl.** Voice, captions and title still say "Pip"; renaming is the owner's open call. | Owner asked for the owl; seven recorded lines say the old name, so a rename costs a re-record. | 2026-12-07 |
| D6 | **Pushing `main` publishes the site, so every deploy needs the owner's explicit go-ahead.** An earlier go-ahead does not cover a later batch. | The live site is what the child plays. | 2026-12-07 |
| D7 | **New spoken lines get keys `new_<game>_<name>` and use the device voice until recorded.** Recording is done in the original voice through the owner's Artlist connector; the text and the credit cost are shown and approved before anything is generated. | Keeps the games playable before recording, and credits are the owner's to spend. | 2026-12-07 |
| D8 | **The warm-up check suggests a level; it never lowers one by itself.** A grown-up applies it with "Use this level". Card piles and the fact-family house are not used inside a check. | A bad day or a guessing run must not undo progress; the check should measure, not teach. Limits are in `CHK` in `games/js/kit.js`. | 2026-12-07 |
| D9 | **Card piles appear only on the who / where / when skills.** Choosing cards is never scored; one picture question about the built sentence is. The shared kit was not changed to swap in another skill for a round. | The other skills cannot be honestly tested by a "who, where or which picture" question. | 2026-12-07 |
| D10 | **The Sound Hunt grown-up step is opt-in** and comes after the second hunt; the grown-up taps whether she said it right. | Speech is the weak spot, and only a person can judge it. | 2026-12-07 |
| D11 | **"In" is drawn in two layers (back of the thing, the animal, front of the thing); a box an animal stands "on" is drawn shut.** Detail and checks in `QA_LEDGER.md` (QA-1). | Owner reported that "in the box" pictures showed the animal behind the box. A picture must match the word being taught. | 2026-12-07 |
| D12 | ~~**Test-out challenges and the hundred chart were left out.**~~ Superseded by D37 and D38. | Not asked for in the 2026-12-07 batch; candidates for a later one. | 2026-12-07 |
| D13 | **Corrections go in `QA_LEDGER.md`; proof goes in `tools/qa-evidence/`; this handoff sits at the repo root.** | The working copy is a sparse clone that only holds `games/`, `tools/` and root files. | 2026-12-07 |
| D14 | **On-screen checks are done by the main session, not by helper agents.** Helpers write code and run the Node tests. | The owner declined browser use by helper agents. | 2026-12-07 |
| D15 | **Player setup collects a name, an optional "say it as" spelling, a picture (drawn animal or uploaded photo) and pronouns (she / her or he / him).** They / them is used only for plural, never for one player. Pronouns are stored now for future use; with none set, the name is used instead. | Owner's request; the voice can then talk about the child naturally, and the device voice can say a nickname as a word. | 2026-12-07 |
| D16 | **Name recordings and photos live only on the device (and in its backups), added in the grown-up area; they are never in the repo or on the website.** The names of the owner's child are recorded in the Artlist voice and kept in the owner's private folder, then loaded on the tablet. New names use the device voice. Pronoun clips (`pr_she` ...) are ordinary pack clips. | The repo is public (D2): a recorded name or photo there would publish the child's identity. | 2026-12-07 |
| D17 | **The 110 December lines were recorded in the original voice settings (Samara X, Eleven v3, stability 0.4), checked (distinct audio, length fits the text, 44.1 kHz mono 128 kbps), and single words with a stray breath or click after them were cut just after the word.** The two names were recorded too and stored outside the repo (D16). | Matches the existing pack; a trailing noise would sound wrong inside a sentence built from parts. | 2026-12-07 |
| D18 | **Lead-in silence is added by the player, not baked into clips.** `games/js/audio.js` plays `audio/lead_silence.mp3` (0.7 s) before the first part of a line when nothing has played for 4 s or more (`LG.audio.leadAfterMs`). | Owner reported sentence-start clips being cut off on page load. Many clips open one sentence and sit mid-sentence in another, so padding the files would add gaps inside joined sentences. | 2026-12-07 |
| D19 | **Speakers: the fact-family house tiles have them, and every speaker has an invisible 10 px ring.** Hearing a tile's number is free (it names the tile, not the one that fits), like Make Ten's other number cards. The ring makes a tap just beside a speaker play the word instead of answering with the card. | Handoff gap and review bug 9 (a near miss on the speaker logged an answer). The earlier test that banned speakers in the house was changed to require one per tile. | 2026-12-07 |
| D20 | **The character is named Ollie everywhere (supersedes the open call in D5).** Voice, captions, titles, manifest and docs say Ollie; the eight lines that said "Pip" were re-recorded in the D17 voice under new `_ollie` keys, and the old clips were removed. Internal identifiers keep "pip". | Owner, 2026-12-07: "Rename pip to Ollie everywhere including recordings". New keys instead of same-name files, so cached clips are not stale (no AUDIO cache bump). | 2026-12-07 |
| D21 | **Ollie's Trail: a week-by-week math path on top of the games.** Little Steps (24 steps, Beginner and Kindergarten) and Math Trail (36 weeks, 1st grade), recreated from the owner's two earlier Ollie apps (their plan could not be read here). Every step: one idea on a picture card, then rounds in the order objects, pictures, numbers; bar models and number bonds are the picture tools; the next stone opens at 2 stars (mastery before moving on). Rounds are ordinary game rounds at a set skill, so they count for the games' levels. | Owner, 2026-12-08: "more academic oriented, but still fun and with good graphics", using the world-leading method's principles. Reusing the games keeps one scoring system. | 2026-12-08 |
| D22 | **No country is named anywhere in the app or repo docs** for the method the trail follows; `tools/t-nn.js` checks it. Number Nook (new game: numerals, number words, conservation, measuring, picture graphs, comparing to 100, bar models) exists only for trail skills no game covered and has no hub tile. | Owner, 2026-12-08: "no references to" the country. Owner asked for new games only where nothing covered a week. | 2026-12-08 |
| D23 | **Ollie's Trail became Ollie's Adventure Map: seven trails.** Little Steps and Math Trail, plus Words & Letters, Discover the World, Art & Music (music by made-up tones), Healthy & Safe (what can be learned on a screen only) and Feelings & Friends. The grown-up does the real-world talking and doing; the app only backs it up. | The owner asked for the whole early-years programme, not math alone, and chose the name. | 2026-12-08 |
| D24 | **Every trail stands on its own: it never plays a round of another game.** A trail has its own game file in `games/js/map/` built on `games/js/aq.js`. The two math trails still break this and are to be rebuilt the same way. | The owner: the programme "should stand alone and not rely on any existing games". | 2026-12-08 |
| D25 | **The Adventure Map's pictures are all paintings made with FLUX on the owner's PC** (`games/img/map/`, tools in `tools/map-art/`), not app-style drawings. Each is checked one at a time at full size by a checker separate from whoever chose it (QA-3 in `QA_LEDGER.md`); small contact sheets are only for choosing between tries. On 2026-12-08 the owner rejected eight pictures that had passed on sheets, and the full-size check then failed 23 more: 52 of 93 were painted again. The painter is weakest when people touch, when hands or bare feet show, and with uniforms, vehicles and toys, so prefer simple scenes and change the scene after two failed rounds. Feelings that could fairly answer the same picture are never offered together. | The owner saw one lesson in three styles and chose all paintings; the maker often gets a picture wrong, so the check is a rule. | 2026-12-08 |
| D26 | **The home map is the first painting, odd details and all** (aeroplane and log on the beach, sailing boat). The owner chose it over cleaner ones on 2026-12-08: the oddities make it "interesting and mysterious. It is an adventure map after all." Do not tidy or replace it. A backdrop can be characterful; pictures a question depends on cannot. |
| D27 | **Math counting objects are paintings; math models are drawn.** Things to count are single painted objects on white (`m_*`, list in `tools/map-art/math.json`), shown N times; ten frames, number lines, bonds, bars, clocks, coins and shapes are exact SVG in `games/js/map/math.js`. Every math question is tap-a-card. Both math trails stand alone (`aml`, `amm`) per D24. |
| D28 | **A step is a week of five days.** Owner, 2026-12-08: "I would like to see the lessons be more extensive. Each lesson is supposed to represent a "week" of learning." Every step of every trail is 5 days (Learn it, Practise, A new way, Mix it up, Show what you know), each day 2-3 activities and 10-14 questions, each week at least three question forms of its own, days 4-5 mix in earlier weeks. A child does one day per sitting. |
| D29 | **Two-choice questions are guess-proof.** A two-card question never counts on its own as mastery; the pair rule asks it again (or a sibling) so a coin-flip cannot pass a skill. | Owner's goal: progress must mean real learning, and 50% guesses inflated stars. | 2026-12-09 |
| D30 | **Say-aloud steps and stop-consonant weighting.** Sound questions add say-it-aloud prompts, and stop consonants (b, d, g, k, p, t) are weighted up because they are the hardest to hear. | Owner's goal: reading readiness; the stops were under-practised. | 2026-12-09 |
| D31 | **Every trail week has a grown-up guide** (`games/js/map/guide.js`, 216 weeks): what the week teaches and three things to try at home; tips per skill in `games/js/report.js`. | Owner asked for ways to carry the learning off the screen. | 2026-12-09 |
| D32 | **Hands-on forms: sort, order, build** (`LG.aq.sort/order/build`, `games/css/hands.css`). Bins size their tokens with container units so up to 12 fit (three rows of four); bin label pictures are capped in size, even when drawn with an inline size. | Owner: more doing, less tapping one of three. | 2026-12-09 |
| D33 | **The five non-math trails are 24 weeks; Math Trail 2 (2nd grade, 36 weeks, game `amn`, `games/js/map/mt2.js`) is added**, placed on the map at [60, 86] where no label overlaps. | Owner chose "That plus 2nd-grade math" for depth. | 2026-12-09 |
| D34 | **A picture the painter fails twice changes the scene or the question (QA-3 item 7), never a third blind repaint.** Applied: frog life cycle dropped from Discover the World (tadpole, frog eggs); thumb → thread, net → dropped, peel → banana slices, nut → dropped (mop in the reading list); rough group is the pine cone alone; the clay tool card is drawn, not painted; cord → the outlet picture; the taped book → the girl reading the book again; the firefighter is one side-view picture shared by Healthy & Safe and Discover the World (`h_firefighter`). | FLUX schnell could not draw those cleanly (fins on tadpoles, brains for nuts, text on helmets). | 2026-12-09 |
| D35 | **Feelings & Friends object pictures use the plain single-object style** via `_style_f_` in `tools/map-art/feel.json` (`render.py` takes `_style_<prefix>` per id prefix). | The list's cartoon-character style kept adding faces and puppies to objects. | 2026-12-09 |
| D36 | **"Child reads the questions (Ollie stays quiet)" grown-up setting** (`p.settings.readSelf`). Instruction speech is flagged `{instr:true}` and filtered in `A.say`; only content sounds (`ph_*`, `tone_*`, parts flagged `hear`) still play. Cheers, feedback and card speakers keep speaking; captions carry the instruction. Test `tools/t-readself.js`. | Owner: the child must read the instructions, while Ollie may still encourage, and cards can still be read aloud because a picture alone may not be clear. | 2026-12-09 |
| D37 | **Hundred chart in Math Trail 2**: skills `hcfind`, `hcmore`, `hcby10`, `hcmiss` in `games/js/map/mt2.js`, used in weeks 1, 6, 8, 9 and review days. | Original requirements MT-011/MT-017. | 2026-12-09 |
| D38 | **"I know this!" test-out on trails**: on the next week to do (no day done, once per day, grown-up switch `p.settings.testOut`), 12 questions from the week's own skills with no hints; 10 or more right passes all five days (3 stars for 12/12). Not counted in mastery; tries kept in `p.trail.tests`, passes in `p.trail.tested` and history `by:'testout'`. Test `tools/t-testout.js`. | Original requirements SKIP-001..034 (placement already existed for the classic games). | 2026-12-09 |
| D39 | **After a day: Next lesson, Map, Home.** Next lesson goes to the next day still to do, else the next week's lesson card. The Map button and the home screen's Adventure Map tile always open the whole map (they clear the remembered trail). | Owner: the old button returned to the last trail instead of the map, and the next day had to be found by hand. | 2026-12-09 |

## 4. Architecture in brief

- `games/index.html` loads everything; `games/sw.js` caches it for offline play. **Bump `VERSION` in `games/sw.js` after any change to a shell file**, and add new files to its `SHELL` list. The next change needs `pip-v37`.
- `games/js/app.js` and `games/js/data.js`: the hub, the grown-up area and Sound Hunt.
- `games/js/kit.js`: the shared engine for the other nine games (hints, stars, mastery, levels, the warm-up check). Each game in `games/js/games/` registers itself with `LG.kit.register({...})`. A game's level is stored as an index, `LG.kit.gp(profile, id).lv`.
- `games/js/store.js`: saving and upgrading saved data (local storage key `lg.v1`).
- `games/js/report.js`: summary, per-game and check reports.
- `games/js/art*.js`: all pictures are inline SVG. `games/js/audio.js` plays a recorded clip when the key is in `games/js/audiopack*.js`, otherwise the device voice.
- `tools/t-*.js`: Node tests, one per game plus shared ones, using `tools/harness.js`. No browser needed.

## 5. Key documents map

| What | Where |
|---|---|
| How every game and rule behaves | `games/README.md` |
| Corrections that must never come back | `QA_LEDGER.md`, evidence in `tools/qa-evidence/` |
| New lines and their recording status | `tools/NEW-CLIPS.md` (per game in `tools/new-clips/`) |
| Tests | `tools/t-shared.js`, `tools/t-upgrade.js`, `tools/t-check.js`, `tools/t-<game>.js` |
| Full review findings, requirements spec, the contract given to helper agents | Kept by the owner outside this repo (the review quotes the child's name) |

## 6. Working agreements

- **Before showing or shipping a change:** run all twelve test files from the repo root (`node tools/t-shared.js` and the rest) and check exit codes directly; check the change against every rule in `QA_LEDGER.md`; look at the real screen for anything visual.
- **Preview locally:** serve the repo root (`python -m http.server 8765 --bind 127.0.0.1`) and open `/games/index.html?nosw`.
- **Commit or push only when the owner asks** (D6). Scan the staged diff for personal details first (D2).
- **Tablet first.** Check a tablet-sized screen, then a phone in both directions. Touch targets stay at 44 px or more.
- **Where reading is the skill, the words are not read out for her.** For example, Sight Word Hopscotch squares have no speaker buttons on purpose, and from Kindergarten a Silly Sentences sentence is only read aloud if she asks for help or taps wrong. Do not "helpfully" add speakers there; `games/README.md` says where each game stands.
