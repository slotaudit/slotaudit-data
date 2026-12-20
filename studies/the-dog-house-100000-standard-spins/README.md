# The Dog House: what 100,000 standard spins paid back

**The Dog House** by Pragmatic Play: 100,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on The Dog House at 1 a spin and you usually walk away with about 55 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/the-dog-house-100000-standard-spins**

## Questions this data answers

### What do 100 spins on The Dog House usually give back?

The middle 100-spin stretch gave back 55% of its stake. 25% of stretches ended ahead. 1 in 10 gave back less than 27% and 1 in 10 more than 216%.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### How many spins does it take to hit free spins on The Dog House?

The middle wait between free-spin features was 135 spins. 1 in 10 waits ran past 422 spins. The longest gap in the recorded order was 1,358 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### How often does The Dog House pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 606 spins and carried 42% of everything the slot returned. 72% of spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### How long does a bankroll last on The Dog House?

A budget of 100 bets lasted a middle 236 spins, and 61% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### Is the The Dog House RTP real, and how much of a session is luck?

Over 100,000 standard spins the game returned 99.99%, with a 95% range of 92.00% to 108.77%. Over 100 spins, 8 in 10 stretches landed anywhere between 27% and 216%. Over all 100,000, the same 8 in 10 narrows to 95% to 106%.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 100,000 rows |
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

Every paid round of The Dog House played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "The Dog House: what 100,000 standard spins paid back", SlotAudit, 2026-12-20. https://slotaudit.com/studies/the-dog-house-100000-standard-spins

Dataset digest: `b05aefc7047ff9375e252d394849522df3594a56161b05d4d8dcfa71dfe12313`
