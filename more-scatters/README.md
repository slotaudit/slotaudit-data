# Bonuses by the number of scatters they began with

**Source: https://slotaudit.com/guides/do-more-scatters-give-a-better-bonus**

`bonuses.csv.gz` has one line for each of **41,042 bonuses on 22 slots, 63 ways of playing**: with how many scatters it began, how many free spins that gave and what it paid. It is packed with gzip. The guide above uses it to answer whether a bonus with four or five scatters is better than one with three.

## Columns

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `way_of_playing`, `session`, `round` | text, integer, integer | | the round, as in `rounds.csv` of the study, where the first is called `mode` |
| `scatters` | integer | scatters | how many were on the screen just before the free spins, super scatters included |
| `super_scatters` | integer | scatters | how many of them were super scatters, which only Gates of Olympus Super Scatter and Sugar Rush Super Scatter have |
| `free_spins_at_start` | integer | free spins | how many the bonus began with |
| `free_spins_played` | integer | free spins | how many were played in all, those won on the way included |
| `paid_by_the_scatters_x_bet` | decimal | × bet | what the scatters paid themselves |
| `total_x_bet` | decimal | × bet | what the whole round paid, the scatters included |

The bet is the standard one, with the ante bet too. Both amounts are rounded to two decimals.

## How it was made

The question and the tests were written down on 24 December 2026, before any payout was looked at by the number of scatters. The scatters were read from the messages the games sent during the counts, and every bonus was laid beside its published round in `rounds.csv`, in the order they were played. `tools/build-metadata.mjs` holds each line against that round again: the same payout and the same number of free spins, and in the eight rounds where `free_spin_steps` is one too high, the right number.

- **Big Bass Trophy Catch:** 623 of its bonuses are not in the file. A fisherman started those with two scatters on the screen, so no number of scatters decided how long they were. They are the ones with a 1 under `fisherman_started_free_spins` in `fishermen.csv` of that study.
- **Sugar Rush 1000:** 1,251 of its 2,159 bonuses, because a part of its recordings is gone.
- **Slots not in the file:** Gates of Olympus 1000 (its recordings are no longer complete); The Dog House, The Dog House – Dog or Alive, The Dog House Multihold, Wild West Gold, Wolf Gold, Wolf Gold 4 Pack and Zeus vs Hades – Gods of War (a bonus there always begins with exactly three scatters); Buffalo King Megaways (its free spins start at four bonus symbols, and what a fifth or a sixth brings is in its own study); Fruit Party (it gives ten free spins, however many scatters land); Joker's Jewels (it has no bonus); Madame Destiny Megaways (a wheel decides how many free spins it gives).

## What the guide found

Each bonus is set against the ones with the fewest scatters on its own slot and way of playing. "Usual" is the middle one of those comparisons.

- **Where more scatters start more free spins** (13 slots), four scatters from ordinary and ante spins began with 1.37 times as many free spins and usually paid 1.70 times as much, over 516 bonuses; 231 of those come from Big Bass Splash 1000. Bought: 1.79 times, over 2,622.
- **Where they only pay more themselves** (9 slots), a bonus with more scatters usually paid 1.10 times as much without that payment, over 243 bonuses. Chance explains a difference of that size.

## What it is not

- Not a reason to play or to buy: nobody can choose the number of scatters, and a bought bonus costs the same whatever it brings.
- Not a statement about any casino or any other studio: these are free demo rounds of one studio, Pragmatic Play, and one count per slot.
