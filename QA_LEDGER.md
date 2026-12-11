# QA ledger: Ollie's Playground

Every correction becomes a rule here. Every later change is checked against all active rules before it is shown.

## Watchlist (most often re-broken first)

Nothing has regressed yet.

## Rules

### QA-1: a picture of "in" shows the animal inside the thing
- flagged: 2026-12-07. "the animals in the box images depict animals behind boxes"
- rule: In Silly Sentences, a picture for "in the box / cup / can / net" shows the animal INSIDE the thing: in front of its opening and back wall, behind its near side. It must never read as "behind". The animal is no wider than the opening, its feet are at or below the near edge, and more than half of it shows above that edge. "On" and "next to" keep the one-piece drawing, and a box an animal stands ON is drawn shut (no open flaps, no dark opening), so the four position words stay visibly different.
- root cause: the whole object, including its opening, was drawn as one opaque piece on top of the animal, so the animal could only show above the far edge.
- verify:
  1. `node tools/t-ss.js` must exit 0 and print `ss: 936 pictures of IN checked (QA-1)` (13 animals x 4 things x 3 sizes x 6 poses, both drawing paths). The same run has three controls that must fail the check (no back layer, floating above the rim, wider than the opening) and checks that ON the box is a shut box.
  2. Look at the real question screen at Beginner ("The cat is in the box.") and a gallery of all animals in the box. Compare with the "after" pictures in `tools/qa-evidence/`.
  3. Any new thing an animal can be "in" needs an entry in `OPEN` in `games/js/games/ss.js` (the test fails if the list changes without it).
- baseline: `tools/qa-evidence/QA-1-2026-12-07-after-12-animals-in-box.jpg`, `tools/qa-evidence/QA-1-2026-12-07-after-cup-can-net-jump-on-next.jpg`, `tools/qa-evidence/QA-1-2026-12-07-after-real-question.jpg`, `tools/qa-evidence/QA-1-2026-12-07-after-on-in-next-to.jpg`, `tools/qa-evidence/QA-1-2026-12-07-after-built-sentence.jpg` (before: `tools/qa-evidence/QA-1-2026-12-07-before-behind-the-box.jpg`). Not yet confirmed by the user.
- category: correctness (picture must match the word being taught)
- regressed: 0
- status: active

### QA-2: the mascot is Ollie the owl
- flagged: 2026-12 (earlier in the same work). "I want the little alien guy swapped out for the ollie the owl character"
- rule: Every screen that shows the helper character shows the owl. The alien is never drawn anywhere, including pictures made inside a game (for example the "Did what" cards).
- note (2026-12-09): "the alien" is the old teal helper with cat ears and a star antenna. The Math Blast invaders, which the owner asked for ("a space invaders like interface"), are allowed: they are round blobs with ball antennae, in yellow, pink, cyan, green, orange and purple, never teal, and never anything like the old helper. The old bookshelf cover that showed the old helper was replaced with an Ollie cover.
- verify: `LG.art.mascot()` draws the owl; look at the profile screen, a game screen and the Silly Sentences "Did what" cards.
- baseline: live site as deployed in commit `d210bc7`.
- category: style
- regressed: 0
- status: active

### QA-3: every painted picture is looked at before it goes into the app
- flagged: 2026-12-08. "Be sure to carefully qa the images". Flagged again the same day after pictures passed on small contact sheets were wrong: "what is happening with the car in s_broken?", "one of the owls in L2 is floating?", "the child in L7 has two bodies and one head", "most of the car images are odd in some way", "is the dog in s_dog supposed to be 5 feet tall sitting down?", "the child in s_present has no body", "l8, police man has 3 legs", "c_draw, child is not sitting on the chair, he is sitting on air".
- rule: The Adventure Map's painted pictures (`games/img/map/`) are machine-made, so each one is checked on its own at full size before it is built into the app, and again on the real question screen. A contact sheet is only for choosing between tries, never for passing a picture. A picture passes only if all of these hold:
  1. It shows what Ollie says about it: the right feeling, the right action, the right number of people, and the person the line names (he or she) doing it.
  2. The right answer is clearly right and no wrong answer could fairly be right too (a "surprised" picture must not also read as scared or happy; an "unkind" picture must show the unkind act).
  3. No letters, numbers, signature, scribble or watermark anywhere in it (look in every corner).
  4. Every body is whole and its own: one head, one body, two arms, two legs, counted limb by limb and followed back to the body; no hand with six fingers; no sleeve or leg that ends with nothing; no head without a body; no two children run together.
  5. Everything rests on something: whoever sits is on the seat, whoever stands has feet on the ground, and nothing hangs in the air unless it is meant to (a balloon, a thrown toy).
  6. Sizes make sense next to each other (a dog is smaller than the child, a frog is tiny).
  7. Every object can be named and is drawn whole (no melted or mixed-up toys, no stray extra things). If the painter cannot draw a thing cleanly after two rounds, change the scene, as with the broken toy car, which became a ripped drawing.
  8. Faces are right (two matching eyes, ordinary teeth, no fangs) and nothing in it would frighten a small child.
  9. Grown-ups look like grown-ups and children like children where the question depends on it.
  Exception, decided by the owner on 2026-12-08: the home map (`map_home`) keeps its odd details (a little aeroplane and a log on the beach, a sailing boat, busy corners). "all of the issues you found with map A are what make it the most interesting and mysterious. Go with A. It is an adventure map after all." Do not clean or replace it for those; items 3 and 8 still apply to it.
- root cause: the picture maker often ignores part of the request and gets bodies and objects wrong, most of all when two or more people touch or a hand is in view. The first check was done on small sheets by the one who made the pictures, and it missed these.
- verify:
  1. Paint six tries of each picture (`tools/map-art/render.py ... --cand`) and choose the best two on a close sheet (`SHEET_COLS=3 SHEET_N=6` with `tools/map-art/sheet.py`).
  2. Have a separate checker, who did not choose them, open each chosen picture on its own at full size and go down the list above, counting limbs and fingers and enlarging anything doubtful. Only a picture that checker passes goes into the app. Prefer scenes with few people and with hands out of view.
  3. `node tools/t-map.js` must exit 0: every picture a question can show exists, and near-identical feelings are never offered together.
  4. Play at least one question of each skill in the browser and look at the pictures at their real size.
- baseline: `tools/qa-evidence/QA-3-2026-12-08-pictures-01.jpg` to `-16.jpg` (all 93 pictures as built into the app after the second check; sheets are a record, not the check itself). Not yet confirmed by the user. The first sheets of 2026-12-08 were withdrawn: they included the pictures the user rejected.
- category: correctness (picture must match what is being taught)
- regressed: 1 (2026-12-08: eight pictures the user caught after a pass)
- status: active

### QA-4: a step is a full week of learning, not a handful of questions

- **Said by the owner, 2026-12-08:** "I would like to see the lessons be more extensive. Each lesson is supposed to represent a "week" of learning and for example the math trail only has 3 or four simple exercises. Some trails have even fewer."
- **Rule:** every step of every trail has five days; each day has 2-3 activities and 10-14 questions; each week has at least three different kinds of question of its own; days 4 and 5 mix in earlier weeks.
- **Check:** the trail tests (`tools/t-map.js`, `tools/t-map-*.js`) fail if a finished trail has a week that breaks this. Before showing a trail, count its questions per week.

### QA-5: Ollie never speaks in the device voice when a recording exists

- **Said by the owner, 2026-12-09:** ""day 1" is speaking in the default computer voice"
- **Cause found:** the first question started at once and cut the "Day one" clip off before it began; a clip cut off that way fell back to the device voice.
- **Rule:** a recorded line is only ever heard in the recorded voice. A line cut off by a newer line stays silent. A line that introduces something (a day, a step) finishes before the next thing speaks.
- **Check:** on screen, start a day and listen: "Day one. Let's go!" in the recorded voice, then the question. In the console there is no "falling back to device TTS" warning. `tools/t-nn.js` fails if the first question starts before the day line ends.
- status: active

### QA-6: story pictures are absurd on purpose, never wrong by accident
- flagged: 2026-12-10. "Do a careful QA checklist for realistic elements in the images. They can be absurd, but nobody should have too many limbs, and characters shouldn't be superimposed over objects and everything should be in scale."
- rule: Every painted picture for a read-along story (`s/<id>/img/`) is checked on its own at full size before it is used. The story's jokes may be silly (a blue-faced bear, a bucket on a head), but the drawing itself must be sound:
  1. Limbs: every animal has its right number of legs, arms, ears, eyes and tail, counted one by one and followed back to its body. No extra or missing paws, no two heads, no limb that ends in nothing, no two characters run together.
  2. Nothing is pasted on top: a character in front of an object overlaps it the way a real thing would (feet on the floor in front of the table, not floating over it); a character behind something is hidden by it; nobody passes through a wall, door, table, window or another character. Things a character holds are gripped, not hovering by the paw.
  3. Scale: sizes agree within the picture and across the story. The bear cub is child-sized, Grandma Badger is a little taller than the cub, the tortoise is small (about knee-high to the cub), the pie fits in two paws, the bucket fits on the cub's head, doors and windows are big enough for the characters.
  4. Everything rests on something: feet on the ground, the pie on the sill or table, unless the text says it is moving (rolling, POOF of flour).
  5. Same characters on every page: Bramble, Grandma Badger and Moss keep their colours, markings, clothes and size, and Grandma always wears her spectacles. Bramble's face is blue from page 3 on (never on page 2); flour shows where the text says so (covered in flour on page 7, white nose on page 12). A badger's single tail is allowed.
  6. The picture shows what the page says, and only the characters on that page.
  7. No letters, numbers, signature or watermark; faces friendly; nothing frightening.
- verify: (1) choose on contact sheets only; (2) open each chosen picture on its own at full size and go down the list, zooming on paws, feet, contact points and the edges where a character meets an object; (3) then a SEPARATE checker who did not choose the pictures repeats the full list on every page with zoom crops, and its fails are fixed and re-checked before anything is shown. Every story detail the page text names (pie on the ear, looking up, white nose) is checked as its own item. Repainted patches are checked for halos, blur and mismatched edges. Record the result per page in the gate log.
- baseline: none yet (first story checked under this rule: Pie Face).
- category: correctness / anatomy / scale
- regressed: 1 (2026-12-10: my own full-size pass let through 6 of 14 Pie Face pages that the separate checker failed, including p06 missing the pie on the ear and Grandma not looking up; fix: the separate checker is now a required step, and every detail named in the page text is its own check item)
- status: active

## Gate log
- 2026-12-10 · QA-6 · Pie Face pictures (14 pages): own full-size pass, then separate checkers in 4 rounds (6 fails, 6 fails, 1 fail, 0 fails). Final set D:/ProjectMedia/PieFace/final/. Minor notes accepted: p06 pie looks a little pasted and the spectacle is a flat gold ring; p09 bucket large with a muddled right rivet; p10 stove has no chimney pipe; p13 Bramble small beside Grandma; blue jam varies in shape page to page.
- 2026-12-10 · QA-6 · Pie Face pictures swapped to the owner's Grok set, retouched locally (purple jam recoloured blue; pie-on-ear wedge reused from p06 on p12-p14; flour painted on p07; p12 bucket enlarged). Separate checkers: 4 rounds. 13 pages pass with minor notes; p12: owner chose the unenlarged Grok version (star covered with cloned fur, jam made blue); accepted with no pie on the ear, a small bucket and a faint mark on the bucket. Lesson: in-place retouching of a held object failed 3 times; re-roll the page instead. Set: D:/ProjectMedia/PieFace/grok/final/.

| Date | Change | QA-1 | QA-2 | QA-3 |
|---|---|---|---|---|
| 2026-12-07 | Two-layer "in" drawing; shut box for "on" | pass: `tools/qa-evidence/QA-1-2026-12-07-t-ss.log` (936 checked, controls fail as they should), the five "after" screenshots, each looked at; all 12 test files exit 0 | pass: owl on the profile screen and question screen in `tools/qa-evidence/QA-1-2026-12-07-after-real-question.jpg` | not in use yet |
| 2026-12-08 | Adventure Map and Feelings & Friends: 93 painted pictures | not touched (`node tools/t-ss.js` exits 0) | pass: owl on the lesson card and question screens | QA-3 pass: 40 of the first 94 pictures were painted again after the first look (stray signatures or letters, the wrong feeling on a face, the unkind act not shown, odd hands or teeth, grown-ups drawn like children); one (helping a friend up) never passed and was dropped; all 93 looked at again on the final sheets; one question of each kind played in the browser; `node tools/t-map.js` exits 0 |
| 2026-12-08 | Second check of the 93 pictures after the user rejected eight that had passed; 52 painted again | not touched (`node tools/t-ss.js` exits 0) | pass: owl on the lesson card | QA-3 failed on the first pass (regressed +1), then pass: separate checkers opened all pictures one at a time at full size and failed 23 more than the user's eight, with about a dozen doubtful; 52 were painted again (six or eight tries each, some three rounds) and each replacement was passed by a checker that did not choose it; four scenes were changed because the painter could not draw them (broken toy car to a ripped drawing, surprise party to a butterfly on her nose, dog to a dog behind a fence, police officer on the lesson card to a grown-up holding her hand); three were trimmed or touched up to remove a signature or scribble (`s_bench`, `x_baby`, home map chosen clean); passed with a small doubt and worth the user's eye: `k_hugfriend` and `k_ask` (sad but no tears), `n_stomp` (very red nose), `s_butterfly` (butterfly sits on the bridge of the nose), `u_laugh` (finger points beside her), `x_baby` (legs hidden), `c_hug` (three hair tails); map and a lesson card looked at in the browser; all 15 test files exit 0 |
| 2026-12-08 | Home map put back to the first painting at the owner's choice | not touched | not touched | QA-3: the plain replacement was dropped; the first map is kept with its odd details by the owner's decision (exception written into the rule); it has no letters or signature; `node tools/t-map.js` exits 0 |
| 2026-12-09 | Every trail rebuilt as weeks of five days (QA-4); four new trails wired in; Little Steps 24 weeks | not touched (`node tools/t-ss.js` exits 0) | pass: owl on question and end-of-day screens | QA-3: the pictures of the four new trails were chosen on sheets and passed one at a time by a separate checker on 2026-12-08. QA-4 pass: `tools/t-map.js` enforces the week rules for all seven trails (`WEEKS`), no exceptions; all 20 `node tools/t-*.js` exit 0; on screen: about 20 question types of each trail, one full day played twice to "Day N done!"; the end-of-day buttons were off the bottom of a short screen and were fixed (`games/css/trail.css`) |
| 2026-12-09 | Day line finishes before the first question; a cut-off clip no longer uses the device voice (QA-5); two-choice hint caption no longer says "One is gone" | not touched | not touched | not touched. QA-5 pass on screen: started Little Steps week 1 day 1, heard order day1, go, question (2.8 s later), no device-voice call; all 20 `node tools/t-*.js` exit 0 |
| 2026-12-09 | 24-week trails, Math Trail 2, hands-on forms, grown-up guide; about 150 new pictures | not touched | not touched | QA-3 pass: every picture chosen on sheets and passed at full size by a separate checker; nine pictures failed twice and had their scene or question changed instead (D34): tadpole, frog eggs, thumb, net, peel, nut, log/bark (rough), clay, cord, taped book; the torn book was repainted after the on-screen look showed its rip too small at card size. On screen: Math Trail 2 map icon and build-a-number (9 hundreds, 9 tens, 7 ones fit after the bin fix), the clay drawing, the book story, the home sort with the outlet, a two-bin texture sort. |
| 2026-12-09 | Child-reads setting, hundred chart, test-out, end-of-day buttons and map button; 10 new lines recorded | not touched | not touched | On screen: end-of-day shows Next lesson, Map, Home; Next lesson started day 2; home map tile opens the whole map; reading mode kept "How many?" quiet and still said "Yes! That is 10"; hundred chart drawn; test-out 12/12 marked five days and Next lesson opened week 3's card. All 10 clips matched their words on a speech check. |
| 2026-12-09 | Ollie's Arcade: eight new games, arcade list grid, menu fits narrow phones; 41 new lines recorded | not touched | pass: the helper in every new game is Ollie the owl (the moles, crocodiles, balloons and race car are game pieces, not helpers) | not touched (no painted pictures; all art is inline SVG). On screen: each game played at 375x667 with a right and a wrong answer (real taps for Pair Pop, Spell Race, Sound Pop), each menu and play screen at 1024x768 with no scrolling; the arcade list of nine tiles fits both sizes after the fix. Lines: 41 clips speech-checked; 'Quick sums' and 'Vowel teams' misheard by the checker on very short clips, re-takes misheard the same way, originals kept. All `node tools/t-*.js` exit 0 |
| 2026-12-10 | Re-recorded two announcements with clearer wording: "Let's do some quick sums!" and "Let's spell words with vowel teams!" | not touched | not touched | not touched. Lines: both speech-checked and heard word for word; saved as new file names (_v2) so devices fetch only these two clips; VERSION pip-v53. All `node tools/t-*.js` exit 0 |
| 2026-12-10 | Ollie's Treehouse: home screen of four tiles; the ten original games and Stories in the Treehouse; 1 new line | not touched | pass: the helper is Ollie (the treehouse icon is a place, no new character) | not touched (inline SVG icon). On screen: home and Treehouse at 375x667, 768x1024 and 1024x768, no scrolling; Rhyme Time and Sound Hunt started from the Treehouse return to it with the home button and with back; the arcade and stickers still go home. Line: "Ollie's Treehouse!" speech-checked word for word. All `node tools/t-*.js` exit 0 (t-shared takes about 8 minutes) |
| 2026-12-10 | The child never sees a level picker (D47): every game starts at the level a grown-up set or she earned | not touched | not touched | not touched. On screen: a Kindergarten player opened all ten Treehouse games; each started at Kindergarten with no picker. `tools/t-nopick.js` covers Kindergarten and Beginner players, a grown-up moving a game up and down, and an earned Sound Hunt level. All `node tools/t-*.js` exit 0 |
