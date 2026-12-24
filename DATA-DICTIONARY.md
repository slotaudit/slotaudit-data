# Data dictionary

Every file in this repository, what a row or field is, and its unit. Source of everything here: https://slotaudit.com (studies at /studies, casino figures at /casinos, each other table at the page named in its section). Method: https://slotaudit.com/methodology

## `studies/<study>/rounds.csv` (one row per paid round)

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode` | text | | the way of playing: `standard` (spin), `ante` (ante bet), `bonus_buy`, `super_bonus_buy`, and on The Dog House Megaways `bonus_buy_raining_wilds` and `bonus_buy_sticky_wilds`, its two bonus buys at the same price (100× the bet) that start different free spins. When its standard spins landed the free spins, the count always picked Raining Wilds. Zeus vs Hades – Gods of War has two sides to play; its rounds are all on the Hades side, the one the game calls "very high" |
| `session` | integer | | number of the playing session inside that mode; numbering starts again at 1 in every mode |
| `round` | integer | | number of the paid round inside that session, in the order played; it starts again at 1 in every session |
| `debit_credits` | decimal | demo credits | what the round cost |
| `return_credits` | decimal | demo credits | what the round paid back, free spins and every other bonus included |
| `free_spin_steps` | integer | spins | how many free spins the round contained; 0 means no free spins. A round with another bonus, a respin or a bonus wheel, has its own row in `other-bonuses.csv`; what that bonus paid is in `return_credits`. Wolf Gold 4 Pack has no free spins at all, so the column is 0 in every row of that study |

Within a mode the rows run session by session, and inside a session in the order played: a mode's rows are its sessions laid end to end. A round is identified by `mode`, `session` and `round` together.

The return of a mode, in percent, is 100 × the sum of `return_credits` divided by the sum of `debit_credits` over its rows. Demo credits, not money.

## `studies/<study>/other-bonuses.csv` (one row per round that started a bonus other than free spins)

Only in the folders of games that have such a bonus. So far: the Money Respin of Wolf Gold (471 rows) and the bonus wheel, bonus and super bonus of Wolf Gold 4 Pack (1,537 rows).

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `started_by` | text | | what started it: `moons` (moons on the reels of a paid spin), `scatters` (three scatters, which turned the bonus wheel), `bought` (the bonus buy, which turns the wheel) or `during free spins` (moons on one of the free spins of that round) |
| `wheel_stop` | text | | where the bonus wheel stopped: `Bonus`, `Super bonus` or a prize, `Mini` 10×, `Midi` 25×, `Minor` 100×, `Major` 500× or `Grand` 5,000× the bet; empty when no wheel turned |
| `bonus` | text | | the bonus that was played: `money respin` on Wolf Gold; `bonus` (its lower grids start closed) or `super bonus` (all four grids open from the start) on Wolf Gold 4 Pack; empty when the wheel stopped on a prize |
| `lower_grids_opened_later` | text | | for `bonus` only: `yes` when a gold moon opened the lower grids on the way, `no` when none did; empty in the other rows |
| `round_return_x_bet` | decimal | × the bet | what the whole round paid back as a multiple of the bet: `return_credits` ÷ 0.25, the bet in both studies. Line wins of the round are in it, so a wheel that stopped on the 100× Minor can stand at 100.8. For a bought wheel too it is a multiple of the bet, not of the price of 100× the bet |

**These counts are descriptive.** The files were made after the counts, from the messages the game sent in every counted round. Where the wheel stopped was not registered beforehand. `reproduce.cjs` does not use these files, and their digests are in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops when a row has no round in `rounds.csv` or another return than that round.

## `studies/<study>/fishermen.csv` (one row per spin that fed a fisherman)

Only in the folder of Big Bass Trophy Catch (4,533 rows). Three fishermen stand beside the reels of that game. Scatters on a spin can feed one of them, and a feeding sometimes starts his free spins.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `fisherman_free_spins` | integer | free spins | which fisherman was fed, named by the free spins he gives: 10, 15 or 20 |
| `earlier_feedings` | integer | | how often he had been fed before, counted since he last started the free spins or since the session began |
| `fisherman_started_free_spins` | integer | | 1 when this feeding started his free spins, 0 when it did not |
| `scatters_on_the_reels` | integer | | scatters on the reels of that spin, 2 or 3. Three start the free spins by themselves, so in the 15 rows with a 3 the spin did start free spins, but not his |

The file was made after the count, from the messages the game sent in every counted round. The question behind it, whether a fuller fisherman starts the free spins sooner, was not part of the registration; how it would be tested was written down before the count was finished. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops when a row does not fit `rounds.csv` or the feedings before it.

## `studies/<study>/analysis.json` (the figures `reproduce.cjs` rebuilds)

`node reproduce.cjs` in a study folder checks the files against the digests in `manifest.json` and rebuilds this file from `rounds.csv`, byte for byte. Under `modes.<mode>`:

| Field | Meaning |
|---|---|
| `acceptedRounds`, `sessions` | paid rounds and sessions counted in the mode |
| `actualDebitCredits`, `totalWagerCredits`, `totalReturnCredits` | cost of one round; total staked; total paid back (demo credits) |
| `observedReturnPercent` | total paid back ÷ total staked × 100 |
| `returnPercentInterval95` | 95% range of that return, from resampling whole sessions (`methodology.draws` draws, seed in `methodology.seed`) |
| `organicOrPurchasedFeatureStarts`, `featureStartsPer100Rounds`, `featureStartsPer100Credits` (+ `…Interval95`) | free-spin features started, and how often; 0 for Wolf Gold 4 Pack, whose bonuses are no free spins and stand in `other-bonuses.csv` |
| `averageStakeCreditsPerFeature` | credits staked per free-spin feature started; null when none started |
| `zeroReturnFraction`, `netLossFraction`, `costRecoveryFraction` | share of rounds that paid nothing; that paid back less than their cost; that paid back their cost or more |
| `payoutMultiplesOfDebit`, `payoutMultiplesOfBase` | quantiles (0.05, 0.5, 0.95, 0.99) of a round's return as a multiple of its cost, and of the base bet |
| `maxObservedBaseMultiplier` | the largest round, as a multiple of the base bet |
| `largestRoundShareOfReturn`, `topOnePercentShareOfReturn`, `returnPercentWithoutLargestRound` | how much of the return the largest round and the top 1% of rounds carried, and the return without the largest round |
| `fixedRoundReplay`, `fixedOutlayReplay` | the rounds cut into non-overlapping windows (a fixed number of rounds, or a fixed outlay) inside sessions: net result percentiles, the share of windows that lost, the median drawdown |

How far to trust such a range: a 95% range should miss the true value one time in twenty. Tested on the rounds of these studies it is nearer one in ten, and a miss nearly always sits too low, because a big win that did not land in a count cannot be in its range. How that was tested: https://slotaudit.com/methodology

Comparisons between two modes of one study sit beside `modes`, named for the first mode minus the second: `anteMinusStandard`, `superMinusRegularBuy` (super bonus buy minus bonus buy) and `stickyMinusRainingWildsBuy` (Sticky Wilds bonus buy minus Raining Wilds bonus buy). Each holds the difference in return in percentage points (`returnPercentagePoints`, with `returnInterval95`) and in features started per 100 credits (`featureStartsPer100Credits`, with `featureStartsInterval95`). The comparisons of two buys add the difference of the median round as a multiple of its price (`medianReturnInDebitMultiples`) and of the share of rounds that paid their price back, in percentage points (`breakEvenPercentagePoints`). A 95% range that holds 0 does not rank the two modes.

`roundsOutsideTheCount` (where present) lists paid rounds that are on file but not in the figures, such as rounds that never finished, with their bounds: per mode, the return with every open round at what it had paid when it stopped (`returnPercentOpenAtLow`) and at the maximum win the game states (`returnPercentOpenAtHigh`). Where the demo names no maximum win (`maximumWinMultiplier` is null; so far Sweet Bonanza, The Dog House Megaways and Wolf Gold), an open round has a low bound only: `openHighReturnCredits` and `returnPercentOpenAtHigh` are null and no upper figure is given. The other fields per mode: `acceptedRounds` and `acceptedReturnPercent` (the counted rounds), `openRounds`, `openDebitCredits` and `openLowReturnCredits` (the open rounds, their cost and what they had paid when they stopped), `settledNotAcceptedRounds` and `settledNotAcceptedReturnCredits` (finished rounds left out by their position, such as a spin after the last of a session's allocation) and `paidRoundsOnFile` (all of them together). The study pages also show figures cut from the same rounds when the site is built (waits for free spins or another bonus, budgets, session paths, the middle 100-spin stretch); those are not in this file and `reproduce.cjs` does not rebuild them. `summary.csv` and the Python loader reproduce the middle 100-spin stretch with the pages' rule.

## `studies/<study>/manifest.json`

What was registered before counting and how to check the files: the game and its version (`measurement.providerGameId`, `nativeVersion`), the RTP the demo states per mode (`measurement.rtp.percentByMode`; where the demo states none per mode, `measurement.rtp.basis` is `unavailable` and there is no `percentByMode`), stakes and targets per mode (`cohorts`), the column list (`fields`), rounds outside the count (`roundsOutsideTheCount`: each open round with its mode, session, the round it followed, its cost and its bounds in credits; `session` is null when the open round was the first of its session, so that session has no counted round; `highReturnCredits` is null where the demo names no maximum win), and the SHA-256 digest and size of each file (`files`).

## `summary.csv` (one row per study and mode)

| Column | Type | Meaning |
|---|---|---|
| `study`, `game`, `studio`, `published`, `study_page` | text, date | the study and its page on slotaudit.com |
| `mode`, `paid_rounds`, `sessions`, `cost_per_round_credits` | text, integer, decimal | the mode and its size |
| `stated_rtp_percent` | decimal | the RTP stated for the mode, in percent; empty where no figure is stated for that mode |
| `stated_rtp_source` | text | who states it: `game`, the demo itself for this mode (`manifest.json`), or `studio`, the studio's own game page where the demo states none for that mode (so far The Dog House: 96.51 from https://www.pragmaticplay.com/en/games/the-dog-house-slot/, read 2026-12-16; The Dog House Megaways: 96.55 for the whole game, from https://www.pragmaticplay.com/en/games/the-dog-house-megaways-slot/, read 2026-12-16, in its standard row; Bigger Bass Bonanza: 96.71 from https://www.pragmaticplay.com/en/games/bigger-bass-bonanza/, read 2026-12-23; Sweet Bonanza: 96.48 for the whole game, from https://www.pragmaticplay.com/en/games/sweet-bonanza-slot/, read 2026-12-24, in its standard row, while its demo names 96.49 and 96.60 without saying for which bet; Wild West Gold: 96.51 for the whole game, from https://www.pragmaticplay.com/en/games/wild-west-gold-slot/, read 2026-12-23, in its standard row; Wolf Gold: 96.01 from https://www.pragmaticplay.com/en/games/wolf-gold-slot/, read 2026-12-23, while its demo names 96.00 without saying for which bet, the figure its study page uses). Empty with the figure: the two bonus buys of The Dog House Megaways, the ante bet and bonus buy of Sweet Bonanza and the bonus buy of Wild West Gold have no stated figure of their own |
| `observed_return_percent`, `observed_return_ci95_low`, `observed_return_ci95_high` | decimal | what the sample paid back, with its 95% range (from `analysis.json`) |
| `middle_100_spin_return_percent` | decimal | median return of consecutive runs of 100 paid rounds of the mode, in the order played, sessions end to end (the rule of the study pages, which print it rounded); empty for bonus buys |

## `casinos/stated-rtp.csv` (one row per figure a casino states)

The RTP that licensed online casinos print on their own public game pages, beside the studio's top figure. **Stated by the casino, not measured.** Source: https://slotaudit.com/casinos. Every column is described in `casinos/README.md`.

## `time-of-day/hours.csv` (one row per slot and clock hour)

Standard spins by the clock hour (UTC+1) in which they were played, for the studies whose play times are on file: `slot`, `hour_utc_plus_1`, `standard_spins`, `spins_that_paid` and `returned_per_100_staked`. Source: https://slotaudit.com/guides/do-slots-pay-more-at-night. The method, every column and the study behind each slot are in `time-of-day/README.md`.

## `same-slot/groups.csv` (one row per slot that has a counterpart under another name)

Slots that open with the same settings and carry the same stated figures, under different names: **165 slots in 72 groups**, found among 1,194 demos of ten studios on 23 December 2026. Source: https://slotaudit.com/guides/same-slot-different-name

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `group` | integer | | number of the group: the rows with the same number belong together |
| `studio` | text | | the studio of the slots; every group is within one studio |
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `rtp` | decimal | percent | the RTP stated for the slot, as on that page; empty where the page gives a list of versions instead |
| `max_win` | integer | × the bet | the maximum win stated for the slot, as on that page; empty where none is stated |
| `volatility_word` | text | | the studio's word for its volatility: the one on the game's rules screen where that was read, else the one on that page; empty where there is none |
| `same_stated_odds` | text | | `yes` where Pragmatic Play's own odds of winning agree within the group too: a normal spin or an ante bet within 1%, a bought feature within 3%. Empty where fewer than two of its slots are in the list of those odds, which is of Pragmatic Play only |

How a group was found: before the first spin a demo receives a message with its settings, which hold what every symbol pays, the bets and buys and, at Pragmatic Play, the strips of symbols on the reels. Those messages are equal in every field that describes the game; session values, names, addresses, balances, dates and the symbols on the screen are left out, and a symbol may be called differently as long as one name stands for one name everywhere. A figure that is stated for both slots and differs ends the match: RTP, maximum win, hit rate, the price or RTP of a bought feature, odds.

How to read it: the file says what is equal and no more. The studios do not say, on the pages read for it, that two of their games are one machine, and the draw itself happens on their server, where no demo shows it. What was counted on one slot is the result of that slot, never of another one in its group. A slot that is missing was not compared or did not match.

Two pairs were counted on both sides in `studies/`, 101,000 rounds per slot: Gates of Olympus and Starlight Princess, and Gates of Olympus 1000 and Starlight Princess 1000. Twelve comparisons between them (how often a spin paid, how often free spins started, what 100 spins gave back, what a bonus buy gave back) show no difference beyond chance: the smallest p-value is 0.045, where the limit for twelve comparisons is 0.0042.

One group shows two maximums, because the pages of its slots quote different places: a banner in its demo for Sweet Bonanza (21,100), and for Sweet Bonanza Xmas the largest prize in the file that every Pragmatic Play demo loads (5,900). That file gives both slots the same largest prize.

## `volatility-label/results.csv` (one row per counted slot whose rules screen names its volatility)

The word on a slot's own rules screen beside what its standard spins did: **22 counted slots, 1,200,000 standard spins**, all of Pragmatic Play and all in `studies/`. Source: https://slotaudit.com/guides/can-you-trust-slot-volatility

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `word_on_rules_screen` | text | | `low`, `medium` or `high`: the word on the rules screen of the official demo |
| `standard_spins`, `stretches_of_100` | integer | | the standard spins counted, and the stretches of 100 they make in the order they were played |
| `return_1_in_10_below`, `return_middle`, `return_1_in_10_above` | decimal | percent of the stake | 1 in 10 stretches gave back less than the first; the middle stretch gave back the second; 1 in 10 gave back more than the third |
| `range` | decimal | percentage points | `return_1_in_10_above` minus `return_1_in_10_below`: how far 100 spins swing |
| `range_low_95`, `range_high_95` | decimal | percentage points | the 95% range of `range`, from drawing the stretches of the slot again 2,000 times |
| `stretches_back_under_half_percent`, `stretches_ahead_percent` | decimal | percent | share of the stretches that gave back less than half of the stake, and at least the stake |
| `money_from_wins_100x_percent` | decimal | percent | share of all the money paid back that came from spins of 100 times the bet or more |
| `spins_that_paid_percent` | decimal | percent | share of the spins that paid anything |
| `wins_of_100x`, `one_100x_win_in` | decimal | spins | spins that paid 100 times the bet or more, their bonus included, and one such win in how many spins |
| `return_all_spins_percent` | decimal | percent of the stake | what all the spins together gave back |

The method was written down before the figures were looked at, with `range` as the measure that decides. `spins_that_paid_percent` and `one_100x_win_in` were added after the first look, because the rules screen says of a high slot that it pays less often and has a higher chance of big wins in a short time. Wolf Gold was counted too and is left out, because no rules screen with a word was read for it. The studio does not publish how it chooses the word, so nothing here says that a word is wrong.

## `signs-before-a-bonus/results.csv` (one row per slot and comparison)

What the standard spins of a slot did just before a bonus and after a big win, beside any of its spins: **242 comparisons on 22 counted slots**, all of Pragmatic Play and all in `studies/`. Source: https://slotaudit.com/guides/can-you-tell-when-a-slot-will-pay

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `comparison` | text | | which spins were looked at and what was asked of them: eleven per slot, named below |
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `spins_looked_at` | integer | | the spins in those places; a spin counts once, also when two bonuses follow it |
| `spins_that_did_it` | integer | | how many of them did what the comparison asks |
| `share_percent` | decimal | percent | `spins_that_did_it` out of `spins_looked_at` |
| `any_spin_percent` | decimal | percent | the same share over any spin of that slot |
| `difference_low_95`, `difference_high_95` | decimal | percentage points | the 95% range of `share_percent` minus `any_spin_percent` |

The eleven comparisons: the 10, 25 and 50 spins before a bonus, how many paid something and how many paid 5 times the bet or more (six); the 10, 25 and 50 spins before a bonus that paid 100 times the bet or more, how many paid something (three); the 100 spins after a win of 50 times the bet or more, how many paid something and how many started a bonus (two).

How it was counted: a bonus is a round with free spins (`free_spin_steps` above 0); a feature without free spins, such as the money respin of Wolf Gold, does not make a round a bonus here. A session is never joined to the next one. Before a bonus, the bonus rounds themselves stay out on both sides, and a spin takes part only when that many spins follow it in its session. After a big win every standard spin takes part. The method was written down before the figures were looked at. It is an extra look at the rounds and was not part of the registration of any count.

How to read it: luck alone puts about 12 of the 242 rows outside their range; 14 are, 7 above and 7 below. The rows of one slot overlap, since the 10 spins before a bonus are also among the 25 and the 50. The slots are not thrown on one heap: the guide adds up the differences per slot. Wolf Gold 4 Pack is not in the file, because it has no free spins. Two scatters on the screen are not in the published rounds, so they are not tested.

## `after-a-bonus/results.csv` (one row per way of spinning, comparison and slot)

What the spins after a bonus did, beside all spins on the same slot: **22 slots with the standard bet and 11 with the ante bet**, all of Pragmatic Play and all in `studies/`. Source: https://slotaudit.com/guides/should-you-stop-after-a-bonus

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode` | text | | `standard` or `ante`, as in `rounds.csv` of the study. The ante bet is a second, separate look with the same questions |
| `comparison` | text | | which spins were looked at and what was asked of them: fourteen per slot, named below |
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `looked_at` | integer | | the spins in those places; a spin counts once, also when it follows two bonuses. In the last comparison: the runs of 100 spins |
| `did_it` | integer | | how many of them did what the comparison asks |
| `share_percent` | decimal | percent | `did_it` out of `looked_at` |
| `any_time_percent` | decimal | percent | the same share over all spins of that slot in that mode; in the last comparison over every run of 100 spins that can be cut from its sessions |

The fourteen comparisons: the 20, 50 and 100 spins after a bonus, how many paid something, how many paid 5 times what a spin costs or more and how many started the next bonus (nine); the 100 spins after a bonus that paid 100 times what a spin costs or more, and after one that paid less than 20 times that, how many paid something and how many started the next bonus (four); and the 100 spins after a bonus taken together, how many of those runs ended ahead (one).

How it was counted: a bonus is a round with free spins (`free_spin_steps` above 0), and what the free spins pay is part of that one round. A session is never joined to the next one. In the last comparison every bonus with 100 spins after it in its session gives one run, and a bonus inside a run already used starts no new one. The method was written down before the figures were looked at. It is an extra look at the rounds and was not part of the registration of any count.

How to read it: every slot is held against itself, and the slots are never thrown on one heap: the guide adds up the differences per slot. Added up that way none of the fourteen comparisons differs by more than chance explains, with the standard bet or with the ante bet (limit: 0.05 divided by fourteen). A single row can lie further off by luck. Wolf Gold 4 Pack is not in the file, because it has no free spins; on Wolf Gold only the free spins count as a bonus here, not its money respins.

## `win-odds/stated.csv` (one row per slot, way of playing and RTP version)

The odds Pragmatic Play itself states that a spin or a bought feature pays back **more than it cost**: **3,629 rows for 532 slots**. Stated by the studio, not measured. Source: https://slotaudit.com/guides/what-are-the-odds-of-winning-on-a-slot

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `option` | text | | the way of playing, in the studio's words: `Normal spin` is a standard spin, the others are ante bets and bought features. Beware the Deep Megaways states a best and a worst case for its buys, Zeus vs Hades – Gods of War states its odds per side |
| `price_in_bets` | decimal | × the normal bet | what one round costs; empty where the studio's line could not be matched for certain with a priced option of the slot. A bet multiplier in the name of an option is the game's own unit, not the price: a normal spin is 10x on Big Bass Reel Repeat, so its 15x ante bet costs 1.5 bets, and 20x on Santa's Xmas Rush, so its 30x ante bet costs 1.5 bets too |
| `rtp_version` | decimal | percent | the RTP version the odds belong to. Casinos also state versions that are not in the studio's list, so it is not complete |
| `stated_one_in` | decimal | rounds | one round in this many pays back more than it cost |

Where it comes from: the script that every Pragmatic Play demo loads before its first spin (https://demogamesfree.pragmaticplay.net/gs2c/common/v3/games-html5/operator_logos/logo_info.js), read on 23 December 2026. The game prints these odds only where a country asks for them. A slot is matched on the game code in the address of its demo, never on its name. Left out are Joker's Jewels, for which the script gives one RTP three times with three different odds, and one line each of Book of Vikings, John Hunter and the Book of Tut and Diamond Strike, which repeats or passes the RTP above it.

## `win-odds/counted.csv` (one row per study and way of playing)

Those odds beside the rounds in `studies/`: **62 ways of playing on 23 slots**, each against the highest RTP version the studio names. Source: https://slotaudit.com/guides/what-are-the-odds-of-winning-on-a-slot

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot`, `study`, `mode` | text | | the slot, its study and the way of playing, as in `rounds.csv` of that study |
| `rounds` | integer | rounds | paid rounds counted |
| `rounds_that_paid_something` | integer | rounds | how many of them paid anything back, their bonus included |
| `rounds_that_paid_more_than_they_cost` | integer | rounds | how many of them paid back more than they cost |
| `counted_one_in` | decimal | rounds | `rounds` divided by `rounds_that_paid_more_than_they_cost` |
| `stated_one_in` | decimal | rounds | the studio's figure, from `stated.csv` |
| `chance_of_a_gap_this_large` | decimal | 0 to 1 | the chance of a gap at least this large when the stated odds are right (two-sided binomial test; the normal curve where 200 or more such rounds are expected) |

The script does not say what it calls winning, so two readings were held against the rounds. Read as "more than the price", no row differs by more than chance explains (limit: 0.05 divided by the number of rows). Read as "at least the price", 27 of the 62 rows do. The Dog House Megaways has one stated line for its two bonus buys, so both of its rows stand beside that line. The rounds of Zeus vs Hades – Gods of War are all on the Hades side, so its rows stand beside the lines that end in `in Hades mode`.

## `when-to-stop/results.csv` (one row per counted slot)

The standard spins of `studies/`, cut into evenings of 500: **2,533 evenings on 23 slots**, 1,266,500 spins. Source: https://slotaudit.com/guides/when-to-stop-playing-a-slot

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `evenings_of_500_spins` | integer | | evenings cut from the standard spins of the slot |
| `stood_10_bets_ahead_percent`, `stood_25_bets_ahead_percent`, `stood_50_bets_ahead_percent`, `stood_100_bets_ahead_percent` | decimal | percent | share of the evenings that stood at least that many bets ahead at some moment |
| `ended_ahead_percent` | decimal | percent | share of the evenings that ended above the start |
| `highest_point_middle_bets` | decimal | × the bet | the middle of the evenings' highest points, counted from the start; an evening that never got above the start counts as 0 |
| `evenings_up_50` | integer | | evenings that stood at least 50 bets ahead at some moment |
| `of_those_ended_50_or_more_ahead`, `of_those_ended_a_little_ahead`, `of_those_ended_at_or_below_start` | integer | | where those evenings ended: at least 50 bets ahead, ahead by less than 50, at the start or below it |
| `evenings_down_50`, `evenings_down_100` | integer | | evenings that stood at least 50 or 100 bets below the start at some moment |
| `of_those_50_down_back_to_even`, `of_those_100_down_back_to_even` | integer | | how many of those stood at the start or above it again later in the same evening |

What an evening is: 500 standard spins in a row inside one recorded session, cut from its first spin on, without overlap. The rest of a session, shorter than that, is not used, and no evening is left out for what happened in it. The balance starts at 0 and is kept in bets, at one flat bet; what a spin pays holds its whole bonus. The questions were written down before the figures were looked at.

How to read it: two slots with a hundred evenings each easily end up 10 points apart in a share by luck alone. In this version of the file, with 23 slots, five of the twelve shares do differ between slots by more than luck gives: how often an evening stood 10 or 25 bets ahead, how often it fell 50 or 100 behind, and how often it came back to even from 50 behind (each share against evenings dealt over the slots at random; limit: 0.05 divided by twelve). None of it says what the next spin does: the guide holds the spins that came after 50 bets ahead and after 100 behind against what the same slots normally pay, and finds no difference. It also sets five ways to stop side by side; those figures are not in this file. All the slots are of one studio, played in its official demo, and raising the bet was not tested.

## `trial-rounds/trials.csv` (one row per study and way of playing that had a trial)

Rounds played to test the software on a game before its count was registered: **16 of the 23 counts, 137,387 rounds**. None of them is in `studies/` or in any other table here. Source: https://slotaudit.com/methodology

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slug` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `way_of_playing` | text | | the way of playing, as `mode` in `rounds.csv` of the study. On The Dog House Megaways it says `bonus_buy` without naming which of the two buys of that game |
| `sessions`, `rounds` | integer | | playing sessions of the trial, and the paid rounds in them that the software read to the end |
| `cost_credits`, `returned_credits` | decimal | demo credits | what those rounds cost and paid back, free spins and every other bonus included |
| `rounds_not_read` | integer | | paid rounds on which the software stopped; they are in none of the other columns |
| `first_day`, `last_day` | date | | the first and the last day of the trial |
| `study` | text | | the study that followed, as in its address `https://slotaudit.com/studies/<study>` |

Why they are here: what a trial paid was known before the count that followed began, so a reader should be able to know it too. A trial has no registered size, and a session of it ends where the software stops. What it paid back is therefore no result of the slot, and it is never added to one. Tests from before 17 December 2026 are not in the file.

## Licences

Data (the files above): CC BY 4.0, see `LICENSE` and `LICENSE-DATA.md`. Scripts (`reproduce.cjs`, `tools/`, `python/`, `notebooks/`): MIT, see `LICENSE-CODE.md`.
