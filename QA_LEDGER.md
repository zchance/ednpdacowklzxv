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
- verify: `LG.art.mascot()` draws the owl; look at the profile screen, a game screen and the Silly Sentences "Did what" cards.
- baseline: live site as deployed in commit `d210bc7`.
- category: style
- regressed: 0
- status: active

## Gate log

| Date | Change | QA-1 | QA-2 |
|---|---|---|---|
| 2026-12-07 | Two-layer "in" drawing; shut box for "on" | pass: `tools/qa-evidence/QA-1-2026-12-07-t-ss.log` (936 checked, controls fail as they should), the five "after" screenshots, each looked at; all 12 test files exit 0 | pass: owl on the profile screen and question screen in `tools/qa-evidence/QA-1-2026-12-07-after-real-question.jpg` |
