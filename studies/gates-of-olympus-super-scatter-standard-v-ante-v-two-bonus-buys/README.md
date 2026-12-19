# Gates of Olympus Super Scatter: 50,000 standard spins v 50,000 ante spins v 1,000 of each bonus buy

**Gates of Olympus Super Scatter** by Pragmatic Play: 102,000 paid rounds, every one in `rounds.csv`.

Play 100 spins of Gates of Olympus Super Scatter and you usually get about 55% of your stake back on the standard bet and 51% on the ante bet, which costs half more.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys**

## Questions this data answers

### Does the ante bet pay more on Gates of Olympus Super Scatter?

Over 50,000 spins of each, the ante bet returned 84.70% of what it cost and the standard bet 82.88%. The 95% range of the gap runs from -8.3 to 11.5 points. The game states 96.55% for ante and 96.50% for standard.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### What do 100 spins on Gates of Olympus Super Scatter usually give back?

The middle 100-spin stretch gave back 55% of its stake on the standard bet and 51% on the ante bet. 21% of standard stretches ended ahead. 1 in 10 gave back less than 31% and 1 in 10 more than 171%.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### How many spins does it take to hit free spins on Gates of Olympus Super Scatter?

The middle wait between free-spin features was 391 spins on the standard bet and 111 on the ante bet. 1 in 10 standard waits ran past 958 spins. The longest gap in the recorded order was 3,856 spins, across 4 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### What does a Gates of Olympus Super Scatter bonus buy usually pay?

The middle bonus buy paid back 60.7× the bet on a price of 100×, which is 61% of its cost. 33.8% of 1,000 buys paid the price back or more, 1 in 4 paid under 26×, and the largest paid 5,038.95×.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### What does a Gates of Olympus Super Scatter super bonus buy usually pay?

The middle super bonus buy paid back 267.5× the bet on a price of 500×, which is 54% of its cost. 28.7% of 1,000 buys paid the price back or more, 1 in 4 paid under 113×, and the largest paid 11,694.75×.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### Which Gates of Olympus Super Scatter bonus buy pays back more of its price, the 100× or the 500×?

Over 1,000 buys of each, the 100× bonus buy returned 104.45% of what it cost and the 500× super bonus buy 96.15%. The 95% range of that gap runs from 27.7 points against the super bonus buy to 8.9 points for it, so this count does not rank them. The middle bonus buy paid back 61% of its price and the middle super bonus buy 54%; 33.8% and 28.7% of them paid the price back or more.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### Is it better to buy the bonus or spin for it on Gates of Olympus Super Scatter?

The middle feature paid 67× the bet when it landed on a standard spin, 68× on an ante spin, 61× from a 100× bonus buy and 268× from a 500× super bonus buy. Per 100 bets staked, standard spins started 0.19 features, ante spins 0.42, the bonus buy 1.00 and the super bonus buy 0.20.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### How often does Gates of Olympus Super Scatter pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 820 standard spins and carried 28% of everything the standard bet returned. On the ante bet they were 1 in 685 and carried 31%. 72% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### How long does a bankroll last on Gates of Olympus Super Scatter?

A budget of 100 bets lasted a middle 240 spins on the standard bet, and 39% of those budgets saw free spins before the money ran out. The same credits on the ante bet lasted 119 spins, and 50% saw free spins.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

### Is the Gates of Olympus Super Scatter RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 82.88% against the 96.50% the game itself states, and that figure sits outside the 95% range of 76.49% to 89.54%. Over 100 spins, 8 in 10 stretches landed anywhere between 31% and 171%. Over all 50,000, the same 8 in 10 narrows to 79% to 87%.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 102,000 rows |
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

Every paid round of Gates of Olympus Super Scatter played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Gates of Olympus Super Scatter: 50,000 standard spins v 50,000 ante spins v 1,000 of each bonus buy", SlotAudit, 2026-12-18. https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys

Dataset digest: `1bbef41ca75a09fdbd050327c69a18bbab6fb1b5ad15b10de599dd93de440440`
