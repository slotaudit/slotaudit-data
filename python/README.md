# slotaudit (Python)

Load the open round files of [SlotAudit](https://slotaudit.com/studies) and replay them as player sessions. Every counted round of every published study is in this repository; the source to credit is the study page on slotaudit.com.

```python
import slotaudit

for study in slotaudit.studies():
    print(study["slug"], study["page"])

rounds = slotaudit.load_rounds("gates-of-olympus-standard-v-ante-v-bonus-buy", mode="standard")
slotaudit.stated_rtp("gates-of-olympus-standard-v-ante-v-bonus-buy")   # {'standard': 96.5, 'ante': 96.5, 'bonus_buy': 96.5}
slotaudit.return_percent(rounds)                                       # 96.61: what all 50,000 standard spins paid back
slotaudit.middle_stretch(rounds, 100)                                  # 62.48: the median of the real 100-spin stretches
sims = slotaudit.simulate_sessions(rounds, spins=100, sessions=10000, seed=1)
slotaudit.quantile(sims, 0.5)                                          # median of 10,000 resampled 100-spin sessions
```

- `middle_stretch` uses the rule of the study pages: consecutive runs of 100 paid rounds of one mode, in the order played, return = paid / cost, median with linear interpolation. The pages print it rounded: 62%.
- `simulate_sessions` draws rounds at random from the count. It cannot produce a round the count did not see.
- Inside a checkout of this repository the files are read from disk; elsewhere they are fetched once from GitHub and cached in `~/.cache/slotaudit`. Set `SLOTAUDIT_DATA` to a folder or address to choose.
- Demo credits, not money. A count is one sample, not proof of a game's true return and not a statement about any casino.

Install from this folder: `pip install .` (or `pip install ".[pandas]"` for `to_dataframe`). Tests: `pip install ".[test]"` then `pytest`.

Code: MIT. Data: CC BY 4.0, credit "SlotAudit" with a link to the study page. Method: https://slotaudit.com/methodology
