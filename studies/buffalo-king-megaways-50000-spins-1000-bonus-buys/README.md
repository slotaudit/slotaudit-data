# Buffalo King Megaways: 50,000 standard spins v 1,000 bonus buys

**Buffalo King Megaways** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Buffalo King Megaways at 1 a spin and you usually walk away with about 72 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on Buffalo King Megaways usually give back?

The middle 100-spin stretch gave back 72% of its stake on the standard bet. 26% of standard stretches ended ahead. 1 in 10 gave back less than 39% and 1 in 10 more than 161%.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on Buffalo King Megaways?

About once every 495 spins on the normal bet. The middle wait was shorter, 280 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 1,362 spins. The longest gap in the recorded order was 2,266 spins, across 3 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### How many ways do you really get on Buffalo King Megaways?

Usually 5,760. The game promises up to 200,704 ways, but in 64,562 spins, free spins included, I never saw even 100,000. The most was 98,784. More ways do win more often: a spin of up to 5,000 ways won something 21 times in 100, one of 5,000 to 20,000 ways 28 times, and one of 20,000 to 50,000 ways 39 times. You cannot pick those spins: the game draws the ways after you have paid.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### What does a Buffalo King Megaways bonus buy usually pay?

The middle bonus buy paid back 55.3× the bet on a price of 100×, which is 55% of its cost. 27.3% of 1,000 buys paid the price back or more, 1 in 4 paid under 30×, and the largest paid 2,096.9×.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### How often does Buffalo King Megaways stop one scatter short of the bonus?

About once in 52 spins. In 50,000 standard spins I saw 966 that ended on three scatters where four start the bonus. That is 10 for each of the 101 bonuses that did come.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### Can you win on Buffalo King Megaways without the bonus?

Sometimes. In 411 of 500 stretches of 100 standard spins no bonus came, and 62 of those ended ahead. Ordinary spins alone gave back 73 of every 100 staked.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### What are the chances of doubling your money on Buffalo King Megaways?

19 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 284 spins. One bonus buy at 100× the bet doubled its price 10 times in 100.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### Can a bonus on Buffalo King Megaways that starts badly still pay?

Sometimes. Of 1,000 bonuses bought at 100× the bet, 227 stood below a tenth of that price halfway. 32 of those still earned the price back, which is 14 in 100. Over all of them it was 27 in 100.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### Is it better to buy the bonus or spin for it on Buffalo King Megaways?

The feature was worth about the same however it started: the middle one paid 50× the bet when it landed on a standard spin and 55× when bought for 100×. Per 100 bets staked, standard spins started 0.20 features and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### How often does Buffalo King Megaways pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 1,282 standard spins and carried 15% of everything the standard bet returned. 75% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### How long does a bankroll last on Buffalo King Megaways?

A budget of 100 bets lasted a middle 366 spins on the standard bet, and 42% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

### Is the Buffalo King Megaways RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 89.16% against the 96.52% the game itself states, and that figure sits outside the 95% range of 84.22% to 94.49%. Over 100 spins, 8 in 10 stretches landed anywhere between 39% and 161%. Over all 50,000, the same 8 in 10 narrows to 86% to 93%.

Source and charts: https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `ways-and-wins.csv` | one row per spin and free spin, with the height of its reels, 65,562 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv`; what the page says about ways and wilds comes from `ways-and-wins.csv` |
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

Columns of `ways-and-wins.csv`, one row per spin and per free spin:

- `mode`, `session`, `round`: the round, as in `rounds.csv`
- `free_spin`: which free spin of the bonus, from 1; 0 for the spin that was paid for
- `reels`: how many symbols stood on each of the six reels, joined with a hyphen
- `ways`: those six multiplied with each other
- `wilds`: how many wilds counted on a free spin that won something, or stood on one that did not; empty for a paid spin
- `multiplier`: their values multiplied with each other; 1 when there was none
- `won_x_bet`: what the spin had won before the multiplier, in multiples of the bet
- `paid_x_bet`: what it paid

The questions and their tests are in `METHOD.md` beside the file on slotaudit.com: https://slotaudit.com/data/ways-and-wins/METHOD.md

## How it was counted

Every paid round of Buffalo King Megaways played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Buffalo King Megaways at a 0.20-credit bet, the smallest it takes, with the bonus buy at 100× the bet (20 credits). I did not count the ante bet. The game itself states 96.52% for the spins and 96.50% for the buy, and those are the “stated” figures on this page. The studio also sells versions at 95.55% and 94.51%, so a casino can run it lower, and I did not measure real-money play.
- All 51,000 rounds were collected on 26 December 2026, in 100 planned sessions: 50 of 1,000 spins and 50 of 20 bonus buys. Three sessions stopped early. No round of the count is missing.
- Two of the three were sessions of bonus buys, and both stopped on the same thing: in a free spin four bonus symbols stood beside one wild, and the wild multiplied what they pay, once by 2 and once by 5. My software could not read that form yet. The game had settled both rounds. They were read afterwards from the game’s own answers and count with exactly what they paid. One session had played 18 buys by then and the other 9. The 2 and the 11 that were left were played in fresh sessions, which is why the rounds file holds 52 sessions of buys.
- The third session is left out in full. Its first spin was played at a stake of 2.00 instead of 0.20, because the stake panel had not opened, and the session stopped after that one spin. I left it out for the stake. What the spin had paid was already on record when I decided that, and it played no part. The 1,000 spins of that session were played again from the start. Since then the software reads the stake from the game before its first press.
- Before the first round of the count I wrote down four questions and how I would test each: whether free spins get more than 100,000 ways more often than ordinary spins, whether a bought bonus gets as many wilds as a landed one, whether a bought bonus opens with more than 12 free spins more often, and whether the last free spin of a poor bonus wins more often than the one before it. I call something a difference only when luck makes it less than once in 100 times. None of the four got there. With four tests, the chance that luck sets off at least one is at most 4 in 100.
- The table with the groups of ways came later. I fixed the groups after the last round and before I had read a single figure. The two tests that went with them needed spins of more than 100,000 ways. There were none, so those tests never ran, and the table stands there with its ranges and without a test.
- Some of it I knew before I counted. In the trial I had already seen two bonuses in 1,000 ordinary spins and extra free spins 55 times in 300 buys. I had not worked out the ways, what the rounds paid by the number of ways, how bonuses opened, or the last free spins.
- Only 101 bonuses came from spins. Between those and the 1,000 bought ones only a large difference would have shown.
- The largest round here paid 2,096.9×. The studio gives a maximum win of 5,000× that comes once in 1,033,057 rounds. Whatever part of the stated return sits above my largest round is missing from this count.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- Gravity Bonanza, Sweet Bonanza Xmas and the other slots this page names are counts of their own. Their figures stand beside these, without a test, and no round was ever added to another count.
- Before I registered this count I played a trial of 1,000 standard spins and 300 bonus buys on 26 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 200.00 and paid back 142.44 and the bonus buys cost 6,000.00 and paid back 6,852.19. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `ways-and-wins.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Buffalo King Megaways: 50,000 standard spins v 1,000 bonus buys", SlotAudit, 2026-12-29. https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys

Dataset digest: `669fff01c30cbecf9fbb520a4e701eefb5c14eefbe6df9d2a109956870798233`
