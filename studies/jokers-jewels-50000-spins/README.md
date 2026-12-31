# Joker's Jewels: 50,000 spins on a slot with no bonus

**Joker's Jewels** by Pragmatic Play: 50,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Joker's Jewels at 1 a spin and you usually walk away with about 84 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/jokers-jewels-50000-spins**

## Questions this data answers

### What do 100 spins on Joker's Jewels usually give back?

The middle 100-spin stretch gave back 84% of its stake. 34% of stretches ended ahead. 1 in 10 gave back less than 47% and 1 in 10 more than 150%.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

### What is Joker's Jewels like to play without free spins?

Calm, with a small high point nearly every time and hardly ever a big one. In 489 of my 500 stretches of 100 spins the best spin paid 10× the bet or more. That is 98 in 100, and none of the 35 other slots I counted gets there as often: Big Bass Bonanza comes next with 88. A spin of 100× or more came in 13 stretches, 2.6 in 100, and that is the lowest of all. Wolf Gold comes next with 4.5.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

### How many spins can Joker's Jewels go without a win?

63 was the longest run in my 50,000 spins. The usual run without a win lasts 6 spins, and 1 in 10 goes on for 17 or more. Count on one of about 21 in every 100 spins. That is long: of the 35 other slots I counted only Bigger Bass Bonanza usually stays silent longer, for 22. A silence says nothing about the spin after it.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

### Does Joker's Jewels pay wins smaller than your bet?

No, never. Its smallest prize is your bet back, and not one of the 6,262 wins I counted was lower. 939 gave exactly the bet and 5,323 gave more. On the other 35 slots 28 to 69 of every 100 wins were smaller than the bet. So a win never hides a loss here. You get one on 12.5 of every 100 spins, and the rest pay nothing.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

### What are the chances of doubling your money on Joker's Jewels?

29 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 399 spins.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

### How often does Joker's Jewels pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 3,571 spins and carried 7% of everything the slot returned. 87% of spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

### How long does a bankroll last on Joker's Jewels?

A budget of 100 bets lasted a middle 601 spins, and 16% of those budgets were still alive after 4,000.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

### Is the Joker's Jewels RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 95.89%, with a 95% range of 90.41% to 102.52%. Over 100 spins, 8 in 10 stretches landed anywhere between 47% and 150%. Over all 50,000, the same 8 in 10 narrows to 92% to 100%.

Source and charts: https://slotaudit.com/studies/jokers-jewels-50000-spins

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 50,000 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv` |
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: 0 in every row: this game has no free spins and no other bonus

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of Joker's Jewels played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Joker's Jewels at a 0.05-credit bet, the smallest it takes. The demo names no RTP for a way of playing. The 96.5% on this page is what Pragmatic Play states for the slot. A casino can run another version, and I did not measure real-money play.
- All 50,000 rounds were collected on 30 December 2026, in 50 sessions of 1,000 spins. No session stopped early and no round is missing.
- I fixed the questions about the silences, the small wins and the best spins after the last round and before I had read a figure of them. None of them has a test. Where this page puts the slot beside others it says where it stands in the row, and a few points between two slots can be luck.
- It is the only slot without a bonus that I have counted. What I found here is about this one, and I cannot say that every slot without a bonus plays like it.
- The studio's page gives a top win of 1,040×, and its list of odds has that once in 90,909,091 spins. The game itself names no maximum win. My largest spin paid 1,000×, once in 50,000. Whatever part of the stated return sits in wins I did not see is missing from this count.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- The other slots this page names are counts of their own. Their figures stand beside these, without a test, and no round was ever added to another count.
- Before I registered this count I played a trial of 1,000 standard spins on 29 December 2026, to test whether my software reads this game correctly. It cost 50.00 in demo credits and paid back 38.55. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Joker's Jewels: 50,000 spins on a slot with no bonus", SlotAudit, 2026-12-30. https://slotaudit.com/studies/jokers-jewels-50000-spins

Dataset digest: `50ba297bb18bbde663ba1d443f44f67f1a0a9c9829c581f083a8597321a55c7d`
