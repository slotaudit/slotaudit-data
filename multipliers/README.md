# Bonuses with multiplier symbols: what they won and what the multipliers made of it

**Source: https://slotaudit.com/guides/what-makes-a-big-bonus-on-gates-of-olympus**

`bonuses.csv.gz` has one line for each of **11,303 bonuses on 7 slots, 22 ways of playing**: what its free spins won before any multiplier, what they paid in the end and how many multiplier symbols came. The slots are Gates of Olympus, Gates of Olympus Super Scatter, Starlight Princess, Starlight Princess 1000, Sweet Bonanza, Sweet Bonanza 1000 and Sweet Bonanza Xmas. The file is packed with gzip. The guide above uses it to answer what makes a big bonus on Gates of Olympus, the wins or the multipliers.

## Columns

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `way_of_playing`, `session`, `round` | text, integer, integer | | the round, as in `rounds.csv` of the study, where the first is called `mode` |
| `free_spins_at_start` | integer | free spins | how many the bonus began with |
| `free_spins_played` | integer | free spins | how many were played in all, those won on the way included |
| `wins_without_multipliers_x_bet` | decimal | × bet | what the free spins won before any multiplier, the scatters that paid during them included |
| `free_spins_paid_x_bet` | decimal | × bet | what the free spins paid, with the multipliers |
| `free_spins_with_a_multiplied_win` | integer | free spins | how many of them had a win that was multiplied |
| `multiplier_symbols` | integer | symbols | how many multiplier symbols came during the free spins |
| `multiplier_symbols_that_did_nothing` | integer | symbols | how many of those came on a free spin that paid nothing |
| `highest_multiplier_symbol` | integer | × | the highest value on one of them; 0 when none came |
| `running_total_at_the_end` | integer | × | the total multiplier the game showed when the bonus ended; empty on the three Sweet Bonanza slots, which keep no total |
| `total_x_bet` | decimal | × bet | what the whole round paid, the spin that opened it included |

The bet is the standard one, with the ante bet too. Amounts are rounded to two decimals.

## How it was made

The question was written down on 24 December 2026, before any multiplier was counted. Sweet Bonanza Xmas came in later: its rounds were played after that day. The wins, the multipliers and the running total were read from the messages the games sent during the counts, and every bonus was laid beside its published round in `rounds.csv`, in the order they were played. In each of the 153,583 free spins the win times the multiplier had to be the amount paid, to the cent. It was in all but one: the free spin that reached the top prize on Starlight Princess, where the game stops at 5,000 times the bet. `tools/build-metadata.mjs` holds each line against the published round again: the same payout and the same number of free spins.

- **Which set of reels a bonus used** is not in the file. The guide says that four of the 4,000 normal bonus buys on the four slots with a running total also used a set of reels that no other one used, and that of all 4,000 their free spins paid the most. In this file they are, by session and round: Starlight Princess 27/2 and 39/4, Gates of Olympus Super Scatter 50/1 and Starlight Princess 1000 28/5. They were found while counting something else.
- **Slots not in the file:** Gates of Olympus 1000, because its recordings are no longer complete. Counted slots with another kind of multiplier, such as Sugar Rush, where it belongs to a place on the grid, are not in it either.

## What the guide found

For normal bonus buys, 1,000 per slot. A usual bonus is one of the middle fifth by what the free spins paid, and the amounts are the middle ones of their group.

- **What sets a big bonus apart from a usual one** is in about equal parts larger wins and higher multipliers.
- **On Gates of Olympus** a usual bonus had wins of 9 times the bet, and its free spins paid 52 times. In the best tenth the wins were 20 times the bet and the free spins paid 274 times.
- **Of every 100 credits the free spins paid,** 87 to 94 were there because a win was multiplied, depending on the slot.
- **Of all multiplier symbols,** bonuses from spins included, 56 in 100 did nothing, because the free spin they came on paid nothing.

## What it is not

- Not a reason to play or to buy: nobody can choose a multiplier.
- Not a statement about any casino or any other studio: these are free demo rounds of one studio, Pragmatic Play, and one count per slot.
