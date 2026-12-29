"""How often does a casino bonus get cleared? A bonus played again on counted slot spins, in the order they fell.
From https://slotaudit.com/guides/chance-of-clearing-a-casino-bonus (CC BY 4.0, name SlotAudit). Needs Python 3 and nothing else.

  python3 replay.py FOLDER           the table below, for all counts in FOLDER together
  python3 replay.py FOLDER --slots   the same for every count apart: read a gap between two slots as luck

FOLDER holds one folder per count, each with the rounds.csv from https://slotaudit.com/data (columns mode, session, round, debit_credits, return_credits, free_spin_steps).

The terms: a bonus of so many bets, no money of your own in it. The wagering is a number of times the bonus, every spin counts in full, one fixed bet. What is left after the last spin is yours.
No cap on winnings, no time limit. Less than one bet left before the last spin: gone, and the crumbs count as nothing.
A new run starts at every hundredth standard spin of a slot, only where all the spins it needs still follow. It goes on into the next session of that slot and never from the last spin back to the first.
The figure is the plain average of the slots. Is your own deposit in it too, then count it as part of the start: 100 of your own and 100 of bonus at 35 times the bonus is a start of 200 and 17.5 times.

No balance is kept spin by spin. Every spin is a step on one long line of won and lost money; a run is gone at the first place where that line lies too deep under its start, found with the lowest point per 64 spins.
Money is whole millionths of a credit, so nothing is rounded."""
import os, sys
from concurrent.futures import ProcessPoolExecutor
from fractions import Fraction
EVERY = 100; BLOCK = 64
STARTS = [10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500, 600, 800, 1000]
TIMES = ['1', '2', '2.5', '3', '4', '5', '6', '7.5', '8', '10', '12.5', '15', '17.5', '20', '22.5', '25', '30', '35', '40', '45', '50', '60']

def millionths(text):
    whole, _, part = text.partition('.')
    return int(whole) * 1_000_000 + int((part + '000000')[:6])

def line_of(file):
    """The line of won and lost money after 0, 1, 2 ... standard spins, and the bet."""
    line, bet = [0], None
    with open(file) as rows:
        if next(rows).strip() != 'mode,session,round,debit_credits,return_credits,free_spin_steps': raise SystemExit(f'{file}: other columns')
        for row in rows:
            mode, _, _, paid, back, _ = row.rstrip('\r\n').split(',')
            if mode != 'standard': continue
            paid = millionths(paid); bet = bet or paid
            if paid != bet: raise SystemExit(f'{file}: more than one bet')
            line.append(line[-1] - paid + millionths(back))
    return line, bet

def spins_for(start, times):
    need = start * Fraction(times); return -(-need.numerator // need.denominator)

def cells(file, starts=STARTS, times=TIMES):
    """Per start in bets and number of times: how the runs on one slot ended. `left` holds what every finished run had left, in millionths of a credit."""
    line, bet = line_of(file); spins = len(line) - 1; low = [min(line[i:i + BLOCK]) for i in range(0, len(line), BLOCK)]; out = {}
    def under(begin, end, level):  # the first place in begin..end where the line lies under the level, or end + 1
        at = begin
        while at <= end:
            if at % BLOCK == 0 and low[at // BLOCK] >= level: at += BLOCK
            elif line[at] < level: return at
            else: at += 1
        return end + 1
    for start in starts:
        longest = max(spins_for(start, x) for x in times)
        gone = {begin: under(begin + 1, min(spins, begin + longest), line[begin] - (start - 1) * bet) for begin in range(0, spins, EVERY)}
        for x in times:
            need = spins_for(start, x); begins = range(0, spins - need + 1, EVERY)
            left = [start * bet + line[begin + need] - line[begin] for begin in begins if gone[begin] >= begin + need]  # under one bet after the very last spin is still finished
            separate = begin = 0
            while begin + need <= spins: separate += 1; begin = min(under(begin + 1, begin + need - 1, line[begin] - (start - 1) * bet), begin + need)
            out[start, x] = {'runs': len(begins), 'done': len(left), 'some': sum(v > 0 for v in left), 'half': sum(2 * v >= start * bet for v in left), 'whole': sum(v >= start * bet for v in left),
                'sum': sum(left), 'played': sum(min(gone[begin] - begin, need) for begin in begins), 'apart': separate, 'left': left}
    return bet, spins, out

if __name__ == '__main__':
    folders = [one for one in sys.argv[1:] if not one.startswith('-')]
    if not folders: raise SystemExit(__doc__)
    files = sorted(os.path.join(where, name) for folder in folders for where, _, names in os.walk(folder) for name in names if name == 'rounds.csv')
    if not files: raise SystemExit('No rounds.csv in that folder.')
    starts, times = [500, 200, 100, 50, 20], ['10', '20', '35', '50']
    with ProcessPoolExecutor(min(8, os.cpu_count() or 1)) as pool: found = list(pool.map(cells, files, [starts] * len(files), [times] * len(files)))
    def table(slots):
        print('bonus in bets | ' + ' | '.join(f'{x + " times":>8}' for x in times) + '     (finished in 100 runs)')
        for start in starts:
            shares = [[100 * slot[2][start, x]['done'] / slot[2][start, x]['runs'] if slot[2][start, x]['runs'] else None for slot in slots] for x in times]
            enough = [sum(slot[2][start, x]['apart'] for slot in slots) >= 200 and min(slot[2][start, x]['apart'] for slot in slots) >= 5 for x in times] if len(slots) > 1 else [min(slot[2][start, x]['apart'] for slot in slots) >= 5 for x in times]
            print(f'{start:13} | ' + ' | '.join(f'{sum(row) / len(row):8.1f}' if ok else ' too few' for row, ok in zip(shares, enough)))
    print(f'{len(files)} counts, {sum(slot[1] for slot in found):,} standard spins'); table(found)
    if '--slots' in sys.argv:
        for file, slot in zip(files, found): print(f'\n{os.path.basename(os.path.dirname(file))}'); table([slot])
