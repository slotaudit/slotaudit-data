# Big Bass Bonanza: what 50,000 standard spins paid back

**Big Bass Bonanza** by Pragmatic Play: 50,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Big Bass Bonanza at 1 a spin and you usually walk away with about 74 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins**

## Questions this data answers

### What do 100 spins on Big Bass Bonanza usually give back?

The middle 100-spin stretch gave back 74% of its stake. 35% of stretches ended ahead. 1 in 10 gave back less than 22% and 1 in 10 more than 187%.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### How many spins does it take to hit free spins on Big Bass Bonanza?

About once every 117 spins. The middle wait was shorter, 87 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 266 spins. The longest gap in the recorded order was 870 spins, across 2 sessions laid end to end; the longest inside one session was 708. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### How often does Big Bass Bonanza stop one scatter short of the bonus?

About once in 9 spins. In 50,000 standard spins I saw 5,654 that ended on two scatters where three start the bonus. That is 13 for each of the 427 bonuses that did come.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### Are all spins on Big Bass Bonanza the same?

No. The game keeps several sets of reels and takes one of them for each spin. Over 50,000 standard spins I saw 3 different sets. The set it used most came on 95 of every 100 spins and gave back 92 for every 100 staked. The others together gave back 78. Luck alone makes a gap like that.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### Can you win on Big Bass Bonanza without the bonus?

Hardly ever. In 206 of 497 stretches of 100 standard spins no bonus came, and 9 of those ended ahead. Ordinary spins alone gave back 40 of every 100 staked.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### What are the chances of doubling your money on Big Bass Bonanza?

35 in 100 with 100 bets to spend. I played 1,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 192 spins.

Source and charts: https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

### Which free spin pays most often on Big Bass Bonanza?

The seventh. It paid something in 64 of 100 bonuses, and the first six free spins in 21 to 24 of 100. I read 427 bonuses free spin by free spin.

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

Every paid round of Big Bass Bonanza played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo at a 0.10-credit bet on all ten lines. A casino can run this game at a different stated return, and I did not measure real-money play.
- All 50,000 rounds were collected on 16 December 2026, in 50 planned sessions of 1,000 spins. Three sessions stopped early for technical reasons: a provider outage, a game that stood still and a session that was cut off. Each was finished in a fresh session under a plan registered before the restart, which is why the rounds file holds 53 sessions.
- Two paid rounds have no final result and are not among the 50,000. They are listed with their bounds below and in the manifest. Nothing was estimated for them.
- The software that presses the button ran the game faster than normal speed. The first 9,713 rounds were clicked one at a time. After that the plain spins ran on the game's own turbo spin, the space bar held down, in up to four sessions side by side. The key was let go whenever free spins started. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Target, stake and the analysis were fixed before collection started, and no result was computed before the last round was in. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low.
- Earlier, shorter counts of this slot were stopped for technical faults in my own software. Their rounds are kept apart and none of them are in this study.
- 50,000 spins is small against a slot that can pay 2,100× the bet. The largest round here paid 303.5×, so nothing near the maximum is in this sample, and resampling cannot show a rare outcome that did not occur in the data.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Big Bass Bonanza: what 50,000 standard spins paid back", SlotAudit, 2026-12-17. https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins

Dataset digest: `8c30008091308c459e3ebdb88f7091f1c5c0b8059364c18a499700db8c6b524d`
