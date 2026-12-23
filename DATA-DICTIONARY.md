# Data dictionary

Every file in this repository, what a row or field is, and its unit. Source of everything here: https://slotaudit.com (studies at /studies, casino figures at /casinos, clock hours at /guides/do-slots-pay-more-at-night). Method: https://slotaudit.com/methodology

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

Comparisons between two modes of one study sit beside `modes`, named for the first mode minus the second: `anteMinusStandard`, `superMinusRegularBuy` (super bonus buy minus bonus buy) and `stickyMinusRainingWildsBuy` (Sticky Wilds bonus buy minus Raining Wilds bonus buy). Each holds the difference in return in percentage points (`returnPercentagePoints`, with `returnInterval95`) and in features started per 100 credits (`featureStartsPer100Credits`, with `featureStartsInterval95`). The comparisons of two buys add the difference of the median round as a multiple of its price (`medianReturnInDebitMultiples`) and of the share of rounds that paid their price back, in percentage points (`breakEvenPercentagePoints`). A 95% range that holds 0 does not rank the two modes.

`roundsOutsideTheCount` (where present) lists paid rounds that are on file but not in the figures, such as rounds that never finished, with their bounds: per mode, the return with every open round at what it had paid when it stopped (`returnPercentOpenAtLow`) and at the maximum win the game states (`returnPercentOpenAtHigh`). Where the demo names no maximum win (`maximumWinMultiplier` is null; so far The Dog House Megaways and Wolf Gold), an open round has a low bound only: `openHighReturnCredits` and `returnPercentOpenAtHigh` are null and no upper figure is given. The other fields per mode: `acceptedRounds` and `acceptedReturnPercent` (the counted rounds), `openRounds`, `openDebitCredits` and `openLowReturnCredits` (the open rounds, their cost and what they had paid when they stopped), `settledNotAcceptedRounds` and `settledNotAcceptedReturnCredits` (finished rounds left out by their position, such as a spin after the last of a session's allocation) and `paidRoundsOnFile` (all of them together). The study pages also show figures cut from the same rounds when the site is built (waits for free spins or another bonus, budgets, session paths, the middle 100-spin stretch); those are not in this file and `reproduce.cjs` does not rebuild them. `summary.csv` and the Python loader reproduce the middle 100-spin stretch with the pages' rule.

## `studies/<study>/manifest.json`

What was registered before counting and how to check the files: the game and its version (`measurement.providerGameId`, `nativeVersion`), the RTP the demo states per mode (`measurement.rtp.percentByMode`; where the demo states none per mode, `measurement.rtp.basis` is `unavailable` and there is no `percentByMode`), stakes and targets per mode (`cohorts`), the column list (`fields`), rounds outside the count (`roundsOutsideTheCount`: each open round with its mode, session, the round it followed, its cost and its bounds in credits; `session` is null when the open round was the first of its session, so that session has no counted round; `highReturnCredits` is null where the demo names no maximum win), and the SHA-256 digest and size of each file (`files`).

## `summary.csv` (one row per study and mode)

| Column | Type | Meaning |
|---|---|---|
| `study`, `game`, `studio`, `published`, `study_page` | text, date | the study and its page on slotaudit.com |
| `mode`, `paid_rounds`, `sessions`, `cost_per_round_credits` | text, integer, decimal | the mode and its size |
| `stated_rtp_percent` | decimal | the RTP stated for the mode, in percent; empty where no figure is stated for that mode |
| `stated_rtp_source` | text | who states it: `game`, the demo itself for this mode (`manifest.json`), or `studio`, the studio's own game page where the demo states none for that mode (so far The Dog House: 96.51 from https://www.pragmaticplay.com/en/games/the-dog-house-slot/, read 2026-12-16; The Dog House Megaways: 96.55 for the whole game, from https://www.pragmaticplay.com/en/games/the-dog-house-megaways-slot/, read 2026-12-16, in its standard row; Bigger Bass Bonanza: 96.71 from https://www.pragmaticplay.com/en/games/bigger-bass-bonanza/, read 2026-12-23; Wild West Gold: 96.51 for the whole game, from https://www.pragmaticplay.com/en/games/wild-west-gold-slot/, read 2026-12-23, in its standard row; Wolf Gold: 96.01 from https://www.pragmaticplay.com/en/games/wolf-gold-slot/, read 2026-12-23, while its demo names 96.00 without saying for which bet, the figure its study page uses). Empty with the figure: the two bonus buys of The Dog House Megaways and the bonus buy of Wild West Gold have no stated figure of their own |
| `observed_return_percent`, `observed_return_ci95_low`, `observed_return_ci95_high` | decimal | what the sample paid back, with its 95% range (from `analysis.json`) |
| `middle_100_spin_return_percent` | decimal | median return of consecutive runs of 100 paid rounds of the mode, in the order played, sessions end to end (the rule of the study pages, which print it rounded); empty for bonus buys |

## `casinos/stated-rtp.csv` (one row per figure a casino states)

The RTP that licensed online casinos print on their own public game pages, beside the studio's top figure. **Stated by the casino, not measured.** Source: https://slotaudit.com/casinos. Every column is described in `casinos/README.md`.

## `time-of-day/hours.csv` (one row per slot and clock hour)

Standard spins by the clock hour (UTC+1) in which they were played, for the studies whose play times are on file: `slot`, `hour_utc_plus_1`, `standard_spins`, `spins_that_paid` and `returned_per_100_staked`. Source: https://slotaudit.com/guides/do-slots-pay-more-at-night. The method, every column and the study behind each slot are in `time-of-day/README.md`.

## Licences

Data (the files above): CC BY 4.0, see `LICENSE` and `LICENSE-DATA.md`. Scripts (`reproduce.cjs`, `tools/`, `python/`, `notebooks/`): MIT, see `LICENSE-CODE.md`.
