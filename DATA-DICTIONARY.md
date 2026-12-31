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
| `free_spin_steps` | integer | spins | how many free spins the round contained; 0 means no free spins. A round with another bonus, a respin or a bonus wheel, has its own row in `other-bonuses.csv`; what that bonus paid is in `return_credits`. Wolf Gold 4 Pack and Joker's Jewels have no free spins, so the column is 0 in every row of those two studies. Joker's Jewels has no other bonus either |

Within a mode the rows run session by session, and inside a session in the order played: a mode's rows are its sessions laid end to end. A round is identified by `mode`, `session` and `round` together.

The return of a mode, in percent, is 100 × the sum of `return_credits` divided by the sum of `debit_credits` over its rows. Demo credits, not money.

**Eight rounds show one free spin too many.** When a bonus reaches the top prize the game breaks it off. On two slots the game's own counter then stands one ahead, and the files took it over. It touches `free_spin_steps` of these super bonus buys, named by session and round: Sweet Rush Bonanza (3/11: 7, should be 6; 5/9: 9, should be 8; 9/5: 9, should be 8; 10/8: 17, should be 16; 40/9: 20, should be 19; 48/19: 9, should be 8; 51/18: 10, should be 9) and Big Bass Splash 1000 (43/15: 29, should be 28). What those rounds cost and paid is right. The files stay as they were published, because their digest belongs to the study. Source: https://slotaudit.com/corrections

## `studies/<study>/repeat/` (the second count of a slot that was counted twice)

So far Big Bass Bonanza 1000. Its first 50,000 standard spins had come out so high that a second count was registered, before its first round, with 50,000 standard spins at the same bet and nothing else. The folder holds that count: `rounds.csv` with the same columns, `analysis.json`, `manifest.json` and `reproduce.cjs`. The first count returned 122.14%, or 98.40% without its ten largest bonuses, and the second 91.70%.

They are two counts of one slot, and this is how the files keep them apart:

- In `summary.csv` and in the tables with all rounds the second count stands under `<study>/repeat`, in rows of its own. The numbers of its sessions start again at 1.
- The two are never added up or averaged, and neither replaces the other.
- A table with one row per slot rests on the first count. The totals of all counted rounds hold both.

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

## `studies/<study>/expanding-symbols.csv` (one row per free-spin bonus of a book slot)

Only in the folder of John Hunter and the Book of Tut (1,296 rows: 296 bonuses that spins brought and 1,000 bought ones). Before the free spins the game draws one symbol. When enough of them land on a free spin to win, that symbol grows over its reels.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `expanding_symbol` | text | | the symbol the game drew for this bonus: `10`, `J`, `Q`, `K`, `A`, `Scarab`, `Cat`, `Pharaoh` or `John Hunter` |
| `free_spins` | integer | free spins | how many free spins the bonus had, extra ones included; the same number as `free_spin_steps` in `rounds.csv` |
| `free_spins_with_growth` | integer | free spins | on how many of them the symbol grew over its reels |
| `full_screens` | integer | free spins | on how many of them it filled all five reels |
| `free_spins_return_x_bet` | decimal | × the bet | what the free spins paid together |
| `round_return_x_bet` | decimal | × the bet | what the whole round paid, the opening spin included: `return_credits` ÷ 0.10, the bet in this study. For a bought bonus too it is a multiple of the bet, not of the price of 100× the bet |

The file was made after the count, from the messages the game sent in every counted round. The four questions asked of it, their tests and their limits were fixed before the first round: https://slotaudit.com/data/expanding-symbols/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless the rows are exactly the rounds with free spins in `rounds.csv`, in the same order, with the same number of free spins and the same return.

## `studies/<study>/collecting-symbols.csv` (one row per free-spin bonus)

Only in the folder of Gravity Bonanza (1,162 rows: 162 bonuses that spins brought and 1,000 bought ones). In that game a black hole can swallow every symbol of one kind and pay for them. In the free spins it can carry a multiplier.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `free_spins` | integer | free spins | how many free spins the bonus had, extra ones included; the same number as `free_spin_steps` in `rounds.csv` |
| `times_extra_free_spins` | integer | | how many times extra free spins were won during the bonus |
| `collectors` | integer | free spins | on how many of the free spins the black hole came |
| `collectors_that_paid` | integer | free spins | on how many of those it paid something |
| `highest_multiplier` | integer | × | the highest multiplier it carried in this bonus: 1, 2, 3, 5 or 10; 0 when it did not come |
| `collectors_return_x_bet` | decimal | × the bet | what the black holes paid together |
| `free_spins_return_x_bet` | decimal | × the bet | what the free spins paid together, black holes included |
| `round_return_x_bet` | decimal | × the bet | what the whole round paid, the opening spin included: `return_credits` ÷ 0.20, the bet in this study. For a bought bonus too it is a multiple of the bet, not of the price of 100× the bet |
| `before_last_free_spin_x_bet` | decimal | × the bet | what the free spins had paid when the last one began |
| `collector_on_last_free_spin` | integer | | 1 when the black hole came on the last free spin, 0 when it did not |
| `collector_on_last_free_spin_x_bet` | decimal | × the bet | what it paid there |

The file was made after the count, from the messages the game sent in every counted round. The four questions asked of it, their tests and their limits were fixed before the first round. What the last free spin of a bonus did was not one of them: that was seen while reading the free spins after the count. Both are in https://slotaudit.com/data/collecting-symbols/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless the rows are exactly the rounds with free spins in `rounds.csv`, with the same number of free spins and the same return.

## `studies/<study>/empty-multipliers.csv` (one row per free spin)

Only in the folder of Sweet Bonanza Xmas (12,485 rows: 11,245 free spins of bought bonuses and 1,240 of bonuses that spins brought). In that game multipliers of 2x to 100x land in the free spins. They count only when the same free spin wins something.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `free_spin` | integer | | which free spin of the bonus, from 1 |
| `multipliers` | text | × | every multiplier on the screen when the symbols had stopped falling, joined with a plus sign, as in `3+4+5`; empty when there was none |
| `win_before_multipliers_x_bet` | decimal | × the bet | what the free spin had won before the multipliers were counted; where this is 0, they did nothing |
| `paid_x_bet` | decimal | × the bet | what the free spin paid: that win times the sum of the multipliers, or the win itself when there was none |

What a bonus paid beside its free spins, for the scatters that started it, is in `return_credits` of `rounds.csv` and not in this file. The file was made after the count, from the messages the game sent in every counted round. The four questions asked of it, their tests and their limits were fixed before the first round: https://slotaudit.com/data/empty-multipliers/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every round with free spins has all of them here, every line adds up and no bonus holds more than its round paid.

## `studies/<study>/ways-and-wins.csv` (one row per spin and per free spin)

Only in the folders of Buffalo King Megaways (65,562 rows: 50,000 standard spins with 1,302 free spins, and the opening spins of 1,000 bought bonuses with 13,260 free spins) and Madame Destiny Megaways (61,234 rows: 50,000 standard spins with 1,116 free spins, and the opening spins of 1,000 bought bonuses with 9,118 free spins). In these games every reel can show another number of symbols on every spin, and those numbers multiplied with each other are the ways to win. In the free spins of Buffalo King Megaways every wild is worth 2x, 3x or 5x. On Madame Destiny Megaways a wheel gives one multiplier for the whole bonus (`wheel.csv`).

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `free_spin` | integer | | which free spin of the bonus, from 1; 0 for the spin that was paid for |
| `reels` | text | symbols | how many symbols stood on each of the six reels, from left to right, joined with a hyphen. The extra row above reels 2 to 5 counts with the reel under it |
| `ways` | integer | | those six numbers multiplied with each other; 200,704 is the most there can be on both slots |
| `wilds` | integer | | on a free spin that won something: the wilds that counted. On one that won nothing: the wilds on the screen, which then did nothing. Empty for a paid spin, and in every row of Madame Destiny Megaways |
| `multiplier` | integer | × | the values of the wilds that counted, multiplied with each other; 1 when none did. On Madame Destiny Megaways what the wheel had given |
| `won_x_bet` | decimal | × the bet | what the spin had won before the multiplier, all its falls together, and what four or more bonus symbols paid |
| `paid_x_bet` | decimal | × the bet | what it paid: `won_x_bet` times `multiplier`. The lines of one round add up to its `return_credits` in `rounds.csv` |

The file was made after the count, from the messages the game sent in every counted round. For Buffalo King Megaways four questions, their tests and their limits were fixed before the first round. A fifth, whether a spin with more ways wins more often and pays more, was written down after the last round and before any figure was read. All five are in https://slotaudit.com/data/ways-and-wins/METHOD.md. For Madame Destiny Megaways the questions were fixed after the last round and before a figure about the ways was read: https://slotaudit.com/data/wheel/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every round has its spin and all its free spins here, every line adds up and every round paid what `rounds.csv` says.

## `studies/<study>/wheel.csv` (one row per free-spin bonus)

Only in the folder of Madame Destiny Megaways (1,121 rows: 1,000 bought bonuses and 121 that spins brought). In that game a wheel decides how many free spins a bonus has and what every win in them is multiplied with. The game sends a list of 28 combinations.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `place` | integer | | which combination came, by its place in that list, from 1 |
| `free_spins` | integer | free spins | how many that combination gave: 5, 8, 10 or 12 |
| `multiplier` | integer | × | what it multiplied every win with: 2, 3, 5, 8, 10, 15, 20 or 25 |
| `worth` | integer | | the two multiplied with each other. A sum of mine, the game does not show it |
| `later_wheels` | text | | what the wheel gave when it turned again during the free spins, as in `8+8x`: 8 more free spins and 8 added to the multiplier. Empty when it did not turn again; it did in 4 bonuses |
| `free_spins_played` | integer | free spins | how many the bonus had in the end, the same number as `free_spin_steps` in `rounds.csv` |
| `last_multiplier` | integer | × | the multiplier on the last free spin |
| `opening_paid_x_bet` | decimal | × the bet | what the spin that opened the bonus had paid |
| `free_spins_paid_x_bet` | decimal | × the bet | what the free spins paid. With `opening_paid_x_bet` it adds up to the `return_credits` of the round |
| `free_spins_paid_at_1x_x_bet` | decimal | × the bet | what they would have paid without the multiplier |

The questions, their tests and their limits were fixed after the last round and before a figure about the wheel was read: https://slotaudit.com/data/wheel/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every bonus has its row here, its wheels add up to the free spins it played and its two amounts to what the round paid.

## `studies/<study>/multiplied-wins.csv` (one row per win)

Only in the folder of Fruit Party (51,982 rows: 35,949 wins on standard spins, 1,960 in the free spins those brought, 14,069 in the free spins of 1,000 bought bonuses, and 4 on the spins that opened a bought bonus). In that game five or more of the same symbol that touch are a win, and a symbol in it can carry a multiplier.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `free_spin` | integer | | which free spin of the bonus, from 1; 0 for the spin that was paid for |
| `fall` | integer | | 1 for the first drop of symbols in that spin, 2 for the one after the first wins disappeared, and so on |
| `symbol` | text | | the winning symbol: `plum`, `star`, `heart`, `strawberry`, `orange`, `apple` or `grapes` |
| `symbols` | integer | symbols | how many of them touched |
| `with_2x`, `with_4x` | integer | symbols | how many of those carried 2x, and how many 4x |
| `multiplier` | integer | × | their values multiplied with each other, at most 256; 1 when there was none |
| `won_x_bet` | decimal | × the bet | what the win was worth without a multiplier |
| `paid_x_bet` | decimal | × the bet | what it paid: `won_x_bet` times `multiplier`. The wins of one round add up to its `return_credits` in `rounds.csv` |

A round that paid nothing has no row. Two wins of one fall can be equal in every column. The questions, their tests and their limits were fixed while the last spins were being played and before a figure of the count was read: https://slotaudit.com/data/multiplied-wins/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every round that paid something has its wins here and every round paid what `rounds.csv` says.

## `studies/<study>/free-spins-and-fish.csv` (one row per free spin, and per spin that opened a bonus or had the big fish)

Only in the folder of Big Bass Bonanza 1000, and about both of its counts (51,027 rows: 47,683 free spins, the 2,922 spins that opened their bonuses, and 422 ordinary spins with the 1,000x fish on the screen). In that game a fisherman pays every fish on the screen, and he lands in the free spins only.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `count` | text | | which count the round belongs to: `first` (`rounds.csv` of the study) or `repeat` (`repeat/rounds.csv`) |
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in the `rounds.csv` of that count |
| `free_spin` | integer | | which free spin of the bonus, from 1; 0 for the spin that was paid for |
| `money_times` | integer | × | what the level multiplied the fish with on that free spin: 1, 2, 3 or 10. Empty for the spin that was paid for |
| `fishermen`, `fish` | integer | | how many of each stood on the screen, read as the game paid it |
| `big_fish` | integer | | how many of those fish were worth 1,000 times the bet |
| `fish_worth_x_bet` | decimal | × the bet | what all fish on the screen were worth together |
| `money_paid_x_bet` | decimal | × the bet | what the fishermen collected: that worth, once for every fisherman, times `money_times` |
| `paid_x_bet` | decimal | × the bet | what the spin paid. The rows of one bonus add up to its `return_credits` in `rounds.csv` |
| `help` | text | | `hook`, `dynamite` or `bazooka` when one of them changed the screen; empty when none did |

One round paid less than its rows add up to: super bonus buy 24/11 of the first count (session 24, round 11) showed 21,408.2× the bet and was paid the top prize of 20,000×. An ordinary spin without the 1,000x fish has no row. The questions, their tests and their limits were fixed after the last round of both counts and before a figure about the fish was read: https://slotaudit.com/data/big-fish/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every bonus of both counts has all its free spins here and adds up to what it paid.

## `studies/<study>/spins-and-people.csv` (one row per spin and per free spin)

Only in the folder of Curse of the Werewolf Megaways (64,357 rows: 50,000 standard spins with 2,029 free spins, and the opening spins of 1,000 bought bonuses with 11,328 free spins). In that game four people stand beside the reels in the free spins. A werewolf takes lives from them, and whoever has lost five turns into one.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `free_spin` | integer | | which free spin of the bonus, from 1; 0 for the spin that was paid for |
| `kind` | text | | the kind of spin the game named: `plain`, `super` or `guaranteed`. Empty on free spins |
| `reels` | text | symbols | how many symbols stood on each of the six reels, from left to right, joined with a hyphen |
| `ways` | integer | | those six numbers multiplied with each other; 46,656 is the most there can be |
| `bonus_symbols`, `werewolves` | integer | | how many of each stood on the screen |
| `lives_taken` | integer | lives | how many the attacking werewolves took from the four people. Empty for the spin that was paid for |
| `turned_before`, `turned_now` | integer | people | how many of the four had turned before this free spin, and how many turned on it. Empty for the spin that was paid for |
| `free_spins_added` | integer | free spins | how many this spin gave |
| `paid_x_bet` | decimal | × the bet | what the spin paid itself. The rows of one round add up to its `return_credits` in `rounds.csv` |

The questions, their tests and their limits were fixed after the last round and before a figure about the werewolves, the people or the ways was read: https://slotaudit.com/data/turned/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every round has its spin and all its free spins here, the people who turned add up and every round paid what `rounds.csv` says.

## `studies/<study>/free-spins-and-screens.csv` (one row per free spin, and per spin that opened a bonus)

Only in the folder of The Dog House Multihold (12,996 rows: 11,713 free spins of 1,283 bonuses, and the 1,283 spins that opened them). In that game the free spins start on one screen of five reels. Three collected symbols open the next one, up to four.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `free_spin` | integer | | which free spin of the bonus, from 1; 0 for the spin that opened it |
| `screens_before`, `screens_after` | integer | screens | how many screens were open before and after it. Only the ones that were open before it played along |
| `collected` | integer | symbols | how many symbols it collected for the next screen |
| `free_spins_added` | integer | free spins | how many it gave |
| `opening_spin_paid_x_bet` | decimal | × the bet | what the spin that opened the bonus paid itself. Empty on free spins |
| `screen_1_paid_x_bet` to `screen_4_paid_x_bet` | decimal | × the bet | what each screen paid. 0 on the free spin that opened it, empty while it was closed. With `opening_spin_paid_x_bet` the rows of one round add up to its `return_credits` in `rounds.csv` |
| `stood_on_new_2_x_bet` to `stood_on_new_4_x_bet` | decimal | × the bet | what the winning lines on a screen would have been worth on the free spin that opened it, read from its symbols by the pay table. The game paid none of it and never promised it, so it is no money anybody missed. Empty on every other free spin |

All amounts are multiples of the bet of 0.20, for a bought bonus too. The questions, their tests and their limits were fixed after the last round and before a figure of what a screen pays was read: https://slotaudit.com/data/four-screens/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every bonus has all its free spins here, every screen opened on its third symbol and paid nothing on that free spin, and every round paid what `rounds.csv` says.

## `studies/<study>/wins-and-wilds.csv` (one row per kind of win in a spin)

Only in the folder of Buffalo King (20,307 rows for 51,531 wins: 13,600 rows on the rounds of the standard spins, their free spins with them, and 6,707 on the 1,000 bought bonuses). That game pays three or more of a symbol on reels next to each other, from the first one on, in 4,096 ways, so one spin can hold many wins and one wild can stand in several of them. In the free spins every wild carries 2x, 3x or 5x, and the wilds of one win are multiplied with each other: 3x and 5x make 15x.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `mode`, `session`, `round` | text, integer, integer | | the round, with the same values as in `rounds.csv` of the study |
| `free_spin` | integer | | which free spin of the bonus, from 1; 0 for the spin that was paid for |
| `symbol` | text | | the winning symbol: `buffalo`, `eagle`, `cougar`, `wolf`, `moose`, `A`, `K`, `Q`, `J`, `10` or `9` |
| `symbols` | integer | reels | on how many reels in a row it stood, 3 to 6 |
| `wilds` | integer | symbols | how many wilds stood in the win |
| `multipliers` | text | × | what those wilds carried on a free spin, from low to high, with a space between them. Empty without a wild, and on the spin that was paid for: there a wild multiplies nothing |
| `product` | integer | × | those multipliers multiplied with each other; 1 when there was none. The highest here is 108 |
| `ways` | integer | wins | how many wins of exactly this kind the spin held |
| `won_x_bet` | decimal | × the bet | what one of them is worth in the pay table |
| `paid_x_bet` | decimal | × the bet | what all of them paid: `won_x_bet` times `product` times `ways`. The rows of one round add up to its `return_credits` in `rounds.csv` |

A round that paid nothing has no row. The questions, the one test and its limit were fixed after the last round and before a figure of which wins had a wild in them was read: https://slotaudit.com/data/wild-products/METHOD.md. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`; `tools/build-metadata.mjs` stops unless every round that paid something has its wins here and every round paid what `rounds.csv` says.

## `studies/<study>/analysis.json` (the figures `reproduce.cjs` rebuilds)

`node reproduce.cjs` in a study folder checks the files against the digests in `manifest.json` and rebuilds this file from `rounds.csv`, byte for byte. Under `modes.<mode>`:

| Field | Meaning |
|---|---|
| `acceptedRounds`, `sessions` | paid rounds and sessions counted in the mode |
| `actualDebitCredits`, `totalWagerCredits`, `totalReturnCredits` | cost of one round; total staked; total paid back (demo credits) |
| `observedReturnPercent` | total paid back ÷ total staked × 100 |
| `returnPercentInterval95` | 95% range of that return, from resampling whole sessions (`methodology.draws` draws, seed in `methodology.seed`) |
| `organicOrPurchasedFeatureStarts`, `featureStartsPer100Rounds`, `featureStartsPer100Credits` (+ `…Interval95`) | free-spin features started, and how often; 0 for Wolf Gold 4 Pack, whose bonuses are no free spins and stand in `other-bonuses.csv`, and for Joker's Jewels, which has no bonus |
| `averageStakeCreditsPerFeature` | credits staked per free-spin feature started; null when none started |
| `zeroReturnFraction`, `netLossFraction`, `costRecoveryFraction` | share of rounds that paid nothing; that paid back less than their cost; that paid back their cost or more |
| `payoutMultiplesOfDebit`, `payoutMultiplesOfBase` | quantiles (0.05, 0.5, 0.95, 0.99) of a round's return as a multiple of its cost, and of the base bet |
| `maxObservedBaseMultiplier` | the largest round, as a multiple of the base bet |
| `largestRoundShareOfReturn`, `topOnePercentShareOfReturn`, `returnPercentWithoutLargestRound` | how much of the return the largest round and the top 1% of rounds carried, and the return without the largest round |
| `fixedRoundReplay`, `fixedOutlayReplay` | the rounds cut into non-overlapping windows (a fixed number of rounds, or a fixed outlay) inside sessions: net result percentiles, the share of windows that lost, the median drawdown |

How far to trust such a range: a 95% range should miss the true value one time in twenty. Tested on the rounds of these studies it is nearer one in ten, and a miss nearly always sits too low, because a big win that did not land in a count cannot be in its range. How that was tested: https://slotaudit.com/methodology

Comparisons between two modes of one study sit beside `modes`, named for the first mode minus the second: `anteMinusStandard`, `superMinusRegularBuy` (super bonus buy minus bonus buy) and `stickyMinusRainingWildsBuy` (Sticky Wilds bonus buy minus Raining Wilds bonus buy). Each holds the difference in return in percentage points (`returnPercentagePoints`, with `returnInterval95`) and in features started per 100 credits (`featureStartsPer100Credits`, with `featureStartsInterval95`). The comparisons of two buys add the difference of the median round as a multiple of its price (`medianReturnInDebitMultiples`) and of the share of rounds that paid their price back, in percentage points (`breakEvenPercentagePoints`). A 95% range that holds 0 does not rank the two modes.

`roundsOutsideTheCount` (where present) lists paid rounds that are on file but not in the figures, such as rounds that never finished, with their bounds: per mode, the return with every open round at what it had paid when it stopped (`returnPercentOpenAtLow`) and at the maximum win the game states (`returnPercentOpenAtHigh`). Where the demo names no maximum win (`maximumWinMultiplier` is null; so far Buffalo King, Curse of the Werewolf Megaways, John Hunter and the Book of Tut, Joker's Jewels, Sweet Bonanza, Sweet Bonanza Xmas, The Dog House Megaways and Wolf Gold), an open round has a low bound only: `openHighReturnCredits` and `returnPercentOpenAtHigh` are null and no upper figure is given. The other fields per mode: `acceptedRounds` and `acceptedReturnPercent` (the counted rounds), `openRounds`, `openDebitCredits` and `openLowReturnCredits` (the open rounds, their cost and what they had paid when they stopped), `settledNotAcceptedRounds` and `settledNotAcceptedReturnCredits` (finished rounds left out by their position, such as a spin after the last of a session's allocation) and `paidRoundsOnFile` (all of them together). The study pages also show figures cut from the same rounds when the site is built (waits for free spins or another bonus, budgets, session paths, the middle 100-spin stretch); those are not in this file and `reproduce.cjs` does not rebuild them. `summary.csv` and the Python loader reproduce the middle 100-spin stretch with the pages' rule.

## `studies/<study>/manifest.json`

What was registered before counting and how to check the files: the game and its version (`measurement.providerGameId`, `nativeVersion`), the RTP the demo states per mode (`measurement.rtp.percentByMode`; where the demo states none per mode, `measurement.rtp.basis` is `unavailable` and there is no `percentByMode`), stakes and targets per mode (`cohorts`), the column list (`fields`), rounds outside the count (`roundsOutsideTheCount`: each open round with its mode, session, the round it followed, its cost and its bounds in credits; `session` is null when the open round was the first of its session, so that session has no counted round; `highReturnCredits` is null where the demo names no maximum win), and the SHA-256 digest and size of each file (`files`).

## `summary.csv` (one row per study and mode, a second count in rows of its own)

| Column | Type | Meaning |
|---|---|---|
| `study`, `game`, `studio`, `published`, `study_page` | text, date | the study and its page on slotaudit.com. `<study>/repeat` is the second count of a slot that was counted twice, on the same page |
| `mode`, `paid_rounds`, `sessions`, `cost_per_round_credits` | text, integer, decimal | the mode and its size |
| `stated_rtp_percent` | decimal | the RTP stated for the mode, in percent; empty where no figure is stated for that mode |
| `stated_rtp_source` | text | who states it: `game`, the demo itself for this mode (`manifest.json`), or `studio`, the studio's own game page where the demo states none for that mode (so far The Dog House: 96.51 from https://www.pragmaticplay.com/en/games/the-dog-house-slot/, read 2026-12-16; The Dog House Megaways: 96.55 for the whole game, from https://www.pragmaticplay.com/en/games/the-dog-house-megaways-slot/, read 2026-12-16, in its standard row; Bigger Bass Bonanza: 96.71 from https://www.pragmaticplay.com/en/games/bigger-bass-bonanza/, read 2026-12-23; Sweet Bonanza: 96.48 for the whole game, from https://www.pragmaticplay.com/en/games/sweet-bonanza-slot/, read 2026-12-24, in its standard row, while its demo names 96.49 and 96.60 without saying for which bet; Sweet Bonanza Xmas: 96.48 for the whole game, from https://www.pragmaticplay.com/en/games/sweet-bonanza-xmas-slot/, read 2026-12-29, in its standard row, while its demo names 96.49 without saying for which bet; Fruit Party: 96.50 for the whole game, from https://www.pragmaticplay.com/en/games/fruit-party-slot/, read 2026-12-30, in its standard row, while its demo names 96.47 without saying for which bet, the figure its study page uses; Curse of the Werewolf Megaways: 96.50 for the whole game, from https://www.pragmaticplay.com/en/games/curse-of-the-werewolf-megaways-slot/, read 2026-12-30, in its standard row, while its demo names the same figure without saying for which bet; John Hunter and the Book of Tut: 96.50 for the whole game, from https://www.pragmaticplay.com/en/games/john-hunter-and-the-book-of-tut-slot/, read 2026-12-25, in its standard row, while its demo names the same figure without saying for which bet; Joker's Jewels: 96.50 from https://www.pragmaticplay.com/en/games/jokers-jewels-slot/, read 2026-12-30; Buffalo King: 96.06 for the whole game, from https://www.pragmaticplay.com/en/games/buffalo-king-slot/, read 2026-12-31, in its standard row, while its demo names the same figure without saying for which bet; Wild West Gold: 96.51 for the whole game, from https://www.pragmaticplay.com/en/games/wild-west-gold-slot/, read 2026-12-23, in its standard row; Wolf Gold: 96.01 from https://www.pragmaticplay.com/en/games/wolf-gold-slot/, read 2026-12-23, while its demo names 96.00 without saying for which bet, the figure its study page uses). Empty with the figure: the two bonus buys of The Dog House Megaways, the ante bet and bonus buy of Sweet Bonanza, the bonus buy of Sweet Bonanza Xmas, the bonus buy of Fruit Party, the bonus buy of Curse of the Werewolf Megaways, the bonus buy of John Hunter and the Book of Tut, the bonus buy of Buffalo King and the bonus buy of Wild West Gold have no stated figure of their own |
| `observed_return_percent`, `observed_return_ci95_low`, `observed_return_ci95_high` | decimal | what the sample paid back, with its 95% range (from `analysis.json`) |
| `middle_100_spin_return_percent` | decimal | median return of consecutive runs of 100 paid rounds of the mode, in the order played, sessions end to end (the rule of the study pages, which print it rounded); empty for bonus buys |

## `casinos/stated-rtp.csv` (one row per figure a casino states)

The RTP that licensed online casinos print on their own public game pages, beside the studio's top figure. **Stated by the casino, not measured.** Source: https://slotaudit.com/casinos. Every column is described in `casinos/README.md`.

## `casinos/licence-holders.csv` and `casinos/countries.csv` (one row per company and market, one row per market)

Every company on the online casino licence lists I read, and whether a visitor without an account sees an RTP on its public pages: `country`, `regulator`, `licence_holder`, `brands`, `sites`, `what_a_visitor_sees`, `note`, `casinos_with_figures`, `figures_read`, `figures_compared`, `below_top`, `register`, `register_read_on`, `country_page` and `source`. `countries.csv` holds the sums per market. **`not checked` says something about where I read from, the Netherlands, not about the company.** Source: https://slotaudit.com/casinos. Every column, and how it was read, are in `casinos/README.md`.

## `withdrawals/casinos.csv` and `withdrawals/times.csv` (one row per casino, one row per page and way of being paid)

What licensed casinos say about how long a withdrawal takes and what it can cost, from public pages read twice on 26 December 2026. **The casinos' own promises; no payout was tested.** Source: https://slotaudit.com/guides/how-long-does-a-casino-withdrawal-take. Every column, and what a 0 in the hours means, are in `withdrawals/README.md`.

## `bonus-lists/casinos.csv` and `bonus-lists/games.csv` (one row per casino, one row per game on a list)

The games that casinos print as left out of a bonus, or counting for less, read twice on 26 December 2026. **The lists are the casinos' own.** Source: https://slotaudit.com/guides/which-slots-do-not-count-towards-a-casino-bonus. Names are as printed, usually without the studio, and `0%` does not mean that you may play the slot. Every column, and which lists are the same, are in `bonus-lists/README.md`.

## `toto-casino/slots.csv` (one row per page of the casino)

What TOTO Casino, the casino of the Dutch state lottery, prints as the RTP of every slot it has, beside the figure of the studio where one was found: **4,643 pages**, read on 26 December 2026 and again on 31 December 2026. TOTO prints the first figure itself and the studios give the second. Nobody measured either of them here. TOTO files all of these pages as slots. 25 of them are something else by their name, such as Aviator and Mines, and stand here all the same; the page on slotaudit.com leaves those 25 and the two slips below out of its tables and its middle figure. Source: https://slotaudit.com/casinos/toto-casino/slots-by-rtp

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot`, `studio_as_toto_names_it` | text | | the slot and its studio, as TOTO names them |
| `rtp_printed_by_toto` | decimal | percent | the RTP on the page of TOTO Casino. Two pages print a figure below 10 that looks like a slip; they stand here as printed |
| `toto_says_changed_since` | text | | the day on which that page says the RTP was changed; `no date given` where it says so without a day; empty where it says nothing |
| `read_first`, `read_again` | date | | the days the page was read. The second is empty for one page that was gone by then |
| `toto_page` | text | | the page that was read |
| `rtp_of_the_studio` | decimal | percent | the RTP the studio gives; empty where none was found |
| `difference_in_points` | decimal | percentage points | the first minus the second; empty where the two cannot be compared |
| `beside_the_studio` | text | | what the two say beside each other, for example `the same` (0.05 points apart or less), `lower than the studio says` or `a lower version the studio names`; empty where there is nothing to compare |
| `slotaudit_page` | text | | the page of the slot on slotaudit.com, where there is one |

A lower figure at the casino is not a mistake: many studios sell a slot in more than one RTP version, and the casino picks one. This is one casino on two days. It says nothing about other casinos, and nothing about what a slot paid.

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

The word on a slot's own rules screen beside what its standard spins did: **35 counted slots, 1,850,000 standard spins**, all of Pragmatic Play and all in `studies/`. Source: https://slotaudit.com/guides/can-you-trust-slot-volatility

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

What the standard spins of a slot did just before a bonus and after a big win, beside any of its spins: **374 comparisons on 34 counted slots**, all of Pragmatic Play and all in `studies/`. Source: https://slotaudit.com/guides/can-you-tell-when-a-slot-will-pay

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

How to read it: luck alone puts about 19 of the 374 rows outside their range; 18 are, 10 above and 8 below. The rows of one slot overlap, since the 10 spins before a bonus are also among the 25 and the 50. The slots are not thrown on one heap: the guide adds up the differences per slot. Wolf Gold 4 Pack and Joker's Jewels are not in the file, because they have no free spins. Two scatters on the screen are not in the published rounds, so they are not tested.

## `after-a-bonus/results.csv` (one row per way of spinning, comparison and slot)

What the spins after a bonus did, beside all spins on the same slot: **34 slots with the standard bet and 12 with the ante bet**, all of Pragmatic Play and all in `studies/`. Source: https://slotaudit.com/guides/should-you-stop-after-a-bonus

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

How to read it: every slot is held against itself, and the slots are never thrown on one heap: the guide adds up the differences per slot. Added up that way none of the fourteen comparisons differs by more than chance explains, with the standard bet or with the ante bet (limit: 0.05 divided by fourteen). A single row can lie further off by luck. Wolf Gold 4 Pack and Joker's Jewels are not in the file, because they have no free spins; on Wolf Gold only the free spins count as a bonus here, not its money respins.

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

Those odds beside the rounds in `studies/`: **87 ways of playing on 35 slots**, each against the highest RTP version the studio names. Source: https://slotaudit.com/guides/what-are-the-odds-of-winning-on-a-slot

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot`, `study`, `mode` | text | | the slot, its study and the way of playing, as in `rounds.csv` of that study |
| `rounds` | integer | rounds | paid rounds counted |
| `rounds_that_paid_something` | integer | rounds | how many of them paid anything back, their bonus included |
| `rounds_that_paid_more_than_they_cost` | integer | rounds | how many of them paid back more than they cost |
| `counted_one_in` | decimal | rounds | `rounds` divided by `rounds_that_paid_more_than_they_cost` |
| `stated_one_in` | decimal | rounds | the studio's figure, from `stated.csv` |
| `chance_of_a_gap_this_large` | decimal | 0 to 1 | the chance of a gap at least this large when the stated odds are right (two-sided binomial test; the normal curve where 200 or more such rounds are expected) |

The script does not say what it calls winning, so two readings were held against the rounds. Read as "more than the price", no row differs by more than chance explains (limit: 0.05 divided by the number of rows). Read as "at least the price", 39 of the 87 rows do. The Dog House Megaways has one stated line for its two bonus buys, so both of its rows stand beside that line. The rounds of Zeus vs Hades – Gods of War are all on the Hades side, so its rows stand beside the lines that end in `in Hades mode`.

## `when-to-stop/results.csv` (one row per counted slot)

The standard spins of `studies/`, cut into evenings of 500: **3,806 evenings on 36 slots**, 1,903,000 spins. Source: https://slotaudit.com/guides/when-to-stop-playing-a-slot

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

How to read it: two slots with a hundred evenings each easily end up 10 points apart in a share by luck alone. In this version of the file, with 36 slots, eight of the twelve shares do differ between slots by more than luck gives: how often an evening stood 10, 25, 50 or 100 bets ahead, how often it fell 50 or 100 behind, and how often it came back to even from 50 or from 100 behind (each share against evenings dealt over the slots at random; limit: 0.05 divided by twelve). None of it says what the next spin does: the guide holds the spins that came after 50 bets ahead and after 100 behind against what the same slots normally pay, and finds no difference. It also sets five ways to stop side by side; those figures are not in this file. All the slots are of one studio, played in its official demo, and raising the bet was not tested.

## `trial-rounds/trials.csv` (one row per study and way of playing that had a trial)

Rounds played to test the software on a game before its count was registered: **29 of the 36 counts, 181,683 rounds**. None of them is in `studies/` or in any other table here. Source: https://slotaudit.com/methodology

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

## `two-scatters/slots.csv` (one row per slot)

Standard spins that ended one scatter short of the bonus, beside the bonuses: **32 slots, 1,750,000 standard spins**, 88,096 of them one short and 8,579 with a bonus. All of Pragmatic Play and all in `studies/`. Source: https://slotaudit.com/guides/why-do-you-keep-getting-two-scatters

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `scatters_needed` | integer | | how many scatters start the free spins, by the game's rules |
| `spins`, `bonuses` | integer | | standard spins read, and how many of them started free spins |
| `spins_one_short` | integer | | spins whose last screen held exactly one scatter fewer than needed and that started no free spins |
| `one_short_per_bonus` | decimal | | `spins_one_short` for every bonus |
| `spins_that_opened_one_short` | integer | | spins whose first screen held exactly one scatter fewer than needed |
| `of_those_still_a_bonus` | integer | | how many of those started the free spins after all |
| `one_short_if_reels_were_separate` | integer | | how many spins would have opened one short if every reel held a scatter as often as it did in the count, each without regard to the others |

First and last screen: on some of these slots symbols fall away after a win and others drop in, and on some Big Bass games a feature can still help after two scatters. The last screen is the one before any free spins begin. Every spin with enough scatters on it started the free spins. There are free spins with fewer scatters than needed on the last screen: 327 on Big Bass Trophy Catch. A feature of the game started those.

How it was counted: from the messages the games sent during the counts, which hold the screen of every spin. Each line was held against `rounds.csv` of the study: the same sessions and the same bonuses in the same order. The questions were written down before the outcomes were looked at, except one: that some sets of reels hold scatters in two places only (`two-scatters/reels.csv`) was found while counting, and then counted a second time with another script. Studies without a file: Gates of Olympus 1000 and Sugar Rush 1000 (the recordings are no longer complete); Joker's Jewels (it has no bonus); Wolf Gold 4 Pack (it has no free spins).

How to read it: in this count a spin that ended one short said nothing about the ones after it. In the next spin, the next ten and the next fifty of the same session came 524, 3,855 and 7,669 bonuses, where 528, 3,832 and 7,627 were to be expected from how often each slot brought one over its whole count. A spin counts once, also when it follows two that ended short.

## `two-scatters/reels.csv` (one row per slot and set of reels)

The same spins by the set of reels they used: **109 rows** for the same slots. Many games hold several sets and name the one they used in the message that brings the spin; a player does not see that. Source: https://slotaudit.com/guides/why-do-you-keep-getting-two-scatters

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `set_of_reels` | text | | the set of reels, by the number the game gives it; `-` for a game that names none |
| `spins` | integer | | standard spins on that set |
| `spins_that_opened_one_short`, `spins_that_opened_with_enough` | integer | | spins whose first screen held exactly one scatter fewer than needed, and spins whose first screen held enough |
| `spins_that_paid` | integer | | spins that paid anything back, free spins included |
| `returned_percent` | decimal | percent | what those spins paid back of what they cost, free spins included |
| `reel_1_scatter_percent` to `reel_7_scatter_percent` | decimal | percent | share of those spins with a scatter on that reel on the first screen; empty where the game has fewer reels |

How to read it: these spins are part of the ordinary return of the game like all others. From outside it cannot be seen whether a game picks the set before or after it has drawn the result. A few large wins weigh heavily on `returned_percent` of a set, so read it as a rough figure. A set without a scatter on a reel means that none was seen there in the count. The games also send a list of their reels when they start. For Bigger Bass Bonanza that list says the same: on its sets 1 and 2 three of the five reels hold no scatter. The list of Big Bass Bonanza shows a scatter on all five, also on its sets 1 and 2, so there it is the count alone.

## `two-scatters/spins/<slot>.csv.gz` (one line per spin)

One file per slot, packed with gzip. The lines stand in the order of the standard rounds in `rounds.csv` of the study, so the two can be laid side by side: take the rows with `mode` `standard`.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `session` | integer | | the playing session, as in `rounds.csv` |
| `scatters_per_reel` | text | | one digit per reel, from left to right: the scatters on it on the first screen. Read it as text, or the zeros in front are lost |
| `scatters_at_the_end` | integer | | scatters on the last screen, before any free spins began |
| `free_spins_started` | integer | | 1 when the spin started free spins, otherwise 0 |
| `set_of_reels` | text | | the set of reels the game named; `-` when it names none |

| Slot in the file | Lines | Study |
|---|---|---|
| `big-bass-bonanza` | 50,000 | [Big Bass Bonanza](https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins) · [data](studies/big-bass-bonanza-50000-standard-spins/) |
| `sugar-rush` | 50,000 | [Sugar Rush](https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys) · [data](studies/sugar-rush-50000-spins-1000-bonus-buys/) |
| `gates-of-olympus` | 50,000 | [Gates of Olympus](https://slotaudit.com/studies/gates-of-olympus-standard-v-ante-v-bonus-buy) · [data](studies/gates-of-olympus-standard-v-ante-v-bonus-buy/) |
| `sweet-bonanza-1000` | 50,000 | [Sweet Bonanza 1000](https://slotaudit.com/studies/sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys) · [data](studies/sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys/) |
| `starlight-princess-1000` | 50,000 | [Starlight Princess 1000](https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy) · [data](studies/starlight-princess-1000-standard-v-ante-v-bonus-buy/) |
| `gates-of-olympus-super-scatter` | 50,000 | [Gates of Olympus Super Scatter](https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys) · [data](studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys/) |
| `the-dog-house-slot` | 100,000 | [The Dog House](https://slotaudit.com/studies/the-dog-house-100000-standard-spins) · [data](studies/the-dog-house-100000-standard-spins/) |
| `the-dog-house-dog-or-alive` | 50,000 | [The Dog House – Dog or Alive](https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys) · [data](studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys/) |
| `the-dog-house-megaways-slot` | 50,000 | [The Dog House Megaways](https://slotaudit.com/studies/the-dog-house-megaways-50000-spins-2000-bonus-buys) · [data](studies/the-dog-house-megaways-50000-spins-2000-bonus-buys/) |
| `starlight-princess` | 50,000 | [Starlight Princess](https://slotaudit.com/studies/starlight-princess-standard-v-ante-v-bonus-buy) · [data](studies/starlight-princess-standard-v-ante-v-bonus-buy/) |
| `big-bass-splash-1000` | 50,000 | [Big Bass Splash 1000](https://slotaudit.com/studies/big-bass-splash-1000-standard-v-ante-v-two-bonus-buys) · [data](studies/big-bass-splash-1000-standard-v-ante-v-two-bonus-buys/) |
| `big-bass-splash` | 50,000 | [Big Bass Splash](https://slotaudit.com/studies/big-bass-splash-50000-spins-1000-bonus-buys) · [data](studies/big-bass-splash-50000-spins-1000-bonus-buys/) |
| `zeus-vs-hades-gods-of-war` | 50,000 | [Zeus vs Hades – Gods of War](https://slotaudit.com/studies/zeus-vs-hades-50000-hades-spins-v-two-bonus-buys) · [data](studies/zeus-vs-hades-50000-hades-spins-v-two-bonus-buys/) |
| `bigger-bass-bonanza` | 100,000 | [Bigger Bass Bonanza](https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins) · [data](studies/bigger-bass-bonanza-100000-standard-spins/) |
| `bigger-bass-splash` | 50,000 | [Bigger Bass Splash](https://slotaudit.com/studies/bigger-bass-splash-standard-v-ante-v-two-bonus-buys) · [data](studies/bigger-bass-splash-standard-v-ante-v-two-bonus-buys/) |
| `wolf-gold-slot` | 100,000 | [Wolf Gold](https://slotaudit.com/studies/wolf-gold-100000-standard-spins) · [data](studies/wolf-gold-100000-standard-spins/) |
| `wild-west-gold-slot` | 50,000 | [Wild West Gold](https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys) · [data](studies/wild-west-gold-50000-spins-1000-bonus-buys/) |
| `big-bass-trophy-catch` | 50,000 | [Big Bass Trophy Catch](https://slotaudit.com/studies/big-bass-trophy-catch-standard-v-ante-v-two-bonus-buys) · [data](studies/big-bass-trophy-catch-standard-v-ante-v-two-bonus-buys/) |
| `sweet-rush-bonanza` | 50,000 | [Sweet Rush Bonanza](https://slotaudit.com/studies/sweet-rush-bonanza-standard-v-ante-v-two-bonus-buys) · [data](studies/sweet-rush-bonanza-standard-v-ante-v-two-bonus-buys/) |
| `sweet-bonanza-slot` | 50,000 | [Sweet Bonanza](https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy) · [data](studies/sweet-bonanza-standard-v-ante-v-bonus-buy/) |
| `sugar-rush-super-scatter` | 50,000 | [Sugar Rush Super Scatter](https://slotaudit.com/studies/sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys) · [data](studies/sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys/) |
| `john-hunter-and-the-book-of-tut-slot` | 50,000 | [John Hunter and the Book of Tut](https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys) · [data](studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys/) |
| `gravity-bonanza` | 50,000 | [Gravity Bonanza](https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys) · [data](studies/gravity-bonanza-50000-spins-1000-bonus-buys/) |
| `sweet-bonanza-xmas-slot` | 50,000 | [Sweet Bonanza Xmas](https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys) · [data](studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys/) |
| `buffalo-king-megaways` | 50,000 | [Buffalo King Megaways](https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys) · [data](studies/buffalo-king-megaways-50000-spins-1000-bonus-buys/) |
| `madame-destiny-megaways` | 50,000 | [Madame Destiny Megaways](https://slotaudit.com/studies/madame-destiny-megaways-50000-spins-1000-bonus-buys) · [data](studies/madame-destiny-megaways-50000-spins-1000-bonus-buys/) |
| `fruit-party-slot` | 50,000 | [Fruit Party](https://slotaudit.com/studies/fruit-party-50000-spins-1000-bonus-buys) · [data](studies/fruit-party-50000-spins-1000-bonus-buys/) |
| `big-bass-bonanza-1000` | 50,000 | [Big Bass Bonanza 1000](https://slotaudit.com/studies/big-bass-bonanza-1000-50000-spins-counted-twice) · [data](studies/big-bass-bonanza-1000-50000-spins-counted-twice/) |
| `curse-of-the-werewolf-megaways-slot` | 50,000 | [Curse of the Werewolf Megaways](https://slotaudit.com/studies/curse-of-the-werewolf-megaways-50000-spins-1000-bonus-buys) · [data](studies/curse-of-the-werewolf-megaways-50000-spins-1000-bonus-buys/) |
| `the-dog-house-multihold` | 50,000 | [The Dog House Multihold](https://slotaudit.com/studies/the-dog-house-multihold-50000-spins-1000-bonus-buys) · [data](studies/the-dog-house-multihold-50000-spins-1000-bonus-buys/) |
| `buffalo-king-slot` | 50,000 | [Buffalo King](https://slotaudit.com/studies/buffalo-king-50000-spins-1000-bonus-buys) · [data](studies/buffalo-king-50000-spins-1000-bonus-buys/) |
| `christmas-big-bass-bonanza` | 50,000 | [Christmas Big Bass Bonanza](https://slotaudit.com/studies/christmas-big-bass-bonanza-50000-spins-1000-bonus-buys) · [data](studies/christmas-big-bass-bonanza-50000-spins-1000-bonus-buys/) |

## `reel-sets/sets.csv` (one row per slot and set of reels)

How often each set of reels came, by what went before the spin: **73 rows for 13 slots, 700,000 standard spins**, first counted on 24 December 2026 and again when a slot came in. These are the slots of `two-scatters/spins/` that used two or more sets on at least 1,000 spins each. Source: https://slotaudit.com/guides/are-all-spins-on-a-slot-the-same

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `set_of_reels` | text | | the set of reels, by the number the game gives it; `other` for the sets used on fewer than 1,000 spins, put together |
| `spins` | integer | | standard spins on that set |
| `after_a_spin_that_paid`, `after_a_spin_that_paid_nothing` | integer | | how many of them came right after a spin that paid something, and right after one that paid nothing |
| `while_ahead`, `while_not_ahead` | integer | | how many came while the session so far had paid back more than it had cost, and while it had not |
| `in_the_first_100` | integer | | how many were among the first 100 spins of their session |

The first spin of a session has no spin before it. It counts in `spins` and `in_the_first_100` only.

## `reel-sets/tests.csv` (one row per slot and question)

Does the set of reels of a spin depend on what went before it? **52 tests on 13 slots**, four questions for each. Source: https://slotaudit.com/guides/are-all-spins-on-a-slot-the-same

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `question` | text | | what the set of reels was held against: `set of the spin before`, `spin before paid something`, `session ahead so far` or `first 100 spins of the session` |
| `spins` | integer | | spins in the test |
| `sets_compared` | integer | | sets left after the small ones were put together: the smallest goes with the next smallest until every expected count is 5 or more |
| `chi_square`, `degrees_of_freedom` | decimal, integer | | the outcome of a chi-square test on the table of counts |
| `p_value` | decimal | 0 to 1 | how often chance alone gives an outcome this large or larger |
| `smallest_expected_count` | decimal | spins | the smallest expected count in that table |

How it was tested: the questions, and the line of 1 in 1,000 for a finding, were written down before the tests were run. The counts for the last three questions are in `reel-sets/sets.csv`; which set follows which can be counted from `two-scatters/spins/`.

How to read it: no test passes the line. With 52 tests luck alone puts about 2.6 of them under 1 in 20; here it is 3, and the smallest chance is 0.002. A difference smaller than about one spin in 100 could stay unseen in a count of this size. This is the free demo, and from outside it cannot be seen whether a game picks the set before or after it has drawn the result.

## `real-reels/reels.csv` (one row per reel)

The reels of a slot as they can be rebuilt from its spins, in the official demo on the days of the count: **333 reels of 25 slots**, symbol by symbol. With every spin a game shows a piece of every reel; where all the pieces close into one ring, the ring is the reel. The rounds of 21 of these slots are in `studies/`; Fire Hot 5, Fire Hot 20, Fire Hot 40 and Fire Hot 100 were counted too, 50,000 standard spins each, and have no study here yet. Source: https://slotaudit.com/guides/how-many-symbols-are-on-a-slot-reel

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `set_of_reels` | text | | the number the game gives this set of reels; `-` where it names none |
| `extra_bet` | text | | `yes` for spins with the ante bet, `no` for standard spins |
| `spins_on_this_set` | integer | | counted spins that ran on this set |
| `reel` | integer | | which reel, from the left |
| `places` | integer | places | the places on the reel, each one a stop |
| `symbols_in_order` | text | | the symbol on every place, in order, as the number the game uses for it, with a space between them. After the last one comes the first again |
| `orders_that_fit` | text | | in how many orders the pieces of this reel fit together; `1` when only this one does. The file gives one of them. The odds and the pay are the same in each |

These are the reels of the ordinary spins. Free spins run on others. A casino can run another version of a slot, with other reels. The idea came after these slots were counted, so it is an extra look at rounds that were played for another question; the four tests were agreed before they were run. How the reels were rebuilt, what was tested and what this cannot say: `real-reels/METHOD.md`, the same text as https://slotaudit.com/data/real-reels/METHOD.md. It counts 62 sets of reels and the files hold 61: the other one comes from the second count of Big Bass Bonanza 1000, which is not in them.

## `real-reels/sets.csv` (one row per slot, bet and set of reels)

Every set of reels the ordinary spins of those slots ran on: **101 sets, 61 of them rebuilt whole**, with how often the bonus stands on the first screen by those reels and how often it was counted there.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot`, `extra_bet`, `set_of_reels` | text | | as in `real-reels/reels.csv` |
| `spins` | integer | | counted spins that ran on this set |
| `rebuilt` | text | | `yes` when every reel of the set could be rebuilt, `no` when one did not close |
| `places_per_reel` | text | places | the places on each reel, with a space between them; empty when not rebuilt |
| `bonus_symbols_per_reel` | text | symbols | how many of those places hold the bonus symbol; empty when not rebuilt or when no bonus symbol was looked for |
| `bonus_symbols_needed` | integer | symbols | how many the screen has to show for the bonus; empty when none was looked for |
| `one_in_on_paper` | text | spins | the bonus stands on the first screen once in this many spins, worked out with every place as likely as the next; `never` when these reels cannot bring it; empty when not worked out |
| `counted_on_first_screen` | integer | spins | how many of the counted spins on this set showed that many bonus symbols on the first screen |

On slots where winning symbols drop away, a bonus symbol can still fall in after the first screen. So `counted_on_first_screen` can be lower than the bonuses in `rounds.csv`. These spins were read from the recordings, not from `rounds.csv`. On most slots they add up to the same number; Big Bass Bonanza, Bigger Bass Bonanza and Starlight Princess have one or two more, and Big Bass Splash (51,603 where the count has 50,000) and Bigger Bass Splash (52,253 standard and 52,331 ante) have more than that.

## `real-reels/prizes.csv` (one row per slot, symbol and number of them)

How often each prize of the pay table comes on the ordinary spins, worked out on the rebuilt reels and not counted: **306 prizes on 10 slots**. A slot is here only when the same program, given the screens of the count, paid every one of its spins what the game had paid.

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `symbol` | text | | the symbol, in words |
| `how_many` | integer | symbols | how many of them in one win |
| `pays_times_the_bet` | decimal | × the bet | what that pays |
| `one_in_spins_on_paper` | decimal | spins | once in this many spins at least one line, or on Buffalo King one way from the left, holds exactly that many, wilds counted in and at least one of them the symbol itself |

## `max-win-reached/rounds.csv` (one row per round that was paid the top prize)

**14 rounds on 5 slots**, all of them bought bonuses in the free demo: every counted round in `studies/` that was paid the top prize of its game. Read from the messages the games sent, after the counts. Source: https://slotaudit.com/guides/what-happens-when-you-hit-the-max-win

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `mode`, `session`, `round` | text, integer, integer | | the round, as in `rounds.csv` of the study |
| `price_x_bet` | decimal | × bet | what the bonus cost |
| `free_spins_awarded`, `free_spins_played` | integer | free spins | how many the bonus had in all, those won on the way included, and how many of them were played |
| `before_the_last_spin_x_bet` | decimal | × bet | what the bonus stood at before the last free spin that was played |
| `shown_x_bet` | decimal | × bet | the total without the limit when the game stopped, as its own message gave it |
| `paid_x_bet` | decimal | × bet | what was paid: the top prize |

How to read it: the rules of these games say that a round ends when it reaches the top prize and that the free spins left are not played. What those would have brought nobody knows. `free_spins_played` is also right for the eight rounds where `free_spin_steps` in `rounds.csv` is one too high.

## `bad-start/bonuses.csv.gz` (one row per bought bonus)

What a bonus stood at after every free spin: **38,000 bought bonuses on 28 slots, 38 ways of buying**, packed with gzip. Source: https://slotaudit.com/guides/can-a-bad-bonus-still-pay

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `way_of_buying`, `session`, `round` | text, integer, integer | | the round, as in `rounds.csv` of the study, where the first is called `mode` |
| `price_x_bet` | decimal | × bet | what the bonus cost |
| `free_spins_at_start` | integer | free spins | how many the bonus began with |
| `total_x_bet_after_each_free_spin` | text | × bet | numbers with a space between them: what the bonus stood at after the spin that opens it, and then after every free spin. They are rounded to six digits, so 11,694.75 reads 11694.7 |

How it was counted: from the messages the games sent during the counts. Each bonus was held against `rounds.csv` of its study: the same price, the same number of free spins and the same payout at the end. In the eight rounds where `free_spin_steps` is one too high, the number here is the right one. Bonuses that came out of ordinary spins are not in the file, because they have no price. Purchases without a line: Gates of Olympus 1000 and Sugar Rush 1000 (the recordings are no longer complete); Wolf Gold 4 Pack (its bought bonus is a wheel).

How to read it: the page takes a bonus halfway after half of `free_spins_at_start`, rounded down: the number at that place when the first is counted as 0. Free spins won on the way come after it, so the second half can be the longer one. Counted like that, 18,775 of the 38,000 stood below a tenth of their price halfway and 2,971 of those still earned it back; of all of them 10,405 did.

## `free-spins-by-place/bonuses.csv.gz` (one row per bonus)

What a bonus stood at after every free spin, for every bonus on ten slots, the ones from ordinary and ante spins and the bought ones: **19,268 bonuses on 10 slots, 27 ways of playing**, packed with gzip. Eight are fishing slots, where a fisherman pays out the fish on the reels; Sweet Bonanza and Gates of Olympus are there to compare. Source: https://slotaudit.com/guides/are-all-free-spins-in-a-bonus-the-same

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `way_of_playing`, `session`, `round` | text, integer, integer | | the round, as in `rounds.csv` of the study, where the first is called `mode` |
| `free_spins_at_start` | integer | free spins | how many the bonus began with |
| `total_x_bet_after_each_free_spin` | text | × bet | numbers with a space between them: what the bonus stood at after the spin that opens it, and then after every free spin. The bet is the standard one, with the ante bet too. They are rounded to two decimals |
| `fisherman_collected` | text | | a 1 or a 0 for every free spin, with a space between them: 1 when the fisherman paid out the fish on the reels in it |

How it was counted: from the messages the games sent during the counts. I read every bonus free spin by free spin and laid every one beside the round I published in `rounds.csv`, in the order they were played. Every bonus of these slots in `rounds.csv` has one line and ends on the payout that stands there. The bought ones stand in `bad-start/bonuses.csv.gz` too.

What was asked beforehand: do the third to eighth free spin pay something more often than the first two and the last two of the first ten? It was first seen in bought bonuses, then written down as a question and tested on the bonuses from ordinary and ante spins. On the eight fishing slots together they did: 34 against 28 in 100, over 6,578 bonuses. The test was made with six of them. Big Bass Bonanza 1000 and Christmas Big Bass Bonanza were counted later, and alone they had 37 against 29 and 32 against 26. On the two slots without a fisherman there was no such difference.

What was found during that test, so not set beforehand: on Big Bass Bonanza the seventh free spin paid something in 64 of 100 bonuses and the first six in 21 to 24, in one count of 427 bonuses. Christmas Big Bass Bonanza, counted later, showed the same: 61 of 100 against 20 to 25, over 444 bonuses. On the eight fishing slots together a free spin paid something in 36 of 100 cases when nothing had come yet, and in 30 at the same place in bonuses that had already won. The help screens of these games do not say that it depends on which free spin you are in, and the count does not show why it happens.

## `more-scatters/bonuses.csv.gz` (one row per bonus)

With how many scatters a bonus began, how many free spins that gave and what it paid, the ones from ordinary and ante spins and the bought ones: `slot`, `way_of_playing`, `session`, `round`, `scatters`, `super_scatters`, `free_spins_at_start`, `free_spins_played`, `paid_by_the_scatters_x_bet` and `total_x_bet`. Source: https://slotaudit.com/guides/do-more-scatters-give-a-better-bonus. Every column, the method, what is not in the file and what the guide found are in `more-scatters/README.md`.

## `multipliers/bonuses.csv.gz` (one row per bonus)

What the free spins of a bonus won before any multiplier and what they paid with them, on Gates of Olympus, Starlight Princess, Sweet Bonanza and a second version of each, the bonuses from ordinary and ante spins and the bought ones: `slot`, `way_of_playing`, `session`, `round`, `free_spins_at_start`, `free_spins_played`, `wins_without_multipliers_x_bet`, `free_spins_paid_x_bet`, `free_spins_with_a_multiplied_win`, `multiplier_symbols`, `multiplier_symbols_that_did_nothing`, `highest_multiplier_symbol`, `running_total_at_the_end` and `total_x_bet`. Source: https://slotaudit.com/guides/what-makes-a-big-bonus-on-gates-of-olympus. Every column, the method, what is not in the file and what the guide found are in `multipliers/README.md`.

## `splash-extras/bonuses.csv.gz` (one row per bonus)

Which of the five modifiers a bonus on Big Bass Splash, Big Bass Splash 1000 or Bigger Bass Splash got before its free spins, and what it paid: `slot`, `way_of_playing`, `session`, `round`, `scatters`, `start_from_level_2`, `more_fish`, `more_fishermen`, `two_spins_more`, `more_dynamites_hooks_bazookas` and `total_x_bet`. Source: https://slotaudit.com/guides/which-big-bass-splash-modifier-is-best. Every column, the method and what the guide found are in `splash-extras/README.md`.

## `super-scatters/bonuses.csv.gz` (one row per bonus)

What the super scatters of a bonus on Sugar Rush Super Scatter paid beside the free spins, the bonuses from ordinary and ante spins and the bought ones: `slot`, `way_of_playing`, `session`, `round`, `scatters`, `super_scatters_at_start`, `super_scatters_during`, `prize_x_bet`, `free_spins` and `total_x_bet`. Source: https://slotaudit.com/studies/sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys. Every column, the method and what came out are in `super-scatters/README.md`.

## `rng-memory/results.csv` (one row per question and slot)

Whether a spin depends on what came before it in the same session, on every counted slot: the spins after a spin that paid, after a spin that paid 20 times what it cost or more and after ten dead spins in a row or more, each beside the other spins of the same slot: `came_before`, `slot`, `spins_after`, `spins_after_that_paid`, `other_spins`, `other_spins_that_paid`, `share_after_percent`, `share_other_percent`, `difference_low_95` and `difference_high_95`. Source: https://slotaudit.com/guides/how-does-a-slot-rng-work. Every column, the method and what was found are in `rng-memory/README.md`.

## `rng-memory/dead-streaks.csv` (one row per slot)

How many streaks of at least 10, 20 and 30 dead spins the standard spins of each slot held, beside the number that a draw without memory makes, and the longest one: `slot`, `standard_spins`, `sessions`, `spins_that_paid`, `streaks_of_10_or_more`, `streaks_of_10_or_more_by_chance`, `streaks_of_20_or_more`, `streaks_of_20_or_more_by_chance`, `streaks_of_30_or_more`, `streaks_of_30_or_more_by_chance` and `longest_streak`. Source: https://slotaudit.com/guides/how-does-a-slot-rng-work. Every column and the method are in `rng-memory/README.md`.

## `money-split/slots.csv` (one row per slot)

Of every 100 credits bet on the standard spins of each slot, what ordinary spins gave back, what bonus rounds gave back and what the game kept: `slot`, `standard_spins`, `bonus_rounds`, `ordinary_spins_gave_back`, `bonus_rounds_gave_back`, `game_kept`, `returned`, `returned_low_95`, `returned_high_95`, `best_hundredth_brought_percent`, `paid_nothing_percent`, `paid_less_than_cost_percent` and `paid_more_than_cost_percent`. `game_kept` is below zero where more came back than was bet. Source: https://slotaudit.com/guides/how-do-online-slots-work. Every column, and what counts as a bonus round: `money-split/README.md`.

## `false-wins/results.csv` (one row per study and way of playing)

What every paid round gave back, held against what that round cost: **90 ways to play 36 slots**, of which 36 on the normal bet, 12 with an ante bet and 42 bought. Source: https://slotaudit.com/data/losses-disguised-as-wins

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot`, `study`, `way_of_playing` | text | | the slot, its study and the way of playing, as `mode` in `rounds.csv` of that study |
| `kind` | text | | `normal spin`, `ante bet` or `bought bonus` |
| `cost_credits` | decimal | demo credits | what one round cost |
| `cost_in_bets` | decimal | × the bet | the same as a multiple of the normal bet |
| `sessions`, `spins` | integer | | playing sessions, and paid rounds in them: spins, or purchases where `kind` is `bought bonus` |
| `paid_nothing`, `paid_less_than_cost`, `paid_exactly_cost`, `paid_more_than_cost` | integer | rounds | how the rounds ended; the four add up to `spins` |
| `less_than_cost_per_100_that_paid`, `low_95`, `high_95` | decimal | per 100 | of every 100 rounds that paid something, how many paid less than they cost, with the ends of the 95% range |
| `paid_something_per_100`, `paid_something_low_95`, `paid_something_high_95` | decimal | per 100 | of every 100 rounds, how many paid something, with its range |
| `paid_more_per_100`, `paid_more_low_95`, `paid_more_high_95` | decimal | per 100 | of every 100 rounds, how many paid more than they cost, with its range |
| `average_given_back_when_less_percent_of_cost` | decimal | percent | what the rounds that paid less than they cost gave back on average, in percent of the cost |

A spin that starts a bonus counts with everything that bonus paid. A bought bonus is no spin, so add no `bought bonus` rows to a figure about spins. The question and the rules were written down on 25 December 2026, before this count; most of the rounds had been published by then. The ranges come from drawing whole sessions of the way of playing again, 4,000 times. What the screen showed or the sound did with such a payout is not in the rounds, so nothing here says that a payout was celebrated.

## `no-bonus/slots.csv` (one row per slot)

What 100 standard spins gave back, their best spin and their longest run without a win: **36 slots, 1,950,000 standard spins**, all of Pragmatic Play and all in `studies/`. Joker's Jewels has no free spins, no respin and no wheel, and stands here beside the slots that do have a bonus. Source: https://slotaudit.com/studies/jokers-jewels-50000-spins

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `standard_spins`, `stretches_of_100` | integer | | the standard spins counted, and the stretches of 100 they make in the order they were played, the sessions laid end to end |
| `back_of_100_p10`, `back_of_100_middle`, `back_of_100_p90` | decimal | per 100 staked | 1 in 10 stretches gave back less than the first; the middle stretch gave back the second; 1 in 10 gave back more than the third |
| `share_ahead`, `share_lost_more_than_half` | decimal | 0 to 1 | share of the stretches that gave back at least the stake, and less than half of it |
| `best_spin_x_bet_middle` | decimal | × the bet | the best spin inside a stretch: the middle one. A spin that starts a bonus counts with everything the bonus paid |
| `share_with_10x`, `share_with_50x`, `share_with_100x` | decimal | 0 to 1 | share of the stretches with a spin that paid that many times the bet or more |
| `longest_silence_middle`, `longest_silence_p90` | decimal | spins | the longest run without a win inside a stretch: the middle one, and the one that 1 stretch in 10 passed |
| `winning_spins`, `share_of_wins_under_the_bet` | integer, decimal | spins, 0 to 1 | spins that paid anything, and the share of them that paid less than the bet |

How to read it: Joker's Jewels is one slot beside others, without a test. It says nothing about slots without a bonus in general, and a few points between two slots can be luck. A run without a win says nothing about the spin after it. The questions and the rules were fixed after the last round of Joker's Jewels and before these figures were read: https://slotaudit.com/data/no-bonus/METHOD.md

## `beside-the-original/results.csv` (one row per pair of slots and question)

Christmas Big Bass Bonanza beside Big Bass Bonanza, from the 50,000 standard spins of each, and the same four questions for Big Bass Bonanza beside Bigger Bass Bonanza with its 100,000, to see whether these tests can tell two slots apart: **8 rows**. Source: https://slotaudit.com/studies/christmas-big-bass-bonanza-50000-spins-1000-bonus-buys

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `first`, `second` | text | | the two slots, as in their addresses `https://slotaudit.com/games/<slot>` |
| `question` | text | | `wins`: the share of the spins that paid something. `bonuses`: the share that brought free spins. `stretch`: what the middle one of the stretches of 100 spins gave back, per 100 credits bet. `bonus`: what the middle bonus paid, as a multiple of the bet |
| `first_value`, `second_value`, `difference` | decimal | as the question says | the figure on each slot, and the first minus the second. The two shares run from 0 to 1 |
| `range_low`, `range_high` | decimal | as the question says | the 95% range of the difference, from drawing again 10,000 times: whole sessions for the shares, the stretches and the bonuses for the other two |
| `distance` | decimal | 0 to 1 | the largest gap between the two spreads (Kolmogorov-Smirnov), for `stretch` and `bonus` only |
| `p_value` | decimal | 0 to 1 | how often luck alone makes a gap this large or larger. The limit, set beforehand, was 0.01 |

None of the four questions on the first pair reached the limit, and three of the four on the second pair did. That is no difference that could be shown, which is not the same as none: `range_low` and `range_high` say how large one could still be. The two distances on the second pair are 0.112 and 0.104 in the file. Worked out in whole numbers they are 0.110 and 0.101, with a `p_value` of 0.0006 and 0.006, and the answers stay the same. The two counts are never added up, and neither slot's result stands for the other. The questions, the tests and the limit were fixed before the two counts were laid beside each other: https://slotaudit.com/data/beside-the-original/METHOD.md

## `winners-list/big-wins-lists-and-spins.csv` (one row per slot and size of win)

How often a win of 2, 10, 100 or 1,000 times the bet or more came: **148 rows of our own count**, four for every counted slot and four for all of them together, and four rows on public bet lists that are not ours. Source: https://slotaudit.com/guides/are-the-wins-on-a-casino-site-real

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `source` | text | | whose figure it is, with the address and the licence |
| `share_of` | text | | `bets on public bet lists` or `counted demo spins at the normal bet` |
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>`, or the group of slots |
| `rounds` | integer | | the bets on the lists, or the counted spins |
| `win_of_at_least_times_the_bet` | integer | × the bet | the size of win: 2, 10, 100 or 1000 times the bet or more. A spin counts with everything its bonus paid |
| `wins` | integer | | how many there were; empty in the rows on the lists, whose source gives the share only |
| `share` | decimal | 0 to 1 | the share of the rounds with such a win |
| `one_in` | decimal | rounds | the same as one in so many rounds; empty where there was none |
| `share_low_95`, `share_high_95` | decimal | 0 to 1 | the ends of the 95% range of the share, from drawing whole sessions again inside every slot, 4,000 times; only for all counted slots together |

The four rows on the lists come from The Betaro Slot Study 2026, https://betaro.net/reports/slot-data-study-2026 (CC BY 4.0): bets on Pragmatic Play slots from the public bet lists of casinos. Give Betaro the credit for those, and never add them to our spins. A bet list is not a sample of spins: it can hold bonus buys, ante bets and other RTP versions, and the lists do not say which bets they leave out. So the two shares side by side do not show that a casino pays more or less than a demo.

## `bonus-replay/results.csv` (one row per casino bonus)

A casino bonus played again on the counted standard spins, in the order they fell: **412 bonuses on 36 slots**. Source: https://slotaudit.com/guides/chance-of-clearing-a-casino-bonus

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `bets_at_start` | integer | × the bet | the money at the start, in bets |
| `times_to_stake` | decimal | × | the wagering: how many times that start has to be staked |
| `spins_needed` | integer | spins | the spins that takes, at one bet a spin |
| `runs` | integer | | how often the bonus was played. A run starts at every hundredth spin of a slot, where all the spins it needs still follow |
| `runs_sharing_no_spin` | integer | | how many runs fit without using a spin twice |
| `finished_percent`, `finished_low95`, `finished_high95` | decimal | percent | the runs that staked it all before the money was gone, with the ends of the 95% range |
| `lowest_slot_percent`, `highest_slot_percent` | decimal | percent | the same share on the slot with the fewest and on the slot with the most |
| `start_or_more_left_percent`, `start_or_more_low95`, `start_or_more_high95` | decimal | percent | the runs that finished with the start or more left, with the ends of the range |
| `half_or_more_left_percent` | decimal | percent | the runs that finished with at least half of the start left |
| `average_left_percent_of_start` | decimal | percent | what was left on average, in percent of the start; a run that did not finish counts as nothing |
| `average_spins_played` | decimal | spins | how many spins a run lasted on average |
| `middle_left_when_finished_percent_of_start` | decimal | percent | what the middle one of the finished runs had left, in percent of the start |
| `finished_percent_from_blocks` | decimal | percent | `finished_percent` by a second method, on runs put together from blocks of 50 spins in a row |

The terms: a bonus of so many bets with none of your own money in it, every spin counting in full, one fixed bet, no cap on what can be won and no time limit. Less than one bet left before the last spin is gone. A run may go on into the next session of the same slot. Every share is the plain average of the slots, and the percentages are of all runs unless the table says otherwise. The ranges come from drawing whole sessions again inside every slot, 1,000 times. The rules were written down on 25 December 2026, before these figures were worked out and after a first rough try, in which 21 in 100 were cleared at 10 times and 9 in 100 at 35 times.

How to read it: which slot stands lowest or highest is mostly the luck of the count, so this is no list of slots to clear a bonus on. The spins are free demos of one studio whose games mostly state a return of about 96.5%; a version with a lower one finishes less often. A bonus with too few runs that share no spin has no row. `bonus-replay/replay.py` plays them again: `python bonus-replay/replay.py studies`.

## Licences

Data (the files above): CC BY 4.0, see `LICENSE` and `LICENSE-DATA.md`. Scripts (`reproduce.cjs`, `tools/`, `python/`, `notebooks/`): MIT, see `LICENSE-CODE.md`.
