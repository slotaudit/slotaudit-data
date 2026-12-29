# The Dog House – Dog or Alive: what 50,000 spins and 1,000 bonus buys paid back

**The Dog House – Dog or Alive** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on The Dog House – Dog or Alive at 1 a spin and you usually walk away with about 55 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on The Dog House – Dog or Alive usually give back?

The middle 100-spin stretch gave back 55% of its stake on the standard bet. 21% of standard stretches ended ahead. 1 in 10 gave back less than 23% and 1 in 10 more than 223%.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on The Dog House – Dog or Alive?

About once every 194 spins on the normal bet. The middle wait was shorter, 140 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 442 spins. The longest gap in the recorded order was 1,136 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### What does a bonus buy on The Dog House – Dog or Alive usually pay?

The middle bonus buy paid back 25.2× the bet on a price of 100×, which is 25% of its cost. 27.5% of 1,000 buys paid the price back or more, 1 in 4 paid under 9×, and the largest paid 2,333.3×.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### How often does The Dog House – Dog or Alive stop one scatter short of the bonus?

About once in 21 spins. In 50,000 standard spins I saw 2,433 that ended on two scatters where three start the bonus. That is 9 for each of the 258 bonuses that did come.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### Are all spins on The Dog House – Dog or Alive the same?

No. The game keeps several sets of reels and takes one of them for each spin. Over 50,000 standard spins I saw 6 different sets. The set it used most came on 25 of every 100 spins and gave back 66 for every 100 staked. The others together gave back 104.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### Can you win on The Dog House – Dog or Alive without the bonus?

Hardly ever. In 291 of 500 stretches of 100 standard spins no bonus came, and 11 of those ended ahead. Ordinary spins alone gave back 45 of every 100 staked.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### What are the chances of doubling your money on The Dog House – Dog or Alive?

23 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 174 spins. One bonus buy at 100× the bet doubled its price 15 times in 100.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

### Can a bonus on The Dog House – Dog or Alive that starts badly still pay?

Sometimes. Of 1,000 bonuses bought at 100× the bet, 807 stood below a tenth of that price halfway. 179 of those still earned the price back, which is 22 in 100. Over all of them it was 28 in 100.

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

### Is the RTP of The Dog House – Dog or Alive real, and how much of a session is luck?

Over 50,000 standard spins the game returned 94.67% against the 96.52% the game itself states, and that figure sits inside the 95% range of 84.93% to 104.92%. Pragmatic Play's web page for the slot lists 96.08%, which is inside that range as well. Over 100 spins, 8 in 10 stretches landed anywhere between 23% and 223%. Over all 50,000, the same 8 in 10 narrows to 88% to 101%.

Source and charts: https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv` |
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin) and `bonus_buy` (bonus buy, 100× the bet)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no free spins

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of The Dog House – Dog or Alive played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of The Dog House – Dog or Alive at a 0.20-credit bet on all twenty lines, and the bonus buy at 100× that bet, 20 credits. The game names a return of 96.52% for the standard bet and 96.54% for the bonus buy, and a maximum win of 10,000×. A casino can run this game at a different stated return, and I did not measure real-money play.
- All 51,000 rounds were collected on 20 December 2026, in 100 planned sessions: 50 of 1,000 standard spins and 50 of 20 bonus buys. Every session ran to its end. Every paid round has a final result, nothing was estimated and nothing was left out.
- The two ways of playing are counted apart and never added together. A bonus buy stakes 100 bets on one round, so the 1,000 buys carry twice the money of the 50,000 spins and far fewer rounds.
- The software that presses the button ran the game faster than normal speed, from the first spin. The plain spins ran on the game's own turbo spin, the space bar held down and let go as soon as free spins started. These rules were part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- The recording software was build 2.0.366 from the first round to the last. The plan for this study allowed no replacement of it, and none was needed.
- Targets, stake and the analysis were fixed before collection started, and both counts ran to their registered targets. I did not rehearse the publishing step and no file of interim figures exists. While the count ran, the progress report showed rounds counted and no returns. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low.
- The ranges are built by resampling my own sessions, so they cannot hold a round that did not land. The largest spin here paid 1,046.8× and the largest buy 2,333.3×, on a slot that states 10,000×. Whatever part of the stated return sits above those rounds is missing from this count.
- The Dog House, the first game of this series, is a different game with its own count of 100,000 spins. Nothing counted there is in these figures, and nothing counted here is in those.
- Before I registered this count I played a trial of 4,000 standard spins and 300 bonus buys on 19 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 800.00 and paid back 744.09 and the bonus buys cost 6,000.00 and paid back 6,165.01. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "The Dog House – Dog or Alive: what 50,000 spins and 1,000 bonus buys paid back", SlotAudit, 2026-12-20. https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys

Dataset digest: `c81dd267d6f9b539946fc8ace2118603caf54aa356a9b189b48ea778c58ac8e1`
