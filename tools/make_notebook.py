"""Writes notebooks/median-session-vs-stated-rtp.ipynb and runs it, so the committed copy shows real output.

Usage: python tools/make_notebook.py [data folder to run against]
The notebook finds its data itself: a Kaggle input folder, a Hugging Face or OSF download
(flat rounds.csv with a `study` column), or a checkout of github.com/slotaudit/slotaudit-data.
The same file goes to Kaggle and OSF (tools/build-mirrors.mjs copies it there).
"""
import sys
from pathlib import Path

import nbformat
from nbclient import NotebookClient

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "notebooks" / "median-session-vs-stated-rtp.ipynb"

md = nbformat.v4.new_markdown_cell
code = nbformat.v4.new_code_cell

cells = [
    md("""# The usual 100 spins against the stated RTP

Every slot states a return to player (RTP), around 96.5% for the games here. That figure is an average over a very long run. This notebook asks what a player usually gets back from **100 spins**, using every paid round SlotAudit counted in the studios' official demos.

**Source:** [SlotAudit](https://slotaudit.com/studies), counts by Matze Karajanov, published December 2026. Every study page has the charts, plain answers and the limits of its sample; the method is at [slotaudit.com/methodology](https://slotaudit.com/methodology). Data: CC BY 4.0, credit SlotAudit and link the study page you use. Demo credits, not money; one count per game, two of Big Bass Bonanza 1000, and not a statement about any casino."""),
    code("""from pathlib import Path
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

# Find the data: a flat rounds.csv with a `study` column (Kaggle, Hugging Face, OSF),
# or the per-study folders of the GitHub repository.
candidates = [Path('/kaggle/input'), Path('.'), Path('..'), Path('../..')]
summary_path = next((p for base in candidates if base.exists() for p in base.glob('**/summary.csv')), None)
assert summary_path is not None, 'summary.csv not found: put this notebook next to the data'
data_dir = summary_path.parent
summary = pd.read_csv(summary_path)

# On Kaggle the rounds sit in the folder rounds/ next to summary.csv.
flat = next((p for p in [data_dir / 'rounds.csv', data_dir / 'rounds' / 'rounds.csv'] if p.exists()), None)
if flat is not None:
    rounds = pd.read_csv(flat)
else:
    parts = []
    for path in sorted((data_dir / 'studies').glob('**/rounds.csv')):
        part = pd.read_csv(path)
        part.insert(0, 'study', path.parent.relative_to(data_dir / 'studies').as_posix())  # a second count of a slot is <study>/repeat
        parts.append(part)
    rounds = pd.concat(parts, ignore_index=True)

print(f"{len(rounds):,} paid rounds in {rounds['study'].str.removesuffix('/repeat').nunique()} studies, read from {data_dir}")
rounds.head()"""),
    md("""## Three figures per game

- **Stated RTP**: what the game's demo states for that way of playing or, where the demo states none for it, the studio's own figure (`stated_rtp_source` in `summary.csv` says which); "not stated" where neither gives one for that bet.
- **Whole sample**: what every counted spin of that mode paid back, cost divided into return.
- **Middle 100-spin stretch**: cut the spins of one mode, in the order played, into runs of 100 and take the median return. Half of the real stretches did better, half did worse. This is the rule the study pages use."""),
    code("""def stretches(group, size=100):
    cost = group['debit_credits'].to_numpy()
    paid = group['return_credits'].to_numpy()
    n = len(cost) // size * size
    return 100 * paid[:n].reshape(-1, size).sum(axis=1) / cost[:n].reshape(-1, size).sum(axis=1)

rows = []
for (study, mode), group in rounds.groupby(['study', 'mode'], sort=False):
    base = summary.query('study == @study and mode == @mode').iloc[0]
    if base['cost_per_round_credits'] >= 10 * rounds.query('study == @study')['debit_credits'].min():
        continue  # a bought feature is one round of many bets; it has no 100-spin session
    s = stretches(group)
    rows.append({
        'study': study, 'game': base['game'] + (', second count' if study.endswith('/repeat') else ''), 'mode': mode, 'spins': len(group),
        'stated_rtp': base['stated_rtp_percent'],
        'whole_sample': 100 * group['return_credits'].sum() / group['debit_credits'].sum(),
        'middle_100': np.median(s),
        'stretches_ahead': (s >= 100).mean(),
        'study_page': base['study_page'],
    })
table = pd.DataFrame(rows).sort_values('middle_100').reset_index(drop=True)
table.drop(columns=['study']).style.format({'stated_rtp': '{:.2f}%', 'whole_sample': '{:.2f}%', 'middle_100': '{:.1f}%', 'stretches_ahead': '{:.0%}', 'spins': '{:,}'}, na_rep='not stated')"""),
    code("""fig, ax = plt.subplots(figsize=(10, 9))
y = np.arange(len(table))
ax.hlines(y, table['middle_100'], table['stated_rtp'], color='#2747F5', alpha=0.35, lw=2)
ax.plot(table['stated_rtp'], y, '|', color='#10131F', ms=14, mew=2.5, label='stated RTP')
ax.plot(table['whole_sample'], y, 'o', mfc='white', mec='#5B6070', mew=1.5, ms=7, label='whole sample')
ax.plot(table['middle_100'], y, 'o', color='#2747F5', ms=9, label='middle 100-spin stretch')
ax.set_yticks(y, [f"{g} · {m.replace('_', ' ')}" for g, m in zip(table['game'], table['mode'])])
ax.axvline(100, color='#10131F', lw=1)
ax.set_xlim(30, 125)
ax.set_xlabel('share of the stake paid back (%)')
ax.grid(axis='x', color='#D5D7DD')
ax.spines[['top', 'right', 'left']].set_visible(False)
fig.legend(loc='lower center', bbox_to_anchor=(0.55, 0.02), ncol=3, frameon=False)  # below the plot: the last rows reach the right edge
ax.set_title('The RTP is an average. The usual 100 spins paid back far less.', loc='left', fontweight='bold')
fig.text(0.01, 0.005, 'Source: SlotAudit, slotaudit.com/studies · data CC BY 4.0', fontsize=8, color='#5B6070')
plt.tight_layout(rect=(0, 0.06, 1, 1))
plt.show()"""),
    code("""print(f"Middle 100-spin stretch: {table['middle_100'].min():.1f}% to {table['middle_100'].max():.1f}% of the stake")
print(f"Stated RTP:              {table['stated_rtp'].min():.2f}% to {table['stated_rtp'].max():.2f}%")
print(f"Whole samples:           {table['whole_sample'].min():.2f}% to {table['whole_sample'].max():.2f}%")
print(f"Share of 100-spin stretches that ended ahead: {table['stretches_ahead'].min():.0%} to {table['stretches_ahead'].max():.0%}")
for study in table.loc[table['study'].str.endswith('/repeat'), 'study'].str.removesuffix('/repeat'):
    first, again = (rounds.query('study == @name and mode == "standard"') for name in (study, study + '/repeat'))
    back = lambda group: 100 * group['return_credits'].sum() / group['debit_credits'].sum()
    rest = first.drop(first[first['free_spin_steps'] > 0].nlargest(10, 'return_credits').index)
    game = summary.query('study == @study')['game'].iloc[0]
    print(f"{game} was counted twice: {back(first):.2f}% in the first count, {back(rest):.2f}% without its ten largest bonuses, and {back(again):.2f}% in the second. They are two counts and are never added up.")"""),
    md("""## Why the middle sits so far below the average

A slot pays most of its return in a few large rounds. Most stretches of 100 spins contain none of them, so the usual session is well below the RTP, while a few sessions far above it pull the average back up. The share of all money paid back that came from the top 1% of rounds shows it:"""),
    code("""def top_share(group, share=0.01):
    paid = np.sort(group['return_credits'].to_numpy())[::-1]
    k = max(1, int(len(paid) * share))
    return paid[:k].sum() / paid.sum()

table['top_1pct_share'] = [top_share(rounds.query('study == @s and mode == @m')) for s, m in zip(table['study'], table['mode'])]
table[['game', 'mode', 'middle_100', 'top_1pct_share']].style.format({'middle_100': '{:.1f}%', 'top_1pct_share': '{:.0%}'})"""),
    md("""## Same question by resampling

Paid rounds of these games are independent draws, so one can also build 100-spin sessions by picking counted rounds at random. The middle of 20,000 such sessions lands close to the middle of the real stretches. Resampling cannot invent a round the count did not see, so very rare top wins are under-represented in any sample."""),
    code("""rng = np.random.default_rng(20261219)
slug, mode = table.iloc[-1][['study', 'mode']]
group = rounds.query('study == @slug and mode == @mode')
cost, paid = group['debit_credits'].to_numpy(), group['return_credits'].to_numpy()
picks = rng.integers(0, len(group), size=(20000, 100))
sessions = 100 * paid[picks].sum(axis=1) / cost[picks].sum(axis=1)
real = stretches(group)
print(f"{slug} ({mode}): middle of 20,000 resampled sessions {np.median(sessions):.1f}%, middle of {len(real)} real stretches {np.median(real):.1f}%")

fig, ax = plt.subplots(figsize=(9, 3.6))
bins = np.arange(0, 301, 5)
ax.hist(np.clip(sessions, 0, 300), bins=bins, color='#2747F5', alpha=0.55, density=True, label='resampled 100-spin sessions')
ax.hist(np.clip(real, 0, 300), bins=bins, histtype='step', color='#10131F', lw=1.5, density=True, label='real 100-spin stretches')
ax.axvline(table.iloc[-1]['stated_rtp'], color='#10131F', ls='--', lw=1, label='stated RTP')
ax.set_xlabel('share of the stake paid back (%), sessions above 300% shown at 300%')
ax.set_yticks([])
ax.spines[['top', 'right', 'left']].set_visible(False)
ax.legend(frameon=False)
plt.tight_layout()
plt.show()"""),
    md("""## Limits and credit

- One count per game, and two of Big Bass Bonanza 1000, in the studio's demo, in demo credits. A count is a sample, not proof of a game's true return.
- A casino can run the same slot at a lower RTP version than the demo. What licensed casinos state on their own pages is on [slotaudit.com/casinos](https://slotaudit.com/casinos).
- Nothing here says a slot is due, hot or cold: see [Is a slot ever due?](https://slotaudit.com/guides/is-a-slot-ever-due)

Cite: Matze Karajanov, *SlotAudit data*, SlotAudit, 2026. https://doi.org/10.5281/zenodo.25420147, with a link to the study page you used (in the `study_page` column)."""),
]

nb = nbformat.v4.new_notebook(cells=cells, metadata={"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"}, "language_info": {"name": "python"}})
run_in = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT
NotebookClient(nb, timeout=600, kernel_name="python3", resources={"metadata": {"path": str(run_in)}}).execute()
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(nbformat.writes(nb) + "\n", encoding="utf-8", newline="\n")
for cell in nb.cells:
    for output in cell.get("outputs", []):
        if output.get("output_type") == "stream":
            print(output["text"], end="")
print("wrote", OUT)
