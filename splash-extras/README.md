# Bonuses on the Big Bass Splash slots, by the modifiers they got

**Source: https://slotaudit.com/guides/which-big-bass-splash-modifier-is-best**

`bonuses.csv.gz` has one line for each of **8,096 bonuses on 3 slots, 10 ways of playing**: which of the five modifiers the game gave it before the free spins, and what it paid. The slots are Big Bass Splash, Big Bass Splash 1000 and Bigger Bass Splash. The file is packed with gzip. The guide above uses it to answer which modifier is worth the most.

## Columns

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `way_of_playing`, `session`, `round` | text, integer, integer | | the round, as in `rounds.csv` of the study, where the first is called `mode` |
| `scatters` | integer | scatters | how many were on the screen just before the free spins |
| `start_from_level_2` | 1 or 0 | | the bonus began one level up, as if four fishermen had been caught already |
| `more_fish` | 1 or 0 | | more fish with money on the reels during the free spins |
| `more_fishermen` | 1 or 0 | | more fishermen on the reels during the free spins |
| `two_spins_more` | 1 or 0 | | two free spins more at the start, and in every set won on the way |
| `more_dynamites_hooks_bazookas` | 1 or 0 | | the animations that add fish or a fisherman came more often |
| `total_x_bet` | decimal | × bet | what the whole round paid |

A modifier reads 1 when the bonus had it and 0 when not. What each one does is as the help screen of the game describes it. The bet is the standard one, with the ante bet too. The payout is rounded to two decimals.

## How it was made

This was found while another question was being tested, so it was not written down beforehand. That is why it was counted twice, with two separate programs, and each slot was looked at apart. The game names the modifiers in the message it sends before the free spins. They were read from the recordings of the counts, and every bonus was laid beside its published round in `rounds.csv`, in the order they were played. `tools/build-metadata.mjs` holds each line against that round again, and its scatters against `more-scatters/bonuses.csv.gz`.

- **Super buys on Bigger Bass Splash:** those 1,000 bonuses always have all five modifiers. They are in the file, but not in the comparison below.

## What the guide found

A bonus with a modifier is set only against bonuses on the same slot and way of playing, with the same number of scatters and the same other four modifiers, where at least five of those were counted. The figure is the middle one of these comparisons, with its 95% range.

| Modifier | The usual bonus with it, against a like one without | 95% range | Bonuses with it |
|---|---|---|---|
| Start from level 2 | 1.67 times | 1.53 to 1.78 | 1,397 |
| More fish | 1.46 times | 1.38 to 1.57 | 1,503 |
| More fishermen | 1.27 times | 1.19 to 1.36 | 1,503 |
| Two spins more | 1.21 times | 1.12 to 1.30 | 1,606 |
| More dynamites, hooks and bazookas | 1.05 times | 0.99 to 1.13 | 1,507 |

For the last one no difference was shown. The first two lie too close together to say which of them is worth more.

Of the 3,000 bonuses bought for 100 times the bet, the ones without a modifier earned their price back in 15 of 100 cases, the ones with three or more in 41 of 100.

## What it is not

- Not a reason to play or to buy: nobody can choose the modifiers, and even with three or more of them most of these bought bonuses gave back less than they cost.
- Not a statement about any casino, any other studio or other Big Bass slots with modifiers: these are free demo rounds on three slots of one studio, Pragmatic Play, and one count per slot.
