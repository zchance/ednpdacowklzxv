# Spoken lines added after the first recording session

All 110 lines below were recorded on 2026-12-07 in the original voice (Samara X, Eleven v3, stability 0.4) and are in the pack. Nine single-word clips had a stray breath or click after the word, and were cut just after the word (`pr_he`, `pr_her`, `pr_him`, `pr_his`, `new_spy_yellow`, `new_spy_green`, `new_spy_bigger`, `new_spy_smaller`, `new_ss_sleeping`). This list stays as the record of their words; start a new section here for lines added later.

To add a later one: record the words, save the file as `games/audio/<key>.mp3`, and add the line `A.<key> = 'audio/<key>.mp3';` to `games/js/audiopack-games.js`. No other change is needed: a key that is in the pack plays its clip. The same lists are kept per game as JSON in `tools/new-clips/`.

Some lines are sentence parts that are joined to a recorded number, word or name (for example "Say a word that rhymes with" + "cat"), so record them with a level, unfinished tone where they end mid-sentence.

## Pronouns, for player setup (8)

Single words, said plainly with a level tone so they sit inside a sentence. Collected now for future lines about the player.

| Key | Words |
|---|---|
| `pr_she` | she |
| `pr_her` | her |
| `pr_hers` | hers |
| `pr_herself` | herself |
| `pr_he` | he |
| `pr_him` | him |
| `pr_his` | his |
| `pr_himself` | himself |

Players' names are not recorded into the pack: a name recording is added on the device in the grown-up area (see D16 in `HANDOFF.md`).

## Sound Hunt (5)

| Key | Words |
|---|---|
| `new_sh_say_start` | What sound does it start with? Say the sound. |
| `new_sh_say_end` | What sound does it end with? Say the sound. |
| `new_sh_listen_start` | Listen to the start. |
| `new_sh_listen_end` | Listen to the end. |
| `new_sh_real` | Real-world hunt! Find something near you that starts with |

## All games: the warm-up check (6)

| Key | Words |
|---|---|
| `new_kit_chk_intro` | Let's go on a warm-up adventure! Just try your best. |
| `new_kit_chk_a` | Okay! |
| `new_kit_chk_b` | Got it! |
| `new_kit_chk_c` | Thank you! |
| `new_kit_chk_d` | Keep going! |
| `new_kit_chk_done` | Great adventure! You did it! |

## Rhyme Time (1)

| Key | Words |
|---|---|
| `new_rt_say` | Say a word that rhymes with |

## Word Builder (4)

| Key | Words |
|---|---|
| `new_wb_spot` | Look! The change is right here. |
| `new_wb_notword` | Hmm, that is not a real word. |
| `new_wb_read` | Read the word you made. |
| `new_wb_readall` | Read the words you made. |

## Sight Word Hopscotch (5)

| Key | Words |
|---|---|
| `new_sw_sounds` | Listen to the sounds. |
| `new_sw_read_w` | Read this word out loud. |
| `new_sw_read_p` | Read these words out loud. |
| `new_sw_read_s` | Read this sentence out loud. |
| `new_sw_read_x` | Read it out loud. Make your voice match the mark at the end. |

## Silly Sentences (6)

| Key | Words |
|---|---|
| `new_ss_aloud` | Read the sentence out loud. |
| `new_ss_make` | Let's make a silly sentence! |
| `new_ss_pick` | Pick one card from each pile. |
| `new_ss_sleeping` | sleeping |
| `new_ss_dancing` | dancing |
| `new_ss_spinning` | spinning |

## Snack Shop Counting (12)

| Key | Words |
|---|---|
| `new_snk_fix` | Make it just right. Then tap the green check. |
| `new_snk_check` | Now tap the green check. |
| `new_snk_takeout` | That is too many. Tap the bag to take one out. |
| `new_snk_whomore` | Who has more? |
| `new_snk_whofewer` | Who has fewer? |
| `new_snk_orsame` | Or do they have the same? |
| `new_snk_same` | They have the same. |
| `new_snk_morethan` | is more than |
| `new_snk_fewerthan` | is fewer than |
| `new_snk_lineup` | Let's line them up. |
| `new_snk_thismany` | Tap the plate with this many. |
| `new_snk_hiding` | Some went in the bag. How many are hiding? |

## Number Line Race (13)

| Key | Words |
|---|---|
| `new_nlr_here_ollie` | Tap the green check when Ollie gets there. |
| `new_nlr_after` | What comes after |
| `new_nlr_before` | What comes before |
| `new_nlr_between` | What comes between |
| `new_nlr_hiding` | Which number is hiding? |
| `new_nlr_bytens` | Count by tens. |
| `new_nlr_which_more` | Which is more? |
| `new_nlr_further` | The one further along the line is more. |
| `new_nlr_is_more` | is more. |
| `new_nlr_who_is` | Who is |
| `new_nlr_second` | second |
| `new_nlr_last` | last |
| `new_nlr_front` | The front of the line is by the flag. |

## Make Ten (8)

| Key | Words |
|---|---|
| `new_mt_fill` | Put one in every empty box. Then tap the green check. |
| `new_mt_fdown` | Count the fingers that are down. |
| `new_mt_hide_lead` | dots. Some are hiding under the cup. |
| `new_mt_hide_q` | How many are hiding? |
| `new_mt_hide_see` | That is how many you can see. |
| `new_mt_same` | The same three numbers go in every fact. |
| `new_mt_rows` | Count the rows. Count how many in each row. |
| `new_mt_groups` | Count the groups. Count how many in each group. |

## Clock Detective (7)

| Key | Words |
|---|---|
| `new_cd_startend` | Is it at the start of the day, or at the end of the day? |
| `new_cd_lightdark` | Is it light outside, or is it dark? |
| `new_cd_countclock` | Count around the clock with me. |
| `new_cd_earlier_c` | Earlier means it comes first. |
| `new_cd_later_c` | Later means it comes after. |
| `new_cd_after_c` | After means the short hand moves on to the next number. |
| `new_cd_before_c` | Before means the short hand goes back one number. |

## Shape Spy (35)

| Key | Words |
|---|---|
| `new_spy_fact_rectangle` | A rectangle has four sides and four square corners. |
| `new_spy_solid_clue` | A solid shape is not flat. You can hold it, like a ball or a box. |
| `new_spy_red` | red |
| `new_spy_blue` | blue |
| `new_spy_yellow` | yellow |
| `new_spy_green` | green |
| `new_spy_pat_q` | What comes next? |
| `new_spy_pat_odd_q` | Which one does not fit the pattern? |
| `new_spy_pat_fits` | That one fits the pattern. |
| `new_spy_sort_q` | Which one does not belong? |
| `new_spy_has_corners` | That one has corners. |
| `new_spy_corners_clue` | Look for corners. Corners are the pointy parts. |
| `new_spy_all_corners` | Tap all the shapes with corners! |
| `new_spy_which_is` | Which one is |
| `new_spy_this_is` | This one is |
| `new_spy_bigger` | bigger |
| `new_spy_smaller` | smaller |
| `new_spy_longer` | longer |
| `new_spy_shorter` | shorter |
| `new_spy_taller` | taller |
| `new_spy_biggest` | the biggest |
| `new_spy_smallest` | the smallest |
| `new_spy_middle` | the middle-sized one |
| `new_spy_lineup` | Let's line them up. |
| `new_spy_tap_shape` | Tap the shape that is |
| `new_spy_above` | above the box |
| `new_spy_below` | below the box |
| `new_spy_nextto` | next to the box |
| `new_spy_inside` | inside the box |
| `new_spy_between` | between the boxes |
| `new_spy_def_above` | Above means higher up, over the top. |
| `new_spy_def_below` | Below means lower down, underneath. |
| `new_spy_def_nextto` | Next to means right beside it. |
| `new_spy_def_inside` | Inside means in it. |
| `new_spy_def_between` | Between means in the middle of the two. |


# Lines added on 2026-12-08: Ollie's Trail and Number Nook (recorded 2026-12-08)

These 120 lines were recorded on 2026-12-08 in the same voice settings as the rest of the pack and are in `games/js/audiopack-games.js`. Per game they are also in `tools/new-clips/nn.json` and `tools/new-clips/trail.json`. Number Nook's name is spoken from `game_nn` ("Number Nook").

## Number Nook (50)

| Key | Words |
|---|---|
| `new_nn_how` | Listen to Ollie, then tap the answer. |
| `new_nn_find` | Find the number |
| `new_nn_that_is` | That is |
| `new_nn_dots_clue` | It is this many. |
| `new_nn_word_q` | Which word says |
| `new_nn_word_says` | That word says |
| `new_nn_same_q` | Which row has more? Or are they the same? |
| `new_nn_same_clue` | Let's line them up. Now look. |
| `new_nn_top_more` | The top row has more. |
| `new_nn_bot_more` | The bottom row has more. |
| `new_nn_same_yes` | They are the same! Moving them does not change how many. |
| `new_nn_top` | The top row. |
| `new_nn_bot` | The bottom row. |
| `new_nn_same` | The same. |
| `new_nn_cubes_pencil` | How many cubes long is the pencil? |
| `new_nn_cubes_ribbon` | How many cubes long is the ribbon? |
| `new_nn_cubes_worm` | How many cubes long is the worm? |
| `new_nn_cubes_clue` | Count the cubes, from one end to the other. |
| `new_nn_cubes` | cubes long. |
| `new_nn_ruler_pencil` | How long is the pencil? Look at the ruler. |
| `new_nn_ruler_ribbon` | How long is the ribbon? Look at the ruler. |
| `new_nn_ruler_worm` | How long is the worm? Look at the ruler. |
| `new_nn_ruler_clue` | It starts at zero. Look where it ends. |
| `new_nn_cm` | centimeters. |
| `new_nn_g_howmany` | How many |
| `new_nn_g_are` | are there? |
| `new_nn_g_most` | Which snack has the most? |
| `new_nn_g_fewest` | Which snack has the fewest? |
| `new_nn_g_more` | How many more |
| `new_nn_g_than` | than |
| `new_nn_g_clue` | Count the pictures in each row. |
| `new_nn_g_most_is` | has the most. |
| `new_nn_g_fewest_is` | has the fewest. |
| `new_nn_cmp_greater` | Which number is greater? |
| `new_nn_cmp_smaller` | Which number is smaller? |
| `new_nn_cmp_clue` | Look at the tens first. More tens make a greater number. |
| `new_nn_is_greater` | is greater. |
| `new_nn_is_smaller` | is smaller. |
| `new_nn_bar_parts` | The parts are |
| `new_nn_bar_all` | How many in all? |
| `new_nn_bar_whole` | The whole is |
| `new_nn_bar_onepart` | One part is |
| `new_nn_bar_missing` | What is the missing part? |
| `new_nn_bar_top` | The top bar is |
| `new_nn_bar_bottom` | The bottom bar is |
| `new_nn_bar_more` | How many more is the top bar? |
| `new_nn_bar_more_is` | more. |
| `new_nn_bar_clue_all` | Put the two parts together to make the whole. |
| `new_nn_bar_clue_part` | Take the part you know away from the whole. |
| `new_nn_bar_clue_cmp` | Look at the part of the top bar that sticks out. |

## Ollie's Trail (69)

One lesson line per step (`new_tr_ls_1` to `_24`, `new_tr_mt_1` to `_36`) plus the trail's own lines.

| Key | Words |
|---|---|
| `new_tr_title` | Ollie's Trail! |
| `new_tr_pick` | Tap the shining stone to start. |
| `new_tr_go` | Let's go! |
| `new_tr_locked` | Finish the stones before this one first. |
| `new_tr_more` | Great! Now the next part. |
| `new_tr_done3` | Step done! Three stars! The next stone is open. |
| `new_tr_done2` | Step done! The next stone is open. |
| `new_tr_again` | Good work! Let's practise this step again to open the next stone. |
| `new_tr_alldone` | You finished the whole trail! You are a math star! |
| `new_tr_ls_1` | Counting to 5! Touch each one and say one number for each. The last number you say tells how many! |
| `new_tr_ls_2` | Counting to 10! Ten fits in a ten frame. Five on the top, five on the bottom. |
| `new_tr_ls_3` | Counting to 20! After ten comes eleven, twelve, thirteen... all the way to twenty! |
| `new_tr_ls_4` | Finding numbers! Every number has its own shape. Let's find them! |
| `new_tr_ls_5` | Number and how many! The number tells how many. Five means five things. |
| `new_tr_ls_6` | Number words! Numbers can be written as words too. 5 and five say the same thing. |
| `new_tr_ls_7` | More, fewer, same! Line them up, one across from one. Then you can see which group has more. |
| `new_tr_ls_8` | Still the same! Spread them out or push them close. Count them: the number stays the same! |
| `new_tr_ls_9` | Big, small, tall, short! Look closely. Which one is bigger? Which one is taller? Which one is longer? |
| `new_tr_ls_10` | Which number is more? On the number line, numbers get bigger as you go along. |
| `new_tr_ls_11` | Odd one out! Look at what is the same and what is different. Which one does not belong? |
| `new_tr_ls_12` | Before and after! Which number comes just before? Which number comes just after? |
| `new_tr_ls_13` | Patterns: AB! A pattern repeats. Red, blue, red, blue. What comes next? |
| `new_tr_ls_14` | Patterns: ABC! Some patterns have three parts that repeat. Say it with me! |
| `new_tr_ls_15` | Parts of 5! Two parts make a whole. Three and two make five. |
| `new_tr_ls_16` | Parts of 10! Ten can be made in lots of ways. Six and four make ten. |
| `new_tr_ls_17` | Putting together! Put two groups together and count them all. That is adding! |
| `new_tr_ls_18` | Taking away! Take some away. How many are left? That is subtracting! |
| `new_tr_ls_19` | Four shapes! Circle, square, triangle, rectangle! Each shape has its own name. |
| `new_tr_ls_20` | Same shape! A shape keeps its name when it is big or small, red or blue. |
| `new_tr_ls_21` | Sides and corners! Count the sides. Count the corners. A triangle has three of each. |
| `new_tr_ls_22` | Flat and solid! A ball is a sphere. A box is a cube. You can hold a solid shape in your hands. |
| `new_tr_ls_23` | Where is it? Above, below, next to, inside. Where is the ball? |
| `new_tr_ls_24` | Big review! You know so much now! Let's play a little bit of everything. |
| `new_tr_mt_1` | Numbers to 10! A ten frame shows a number at a glance. Seven is five and two more. |
| `new_tr_mt_2` | Number bonds to 10! A number bond shows a whole and its two parts. Ten is seven and three. |
| `new_tr_mt_3` | Adding within 10! Adding puts the parts together to make the whole. Four and three make seven. |
| `new_tr_mt_4` | Subtracting within 10! Subtracting takes a part away from the whole. Seven take away three leaves four. |
| `new_tr_mt_5` | First, second, third! Order words tell the place: first, second, third... and last! |
| `new_tr_mt_6` | What makes a shape! Sides and corners give a shape its name. Color and size do not. |
| `new_tr_mt_7` | Patterns! Find the part that repeats. Then you can tell what comes next. |
| `new_tr_mt_8` | More and fewer! Match them one to one. The group with some left over has more. |
| `new_tr_mt_9` | Review: Number Meadow! Let's practise bonds, adding and subtracting together. |
| `new_tr_mt_10` | Teen numbers! Thirteen is ten and three more: a full ten frame and three. |
| `new_tr_mt_11` | Numbers to 20! Count on past ten: eleven, twelve, thirteen... twenty! |
| `new_tr_mt_12` | Adding within 20! Start at the bigger number and count on. |
| `new_tr_mt_13` | Make a ten! Make a ten first! Nine and four: move one to make ten, then three more is thirteen. |
| `new_tr_mt_14` | Subtracting within 20! Take away from the ten, or count back. Both get the same answer. |
| `new_tr_mt_15` | Bonds to 20! A number bond can be big too. Fifteen is ten and five. |
| `new_tr_mt_16` | Bar models! A bar model is a picture of a story. Two parts make the whole bar. |
| `new_tr_mt_17` | Measuring with cubes! Line the cubes up end to end. Count them to find how long it is. |
| `new_tr_mt_18` | Review: Twenty Woods! Let's practise adding, bar models and measuring. |
| `new_tr_mt_19` | Fact families! Three numbers make a family: three and four make seven, so seven take away four is three. |
| `new_tr_mt_20` | Missing numbers! Use the number bond to find the number that is hiding. |
| `new_tr_mt_21` | Tens and ones! Thirty-four is three tens and four ones. |
| `new_tr_mt_22` | Counting by tens! Ten, twenty, thirty, forty... count by tens all the way to one hundred! |
| `new_tr_mt_23` | Comparing to 100! Look at the tens first. The number with more tens is greater. |
| `new_tr_mt_24` | Picture graphs! A picture graph shows how many. Count each row, then compare. |
| `new_tr_mt_25` | Putting shapes together! Shapes join to make new shapes. A triangle on a square makes a house! |
| `new_tr_mt_26` | Halves and quarters! Two equal parts are halves. Four equal parts are quarters. |
| `new_tr_mt_27` | Review: Hundred Hills! Let's practise fact families, big numbers and graphs. |
| `new_tr_mt_28` | O'clock! When the long hand points to twelve, it is o'clock. The short hand tells the hour. |
| `new_tr_mt_29` | Half past! When the long hand points to six, it is half past. |
| `new_tr_mt_30` | Matching clocks! Three thirty on a clock face is 3:30 on a digital clock. |
| `new_tr_mt_31` | Setting the clock! Move the hands to show the time. Long hand first, then the short hand. |
| `new_tr_mt_32` | Measuring with a ruler! Start at zero. Read the number where it ends. |
| `new_tr_mt_33` | Coins! Each coin has its own value. A dime is ten cents, even though it is small. |
| `new_tr_mt_34` | Paying with coins! Count the coins, the biggest value first. |
| `new_tr_mt_35` | Bar models: how many more! Put two bars side by side. The part that sticks out tells how many more. |
| `new_tr_mt_36` | Big review! You finished the whole trail! Let's play a little bit of everything. |

# Lines added on 2026-12-08 (later): Ollie's Adventure Map and Feelings & Friends (recorded 2026-12-08)

These 87 lines were recorded on 2026-12-08 in the same voice settings (Samara X, Eleven v3, stability 0.4; 650 Artlist credits) and are in `games/js/audiopack-games.js`. Each clip was transcribed back and compared with its text. `new_tr_feel_3` was sent without the quote marks around "oh!".

- 4 map lines in `tools/new-clips/trail.json`: `new_tr_maptitle`, `new_tr_where`, `new_tr_soon`, `new_tr_alldone2`.
- 83 lines in `tools/new-clips/feel.json`: 71 question, clue and answer lines (`new_am_feel_*`) and the 12 lesson cards (`new_tr_feel_1` to `new_tr_feel_12`).

`node tools/map-clips.js` rewrites both lists from the code and prints what is still not recorded. `new_tr_title` ("Ollie's Trail!") is no longer used and was removed from the pack.

# Lines of the four new trails (wired in 2026-12-08): recorded 2026-12-09

Words & Letters, Discover the World, Art & Music and Healthy & Safe are wired into the map, and **all of their new lines were recorded on 2026-12-09** (with the new Little Steps and Math Trail lines: 429 clips, checked by speech-to-text). The lists are written from the code by `node tools/map-clips.js`, which also prints the counts below (credits are its estimate: 0.2 a character, at least 3 a line). Until a line is recorded it is shown as a caption and falls back to the device's voice.

| Trail (game) | List | Lines | Not recorded | About (credits) |
|---|---|---|---|---|
| Words & Letters (`amw`) | `tools/new-clips/words.json` | 49 | 0 | 442 |
| Discover the World (`amd`) | `tools/new-clips/world.json` | 122 | 0 | 828 |
| Art & Music (`ama`) | `tools/new-clips/art.json` | 95 | 0 | 631 |
| Healthy & Safe (`amh`) | `tools/new-clips/safe.json` | 111 | 0 | 931 |
| **All four** | | **377** | **0** | **2832** |

## Words & Letters: recorded (49 lines)
- 37 `new_am_words_*` lines: 7 words (`w_bib`, `w_egg`, `w_igloo`, `w_lion`, `w_quilt`, `w_violin`, `w_yarn`) and 30 question lines.
- 12 lesson cards, `new_tr_words_1` to `new_tr_words_12` (title, "! ", text).
- Lines that end without a full stop or a question mark ("Does it start with", "Which letter says", "Which word says"...) are followed by a sound or a word clip: record them with an open ending.
- Everything else the trail says is already recorded (`ph_*`, `name_*`, `wb_w_*`, `rw_*`, `stretch_*` and the shared feedback lines).

## Discover the World: recorded (122 lines)
- 110 `new_am_world_*` lines: 12 picture names (`n_*`) and 98 question, clue and reason lines.
- 12 lesson cards, `new_tr_world_1` to `new_tr_world_12`.
- `new_am_world_tap_the` ("Tap the") is followed by a picture name: record it with an open ending.

## Art & Music: recorded (95 lines)
- 83 `new_am_art_*` lines (questions, clues, and the names of colors, lines, tools and instruments).
- 12 lesson cards, `new_tr_art_1` to `new_tr_art_12`.
- "Find the color", "Find the" and "Which two colors make" are followed by a word clip: record them with an open ending.
- The trail's sounds (`tone_art_*`: drum, notes, beats...) are made in the page by `js/map/art.js`. They are not lines, are not in `art.json` and are never recorded.

## Healthy & Safe: recorded (111 lines)
- 99 `new_am_safe_*` lines: 10 picture names (`n_*`, said alone and after "Tap the") and 89 question, clue and reason lines.
- 12 lesson cards, `new_tr_safe_1` to `new_tr_safe_12`.
- It also reuses five recorded Feelings & Friends lines (`new_am_feel_how`, `new_am_feel_help_q`, `new_am_feel_help_clue`, `new_am_feel_help_why`, `new_am_feel_help_no`).

## Math Blast (6), added 2026-12-09, not recorded yet

Short, bright arcade lines. The mode names and "Ready, set, go!" are said together at the start of a round. The list is `tools/new-clips/mb.json` (written by `node tools/map-clips.js`).

| Key | Words |
|---|---|
| `new_mb_title` | Math Blast |
| `new_mb_add` | Adding! |
| `new_mb_sub` | Subtracting! |
| `new_mb_mul` | Multiplying! |
| `new_mb_ready` | Ready, set, go! |
| `new_mb_best` | A new high score! |

## Arcade tickets and the Prize Corner (7), added and recorded 2026-12-09

Bright and short. "You earned tickets!" and "New game today! Bonus ticket!" are said on the end screen after "Great job!". "Try a different game for more tickets!", "Welcome to the Prize Corner!" and "Do you want to buy it?" are instructions (quiet in reading mode, where the screen shows them). The list is `tools/new-clips/tix.json`; the words are in `NEW` in `games/js/tickets.js` and `tools/t-tickets.js` checks the two match. Until a line is recorded the device voice says it.

| Key | Words |
|---|---|
| `new_tix_earned` | You earned tickets! |
| `new_tix_bonus` | New game today! Bonus ticket! |
| `new_tix_try` | Try a different game for more tickets! |
| `new_tix_welcome` | Welcome to the Prize Corner! |
| `new_tix_buy` | Do you want to buy it? |
| `new_tix_yours` | It's yours! |
| `new_tix_gold` | Gold stickers! |

## Ollie's Arcade and the new Math Blast modes (5), added and recorded 2026-12-09

"Ollie's Arcade!" is said when the arcade screen opens (an instruction: quiet when the child reads the questions). The four Math Blast mode names are said with "Ready, set, go!" at the start of a round, like the first three. Lists: `tools/new-clips/arcade.json` and `tools/new-clips/mb.json` (both written by `node tools/map-clips.js`). Each new arcade game lists its own lines in `tools/new-clips/<id>.json`, keys `new_<id>_<name>`.

| Key | Words |
|---|---|
| `new_ab_title` | Ollie's Arcade! |
| `new_mb_div` | Division! |
| `new_mb_miss` | Missing numbers! |
| `new_mb_dbl` | Doubles and halves! |
| `new_mb_mix` | Mix it up! |

## The eight new Ollie's Arcade games (41), added and recorded 2026-12-09

Each game's name and mode names, said like Math Blast's at the start of a round (Word Whack's and Sound Pop's lines with the instructions, Bigger or Smaller's "how to" line the first time). Lists: `tools/new-clips/<id>.json` for nr, bs, cr, ck, pr, ww, sp, wr (hand-written; `node tools/map-clips.js` checks them). Recorded in Ollie's voice; raw clips kept in the media folder `voice-arcade`.

| Key | Words |
|---|---|
| `new_nr_title` | Number Runner! |
| `new_nr_ba` | Before and after! |
| `new_nr_skip` | Skip counting! |
| `new_nr_sum` | Let's do some quick sums! |
| `new_bs_title` | Bigger or Smaller! |
| `new_bs_dots` | Dots! |
| `new_bs_n20` | Numbers to twenty! |
| `new_bs_n100` | Numbers to one hundred! |
| `new_bs_n1000` | Numbers to one thousand! |
| `new_bs_sums` | Sums and facts! |
| `new_bs_how` | The big crocodile eats the bigger one. The baby crocodile eats the smaller one. |
| `new_cr_title` | Coin Rush |
| `new_cr_pn` | Pennies and nickels! |
| `new_cr_dm` | Add dimes! |
| `new_cr_all` | All four coins! |
| `new_cr_big` | Big money! |
| `new_ck_title` | Clock Dash |
| `new_ck_oh` | O'clock and half past! |
| `new_ck_qt` | Quarter past and quarter to! |
| `new_ck_five` | Five minutes! |
| `new_ck_any` | Any minute! |
| `new_ck_which` | Which clock shows the time? |
| `new_pr_title` | Pair Pop! |
| `new_pr_m20` | Make twenty! |
| `new_pr_t100` | Make one hundred with tens! |
| `new_pr_m100` | Make one hundred! |
| `new_ww_title` | Word Whack! Tap the word I say. |
| `new_ww_l1` | Level one words! |
| `new_ww_l2` | Level two words! |
| `new_ww_l3` | Level three words! |
| `new_ww_l4` | Level four words! |
| `new_ww_l5` | Level five words! |
| `new_sp_title` | Sound Pop! |
| `new_sp_first` | Pop the picture that starts with the sound! |
| `new_sp_more` | More balloons! Pop the one that starts with the sound! |
| `new_sp_last` | Pop the picture that ends with the sound! |
| `new_wr_title` | Spell Race! |
| `new_wr_cvc` | Three-letter words! |
| `new_wr_blend` | Blends! |
| `new_wr_team` | Let's spell words with vowel teams! |
| `new_wr_long` | Long words! |

## Ollie's Treehouse (recorded 2026-12-10)

| key | line |
|---|---|
| `new_th_title` | Ollie's Treehouse! |
