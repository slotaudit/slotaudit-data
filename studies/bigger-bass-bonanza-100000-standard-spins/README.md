# Bigger Bass Bonanza: 100,000 standard spins

**Bigger Bass Bonanza** by Pragmatic Play: 100,000 paid rounds, every one in `rounds.csv`.

Put 100 spins on Bigger Bass Bonanza at 1 a spin and you usually walk away with about 61 of your 100.

The full study, with charts and the working behind each answer, is on SlotAudit: **https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins**

## Questions this data answers

### What do 100 spins on Bigger Bass Bonanza usually give back?

The middle 100-spin stretch gave back 61% of its stake. 31% of stretches ended ahead. 1 in 10 gave back less than 17% and 1 in 10 more than 217%.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### How many spins does it take to hit free spins on Bigger Bass Bonanza?

About once every 120 spins. The middle wait was shorter, 86 spins: half the waits were over by then, and a few very long ones pull the average up. 1 in 10 waits ran past 269 spins. The longest gap in the recorded order was 821 spins, across 2 sessions laid end to end; the longest inside one session was 688. A long wait did not make the next spin more likely to hit.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### How often does Bigger Bass Bonanza stop one scatter short of the bonus?

About once in 10 spins. In 100,000 standard spins I saw 9,839 that ended on two scatters where three start the bonus. That is 12 for each of the 830 bonuses that did come.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### Are all spins on Bigger Bass Bonanza the same?

No. The game keeps several sets of reels and takes one of them for each spin. Over 100,000 standard spins I saw 3 different sets. The set it used most came on 92 of every 100 spins and gave back 102 for every 100 staked. The others together gave back 0.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### Can you win on Bigger Bass Bonanza without the bonus?

Hardly ever. In 433 of 990 stretches of 100 standard spins no bonus came, and 5 of those ended ahead. Ordinary spins alone gave back 32 of every 100 staked.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### What are the chances of doubling your money on Bigger Bass Bonanza?

29 in 100 with 100 bets to spend. I played 2,000 of those budgets out on my counted spins, until they had doubled or could not pay for a spin. The middle one took 161 spins.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### Which free spin pays most often on Bigger Bass Bonanza?

The seventh. It paid something in 43 of 100 bonuses, and the first six free spins in 30 to 36 of 100. I read 830 bonuses free spin by free spin.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### How often does Bigger Bass Bonanza pay a big win, and how much does it matter?

Rounds that paid 100× their cost or more were 1 in 581 spins and carried 35% of everything the slot returned. 88% of spins paid nothing at all.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### How long does a bankroll last on Bigger Bass Bonanza?

A budget of 100 bets lasted a middle 247 spins, and 70% of those budgets saw free spins before the money ran out.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

### Is the Bigger Bass Bonanza RTP real, and how much of a session is luck?

Over 100,000 standard spins the game returned 93.40%, with a 95% range of 87.34% to 99.79%. Over 100 spins, 8 in 10 stretches landed anywhere between 17% and 217%. Over all 100,000, the same 8 in 10 narrows to 89% to 97%. 1 more paid round never finished and is not in that figure: counted at what it had paid when it stopped, the return is 93.44%, and counted at the 4,000× maximum win it is 97.40%.

Source and charts: https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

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

Every paid round of Bigger Bass Bonanza played in the provider's official USD demo was kept and matched to the balance before and after it. Demo credits, not money. The method is at https://slotaudit.com/methodology and corrections are logged at https://slotaudit.com/corrections.

## Limits

- One game, one configuration, one stake: the official USD demo of Bigger Bass Bonanza at a 0.12-credit bet, its smallest on twelve lines. The demo names one figure of 96.71% without saying for which bet, and Pragmatic Play prints the same 96.71% on its page; the highest win it states is 4,000× the bet, 480.00 credits. A casino can run this game at a different stated return, and I did not measure real-money play.
- All 100,000 rounds were collected from 20 to 22 December 2026, in 110 sessions. The extra sessions finish the allocation of sessions that stopped early, as described below.
- The computer that counts went down or was restarted six times during this study (21 December 11:44 and 18:40 UTC; 22 December 11:33, 15:17, 19:02 and 22:19 UTC) and cut one session each time. The registered rule for that was followed: every finished round before the cut is kept, whatever it paid, and the rest of the session was played in a fresh one.
- One spin was open at such a moment and is not among the 100,000: session 101, after round 123, in the middle of its free spins, with 4.92 credits paid, 41× the bet. With it at that figure the return is 93.44%; with it at the 480.00-credit maximum 97.40%.
- Four more sessions stopped early on 21 December, which makes ten. In sessions 4 and 72, after 747 and 441 spins, holding the space bar down started no new spin. Sessions 7 and 9, after 885 and 711 spins, ended because the studio's server refused a request at 00:34 UTC: the registered rule then stops all sending for at least 30 minutes, and a session that has waited two minutes ends with the spins it has. No spin was open in any of the four, every spin they had finished is kept, and the rest was played in fresh sessions.
- The recording software was build 2.0.374 from the first round to the last.
- The software that presses the button ran the game faster than normal speed from the first spin; this was part of the registration. Results come from the provider server, and every round was matched against the demo balance before and after it.
- Targets, stakes and the analysis were fixed before collection started, and every count ran to its registered target. A 95% range should miss its true value one time in twenty. Tested on my own rounds it is nearer one in ten, and a miss nearly always sits too low. The ranges are built by resampling my own sessions, so they cannot hold a big round that did not land.
- Big Bass Bonanza and Bigger Bass Splash are different games. Nothing counted on them is in these figures.
- Before I registered this count I played a trial of 5,000 standard spins on 19 and 20 December 2026, to test whether my software reads this game correctly. It cost 600.00 in demo credits and paid back 564.18. I could see what the trial paid before the count began. None of its rounds are in any figure on this page.

## What this is not

- It is a count of one sample in the studio's demo. It is not proof of the game's true return and not a statement about any casino.
- A casino can run the same slot at a lower RTP version. What casinos state themselves is at https://slotaudit.com/casinos.
- Nothing here tells you a slot is due, hot or cold. See https://slotaudit.com/guides/is-a-slot-ever-due.

## Use and cite

Data (`rounds.csv`, `analysis.json`, `manifest.json`): CC BY 4.0. Script: MIT. Use it, also commercially, with this credit and a link to the study:

> Matze Karajanov, "Bigger Bass Bonanza: 100,000 standard spins", SlotAudit, 2026-12-23. https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins

Dataset digest: `681a82b4b130cae72b6ce66cd177a3a7aefc5a726a829131b06cc826fe7a40c9`
