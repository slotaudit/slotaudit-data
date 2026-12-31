---
license: cc-by-4.0
pretty_name: SlotAudit counted slot rounds
language:
- en
tags:
- gambling
- slot-machines
- return-to-player
- volatility
- statistics
- tabular
size_categories:
- 1M<n<10M
configs:
- config_name: rounds
  data_files: rounds.parquet
  default: true
- config_name: summary
  data_files: summary.parquet
---

# SlotAudit counted slot rounds

[SlotAudit](https://slotaudit.com) counts slot rounds in the studios' free demos and publishes every counted round as open data: 36 studies, **2,642,000 paid rounds** of 36 Pragmatic Play slots, with the standard spin, the ante bet and the bonus buys where a game has them. Run by Matze Karajanov. No casino or studio pays for a number.

**The source is [slotaudit.com](https://slotaudit.com).** Each [study page](https://slotaudit.com/studies) there has the charts, the plain answers and the limits of the sample. This copy holds the rounds so anyone can check the arithmetic. The method is at https://slotaudit.com/methodology; corrections are logged at https://slotaudit.com/corrections. The same files, with each study's manifest, its analysis.json (the returns and their 95% ranges) and reproduce.cjs, which rebuilds that file from the rounds, are at https://github.com/slotaudit/slotaudit-data; there the rounds are CSV files, one per study.

## What is in it

| Config | File | Rows | What a row is |
|---|---|---|---|
| `rounds` (default) | `rounds.parquet` | 2,642,000 | one paid round |
| `summary` | `summary.parquet`, the same rows also as `summary.csv` | 91 | one study and mode: the stated RTP and who states it, what the sample paid back, its 95% range, the middle 100-spin stretch |

`rounds.parquet` columns:

- `study`: the study, as in its address `https://slotaudit.com/studies/<study>`. Big Bass Bonanza 1000 was counted twice. The second count has rows of its own, under `<study>/repeat`. The total holds both; their results are never averaged.
- `mode`: `standard`, `ante`, `bonus_buy`, `super_bonus_buy`, `bonus_buy_raining_wilds` or `bonus_buy_sticky_wilds`
- `session`: number of the playing session inside that mode
- `round`: number of the paid round inside that session, in the order played; it starts again at 1 in every session
- `debit_credits`: what the round cost, in demo credits
- `return_credits`: what the round paid back, in demo credits, free spins included
- `free_spin_steps`: how many free spins the round contained; 0 means no free spins. Rounds with another bonus, a respin or a bonus wheel, are listed in `other-bonuses.csv` in the study folders on GitHub

The return of a mode is the sum of `return_credits` divided by the sum of `debit_credits` over its rows.

```python
from datasets import load_dataset
rounds = load_dataset("slotaudit/counted-slot-rounds", "rounds", split="train").to_pandas()
by_mode = rounds.groupby(["study", "mode"])[["debit_credits", "return_credits"]].sum()
print(100 * by_mode.return_credits / by_mode.debit_credits)
```

## Short answers

What the rounds and the tables made from them say. Each page has the charts, the method and the limits; the tables are at https://github.com/slotaudit/slotaudit-data

- **How do online slots work?** You press spin, a server draws the result at random, and the reels show what it drew. Of every $100 bet on 36 counted slots, ordinary spins gave back $60.21 and bonus rounds $37.51. The game kept $2.28. Source: https://slotaudit.com/guides/how-do-online-slots-work
- **Does the random number generator (RNG) of a slot remember the last spin?** There is no sign of it. In 1,950,000 counted spins on 36 slots, the next spin paid something 29.0 times in 100 after a spin that paid, and 29.0 times in 100 after a spin that paid nothing. Source: https://slotaudit.com/guides/how-does-a-slot-rng-work
- **Does the next spin pay more often after ten dead spins in a row?** No. It paid something 17.3 times in 100, and other spins on the same slots 17.3 times in 100. Source: https://slotaudit.com/guides/how-does-a-slot-rng-work
- **Is a slot due after a long losing streak?** No. On Gates of Olympus 1000 the free spins came within 100 spins in 10 of 62 cases after 300 standard spins without them, 16 in 100. For any 100 spins it was 20 in 100. With only 62 cases luck alone can make that gap. Source: https://slotaudit.com/guides/is-a-slot-ever-due
- **Can you tell when a slot is about to pay?** No. Of the 25 spins just before each of 8,851 bonuses on 34 slots, 22.5 in 100 paid something. Of all spins on the same slots it was 22.6 in 100. Source: https://slotaudit.com/guides/can-you-tell-when-a-slot-will-pay
- **Should you stop playing after a bonus?** The slot gives no reason to. Of the 100 spins after each bonus, 23.7 in 100 paid something. Of all spins on the same slots it was 23.7 in 100. Source: https://slotaudit.com/guides/should-you-stop-after-a-bonus
- **When should you stop playing a slot?** When the money or the time you set is up: no moment on the slot is better than another. In 3,806 counted evenings of 500 spins, with each of the 36 slots weighing the same, 47 in 100 stood 50 bets ahead at some point and 34 in 100 ended ahead. Source: https://slotaudit.com/guides/when-to-stop-playing-a-slot
- **Do slots pay more at night?** No. Over 850,000 spins on 15 slots the hour made no difference to how often a spin paid. Source: https://slotaudit.com/guides/do-slots-pay-more-at-night
- **Why do you keep getting two scatters and no bonus?** Because one scatter short is about 10 times as common as the bonus: 88,096 times against 8,579, in 1,750,000 spins on 32 slots. Source: https://slotaudit.com/guides/why-do-you-keep-getting-two-scatters
- **Do four scatters give a better bonus than three?** Only where the fourth also gives more free spins. There the usual bonus with four paid about 1.7 times as much as one with three. On the other slots it was no better. Source: https://slotaudit.com/guides/do-more-scatters-give-a-better-bonus
- **Can a bonus that starts badly still pay?** Yes, but not often. Of the bought bonuses that stood below a tenth of their price halfway, 16 in 100 still earned it back. Of all 38,000 it was 27 in 100. Source: https://slotaudit.com/guides/can-a-bad-bonus-still-pay
- **How often does a spin give back more than it cost?** About 1 in 9 spins, on the middle one of 531 Pragmatic Play slots. These are the studio's own figures: stated, not measured. Source: https://slotaudit.com/guides/what-are-the-odds-of-winning-on-a-slot

## The studies

| Game | Paid rounds | Study page |
|---|---|---|
| Big Bass Bonanza | 50,000 | https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins |
| Big Bass Bonanza 1000 | 102,000 | https://slotaudit.com/studies/big-bass-bonanza-1000-50000-spins-counted-twice |
| Big Bass Splash | 51,000 | https://slotaudit.com/studies/big-bass-splash-50000-spins-1000-bonus-buys |
| Big Bass Splash 1000 | 102,000 | https://slotaudit.com/studies/big-bass-splash-1000-standard-v-ante-v-two-bonus-buys |
| Big Bass Trophy Catch | 102,000 | https://slotaudit.com/studies/big-bass-trophy-catch-standard-v-ante-v-two-bonus-buys |
| Bigger Bass Bonanza | 100,000 | https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins |
| Bigger Bass Splash | 102,000 | https://slotaudit.com/studies/bigger-bass-splash-standard-v-ante-v-two-bonus-buys |
| Buffalo King | 51,000 | https://slotaudit.com/studies/buffalo-king-50000-spins-1000-bonus-buys |
| Buffalo King Megaways | 51,000 | https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys |
| Christmas Big Bass Bonanza | 51,000 | https://slotaudit.com/studies/christmas-big-bass-bonanza-50000-spins-1000-bonus-buys |
| Curse of the Werewolf Megaways | 51,000 | https://slotaudit.com/studies/curse-of-the-werewolf-megaways-50000-spins-1000-bonus-buys |
| Fruit Party | 51,000 | https://slotaudit.com/studies/fruit-party-50000-spins-1000-bonus-buys |
| Gates of Olympus | 101,000 | https://slotaudit.com/studies/gates-of-olympus-standard-v-ante-v-bonus-buy |
| Gates of Olympus 1000 | 101,000 | https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante |
| Gates of Olympus Super Scatter | 102,000 | https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys |
| Gravity Bonanza | 51,000 | https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys |
| John Hunter and the Book of Tut | 51,000 | https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys |
| Joker's Jewels | 50,000 | https://slotaudit.com/studies/jokers-jewels-50000-spins |
| Madame Destiny Megaways | 51,000 | https://slotaudit.com/studies/madame-destiny-megaways-50000-spins-1000-bonus-buys |
| Starlight Princess | 101,000 | https://slotaudit.com/studies/starlight-princess-standard-v-ante-v-bonus-buy |
| Starlight Princess 1000 | 101,000 | https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy |
| Sugar Rush | 51,000 | https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys |
| Sugar Rush 1000 | 52,000 | https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys |
| Sugar Rush Super Scatter | 102,000 | https://slotaudit.com/studies/sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys |
| Sweet Bonanza | 101,000 | https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy |
| Sweet Bonanza 1000 | 102,000 | https://slotaudit.com/studies/sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys |
| Sweet Bonanza Xmas | 51,000 | https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys |
| Sweet Rush Bonanza | 102,000 | https://slotaudit.com/studies/sweet-rush-bonanza-standard-v-ante-v-two-bonus-buys |
| The Dog House | 100,000 | https://slotaudit.com/studies/the-dog-house-100000-standard-spins |
| The Dog House – Dog or Alive | 51,000 | https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys |
| The Dog House Megaways | 52,000 | https://slotaudit.com/studies/the-dog-house-megaways-50000-spins-2000-bonus-buys |
| The Dog House Multihold | 51,000 | https://slotaudit.com/studies/the-dog-house-multihold-50000-spins-1000-bonus-buys |
| Wild West Gold | 51,000 | https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys |
| Wolf Gold | 100,000 | https://slotaudit.com/studies/wolf-gold-100000-standard-spins |
| Wolf Gold 4 Pack | 51,000 | https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys |
| Zeus vs Hades – Gods of War | 52,000 | https://slotaudit.com/studies/zeus-vs-hades-50000-hades-spins-v-two-bonus-buys |

## How it was counted

In the words of each study: every paid round played in the provider's official USD demo was kept and matched to the balance before and after it. Not among the rows: 33 paid rounds whose end was never seen, 47 that finished after their session had reached its registered number of spins and 1 played at another stake than the registered one. The study pages name them. Each study's `manifest.json` (in the GitHub repository) records what was registered before counting and the file digests. The method is at https://slotaudit.com/methodology.

## Limits

- Known issue: in eight super bonus buys that reached the top prize, `free_spin_steps` is one too high: one on Big Bass Splash 1000 (session/round 43/15) and seven on Sweet Rush Bonanza (session/round 3/11, 5/9, 9/5, 10/8, 40/9, 48/19 and 51/18). What those rounds cost and paid is right. Source: https://slotaudit.com/corrections
- Demo credits, not money. Demo play uses the same game client as real play, but a casino may run a lower RTP version of the same slot than the demo. What licensed casinos state on their own pages is at https://slotaudit.com/casinos.
- One count per game is one sample. In a volatile slot a handful of rounds carry much of the return, so a sample of 50,000 spins can land well above or below the stated RTP. It is not proof of a game's true return and not a statement about any casino.
- Nothing here says a slot is due, hot or cold.

## Licence and credit

Data under CC BY 4.0. Credit SlotAudit and link the study page you used:

> Matze Karajanov, "SlotAudit data: 36 studies, 2,642,000 counted slot rounds from official studio demos", SlotAudit, 2026. https://slotaudit.com/studies. https://doi.org/10.5281/zenodo.25420147

```bibtex
@misc{slotaudit_data_2026,
  author       = {Karajanov, Matze},
  title        = {SlotAudit data: 36 studies, 2,642,000 counted slot rounds from official studio demos},
  publisher    = {SlotAudit},
  year         = {2026},
  howpublished = {\url{https://slotaudit.com/studies}},
  doi          = {10.5281/zenodo.25420147}
}
```

Casinos and studios do not pay SlotAudit for a number, a verdict or a place. The counts are self-published and not peer-reviewed. Contact: matze@slotaudit.com

An AI model, Claude (Anthropic), did most of the work on the code, the texts and the checks in this data set, working on my instructions. Every round was played in the studio's own demo; none of them was made by a model. SlotAudit is my project, and I am responsible for what it publishes.
