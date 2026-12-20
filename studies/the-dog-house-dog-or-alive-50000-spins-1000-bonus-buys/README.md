# The Dog House – Dog or Alive: what 50,000 spins and 1,000 bonus buys paid back

**The Dog House – Dog or Alive** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on The Dog House – Dog or Alive at 1 a spin and you usually walk away with about 55 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on The Dog House – Dog or Alive usually give back?

The middle 100-spin stretch gave back 55% of its stake on the standard bet. 21% of standard stretches ended ahead. 1 in 10 gave back less than 23% and 1 in 10 more than 223%.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on The Dog House – Dog or Alive?

The middle wait between free-spin features was 140 spins on the standard bet. 1 in 10 standard waits ran past 442 spins. The longest gap in the recorded order was 1,136 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### What does a The Dog House – Dog or Alive bonus buy usually pay?

The middle bonus buy paid back 25.2× the bet on a price of 100×, which is 25% of its cost. 27.5% of 1,000 buys paid the price back or more, 1 in 4 paid under 9×, and the largest paid 2,333.3×.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### Is it better to buy the bonus or spin for it on The Dog House – Dog or Alive?

The middle feature paid 34× the bet when it landed on a standard spin and 25× when bought for 100×. Per 100 bets staked, standard spins started 0.52 features and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### How often does The Dog House – Dog or Alive pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 641 standard spins and carried 43% of everything the standard bet returned. 84% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### How long does a bankroll last on The Dog House – Dog or Alive?

A budget of 100 bets lasted a middle 223 spins on the standard bet, and 61% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### Is the The Dog House – Dog or Alive RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 94.67% against the 96.52% the game itself states, and that figure sits inside the 95% range of 84.93% to 104.92%. Pragmatic Play's web page for the slot lists 96.08%, which is inside that range as well. Over 100 spins, 8 in 10 stretches landed anywhere between 23% and 223%. Over all 50,000, the same 8 in 10 narrows to 88% to 101%.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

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

Every paid round of The Dog House – Dog or Alive played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "The Dog House – Dog or Alive: what 50,000 spins and 1,000 bonus buys paid back", SlotAudit, 2026-12-20. https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

Dataset digest: `c81dd267d6f9b539946fc8ace2118603caf54aa356a9b189b48ea778c58ac8e1`
