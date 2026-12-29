# Sugar Rush 1000: 50,000 spins v 1,000 bonus buys v 1,000 super bonus buys

**Sugar Rush 1000** by Pragmatic Play: 52,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Sugar Rush 1000 at 1 a spin and you usually walk away with about 65 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys**

## Questions this data answers

### What do 100 spins on Sugar Rush 1000 usually give back?

The middle 100-spin stretch gave back 65% of its stake on the standard bet. 22% of standard stretches ended ahead. 1 in 10 gave back less than 36% and 1 in 10 more than 172%.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### How many spins does it take to hit free spins on Sugar Rush 1000?

About once every 314 spins on the normal bet. The middle wait was shorter, 226 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 651 spins. The longest gap in the recorded order was 2,729 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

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

### Can you win on Sugar Rush 1000 without the bonus?

Sometimes. In 359 of 491 stretches of 100 standard spins no bonus came, and 37 of those ended ahead. Ordinary spins alone gave back 68 of every 100 staked.

Source and charts: https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

### What are the chances of doubling your money on Sugar Rush 1000?

24 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 233 spins. One bonus buy at 100× the bet doubled its price 9 times in 100.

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
| `manifest.json` | what was registered before counting and the file digests |
| `reproduce.cjs` | recomputes `analysis.json` from `rounds.csv`; run `node reproduce.cjs` in this folder |

Columns of `rounds.csv`:

- `mode`: which way of playing the round belongs to: `standard` (standard spin), `bonus_buy` (bonus buy, 100× the bet) and `super_bonus_buy` (super bonus buy, 500× the bet)
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no free spins

Return to player (RTP) of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

## How it was counted

Every paid round of Sugar Rush 1000 played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Sugar Rush 1000 at a 0.20-credit bet. A casino can run this game at a different stated return, and I did not measure real-money play.
- I registered this count on 18 November 2026, with its targets, stakes and analysis, and collected it in two stretches under that one registration. In the first stretch every round was clicked one at a time: 4,000 spins, 60 bonus buys and 60 super bonus buys on the morning of 18 November, then nothing for four weeks, then 17,416 spins and 360 buys of each kind from the evening of 15 December to the early afternoon of 16 December. That is 21,416 spins and 840 buys. The second stretch ran on a second computer, with the same browser and the same recording software, from about four in the afternoon of 16 December to half past five in the morning of 17 December: 28,584 spins on the game's own turbo spin, the space bar held down, and the remaining 580 bonus buys and 580 super bonus buys, which were still clicked one at a time. For the first 1,584 of those turbo spins the key stayed down through free spins. From spin 23,001 of the count on, it was let go as soon as free spins started. Sessions ran one after another until the last hour and three quarters, when up to three ran side by side.
- Fifty sessions were planned per mode: 1,000 spins, 20 bonus buys or 20 super bonus buys each. Ten times a spin session stopped early, in eight of the 50 planned sessions, and once a bonus buy session, all in the first stretch and all for technical reasons. The fourth bonus buy session is not in that count: it stopped on its first purchase, the one that was charged and never played, so it holds no finished round and its 20 buys were all made in a fresh session. Three stops came on the first morning, when my software could not read a round the game had settled: the first session after 1 spin, its restart after 109, and the first bonus buy session after 4 buys. The software was corrected that morning, read those rounds again to the cent, and every one was kept. Seven times a click or a reply of the game went missing, and on 16 December a provider outage of about two minutes ended a session after 416 spins. Each stopped session was finished in a fresh one under a plan registered before the restart, which is why the rounds file holds 60 spin sessions and 51 bonus buy sessions. Seven more restarts of one session ended before a single paid click and hold no round. No session of the second stretch stopped.
- The first three sessions on file, the first 1,000 spins of 18 November, were recorded before my software wrote a separate start record for each session, which every later session has. Each of the three is held to the registered session of its number, and every round in them was checked against the game's own record and the demo balance like all the others.
- One bonus buy has no result and is not among the 1,000: the purchase of 18 November that was charged and never left its entry screen. The count stopped there that morning. It is listed with its bounds below and in the manifest, nothing at the low end and the 25,000× maximum win at the high end, and nothing was estimated for it. Every other paid round has a final result, and no spin and no super bonus buy was excluded.
- The software that presses the button ran the game faster than normal speed in both stretches. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before the first round, and the count ran to its registered targets. The way the button is pressed changed twice on 16 December, as described above, each time registered before the rounds it applied to. About two and a half hours before the last round I rehearsed the publishing step once on the rounds that were in, 40,000 spins, 800 bonus buys and 780 super bonus buys, which wrote interim figures to a scratch file. No stake, target or stopping point changed after it. Three return ranges are reported side by side. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low.
- The ranges are built by resampling my own sessions, so they cannot hold a round that did not land, and they are a rough picture when a few rounds carry a total, as three purchases do on each buy. The slot states a maximum win of 25,000× the bet. The largest round here paid 14,523.8×, on a super bonus buy; the largest bonus buy paid 4,738.8× and the largest spin 2,104.05×.
- The original Sugar Rush is a different game with its own study, and nothing counted on it is in these figures.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Sugar Rush 1000: 50,000 spins v 1,000 bonus buys v 1,000 super bonus buys", SlotAudit, 2026-12-17. https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys

Dataset digest: `b3765359493581341d0209e7e85be5202491ab3ed8796d80eae58d7542a29915`
