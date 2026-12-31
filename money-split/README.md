# How do online slots work: where does $100 in bets go?

**Source: https://slotaudit.com/guides/how-do-online-slots-work**

Most of it comes back in ordinary spins, a large part comes back in bonus rounds, and a small part stays with the game. Of every $100 bet, ordinary spins gave back $60.21 and bonus rounds $37.51, and the game kept $2.28. That is the average of **1,950,000 counted spins on 36 slots**, all in the free demos of one studio, Pragmatic Play, with every slot weighing the same. The three are rounded so that they add up to $100.

The table in this folder holds the same division for every slot. The guide above follows one spin from the button to the money.

## What was found

| Of every $100 bet | Ordinary spins gave back | Bonus rounds gave back | The game kept |
|---|---|---|---|
| The average slot | $60.21 | $37.51 | $2.28 |
| Wolf Gold, most from ordinary spins | $81.37 | $16.55 | $2.08 |
| Bigger Bass Bonanza, least from ordinary spins | $31.51 | $61.89 | $6.60 |

Luck is still in these figures. By the RTP these games state the game would keep about $3.53, and on 9 of the 36 slots it even gave back more than was bet. There `game_kept` is below zero. That is what the count held, and no reason to expect it from those slots: the 95% range of each return stands beside it. Five spins on Fruit Party and ten bonuses on Big Bass Bonanza 1000 make most of the difference with the stated RTP: without those rounds the game would have kept about $3.44.

Big Bass Bonanza 1000 was counted twice. This table holds the first count of 50,000 spins; in the second, $91.70 of every $100 came back. The two are never added up.

## `slots.csv` (one row per slot)

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `standard_spins` | integer | spins | the standard spins of its study, all at the same bet |
| `bonus_rounds` | integer | spins | how many of them held a bonus round; empty where the slot has no bonus |
| `ordinary_spins_gave_back` | decimal | per 100 bet | what the spins without a bonus round paid |
| `bonus_rounds_gave_back` | decimal | per 100 bet | what the spins with a bonus round paid, everything in the round included; empty where the slot has no bonus |
| `game_kept` | decimal | per 100 bet | what did not come back; below zero where more came back than was bet |
| `returned` | decimal | per 100 bet | the first two together |
| `returned_low_95`, `returned_high_95` | decimal | per 100 bet | the 95% range of that return, as in the `analysis.json` of the study |
| `best_hundredth_brought_percent` | decimal | percent | the share of all money that came back which the best 1 in 100 spins brought |
| `paid_nothing_percent` | decimal | percent | spins that paid nothing |
| `paid_less_than_cost_percent` | decimal | percent | spins that paid something, but less than they cost |
| `paid_more_than_cost_percent` | decimal | percent | spins that paid more than they cost; the few that are left paid exactly their cost |

## How it was made

This division was made on 25 December 2026, after the spins of the first 23 slots had been counted and published. It is a description and no test, and it is not part of the registration of any count. Only spins with the standard bet are in it.

- **A bonus round** is a spin with free spins in it. On Wolf Gold 4 Pack, which has no free spins, a bonus round is its coin bonus or its bonus wheel (`other-bonuses.csv` of its study).
- **Wolf Gold has a coin round beside its free spins.** It counts as an ordinary spin here, and $20.50 of the $81.37 in its row came from it.
- **Joker's Jewels has no bonus at all.** All $95.89 that came back on it came from ordinary spins. Its two cells about bonus rounds are empty, and in the average they count as $0.
- **The average** gives every slot the same weight, also the ones with 100,000 spins.
- `node tools/money-split.mjs` makes the table and the figures on this page again from the rounds in `studies/`.

## What it is not

- Not what a casino keeps. These are free demo rounds with play money, and a casino can run a version with another RTP.
- Not what $100 in your pocket does. Winnings are bet again, and each time a part stays behind: https://slotaudit.com/guides/should-you-put-100-in-a-slot-machine
- Not a figure for slots in general. Another studio can divide the money differently.
