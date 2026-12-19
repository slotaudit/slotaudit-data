# Sugar Rush 1000: 50,000 spins v 1,000 bonus buys v 1,000 super bonus buys

**Sugar Rush 1000** by Pragmatic Play: 52,000 paid rounds, every one in `rounds.csv`.

Play 100 spins of Sugar Rush 1000 and you usually get about 65% of your stake back; 22 sessions in 100 end ahead, and free spins start once every 314 spins.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys**

## Questions this data answers

### What do 100 spins on Sugar Rush 1000 usually give back?

The middle 100-spin stretch gave back 65% of its stake on the standard bet. 22% of standard stretches ended ahead. 1 in 10 gave back less than 36% and 1 in 10 more than 172%.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### How many spins does it take to hit free spins on Sugar Rush 1000?

The middle wait between free-spin features was 226 spins on the standard bet. 1 in 10 standard waits ran past 651 spins. The longest gap in the recorded order was 2,729 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### What does a Sugar Rush 1000 bonus buy usually pay?

The middle bonus buy paid back 30.2× the bet on a price of 100×, which is 30% of its cost. 31.2% of 1,000 buys paid the price back or more, 1 in 4 paid under 12×, and the largest paid 4,738.8×.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### What does a Sugar Rush 1000 super bonus buy usually pay?

The middle super bonus buy paid back 207.3× the bet on a price of 500×, which is 41% of its cost. 27.1% of 1,000 buys paid the price back or more, 1 in 4 paid under 101×, and the largest paid 14,523.8×.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### Which Sugar Rush 1000 bonus buy pays back more of its price, the 100× or the 500×?

Over 1,000 buys of each, the 100× bonus buy returned 102.34% of what it cost and the 500× super bonus buy 105.28%. The 95% range of that gap runs from 18.8 points against the super bonus buy to 23.8 points for it, so this count does not rank them. The middle bonus buy paid back 30% of its price and the middle super bonus buy 41%; 31.2% and 27.1% of them paid the price back or more.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### Is it better to buy the bonus or spin for it on Sugar Rush 1000?

The middle feature paid 34× the bet when it landed on a standard spin, 30× from a 100× bonus buy and 207× from a 500× super bonus buy. Per 100 bets staked, standard spins started 0.32 features, the bonus buy 1.00 and the super bonus buy 0.20.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### How often does Sugar Rush 1000 pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 758 standard spins and carried 31% of everything the standard bet returned. 65% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### How long does a bankroll last on Sugar Rush 1000?

A budget of 100 bets lasted a middle 297 spins on the standard bet, and 56% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### Is the Sugar Rush 1000 RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 95.04% against the 96.53% the game itself states, and that figure sits inside the 95% range of 85.18% to 107.89%. Pragmatic Play's web page for the slot lists 96.00%, which is inside that range as well. Over 100 spins, 8 in 10 stretches landed anywhere between 36% and 172%. Over all 50,000, the same 8 in 10 narrows to 88% to 103%.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 52,000 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv` |
| `manifest.json` | what was registered before counting, the file digests and the collector build |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to (standard spin, ante bet, bonus buy)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that mode, in the order played
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no feature

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of Sugar Rush 1000 played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Sugar Rush 1000: 50,000 spins v 1,000 bonus buys v 1,000 super bonus buys", SlotAudit, 2026-12-17. https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

Dataset digest: `b3765359493581341d0209e7e85be5202491ab3ed8796d80eae58d7542a29915`
