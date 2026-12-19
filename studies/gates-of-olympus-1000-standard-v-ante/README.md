# Gates of Olympus 1000: 50,000 standard rounds v 50,000 ante rounds

**Gates of Olympus 1000** by Pragmatic Play: 101,000 paid rounds, every one in `rounds.csv`.

Play 100 spins of Gates of Olympus 1000 and the usual result is that you get about 62% of your stake back on the standard bet and 61% on the ante bet.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante**

## Questions this data answers

### Does the ante bet pay more on Gates of Olympus 1000?

Over 50,000 spins of each, the ante bet returned 116.63% of what it cost and the standard bet 93.35%. Without its single largest round the ante bet returned 106.11%, so a few rounds carry that gap and this sample cannot tell you the ante pays more. The game states 96.50% for ante and 96.50% for standard.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### What do 100 spins on Gates of Olympus 1000 usually give back?

The middle 100-spin stretch gave back 62% of its stake on the standard bet and 61% on the ante bet. 28% of standard stretches ended ahead. 1 in 10 gave back less than 32% and 1 in 10 more than 183%.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### How many spins does it take to hit free spins on Gates of Olympus 1000?

The middle wait between free-spin features was 313 spins on the standard bet and 130 on the ante bet. 1 in 10 standard waits ran past 939 spins. The longest gap in the recorded order was 2,516 spins, across 4 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### What does a Gates of Olympus 1000 bonus buy usually pay?

The middle bonus buy paid back 53.7× the bet on a price of 100×, which is 54% of its cost. 29.8% of 1,000 buys paid the price back or more, 1 in 4 paid under 25×, and the largest paid 1,167.3×.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### Is it better to buy the bonus or spin for it on Gates of Olympus 1000?

The feature was worth about the same however it started: the middle one paid 61× the bet when it landed on a standard spin, 59× on an ante spin and 54× when bought for 100×. Per 100 bets staked, standard spins started 0.23 features, ante spins 0.43 and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### How often does Gates of Olympus 1000 pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 758 standard spins and carried 28% of everything the standard bet returned. On the ante bet they were 1 in 538 and carried 46%. 72% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### How long does a bankroll last on Gates of Olympus 1000?

A budget of 100 bets lasted a middle 323 spins on the standard bet, and 48% of those budgets saw free spins before the money ran out. The same credits on the ante bet lasted 194 spins, and 56% saw free spins.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### Is the Gates of Olympus 1000 RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 93.35% against the 96.50% the game itself states, and that figure sits inside the 95% range of 84.39% to 103.62%. Over 100 spins, 8 in 10 stretches landed anywhere between 32% and 183%. Over all 50,000, the same 8 in 10 narrows to 87% to 100%.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 101,000 rows |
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

Every paid round of Gates of Olympus 1000 played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Gates of Olympus 1000: 50,000 standard rounds v 50,000 ante rounds", SlotAudit, 2026-12-15. https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

Dataset digest: `1df5e4b93172d0b1a3631164f11ec55bf0113c01f81234e98871ce59ae6e5d9f`
