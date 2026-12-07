# Spoken lines that still need recording

102 lines were added after the last recording session. Until each one is recorded, the device voice says it; every other line is the recorded voice.

To finish one: record the words, save the file as `games/audio/<key>.mp3`, and add the line `A.<key> = 'audio/<key>.mp3';` to `games/js/audiopack-games.js`. No other change is needed: a key that is in the pack plays its clip. The same lists are kept per game as JSON in `tools/new-clips/`.

Some lines are sentence parts that are joined to a recorded number, word or name (for example "Say a word that rhymes with" + "cat"), so record them with a level, unfinished tone where they end mid-sentence.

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
| `new_nlr_here` | Tap the green check when Pip gets there. |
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
