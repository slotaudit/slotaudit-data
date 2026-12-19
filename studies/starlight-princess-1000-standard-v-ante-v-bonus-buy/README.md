# Starlight Princess 1000: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys

**Starlight Princess 1000** by Pragmatic Play: 101,000 paid rounds, every one in `rounds.csv`.

Play 100 spins of Starlight Princess 1000 and the usual result is that you get about 63% of your stake back on the standard bet and 58% on the ante bet.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy**

## Questions this data answers

### Does the ante bet pay more on Starlight Princess 1000?

Over 50,000 spins of each, the ante bet returned 93.62% of what it cost and the standard bet 103.90%. Without its single largest round the standard bet returned 98.61%, so a few rounds carry that gap and this sample cannot tell you the ante pays less. The game states 96.50% for ante and 96.50% for standard.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

### What do 100 spins on Starlight Princess 1000 usually give back?

The middle 100-spin stretch gave back 63% of its stake on the standard bet and 58% on the ante bet. 29% of standard stretches ended ahead. 1 in 10 gave back less than 33% and 1 in 10 more than 190%.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

### How many spins does it take to hit free spins on Starlight Princess 1000?

The middle wait between free-spin features was 288 spins on the standard bet and 165 on the ante bet. 1 in 10 standard waits ran past 1,040 spins. The longest gap in the recorded order was 3,096 spins, across 4 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

### What does a Starlight Princess 1000 bonus buy usually pay?

The middle bonus buy paid back 51.6× the bet on a price of 100×, which is 52% of its cost. 27% of 1,000 buys paid the price back or more, 1 in 4 paid under 22×, and the largest paid 3,241.9×.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

### Is it better to buy the bonus or spin for it on Starlight Princess 1000?

The feature was worth about the same however it started: the middle one paid 60× the bet when it landed on a standard spin, 60× on an ante spin and 52× when bought for 100×. Per 100 bets staked, standard spins started 0.22 features, ante spins 0.37 and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

### How often does Starlight Princess 1000 pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 704 standard spins and carried 34% of everything the standard bet returned. On the ante bet they were 1 in 641 and carried 34%. 71% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

### How long does a bankroll last on Starlight Princess 1000?

A budget of 100 bets lasted a middle 301 spins on the standard bet, and 43% of those budgets saw free spins before the money ran out. The same credits on the ante bet lasted 180 spins, and 50% saw free spins.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

### Is the Starlight Princess 1000 RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 103.90%, or 98.61% without its single largest round, against the 96.50% the game itself states, and that figure sits inside the 95% range of 91.68% to 119.14%. Over 100 spins, 8 in 10 stretches landed anywhere between 33% and 190%. Over all 50,000, the same 8 in 10 narrows to 95% to 113%.

Source and charts: https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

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

Every paid round of Starlight Princess 1000 played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Starlight Princess 1000: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys", SlotAudit, 2026-12-17. https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy

Dataset digest: `16b5a6fcb9fcb3a00ab7388b4e80ecf57f7bd996d642dbd30df579a94d6caf1a`
