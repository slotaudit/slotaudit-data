# The slots casinos leave out of a bonus

**Source: https://slotaudit.com/guides/which-slots-do-not-count-towards-a-casino-bonus. The lists are the casinos' own. I copied the names and tied them to a slot where I could.**

Bonus money has to be bet a number of times before you can take it out. On some slots those bets do not count, or count for less. I read the bonus pages or terms of 55 casino sites in seven markets on 26 December 2026. Fourteen print the slots by name. These are their lists, read twice that day.

- `casinos.csv`: one line per casino, with how many games it names and what the list says about them.
- `games.csv`: one line per game, casino, market and offer, 3,428 lines, with the name as the casino prints it.

`notebooks/do-casinos-agree-on-bonus-slots.ipynb` lays the lists side by side.

## `casinos.csv`

| Column | Type | Meaning |
|---|---|---|
| `casino`, `casino_id` | text | the brand, and the brand as in its address on slotaudit.com |
| `countries` | text | the markets whose list was read, separated by semicolons |
| `games_named` | integer | different names on its lists |
| `counts_for` | text | which of the values of `games.csv` it uses |
| `list_says`, `in_english` | text | the words above the list, and what they mean |
| `same_house_as` | text | filled where another casino in the table prints the same list, or nearly the same one: count the two as one |
| `list_pages` | text | the addresses of the lists, separated by spaces |
| `read_on` | date | the day they were read |
| `casino_page` | text | the page of the casino on slotaudit.com, where it has one |
| `source` | text | the guide |

## `games.csv`

| Column | Type | Meaning |
|---|---|---|
| `country`, `casino`, `casino_id` | text | the market and the brand |
| `game_as_printed` | text | the name as it stands on the list |
| `counts_for` | text | `0%`, `10%`, `25%` or `70%` where the list gives a share; `excluded` where it only says the game is left out |
| `offer` | text | the bonus the list belongs to |
| `slot_id`, `slot_page` | text | the slot I took the name for, and its page on slotaudit.com; empty where I could not be sure or have no page |
| `series_of` | text | where the list names a series ("Money Cart (serie)"), the first slot of it |
| `list_page` | text | the address of the list |
| `read_first`, `read_again` | time | both visits, in UTC |
| `source` | text | the guide |

## Before you use a line

- **`0%` does not mean that you may play the slot.** It means a bet on it does not count towards the wagering. Kansino calls playing such a slot bonus abuse, and Winz can cancel the bonus and what you won with it.
- **`excluded` is the word of the page, and it is not the same everywhere.** Hard Rock and Four Winds do not let you bet bonus money on those games. At Betnation and Hommerson the list stands in the table of what counts, so there it may mean no more than 0%. Hard Rock prints 54 of its 117 names on both lists; they stand here once, as `excluded`.
- **A name is as the casino printed it, usually without the studio.** Two slots can share a name, so check the studio before you use one line on its own. Table, live and crash games stand on the lists too, and I kept them.
- **Fourteen lists are not fourteen opinions.** Caesars Palace and Horseshoe print the same names in all four markets. The general lists of BetMGM and LeoVegas differ by six names, all six games that carry BetMGM's own name. Use `same_house_as` and count each pair once.
- **21Bets names 1,833 games.** The next longest list has 171. Leave 21Bets out when you count how many casinos name a slot, or every slot looks more ruled out than it is.

## What it is not

- Not a list of slots that count: a slot on none of these lists can still be ruled out by a general rule in the terms.
- Not a reason. The lists hardly ever say why a slot is on them, so I do not either.
- Not everything the pages say about shares: the further names that BetMGM and LeoVegas count for 10%, Kansino's list at 50% and the table games of Four Winds are not in here. A "refer a friend" page of Hard Rock from July 2024 is left out as well.
- Not the lists of today. Casinos change them; every line has its address and its date.

## Licence and credit

CC BY 4.0. Credit "SlotAudit" with a link to the guide, and say the lists are the casinos'. Corrections: https://slotaudit.com/corrections
