# Big Bass Bonanza: what 50,000 standard spins paid back

**Big Bass Bonanza** by Pragmatic Play: 50,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Big Bass Bonanza at 1 a spin and you usually walk away with about 74 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins**

## Questions this data answers

### What do 100 spins on Big Bass Bonanza usually give back?

The middle 100-spin stretch gave back 74% of its stake. 35% of stretches ended ahead. 1 in 10 gave back less than 22% and 1 in 10 more than 187%.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### How many spins does it take to hit free spins on Big Bass Bonanza?

The middle wait between free-spin features was 87 spins. 1 in 10 waits ran past 266 spins. The longest gap in the recorded order was 870 spins, across 2 sessions laid end to end; the longest inside one session was 708. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### How often does Big Bass Bonanza pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 847 spins and carried 19% of everything the slot returned. 87% of spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### How long does a bankroll last on Big Bass Bonanza?

A budget of 100 bets lasted a middle 321 spins, and 73% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### Is the Big Bass Bonanza RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 91.05% against the 96.71% the game itself states, and that figure sits inside the 95% range of 85.18% to 96.96%. Over 100 spins, 8 in 10 stretches landed anywhere between 22% and 187%. Over all 50,000, the same 8 in 10 narrows to 87% to 95%. 2 more paid rounds never finished and are not in that figure: counted at what they had paid when they stopped, the return is 91.19%, and counted at the 2,100× maximum win it is 99.45%.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 50,000 rows |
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

Every paid round of Big Bass Bonanza played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Big Bass Bonanza: what 50,000 standard spins paid back", SlotAudit, 2026-12-17. https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

Dataset digest: `8c30008091308c459e3ebdb88f7091f1c5c0b8059364c18a499700db8c6b524d`
