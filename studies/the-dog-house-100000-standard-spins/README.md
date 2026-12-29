# The Dog House: what 100,000 standard spins paid back

**The Dog House** by Pragmatic Play: 100,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on The Dog House at 1 a spin and you usually walk away with about 55 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/the-dog-house-100000-standard-spins**

## Questions this data answers

### What do 100 spins on The Dog House usually give back?

The middle 100-spin stretch gave back 55% of its stake. 25% of stretches ended ahead. 1 in 10 gave back less than 27% and 1 in 10 more than 216%.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### How many spins does it take to hit free spins on The Dog House?

About once every 186 spins. The middle wait was shorter, 135 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 422 spins. The longest gap in the recorded order was 1,358 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### How often does The Dog House stop one scatter short of the bonus?

About once in 13 spins. In 100,000 standard spins I saw 7,764 that ended on two scatters where three start the bonus. That is 14 for each of the 538 bonuses that did come.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### Can you win on The Dog House without the bonus?

Hardly ever. In 585 of 1,000 stretches of 100 standard spins no bonus came, and 24 of those ended ahead. Ordinary spins alone gave back 46 of every 100 staked.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### What are the chances of doubling your money on The Dog House?

27 in 100 with 100 bets to spend. I played 2,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 177 spins.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### How often does The Dog House pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 606 spins and carried 42% of everything the slot returned. 72% of spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### How long does a bankroll last on The Dog House?

A budget of 100 bets lasted a middle 236 spins, and 61% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

### Is the RTP of The Dog House real, and how much of a session is luck?

Over 100,000 standard spins the game returned 99.99%, with a 95% range of 92.00% to 108.77%. Over 100 spins, 8 in 10 stretches landed anywhere between 27% and 216%. Over all 100,000, the same 8 in 10 narrows to 95% to 106%.

Source and charts: https://slotaudit.com/studies/the-dog-house-100000-standard-spins

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 100,000 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv` |
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no free spins

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of The Dog House played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of The Dog House at a 0.20-credit bet on all twenty lines. The game itself names one return, 96.51%, for the whole game, and its intro screen says "win up to 6,750× bet". A casino can run this game at a different stated return, and I did not measure real-money play.
- All 100,000 rounds were collected between the evening of 19 December and the morning of 20 December 2026, in 100 planned sessions of 1,000 spins, one session at a time. Every session ran to its 1,000 spins. Every paid round has a final result, nothing was estimated and nothing was left out.
- The software that presses the button ran the game faster than normal speed, from the first spin. The plain spins ran on the game's own turbo spin, the space bar held down and let go as soon as free spins started. These rules were part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- The recording software was build 2.0.366 from the first round to the last. The plan for this study allowed no replacement of it, and none was needed.
- Target, stake and the analysis were fixed before collection started, and the count ran to its registered target. I did not rehearse the publishing step and no file of interim figures exists. While the count ran, the progress report showed rounds counted and no returns. The one thing I did see before the end was the largest single payout so far, part of a check that no round had reached the game's maximum win. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low.
- The range is built by resampling my own sessions, so it cannot hold a round that did not land. The largest round here paid 1,183.9× on a slot that advertises 6,750×. Whatever part of the stated return sits above that is missing from this count, and still the count came in above the stated figure, because the rounds between 600× and 1,200× landed a little more often than they will in the long run, or a little less; 100,000 spins cannot say which.
- An earlier count of this slot, 3,203 spins, was stopped for technical faults in my own software. Its rounds are kept apart and none of them are in this study. The Dog House Megaways, Dog or Alive and the other sequels are different games, and nothing counted on them is in these figures.
- Before I registered this count I played a trial of 4,000 standard spins on 19 December 2026, to test whether my software reads this game correctly. It cost 800.00 in demo credits and paid back 593.96. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "The Dog House: what 100,000 standard spins paid back", SlotAudit, 2026-12-20. https://slotaudit.com/studies/the-dog-house-100000-standard-spins

Dataset digest: `b05aefc7047ff9375e252d394849522df3594a56161b05d4d8dcfa71dfe12313`
