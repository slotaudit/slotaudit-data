# John Hunter and the Book of Tut: 50,000 standard spins v 1,000 bonus buys

**John Hunter and the Book of Tut** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on John Hunter and the Book of Tut at 1 a spin and you usually walk away with about 65 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on John Hunter and the Book of Tut usually give back?

The middle 100-spin stretch gave back 65% of its stake on the standard bet. 31% of standard stretches ended ahead. 1 in 10 gave back less than 33% and 1 in 10 more than 207%.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on John Hunter and the Book of Tut?

About once every 169 spins on the normal bet. The middle wait was shorter, 116 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 388 spins. The longest gap in the recorded order was 1,055 spins, across 2 sessions laid end to end; the longest inside one session was 975. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### Which expanding symbol pays best on John Hunter and the Book of Tut?

The K, the 10 and the A did in my count: with one of those growing, the middle bonus paid 79×, 74.5× and 70.3× the bet from its free spins. John Hunter, the symbol with the highest prizes, came out lowest with 17× and was drawn in 63 of 1,296 bonuses, 1 in 21.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### What does a John Hunter and the Book of Tut bonus buy usually pay?

The middle bonus buy paid back 72.8× the bet on a price of 100×, which is 73% of its cost. 33.4% of 1,000 buys paid the price back or more, 1 in 4 paid under 43×, and the largest paid 2,153.5×.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### How often does John Hunter and the Book of Tut stop one scatter short of the bonus?

About once in 17 spins. In 50,000 standard spins I saw 2,896 that ended on two scatters where three start the bonus. That is 10 for each of the 296 bonuses that did come.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### Can you win on John Hunter and the Book of Tut without the bonus?

Hardly ever. In 284 of 500 stretches of 100 standard spins no bonus came, and 12 of those ended ahead. Ordinary spins alone gave back 51 of every 100 staked.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### What are the chances of doubling your money on John Hunter and the Book of Tut?

34 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 200 spins. One bonus buy at 100× the bet doubled its price 7 times in 100.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### Can a bonus on John Hunter and the Book of Tut that starts badly still pay?

Sometimes. Of 1,000 bonuses bought at 100× the bet, 99 stood below a tenth of that price halfway. 7 of those still earned the price back, which is 7 in 100. Over all of them it was 33 in 100.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### Is it better to buy the bonus or spin for it on John Hunter and the Book of Tut?

The middle feature paid 57× the bet when it landed on a standard spin and 73× when bought for 100×. Per 100 bets staked, standard spins started 0.59 features and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### How often does John Hunter and the Book of Tut pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 588 standard spins and carried 31% of everything the standard bet returned. 68% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### How long does a bankroll last on John Hunter and the Book of Tut?

A budget of 100 bets lasted a middle 332 spins on the standard bet, and 66% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

### Is the John Hunter and the Book of Tut RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 99.50%, with a 95% range of 91.87% to 108.12%. Over 100 spins, 8 in 10 stretches landed anywhere between 33% and 207%. Over all 50,000, the same 8 in 10 narrows to 94% to 105%.

Source and charts: https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `expanding-symbols.csv` | one row per free-spin bonus, with the symbol that grew in it, 1,296 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv`; what the page says about the growing symbol comes from `expanding-symbols.csv` |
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

Columns of `expanding-symbols.csv`, one row per free-spin bonus, landed or bought:

- `mode`, `session`, `round`: the round, as in `rounds.csv`
- `expanding_symbol`: the symbol the game drew for this bonus: J, Cat, K, Scarab, Q, 10, A, John Hunter or Pharaoh
- `free_spins`: how many free spins the bonus had, extra ones included
- `free_spins_with_growth`: on how many of them the symbol grew over its reels
- `full_screens`: on how many of them it filled all five reels
- `free_spins_return_x_bet`: what the free spins paid together, in multiples of the bet
- `round_return_x_bet`: what the whole round paid, the opening spin included, in multiples of the bet

Read from the messages the game sent, after the count. The questions asked of these columns and their tests were fixed before it. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`.

## How it was counted

Every paid round of John Hunter and the Book of Tut played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of John Hunter and the Book of Tut at a 0.10-credit bet, the smallest it takes, with the bonus buy at 100× the bet (10 credits). The demo names one return, 96.50%, without saying for which bet; every "stated" on this page is that declaration. It names no maximum win. The 5,500× on this page comes from the web page of Pragmatic Play. A casino can run this game at a different stated return, and I did not measure real-money play.
- All 51,000 rounds were collected on 25 December 2026, in 100 planned sessions: 50 of 1,000 spins and 50 of 20 bonus buys. Every session ran to its end. No session was restarted, no round was left open and none was left out.
- Before I played a round of this game I wrote down four questions about the growing symbol and how I would test each: how often every symbol is drawn, whether they pay the same, whether bought bonuses stay under 10× more often than landed ones, and whether extra free spins come as often in both. I call something a difference only when luck makes it less than once in 100 times. With four tests, the chance that luck sets off at least one is at most 4 in 100. I had planned no test for any other comparison on this page.
- John Hunter was drawn 63 times. That is enough to say what he usually pays: 17×, and the 95% range of that middle runs from 14× to 21.5×. It is too little to say what he pays on average, because his full screen of 5,000× did not land.
- The largest round here paid 2,153.5×, and the studio names a maximum win of 5,500×. Whatever part of the stated return sits above that round is missing from this count.
- The recording software was build 2.0.392 from the first round to the last.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- In the trial before this count my software stopped on two standard spins and four bonus buys that it could not read yet. By the time I registered the count it could.
- Before I registered this count I played a trial of 1,334 standard spins and 307 bonus buys on 24 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 133.40 and paid back 130.85 and the bonus buys cost 3,070.00 and paid back 2,882.70. Rounds on which the software stopped are not in these sums. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `expanding-symbols.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "John Hunter and the Book of Tut: 50,000 standard spins v 1,000 bonus buys", SlotAudit, 2026-12-25. https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys

Dataset digest: `120f161c4e411d93e62d1304cfd636a46bc8d53c13011f05734b6f0faee8fa2f`
