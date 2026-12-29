# Gravity Bonanza: 50,000 standard spins v 1,000 bonus buys

**Gravity Bonanza** by Pragmatic Play: 51,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Gravity Bonanza at 1 a spin and you usually walk away with about 54 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys**

## Questions this data answers

### What do 100 spins on Gravity Bonanza usually give back?

The middle 100-spin stretch gave back 54% of its stake on the standard bet. 26% of standard stretches ended ahead. 1 in 10 gave back less than 35% and 1 in 10 more than 193%.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### How many spins does it take to hit free spins on Gravity Bonanza?

About once every 309 spins on the normal bet. The middle wait was shorter, 205 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 706 spins. The longest gap in the recorded order was 1,732 spins, across 2 sessions laid end to end; the longest inside one session was 1,000, still dry when that session ended. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### How often does the black hole come on Gravity Bonanza, and what does it pay?

On 1 in 14 ordinary spins and on 1 in 3 free spins. The middle one paid 0.5× the bet on an ordinary spin and 1.5× in the free spins, and 29 and 22 in 100 paid nothing. All together they brought 56 of every 100 credits my spins paid back and 86 of every 100 from my bonus buys.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### What does a Gravity Bonanza bonus buy usually pay?

The middle bonus buy paid back 20.9× the bet on a price of 100×, which is 21% of its cost. 32.7% of 1,000 buys paid the price back or more, 1 in 4 paid under 12×, and the largest paid 2,509.7×.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### How often does Gravity Bonanza stop one scatter short of the bonus?

About once in 27 spins. In 50,000 standard spins I saw 1,881 that ended on two scatters where three start the bonus. That is 12 for each of the 162 bonuses that did come.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### Are all spins on Gravity Bonanza the same?

No. The game keeps several sets of reels and takes one of them for each spin. Over 50,000 standard spins I saw 2 different sets. The set it used most came on 50 of every 100 spins and gave back 97 for every 100 staked. The other gave back 89. Luck alone makes a gap like that.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### Can you win on Gravity Bonanza without the bonus?

Sometimes. In 362 of 500 stretches of 100 standard spins no bonus came, and 50 of those ended ahead. Ordinary spins alone gave back 66 of every 100 staked.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### What are the chances of doubling your money on Gravity Bonanza?

27 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 193 spins. One bonus buy at 100× the bet doubled its price 12 times in 100.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### Can a bonus on Gravity Bonanza that starts badly still pay?

Sometimes. Of 1,000 bonuses bought at 100× the bet, 615 stood below a tenth of that price halfway. 110 of those still earned the price back, which is 18 in 100. Over all of them it was 33 in 100.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### Is it better to buy the bonus or spin for it on Gravity Bonanza?

The feature was worth about the same however it started: the middle one paid 22× the bet when it landed on a standard spin and 21× when bought for 100×. Per 100 bets staked, standard spins started 0.32 features and the bonus buy 1.00.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### How often does Gravity Bonanza pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 595 standard spins and carried 36% of everything the standard bet returned. 62% of standard spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### How long does a bankroll last on Gravity Bonanza?

A budget of 100 bets lasted a middle 289 spins on the standard bet, and 56% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

### Is the Gravity Bonanza RTP real, and how much of a session is luck?

Over 50,000 standard spins the game returned 92.85% against the 96.09% the game itself states, and that figure sits inside the 95% range of 85.06% to 101.73%. Over 100 spins, 8 in 10 stretches landed anywhere between 35% and 193%. Over all 50,000, the same 8 in 10 narrows to 88% to 98%.

Source and charts: https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

## The files

| File | What it is |
|---|---|
| `rounds.csv` | one row per paid round, 51,000 rows |
| `collecting-symbols.csv` | one row per free-spin bonus, with the collectors that came in it, 1,162 rows |
| `analysis.json` | the figures the study page shows, computed from `rounds.csv`; what the page says about the last free spin comes from `collecting-symbols.csv` |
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

Columns of `collecting-symbols.csv`, one row per free-spin bonus, landed or bought. The collector is the symbol that swallows others during a spin and pays for them at the end:

- `mode`, `session`, `round`: the round, as in `rounds.csv`
- `free_spins`: how many free spins the bonus had, extra ones included; `times_extra_free_spins`: how many times extra ones were won
- `collectors`, `collectors_that_paid`: on how many free spins the collector came, and how many of them paid
- `highest_multiplier`: the highest multiplier among them, 1 for none, 0 when no collector came
- `collectors_return_x_bet`, `free_spins_return_x_bet`, `round_return_x_bet`: what the collectors, the free spins and the whole round paid, in multiples of the bet
- `before_last_free_spin_x_bet`: what the free spins had paid when the last one began
- `collector_on_last_free_spin`, `collector_on_last_free_spin_x_bet`: 1 when the last free spin brought a collector, and what that one paid

Read from the messages the game sent, after the count. What is asked about bought and landed bonuses was fixed before it, what the page says about the last free spin was not. `reproduce.cjs` does not use this file, and its digest is in `datapackage.json`, not in `manifest.json`.

## How it was counted

Every paid round of Gravity Bonanza played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Gravity Bonanza at a 0.20-credit bet, the smallest it takes, with the bonus buy at 100× the bet (20 credits). The demo states a return of 96.09% for spins and 95.99% for the buy, and a maximum win of 10,000× the bet; every "stated" on this page is that declaration. The studio also supplies this game at 95.07% and at 94%, so a casino can run it lower, and I did not measure real-money play.
- All 51,000 rounds were collected on 25 December 2026, in 100 planned sessions: 50 of 1,000 spins and 50 of 20 bonus buys. Two sessions, one of each, did not start at the first try. I had played no round in them yet, and I ran both in full later that day. No round was left open and none was left out.
- Before the first round of the count I wrote down four questions and how I would test each: whether the black hole comes as often in bought bonuses as in landed ones, whether it brings the same multipliers in both, whether bought bonuses stay under 10× more often, and whether extra free spins come as often in both. I call something a difference only when luck makes it less than once in 100 times. None of the four got there. With four tests, the chance that luck sets off at least one is at most 4 in 100.
- Some of it I knew before I counted. In the trial I had already seen that the black hole comes more often in the free spins and that the big multipliers are rarer. So I give those as shares with a range and did not test them. I had also seen extra free spins 41 times in its 303 bonuses. I had not worked out bought against landed.
- What the last free spin does and the gap between 30× and 70× were not among my questions. I saw them in the finished count. What each multiplier pays on average I had named beforehand, without a test. The last free spin also shows that the free spins of one bonus are not separate draws, and my first two tests take them as separate. Read those ranges as rough.
- Only 162 bonuses came from spins. Between those and the 1,000 bought ones only a large difference would have shown.
- The largest round here paid 2,509.7×, and the game states a maximum win of 10,000× that comes once in 6,660,000 rounds. Whatever part of the stated return sits above my largest round is missing from this count.
- The recording software was build 2.0.401 from the first round to the last.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- In the trial of 19 December my software stopped on three bonus buys that it could not read yet. By the time I registered the count it could.
- Before I registered this count I played a trial of 5,000 standard spins and 356 bonus buys between 19 and 25 December 2026, to test whether my software reads this game correctly. In demo credits, the standard spins cost 1,000.00 and paid back 732.13 and the bonus buys cost 7,120.00 and paid back 5,563.64. Rounds on which the software stopped are not in these sums. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `collecting-symbols.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Gravity Bonanza: 50,000 standard spins v 1,000 bonus buys", SlotAudit, 2026-12-25. https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys

Dataset digest: `d6bd9489b3749f0737c3060513831ea6cc28d51ee7a9799e659e52c5a81fb8af`
