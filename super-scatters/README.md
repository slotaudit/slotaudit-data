# Bonuses on Sugar Rush Super Scatter, and what the super scatters paid

**Source: https://slotaudit.com/studies/sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys**

`bonuses.csv.gz` has one line for each of **3,788 bonuses on Sugar Rush Super Scatter, 4 ways of playing**: how many super scatters it had, the prize they paid and what the whole bonus paid. The file is packed with gzip. The study above says what came out of it.

On this slot three to seven scatters start the free spins, and three or more of them during the free spins add new ones. A super scatter counts as a scatter and pays a prize on top. The help screen of the game gives the prizes: 100 times the bet for one super scatter, 500 times for two, 5,000 times for three and 50,000 times for four. It gives no odds for these prizes, only for its top prize of 50,000 times the bet.

## Columns

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `way_of_playing`, `session`, `round` | text, integer, integer | | the round, as in `rounds.csv` of the study, where the first is called `mode` |
| `scatters` | integer | scatters | how many were on the screen that started the free spins, super scatters included |
| `super_scatters_at_start` | integer | scatters | how many of those were super scatters |
| `super_scatters_during` | integer | scatters | super scatters on the screens that added free spins |
| `prize_x_bet` | integer | × bet | what the super scatters paid, at the start and during the free spins together |
| `free_spins` | integer | free spins | how many were played in all, those won on the way included |
| `total_x_bet` | decimal | × bet | what the whole round paid, the prize included |

The bet is the standard one, with the ante bet and the two buys too. An ante spin costs 5 times that bet, the bonus buy 100 times and the super bonus buy 500 times. So a prize of 100 times the bet is 20 times the price of an ante spin, the price of a bonus buy, or a fifth of the price of a super bonus buy. The payout is rounded to two decimals.

## How it was made

This was looked at after the count, so it was not written down beforehand. The super scatters and their prizes were read from the messages the game sent, and every bonus was laid beside its published round in `rounds.csv`, in the order they were played. `tools/build-metadata.mjs` holds each line against that round again, its scatters against `more-scatters/bonuses.csv.gz`, and each prize against the number of super scatters.

- **Super scatters that are not in the file:** one that landed during the free spins without adding any. It pays nothing.

## What came out

| Way of playing | Bonuses | With a prize | 100× | 500× | 5,000× | 50,000× |
|---|---|---|---|---|---|---|
| Standard bet | 177 | 17 | 14 | 3 | 0 | 0 |
| Ante bet | 1,611 | 184 | 171 | 15 | 1 | 0 |
| Bonus buy | 1,000 | 64 | 62 | 2 | 1 | 0 |
| Super bonus buy | 1,000 | 158 | 140 | 18 | 1 | 0 |
| Together | 3,788 | 423 | 387 | 38 | 3 | 0 |

Five bonuses had a prize at the start and another one during the free spins, so there are more prizes than bonuses with one.

## What it is not

- Not the odds of a prize. Three prizes of 5,000 times the bet show that they exist, not how often they come. That four super scatters never came does not say how rare they are.
- Not a reason to play or to buy: nobody can choose a super scatter.
- Not a statement about any casino or about another slot with super scatters: these are free demo rounds of one slot by Pragmatic Play, and one count.
