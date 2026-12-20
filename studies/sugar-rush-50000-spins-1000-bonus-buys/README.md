# Sugar Rush: what 50,000 spins and 1,000 bonus buys paid back

**Sugar Rush** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Sugar Rush at 1 a spin and you usually walk away with about 66 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on Sugar Rush usually give back?

The middle 100-spin stretch gave back 66% of its stake on the standard bet. 27% of standard stretches ended ahead. 1 in 10 gave back less than 39% and 1 in 10 more than 196%.

Source and charts: https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on Sugar Rush?

The middle wait between free-spin features was 195 spins on the standard bet. 1 in 10 standard waits ran past 646 spins. The longest gap in the recorded order was 2,045 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

### What does a Sugar Rush bonus buy usually pay?

The middle bonus buy paid back 28.6× the bet on a price of 100×, which is 29% of its cost. 32.4% of 1,000 buys paid the price back or more, 1 in 4 paid under 10×, and the largest paid 3,021.85×.

Source and charts: https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

### Is it better to buy the bonus or spin for it on Sugar Rush?

The middle feature paid 42× the bet when it landed on a standard spin and 29× when bought for 100×. Per 100 bets staked, standard spins started 0.32 features and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

### How often does Sugar Rush pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 667 standard spins and carried 35% of everything the standard bet returned. 66% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

### How long does a bankroll last on Sugar Rush?

A budget of 100 bets lasted a middle 343 spins on the standard bet, and 57% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

### Is the Sugar Rush RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 103.08% against the 96.50% the game itself states, and that figure sits inside the 95% range of 91.34% to 116.46%. Over 100 spins, 8 in 10 stretches landed anywhere between 39% and 196%. Over all 50,000, the same 8 in 10 narrows to 95% to 112%. 1 more paid round never finished, and 47 more finished after their session had reached its registered number of spins; none of the 48 are in that figure. With the 47 counted at what they paid and the open round at what it had paid when it stopped, the return is 103.23%, and with the open round at the 5,000× maximum win it is 113.22%.

Source and charts: https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv` |
| `manifest.json` | what was registered before counting, the file digests and the collector build |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to (standard spin, ante bet, bonus buy)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no feature

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of Sugar Rush played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Sugar Rush: what 50,000 spins and 1,000 bonus buys paid back", SlotAudit, 2026-12-17. https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys

Dataset digest: `48ea0be8526edae49149f79a212565eb385a29d5b1ed8bd1137838bee9daedd7`
