# Wolf Gold 4 Pack: 50,000 standard spins v 1,000 bought bonus wheels

**Wolf Gold 4 Pack** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Wolf Gold 4 Pack at 1 a spin and you usually walk away with about 78 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on Wolf Gold 4 Pack usually give back?

The middle 100-spin stretch gave back 78% of its stake on the standard bet. 32% of standard stretches ended ahead. 1 in 10 gave back less than 36% and 1 in 10 more than 157%.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

### How many spins does it take to hit the bonus on Wolf Gold 4 Pack?

The bonus came about once every 113 spins on the normal bet. The middle wait was shorter, 81 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 247, and the longest inside one session was 683. The usual bonus paid 24× the bet and the usual super bonus 50×. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

### What are the real odds of the Wolf Gold 4 Pack bonus wheel?

In 1,000 bought wheels it stopped on the 100× Minor 258 times and on the 5,000× Grand 5 times, although the wheel shows every prize on two slices of the same size. 578 went to a bonus or a super bonus. When three scatters turned it, the Minor came 21 times in 276 and the Grand not once.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

### What does a Wolf Gold 4 Pack bonus buy usually pay?

The middle bonus buy paid back 47.2× the bet on a price of 100×, which is 47% of its cost. 32.8% of 1,000 buys paid the price back or more, 1 in 4 paid under 25×, and the largest paid 5,034×.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

### What are the chances of doubling your money on Wolf Gold 4 Pack?

25 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 270 spins. One bonus buy at 100× the bet doubled its price 6 times in 100.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

### How often does Wolf Gold 4 Pack pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 1,613 standard spins and carried 9% of everything the standard bet returned. 62% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

### How long does a bankroll last on Wolf Gold 4 Pack?

A budget of 100 bets lasted a middle 405 spins on the standard bet, and 7% of those budgets were still alive after 4,000.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

### Is the Wolf Gold 4 Pack RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 89.54% against the 96.51% the game itself states, and that figure sits outside the 95% range of 84.20% to 95.06%. Over 100 spins, 8 in 10 stretches landed anywhere between 36% and 157%. Over all 50,000, the same 8 in 10 narrows to 86% to 93%. 4 more paid rounds never finished and are not in that figure: counted at what they had paid when they stopped, the return is 89.53%, and counted at the 5,100× maximum win it is 130.33%.

Source and charts: https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `other-bonuses.csv` | one row per round that started a bonus other than free spins, 1,537 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv`; what the page says about the other bonuses comes from `other-bonuses.csv`. This file counts free spins only, so its feature counts are 0 |
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin) and `bonus_buy` (bonus buy, 100× the bet)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, every bonus included
- `free_spin_steps`: 0 in every row: this game has no free spins, and its bonuses are in `other-bonuses.csv`

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

Columns of `other-bonuses.csv`, one row per round that started a bonus other than free spins:

- `mode`, `session`, `round`: the round, as in `rounds.csv`
- `started_by`: what started it: `moons` (moons on the reels of a paid spin), `scatters` (three scatters, which turned the bonus wheel) or `bought` (the bonus buy, which turns the wheel)
- `wheel_stop`: where the bonus wheel stopped: `Bonus`, `Super bonus`, `Mini` (a prize of 10× the bet), `Midi` (25×), `Minor` (100×), `Major` (500×) or `Grand` (5,000×); empty when no wheel turned
- `bonus`: the bonus that was played: `bonus` (its lower grids start closed) or `super bonus` (all four grids open from the start); empty when the wheel stopped on a prize
- `lower_grids_opened_later`: for `bonus` only: `yes` (a gold moon opened the lower grids on the way) or `no` (none did); empty in the other rows
- `round_return_x_bet`: what the whole round paid back, as a multiple of the bet: `return_credits` divided by 0.25. A bought wheel costs 100× the bet

These counts are descriptive: they were read from the messages the game sent in every counted round, after the count. Where the wheel stopped was not registered beforehand. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`.

## How it was counted

Every paid round of Wolf Gold 4 Pack played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Wolf Gold 4 Pack at a 0.25-credit bet, its smallest on 25 lines, with the bonus wheel at 100× the bet (25 credits). The game states 96.51% for spins, 96.55% for the bought wheel and a highest win of 5,100× the bet; every "stated" on this page is that declaration. A casino can run this game at a different stated return, and I did not measure real-money play.
- The return on spins came out below the stated 96.51%, and the 95% range does not reach it. That is no proof of a lower setting. The game keeps a part of its return in the 5,000× Grand and the 1,000× for a full grid, and neither landed in 50,000 spins. A range built from my own spins cannot make room for them. One Grand is 5,000 bets on 50,000, so 10 points.
- All 51,000 rounds were collected from 21 to 23 December 2026, in 112 sessions. The plan was 50 sessions of 1,000 spins and 50 of 20 buys; the 12 extra ones finish the allocation of sessions that stopped early.
- Sixteen planned sessions stopped early or never began, most of them because the whole count was cut off while it played, which happened six times. Seven spin sessions broke off, after 996, 991, 83, 288, 54, 613 and 147 spins. Four buy sessions broke off after 12, 6, 3 and 19 buys, two in their first buy, and one before it had bought anything. The software paused another buy session after 7 buys, and one more lost its browser in its first buy. Every finished round of all of them counts, and the rest was played in fresh sessions.
- Two of them broke off with a paid round still unanswered in a way the counting software had no rule for: the browser crashed during one 25.00 bonus buy, and the game reloaded itself after 613 finished standard spins, with one more 0.25 spin paid and no result on file. To recover these sessions I changed, on 23 December 2026, how the software reads a session that stopped this way (registered deviation 1); the checks on finished rounds stayed the same. Neither of those two rounds is counted. They stand with nine others in the table of rounds that never finished, with the least and the most each could have returned.
- The registration defines a feature as a round with respins, and the bonus counts here follow it. Where the wheel stopped is a count I added afterwards, read from the same messages the game sent. Every wheel and every bonus stands in a file of its own among the downloads.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- Wolf Gold is a different game with its own count. Nothing from it is in these figures.
- Before I registered this count I played a trial of 9,000 standard spins and 240 bonus buys on 19 and 20 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 2,250.00 and paid back 1,767.75 and the bonus buys cost 6,000.00 and paid back 4,960.20. Rounds on which the software stopped are not in these sums. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `other-bonuses.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Wolf Gold 4 Pack: 50,000 standard spins v 1,000 bought bonus wheels", SlotAudit, 2026-12-23. https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys

Dataset digest: `1d2c17031e0eb744703d89353046b11255c613dbf7c0a923a7863a7e0ed83aea`
