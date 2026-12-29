# Wolf Gold: 100,000 standard spins

**Wolf Gold** by Pragmatic Play: 100,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Wolf Gold at 1 a spin and you usually walk away with about 86 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/wolf-gold-100000-standard-spins**

## Questions this data answers

### What do 100 spins on Wolf Gold usually give back?

The middle 100-spin stretch gave back 86% of its stake. 40% of stretches ended ahead. 1 in 10 gave back less than 43% and 1 in 10 more than 169%.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

### How many spins does it take to hit free spins on Wolf Gold?

About once every 186 spins. The middle wait was shorter, 133 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 380 spins. The longest gap in the recorded order was 1,695 spins, across 2 sessions laid end to end; the longest inside one session was 940, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

### How often does Wolf Gold stop one scatter short of the bonus?

About once in 13 spins. In 100,000 standard spins I saw 7,822 that ended on two scatters where three start the bonus. That is 15 for each of the 537 bonuses that did come.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

### Can you win on Wolf Gold without the bonus?

Sometimes. In 573 of 986 stretches of 100 standard spins no bonus came, and 167 of those ended ahead. Ordinary spins alone gave back 81 of every 100 staked. The Money Respin counts as an ordinary spin here.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

### What are the chances of doubling your money on Wolf Gold?

39 in 100 with 100 bets to spend. I played 2,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 336 spins.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

### How often does Wolf Gold pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 2,128 spins and carried 7% of everything the slot returned. 58% of spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

### How long does a bankroll last on Wolf Gold?

A budget of 100 bets lasted a middle 676 spins, and 83% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

### Is the Wolf Gold RTP real, and how much of a session is luck?

Over 100,000 standard spins the game returned 97.92%, with a 95% range of 94.68% to 101.09%. Over 100 spins, 8 in 10 stretches landed anywhere between 43% and 169%. Over all 100,000, the same 8 in 10 narrows to 96% to 100%.

Source and charts: https://slotaudit.com/studies/wolf-gold-100000-standard-spins

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 100,000 rows |
| `other-bonuses.csv` | one row per round that started a bonus other than free spins, 471 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv`; what the page says about the other bonuses comes from `other-bonuses.csv` |
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, every bonus included
- `free_spin_steps`: how many free spins the round contained; 0 means no free spins. Rounds with another bonus are in `other-bonuses.csv`

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

Columns of `other-bonuses.csv`, one row per round that started a bonus other than free spins:

- `mode`, `session`, `round`: the round, as in `rounds.csv`
- `started_by`: what started it: `moons` (moons on the reels of a paid spin) or `during free spins` (moons on one of the free spins of that round)
- `wheel_stop`: empty in every row; this game has no bonus wheel
- `bonus`: `money respin` in every row
- `lower_grids_opened_later`: empty in every row; this game has no lower grids
- `round_return_x_bet`: what the whole round paid back, as a multiple of the bet: `return_credits` divided by 0.25

These counts are descriptive: they were read from the messages the game sent in every counted round, after the count. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`.

## How it was counted

Every paid round of Wolf Gold played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Wolf Gold at a 0.25-credit bet, its smallest on 25 lines. The demo names one return, 96.00%, without saying for which bet; Pragmatic Play prints 96.01% on its page. The game states no maximum win in its data, only the 1,000× Mega jackpot. A casino can run this game at a different stated return, and I did not measure real-money play.
- All 100,000 rounds were collected on 23 December 2026, in 115 sessions. The plan was 100 sessions of 1,000 spins; the 15 extra ones finish the allocation of sessions that stopped early, as described below. Every paid round has a final result, and no round was left out.
- The Money Respins were read from the messages the game sends, as the registration says. The published file of rounds has a column for free spins and none for the respin, so every Money Respin stands in a file of its own among the downloads.
- Wolf Gold can start a Money Respin on one of its free spins, and the recording software of the registration, build 2.0.374, could not read that. It stopped the session each time: 14 times, in sessions 13 (after 201 rounds), 14 (133), 25 (885), 34 (476), 48 (242), 54 (572), 60 (474), 61 (371), 65 (429), 70 (937), 73 (250), 74 (699), 93 (562) and 109 (750). The game states its free-spin total without the respin, so I add the two, and that sum is what reached the demo balance to the cent in all 14.
- That reading is not in the registration. It was added in two registered deviations, both on 23 December before the count went on: the first for a respin on any free spin, the second for rounds in which the free spins were extended as well. Two later builds, 2.0.382 and 2.0.383, read such a session afterwards and never play. The rule does not look at what a round paid: every round up to and including the one that stopped the session counts, and the rest was played in a fresh session.
- Session 101 stopped after 581 spins for another reason: the held space bar started no new round. Its 581 spins count and the other 419 were played in session 102.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- Wolf Gold 4 Pack is a different game. Nothing counted on it is in these figures.
- Before I registered this count I played a trial of 24,902 standard spins on 19 and 20 December 2026, to test whether my software reads this game correctly. It cost 6,225.50 in demo credits and paid back 5,463.40. Rounds on which the software stopped are not in these sums. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `other-bonuses.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Wolf Gold: 100,000 standard spins", SlotAudit, 2026-12-23. https://slotaudit.com/studies/wolf-gold-100000-standard-spins

Dataset digest: `65160b06f93437866add0d997e096e838fd92ba3187f4db28a7f156031db2a6d`
