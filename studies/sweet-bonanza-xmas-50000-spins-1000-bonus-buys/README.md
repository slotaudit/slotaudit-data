# Sweet Bonanza Xmas: 50,000 standard spins v 1,000 bonus buys

**Sweet Bonanza Xmas** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Sweet Bonanza Xmas at 1 a spin and you usually walk away with about 80 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on Sweet Bonanza Xmas usually give back?

The middle 100-spin stretch gave back 80% of its stake on the standard bet. 22% of standard stretches ended ahead. 1 in 10 gave back less than 57% and 1 in 10 more than 142%.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on Sweet Bonanza Xmas?

About once every 442 spins on the normal bet. The middle wait was shorter, 339 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 956 spins. The longest gap in the recorded order was 1,777 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### How often does a multiplier land on nothing on Sweet Bonanza Xmas?

More than half the time. 9,858 of the 17,556 multipliers in my free spins landed on a free spin that won nothing, which is 56 of every 100 (95% range 55 to 57). There they multiply nothing. The big ones missed about as often as the small ones, 56.3 of 100 (54 to 58) against 56.1 (55 to 57), so I saw no sign that a 100x stays away from a win.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### What does a Sweet Bonanza Xmas bonus buy usually pay?

The middle bonus buy paid back 64.1× the bet on a price of 100×, which is 64% of its cost. 33.6% of 1,000 buys paid the price back or more, 1 in 4 paid under 32×, and the largest paid 1,538.9×.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### How often does Sweet Bonanza Xmas stop one scatter short of the bonus?

About once in 49 spins. In 50,000 standard spins I saw 1,019 that ended on three scatters where four start the bonus. That is 9 for each of the 113 bonuses that did come.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### Can you win on Sweet Bonanza Xmas without the bonus?

Sometimes. In 395 of 499 stretches of 100 standard spins no bonus came, and 27 of those ended ahead. Ordinary spins alone gave back 75 of every 100 staked.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### What are the chances of doubling your money on Sweet Bonanza Xmas?

29 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 382 spins. One bonus buy at 100× the bet doubled its price 11 times in 100.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### Is it the wins or the multipliers that make a bonus on Sweet Bonanza Xmas?

Both. In the free spins of a usual bought bonus the wins were worth 5× the bet, and the multipliers made that 61×. What the scatters paid at the start is not in there. In the best one in ten the wins were 13× and the free spins paid 291×. Of every 100 credits, 94 were there because a win was multiplied.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### Can a bonus on Sweet Bonanza Xmas that starts badly still pay?

Sometimes. Of 1,000 bonuses bought at 100× the bet, 332 stood below a tenth of that price halfway. 48 of those still earned the price back, which is 14 in 100. Over all of them it was 34 in 100.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### Is it better to buy the bonus or spin for it on Sweet Bonanza Xmas?

The feature was worth about the same however it started: the middle one paid 63× the bet when it landed on a standard spin and 64× when bought for 100×. Per 100 bets staked, standard spins started 0.23 features and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### How often does Sweet Bonanza Xmas pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 1,220 standard spins and carried 17% of everything the standard bet returned. 57% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### How long does a bankroll last on Sweet Bonanza Xmas?

A budget of 100 bets lasted a middle 575 spins on the standard bet, and 62% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

### Is the Sweet Bonanza Xmas RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 98.09%, with a 95% range of 91.75% to 105.47%. Over 100 spins, 8 in 10 stretches landed anywhere between 57% and 142%. Over all 50,000, the same 8 in 10 narrows to 94% to 103%.

Source and charts: https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `empty-multipliers.csv` | one row per free spin, with its multipliers and what it had won before them, 12,485 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv`; what the page says about the multipliers comes from `empty-multipliers.csv` |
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

Columns of `empty-multipliers.csv`, one row per free spin, in landed and bought bonuses:

- `mode`, `session`, `round`: the round, as in `rounds.csv`
- `free_spin`: which free spin of the bonus, from 1
- `multipliers`: every multiplier on the screen when the symbols had stopped falling, joined with a plus sign; empty when there was none
- `win_before_multipliers_x_bet`: what the free spin had won before they were counted, in multiples of the bet; 0 when the multipliers landed on nothing
- `paid_x_bet`: what the free spin paid

The questions and their tests are in `METHOD.md` beside the file on slotaudit.com: https://slotaudit.com/data/empty-multipliers/METHOD.md

## How it was counted

Every paid round of Sweet Bonanza Xmas played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Sweet Bonanza Xmas at a 0.20-credit bet, the smallest it takes, with the bonus buy at 100× the bet (20 credits). I did not count the ante bet. Pragmatic Play’s own page gives an RTP of 96.48%, and that is the “stated” figure on this page. The file of the demo says 96.49%. The studio also sells a version at 95.45%, so a casino can run it lower, and I did not measure real-money play.
- All 51,000 rounds were collected on 25 and 26 December 2026, in 100 planned sessions: 50 of 1,000 spins and 50 of 20 bonus buys. Five sessions stopped early, and each was finished in a fresh session, which is why the rounds file holds 51 sessions of spins and 54 of buys. Every round that had finished before a stop is in the count, and no round is missing.
- Four of the five stops were in sessions of bonus buys, after 8, 2, 16 and 5 buys. Each time the last free spin of a bonus came with an answer in a form that my software could not read yet. The game had settled those four rounds. They were read afterwards from the game’s own answers and count with exactly what they paid.
- The fifth stop was of another kind, in a session of spins. One press had started more than one round. My software had read 981 spins by then. Spins 982 and 983 were read afterwards from the game’s own record and count too, and the other 17 were played in a fresh session.
- Before the first round of the count I wrote down four questions and how I would test each: whether a bought bonus gets as many multipliers as a landed one, whether the big multipliers land on nothing more often than the small ones, whether extra free spins come as often in both, and whether the last free spin of a poor bonus wins more often than the one before it. I call something a difference only when luck makes it less than once in 100 times. None of the four got there. With four tests, the chance that luck sets off at least one is at most 4 in 100.
- Some of it I knew before I counted. In the trial I had already seen that many multipliers land on nothing, that the last free spin of all bonuses together does not stand out, and that extra free spins had come 45 times in 301 bonuses. I had not worked out big against small, bought against landed, or the poor bonuses apart.
- Only 113 bonuses came from spins. Between those and the 1,000 bought ones only a large difference would have shown.
- The largest round here paid 1,538.9×. The studio gives a maximum win of 5,900× that comes once in 1,000,000,000 rounds. Whatever part of the stated return sits above my largest round is missing from this count.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- Sweet Bonanza and Gravity Bonanza are other counts. Where this page names their figures, they stand beside these, without a test, and no round was ever added to another count.
- Before I registered this count I played a trial of 1,961 standard spins, 322 ante spins and 300 bonus buys between 19 and 25 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 392.20 and paid back 315.32, the ante spins cost 80.50 and paid back 40.29 and the bonus buys cost 6,000.00 and paid back 5,484.34. Rounds on which the software stopped are not in these sums. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `empty-multipliers.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Sweet Bonanza Xmas: 50,000 standard spins v 1,000 bonus buys", SlotAudit, 2026-12-27. https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys

Dataset digest: `3731febcbe698e836ad4b5a315ea64eb80e3438ca6ccd061fb59ff9656d1cbfe`
