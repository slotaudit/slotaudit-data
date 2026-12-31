# Does the random number generator of a slot remember the last spin?

**Source: https://slotaudit.com/guides/how-does-a-slot-rng-work**

The random number generator (RNG) is the part of a slot that draws the result of a spin. There was no sign that it remembers the spin before, in **1,950,000 counted spins on 36 slots**: after a spin that paid, the next one paid something 29.0 times in 100, and after a spin that paid nothing 29.0 times in 100.

The two tables in this folder hold that test for every slot, two more questions of the same kind, and how many long streaks of dead spins there were beside the number that chance alone makes. The guide above explains with them how the RNG of a slot works.

## What was found

A dead spin is a spin that paid nothing.

| What came before | Spins after it | They paid something | Other spins on the same slots | Difference, in 100 spins | Its 95% range |
|---|---|---|---|---|---|
| A spin that paid something | 513,982 | 29.0 in 100 | 29.0 in 100 | 0.04 | −0.10 to 0.19 |
| A spin that paid 20 times the bet or more | 14,124 | 24.3 in 100 | 24.2 in 100 | 0.10 | −0.59 to 0.79 |
| Ten dead spins in a row or more | 177,143 | 17.3 in 100 | 17.3 in 100 | 0.09 | −0.11 to 0.28 |

A slot without a memory gives a difference of 0, and 0 lies inside each of the three ranges. The shares differ from row to row because the slots do: ten dead spins in a row come mostly on slots that pay seldom, so that row leans on those. Within a row both sides are the same slots, in the same proportion.

| Dead spins in a row | Counted | A draw without memory makes, on average | And in 95 of 100 cases |
|---|---|---|---|
| 10 or more | 29,817 | 29,674 | 29,436 to 29,913 |
| 20 or more | 4,760 | 4,801 | 4,686 to 4,916 |
| 30 or more | 1,043 | 1,044 | 985 to 1,104 |

The longest streak was 83 dead spins, on Big Bass Trophy Catch.

This second table stands on the page about dead spins: https://slotaudit.com/guides/how-many-dead-spins-in-a-row-is-normal

## `results.csv` (one row per question and slot)

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `came_before` | text | | what came before the spin in the same session: `a spin that paid`, `a spin that paid 20x or more` (20 times what it cost) or `10 dead spins or more` (in a row) |
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>` |
| `spins_after` | integer | spins | the spins that came right after that |
| `spins_after_that_paid` | integer | spins | how many of them paid something |
| `other_spins` | integer | spins | all other spins that could be asked the same: those with a spin before them in their session, and in the third question those with ten |
| `other_spins_that_paid` | integer | spins | how many of those paid something |
| `share_after_percent` | decimal | percent | the share of the first group that paid something |
| `share_other_percent` | decimal | percent | the share of the second group that paid something |
| `difference_low_95`, `difference_high_95` | decimal | percentage points | the 95% range of the first share minus the second |

Of the 108 rows 4 lie outside their own 95% range, where luck alone puts about 5.

## `dead-streaks.csv` (one row per slot)

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address |
| `standard_spins` | integer | spins | the standard spins of its study |
| `sessions` | integer | sessions | the playing sessions they were played in; a streak never goes on in the next session |
| `spins_that_paid` | integer | spins | how many of the spins paid something |
| `streaks_of_10_or_more` | integer | streaks | streaks of at least 10 dead spins; a longer one counts once |
| `streaks_of_10_or_more_by_chance` | decimal | streaks | how many of them a draw without memory makes on average, in sessions of the same length and with the same share of dead spins |
| `streaks_of_20_or_more`, `streaks_of_20_or_more_by_chance` | | | the same for 20 |
| `streaks_of_30_or_more`, `streaks_of_30_or_more_by_chance` | | | the same for 30 |
| `longest_streak` | integer | spins | the longest streak of dead spins |

## How it was made

The questions were written down on 24 December 2026, before one of these figures was seen, but after the spins of the first 23 slots had been counted and published. They are not part of the registration of any count. Only spins with the standard bet were used.

- **Two spins belong together** when one followed the other in the same session. A session is never joined to the next one.
- **Every slot is held only against itself.** A slot that pays often would otherwise look like a slot that remembers. The table above adds up the differences of the slots; a slot with a spins on one side and b on the other counts for a × b / (a + b).
- **Streaks by chance:** in a session of n spins, with a share q of dead spins, a draw without memory makes q^k × (1 + (n − k) × (1 − q)) streaks of at least k on average.
- **Counted twice, by two programs in two languages,** with the same outcome. The one here is `tools/rng-memory.mjs`. `node tools/rng-memory.mjs` makes both tables and the figures on this page again from the rounds in `studies/`.

## What it is not

- Not a look inside the generator. A test lab reads the code; here only the results of the spins are known. A memory so weak that the last spin moves the next one by less than about 0.2 in 100 would not show, and after a big win the count leaves room for up to 0.8 in 100.
- Not a way to tell what the next spin will do. The tables say the opposite: what came before is no help.
- Not a statement about any casino or any other studio: these are free demo rounds of one studio, Pragmatic Play, and one count per slot.
