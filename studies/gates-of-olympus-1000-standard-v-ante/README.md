# Gates of Olympus 1000: 50,000 standard rounds v 50,000 ante rounds

**Gates of Olympus 1000** by Pragmatic Play: 101,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Gates of Olympus 1000 at 1 a spin and you usually walk away with about 62 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante**

## Questions this data answers

### Does the ante bet pay more on Gates of Olympus 1000?

Over 50,000 spins of each, the ante bet returned 116.63% of what it cost and the standard bet 93.35%. Without its single largest round the ante bet returned 106.11%, so a few rounds carry that gap and this sample cannot tell you the ante pays more. The game states 96.50% for ante and 96.50% for standard.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### What do 100 spins on Gates of Olympus 1000 usually give back?

The middle 100-spin stretch gave back 62% of its stake on the standard bet and 61% on the ante bet. 28% of standard stretches ended ahead. 1 in 10 gave back less than 32% and 1 in 10 more than 183%.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### How many spins does it take to hit free spins on Gates of Olympus 1000?

About once every 442 spins on the normal bet and once every 185 on the ante bet. The middle wait was shorter, 313 spins and 130 with the ante: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits on the normal bet ran past 939 spins. The longest gap in the recorded order was 2,516 spins, across 4 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### What does a Gates of Olympus 1000 bonus buy usually pay?

The middle bonus buy paid back 53.7× the bet on a price of 100×, which is 54% of its cost. 29.8% of 1,000 buys paid the price back or more, 1 in 4 paid under 25×, and the largest paid 1,167.3×.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### Can you win on Gates of Olympus 1000 without the bonus?

Sometimes. In 391 of 496 stretches of 100 standard spins no bonus came, and 69 of those ended ahead. Ordinary spins alone gave back 74 of every 100 staked.

Source and charts: https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

### What are the chances of doubling your money on Gates of Olympus 1000?

28 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 201 spins. One bonus buy at 100× the bet doubled its price 10 times in 100.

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
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin), `ante` (ante bet, 1.25× the bet) and `bonus_buy` (bonus buy, 100× the bet)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no free spins

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of Gates of Olympus 1000 played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo at a 0.20-credit base stake. A casino can run this game at a different stated return, and I did not measure real-money play.
- The rounds were collected on 18 November and 14 to 15 December 2026, in sessions of about 1,000 rounds per bet. Collection paused eight times, and a pause stopped every session that was playing, so twelve sessions ended early: five of standard spins (after 461, 721, 126, 8 and 285 spins), two of ante spins (after 351 and 541) and five of bonus buys (after 1, 12, 6, 3 and 13 buys). The eight causes, in order: a bonus buy that did not reach its end within the time my software waited for it; a bought feature the game had settled and my software could not read; a second bonus buy that did not reach its end in time; twice a session that failed to set itself up, before any paid click; a purchase my software declined to confirm a second time; the computer running out of memory, which is the excluded buy below; and Windows refusing to save a progress file. Each time every round that had finished was kept and the rest was played in fresh sessions under a plan registered before the restart. After the feature it could not read, the software was corrected, and all 18,065 rounds on file by then (9,000 standard spins, 8,892 ante spins, 173 purchases) were read again with the corrected software before the count went on. I have no replay through the old and the new build side by side to show for that one. The game configuration was checked against the same recorded lock each time.
- One bonus buy is excluded. The software that presses the button ran out of memory after the purchase and before the result was recorded, so its return is unknown. It is not among the 1,000 purchases and no value was estimated for it. Counted as paying nothing, the 1,001 purchases returned 90.17%. Counted at the game's stated maximum win of 15,000× the bet, they returned 105.16%. The true figure for all 1,001 lies between those two.
- The software that presses the button played the animations faster than normal speed. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and no result was computed before the last round was in. Three ranges are reported side by side. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low.
- 50,000 rounds is small against a payout distribution with rounds above 6,000 times the stake. Resampling cannot show a rare outcome that did not occur in the data.
- Resampling is also unreliable when three rounds carry the total, as they do on the ante bet here, so the ante return range is a rough picture and not a test against the stated 96.50%.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Gates of Olympus 1000: 50,000 standard rounds v 50,000 ante rounds", SlotAudit, 2026-12-15. https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante

Dataset digest: `1df5e4b93172d0b1a3631164f11ec55bf0113c01f81234e98871ce59ae6e5d9f`
