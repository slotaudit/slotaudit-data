# Wild West Gold: 50,000 standard spins v 1,000 bonus buys

**Wild West Gold** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Wild West Gold at 1 a spin and you usually walk away with about 54 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on Wild West Gold usually give back?

The middle 100-spin stretch gave back 54% of its stake on the standard bet. 22% of standard stretches ended ahead. 1 in 10 gave back less than 31% and 1 in 10 more than 193%.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on Wild West Gold?

About once every 174 spins on the normal bet. The middle wait was shorter, 129 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 397 spins. The longest gap in the recorded order was 804 spins, across 2 sessions laid end to end; the longest inside one session was 717. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### What does a Wild West Gold bonus buy usually pay?

The middle bonus buy paid back 45.4× the bet on a price of 100×, which is 45% of its cost. 27.7% of 1,000 buys paid the price back or more, 1 in 4 paid under 13×, and the largest paid 1,676.8×.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### How often does Wild West Gold stop one scatter short of the bonus?

About once in 13 spins. In 50,000 standard spins I saw 3,926 that ended on two scatters where three start the bonus. That is 14 for each of the 287 bonuses that did come.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### Can you win on Wild West Gold without the bonus?

Hardly ever. In 277 of 500 stretches of 100 standard spins no bonus came, and 3 of those ended ahead. Ordinary spins alone gave back 46 of every 100 staked.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### What are the chances of doubling your money on Wild West Gold?

23 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 191 spins. One bonus buy at 100× the bet doubled its price 14 times in 100.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### Can a bonus on Wild West Gold that starts badly still pay?

Sometimes. Of 1,000 bonuses bought at 100× the bet, 827 stood below a tenth of that price halfway. 184 of those still earned the price back, which is 22 in 100. Over all of them it was 28 in 100.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### Is it better to buy the bonus or spin for it on Wild West Gold?

The middle feature paid 34× the bet when it landed on a standard spin and 45× when bought for 100×. Per 100 bets staked, standard spins started 0.57 features and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### How often does Wild West Gold pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 735 standard spins and carried 34% of everything the standard bet returned. 70% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### How long does a bankroll last on Wild West Gold?

A budget of 100 bets lasted a middle 249 spins on the standard bet, and 68% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

### Is the Wild West Gold RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 90.33%, with a 95% range of 81.24% to 100.43%. Over 100 spins, 8 in 10 stretches landed anywhere between 31% and 193%. Over all 50,000, the same 8 in 10 narrows to 84% to 97%.

Source and charts: https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv` |
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin) and `bonus_buy` (bonus buy, 100× the bet)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no free spins

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of Wild West Gold played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Wild West Gold at a 0.20-credit bet, with the bonus buy at 100× the bet (20 credits). The demo names one return, 96.51%, without saying for which bet, and a highest win of 10,000× the bet, 2,000 credits; every "stated" on this page is that declaration. A casino can run this game at a different stated return, and I did not measure real-money play.
- All 51,000 rounds were collected on 23 December 2026, in 100 planned sessions: 50 of 1,000 spins and 50 of 20 bonus buys. Every session ran to its end. No session was restarted, no round was left open and none was left out.
- The recording software was build 2.0.374 from the first round to the last.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- The largest round here paid 1,676.8× on a game that goes to 10,000×. Whatever part of the stated return sits above that is missing from this count.
- Before I registered this count I played a trial of 1,000 standard spins and 100 bonus buys on 21 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 200.00 and paid back 140.45 and the bonus buys cost 2,000.00 and paid back 2,260.77. Rounds on which the software stopped are not in these sums. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Wild West Gold: 50,000 standard spins v 1,000 bonus buys", SlotAudit, 2026-12-23. https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys

Dataset digest: `2a2d070aab2669e3745c3934ed8830e5ad92eaf8d0cffc58715e47e493927023`
