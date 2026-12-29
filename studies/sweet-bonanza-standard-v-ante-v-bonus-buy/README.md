# Sweet Bonanza: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys

**Sweet Bonanza** by Pragmatic Play: 101,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Sweet Bonanza at 1 a spin and you usually walk away with about 78 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy**

## Questions this data answers

### Does the ante bet pay more on Sweet Bonanza?

Over 50,000 spins of each, the ante bet returned 88.19% of what it cost and the standard bet 92.48%. The 95% range of the gap runs from -10.8 to 2.3 points.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### What do 100 spins on Sweet Bonanza usually give back?

The middle 100-spin stretch gave back 78% of its stake on the standard bet and 65% on the ante bet. 22% of standard stretches ended ahead. 1 in 10 gave back less than 57% and 1 in 10 more than 146%.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### How many spins does it take to hit free spins on Sweet Bonanza?

About once every 472 spins on the normal bet and once every 238 on the ante bet. The middle wait was shorter, 337 spins and 172 with the ante: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits on the normal bet ran past 1,067 spins. The longest gap in the recorded order was 2,248 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### What does a Sweet Bonanza bonus buy usually pay?

The middle bonus buy paid back 59.5× the bet on a price of 100×, which is 60% of its cost. 32.5% of 1,000 buys paid the price back or more, 1 in 4 paid under 26×, and the largest paid 868.45×.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### How often does Sweet Bonanza stop one scatter short of the bonus?

About once in 50 spins. In 50,000 standard spins I saw 1,002 that ended on three scatters where four start the bonus. That is 9 for each of the 106 bonuses that did come.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### Can you win on Sweet Bonanza without the bonus?

Sometimes. In 400 of 499 stretches of 100 standard spins no bonus came, and 25 of those ended ahead. Ordinary spins alone gave back 75 of every 100 staked.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### What are the chances of doubling your money on Sweet Bonanza?

25 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 405 spins. One bonus buy at 100× the bet doubled its price 12 times in 100.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### Is it the wins or the multipliers that make a bonus on Sweet Bonanza?

Both. In the free spins of a usual bought bonus the wins were worth 5× the bet, and the multipliers made that 56×. What the scatters paid at the start is not in there. In the best one in ten the wins were 15× and the free spins paid 305×. Of every 100 credits, 93 were there because a win was multiplied.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### Can a bonus on Sweet Bonanza that starts badly still pay?

Sometimes. Of 1,000 bonuses bought at 100× the bet, 347 stood below a tenth of that price halfway. 54 of those still earned the price back, which is 16 in 100. Over all of them it was 33 in 100.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### Is it better to buy the bonus or spin for it on Sweet Bonanza?

The feature was worth about the same however it started: the middle one paid 70× the bet when it landed on a standard spin, 59× on an ante spin and 60× when bought for 100×. Per 100 bets staked, standard spins started 0.21 features, ante spins 0.34 and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### How often does Sweet Bonanza pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 1,667 standard spins and carried 11% of everything the standard bet returned. On the ante bet they were 1 in 943 and carried 20%. 57% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### How long does a bankroll last on Sweet Bonanza?

A budget of 100 bets lasted a middle 524 spins on the standard bet, and 57% of those budgets saw free spins before the money ran out. The same credits on the ante bet lasted 238 spins, and 56% saw free spins.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

### Is the Sweet Bonanza RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 92.48%, with a 95% range of 87.94% to 97.26%. Over 100 spins, 8 in 10 stretches landed anywhere between 57% and 146%. Over all 50,000, the same 8 in 10 narrows to 89% to 96%.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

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

Every paid round of Sweet Bonanza played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Sweet Bonanza at a 0.20-credit bet, 0.25 with the ante bet on, and the bonus buy at 100× the bet (20 credits). The game reports two RTP figures, 96.49% and 96.60%, but does not say which one belongs to which way of playing. The "stated" figure for the standard bet on this page is the 96.48% on the studio's own page. A casino can run this game at a different stated return, and I did not measure real-money play.
- All 101,000 rounds were collected on 23 and 24 December 2026, in 151 sessions: 51 of standard spins, 50 of ante spins and 50 of bonus buys. The plan was 50 of each; the extra one finishes a session that stopped early, as described below. Every paid round has a final result, and none was left out.
- Standard session 16 was kept waiting too long by a computer that had run short of memory and stopped after 466 spins. What it had finished counts, whatever it paid, and the other 534 spins were played in a fresh session, number 17.
- In bonus buy session 9 (round 20) four scatters landed on the last free spin, paid by themselves and gave five more free spins. My software stopped there, because on a last free spin it only knew three scatters, which give free spins but pay nothing. The round was complete and paid 38.07 credits, so it counts with exactly that amount.
- The plan I registered before the first round did not cover that ending. I added the reading as registered deviation 1 on 23 December 2026, before the count went on. The checks on every other round stayed the same.
- The registration did not name the equal outlay at which standard and ante are laid side by side. I used the block my method gives when an ante spin costs a quarter more: 20 credits, 100 standard spins or 80 ante spins. It touches the budget replay only, not one return, range or feature count.
- The game data names no maximum win; the figure of 21,100× comes from the game's own screen. The largest round here paid 868.45×. Whatever part of the return sits above that is missing from this count.
- The recording software was build 2.0.385 from the first round to the last. Build 2.0.386 read the bonus buy session named above afterwards and never played.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- An earlier count of this game stopped in November 2026 after 1,581 standard spins, 1,000 ante spins and 20 bonus buys. A count that started under another plan is never pooled with a later one, so none of it is in these figures.
- Sweet Bonanza 1000 and Sweet Rush Bonanza are different games. Where this page names their figures, they come from their own counts.
- Before I registered this count I played a trial of 6,000 standard spins, 5,000 ante spins and 406 bonus buys between 19 and 23 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 1,200.00 and paid back 1,069.33, the ante spins cost 1,250.00 and paid back 1,198.58 and the bonus buys cost 8,120.00 and paid back 7,303.39. Rounds on which the software stopped are not in these sums. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Sweet Bonanza: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys", SlotAudit, 2026-12-24. https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy

Dataset digest: `a18878553023c9f2d70f409649595beb74b169e8b0fb32be760bdd45b8db886c`
