# What is really on the reels of an online slot?

Written on 31 December 2026. The idea came after the counts: nobody planned these counts for it, so everything here is an extra look at rounds that were already
counted and published for another question. No round is added, left out or counted twice for it.

## What the material is

With every spin the game sends the screen and also the symbol just above and just below each reel. So one spin shows a piece of every reel: on a slot with three
rows five symbols in a row, on a slot with four rows six. I call such a piece a **window**. Read are only the first screens of ordinary paid spins (no bought
bonus, no free spin, no screen after a tumble), session by session, from the recordings of the counts.

## Rebuilding a reel

- Every window belongs to a place where the reel can stop. Two windows that overlap in all but one symbol can lie next to each other on the reel.
- **A place** is one stop. A window that comes about twice as often as the others stands on the reel twice. For every reel length the counts are divided by the
  count one place should have and rounded to whole places; a length is kept only when the rounded places add up to that length.
- **The reel closes** when the windows, each as often as its places say, can be laid end to end so that they form one ring with nothing left over. A reel that
  does not close is not used. Of several lengths that close the shortest one is taken that fits the counts (a chance of 1 in 100 or better). *Changed on the same
  morning, before any test below was run: first it said "the best fit", but a longer reel leaves more to choose from, so it nearly always fits a little better.*
- When nearly every spin shows a window that never came before, there is no reel to rebuild: the places are drawn one by one. That is said for that slot.

## What I test, agreed before I ran it

Already seen when I wrote this: the lengths, that the reels of about sixteen slots close, and how well equal places fit on the whole count of each. Not yet seen:
everything below.

1. **Is every place as likely as the next?** The reel is rebuilt from the odd sessions only. On the even sessions, which had no say in it, a chi-square asks
   whether every place came equally often. Reported per reel, with the number of reels under 1 in 1,000 beside the number chance would give, and once for all
   reels together.
2. **Do the reels know of each other?** For slots with at most 64 places per reel and at least 40,000 spins on one set: a chi-square on the table of places of
   every pair of neighbouring reels.
3. **Does a reel remember its last stop?** Same slots, same table: the place of a reel against its place on the spin before, inside one session.
4. **Does the bonus symbol stop just outside the screen too often?** For every slot with a bonus symbol on the reels: how often it stood just above or just below
   the screen while it was not on it, against what the reel says. A finding is a difference under 1 in 1,000 for a slot.

A finding in 2 and 3 is also a chance under 1 in 1,000, because there are dozens of tables. All results are given, also the ones that show nothing.

## What I work out from the reels

- **On paper**: what comes back, how often a spin pays and how often a prize of a size comes when every place is equally likely, by the pay table and the lines
  the game itself sends. Whole numbers, no drawing of lots, where the number of screens allows it. Only for slots where the reels are the whole game: no bonus,
  no multiplier that is drawn apart. It stands beside the return the game states and the return I counted, and never takes the place of either.
- **The bonus on paper**: the chance of enough bonus symbols on the first screen, beside how often I counted it. Only where one set of reels, or sets whose share
  I counted, decide it.

## What this cannot say

- The reels are those of the official demo on the days of the count. A casino can run another version of the same slot, and its reels are then others.
- It says nothing about free spins: those run on reels of their own, seen far less often.
- Places are found by counting. On a reel with hundreds of places or few spins a place can be missed; those reels are left out by the rule that a reel must close.
- The figures are never "proof that a slot is fair". They say that this demo stops its reels the way its stated return needs.

# What came of it

31 December 2026. Read: 30 counts of 29 slots, 2,069,284 ordinary paid spins (Big Bass Bonanza 1000 was counted twice). `windows.cjs` reads the recordings; `strips.py`, `tests.py`,
`paper.mjs` and `build.py` work out the rest.

- **Reels that close**: 62 sets of reels, whole, on 25 slots. The set a slot uses most has 18 to 198 places per reel; the middle one of 133 reels has 64.
- **1. Every place as likely as the next**: 439 reels closed. 429 of them came out with the same length from the odd sessions alone, and those I put to the even
  sessions. None was under 1 in 1,000, 16 were under 1 in 20 (chance gives 21), and no window turned up that the odd sessions had not shown. All together
  chi-square 28,918 on 28,841 degrees of freedom, a chance of 0.37.
- **2. Neighbouring reels**: 20 tables on 5 slots, none under 1 in 1,000, together 0.07.
- **3. The spin before**: 25 tables on the same 5 slots, none under 1 in 1,000, together 0.94.
- **4. The bonus symbol just outside the screen**: 20 counts of 19 slots, 326,587 times where the reels say 325,739. None under 1 in 1,000; the furthest is Big Bass Splash, where
  it came less often than the reels say (7,113 against 7,327, 2.7 standard errors).
- **On paper, the slots without a bonus**: Joker's Jewels 96.4994% (the game states 96.50%), Fire Hot 5 96.2646% (96.27%), Fire Hot 20 96.2841% (96.29%),
  Fire Hot 40 96.4275% (96.43%), Fire Hot 100 96.4293% (96.43%). Of the 254,803,968 screens of Joker's Jewels every one was worked out: the best pays 1,040
  times the bet, the maximum the studio names, and it stands on two of them.
- **The bonus on paper**: 17 slots, 21 ways to bet. 5,341 times enough bonus symbols on the first screen, where the reels say 5,369.
- **The same reels**: Gates of Olympus, Starlight Princess and Starlight Princess 1000; Big Bass Bonanza and Christmas Big Bass Bonanza; Sweet Bonanza and Sweet
  Bonanza Xmas; Fire Hot 40 and Fire Hot 100. Fire Hot 5 and 20 have the same symbols on every reel in another order.
- **No reel to rebuild**: on Sugar Rush 79,986 spins showed 78,253 different windows on the first reel, on Sugar Rush 1000 45,648 spins showed 44,993. Those games
  do not stop a reel, as far as I can see: they fill each column afresh. Of Sweet Bonanza 1000, Bigger Bass Splash and most sets of the Big Bass games with a
  1000 or a Splash in the name some reels did not close, and those are left out.

Two notes on the figures. The bonus on paper is about the first screen of a spin: on slots where symbols drop away, more can fall in later. And the reels of a slot
with several sets are chosen before the spin, so the chance over all spins uses how often I saw each set.

## Added later the same day: how often each prize falls

`pays.py` works out on the rebuilt reels how often every prize of the pay table comes, and what the ordinary spins give back together. The rule stood before a figure was used: a slot is told only
when the program, given the screens of the count, pays **every** recorded spin what the game paid, to the cent. Ten slots pass, 550,002 spins, no difference on any of them: Big Bass Bonanza, Christmas
Big Bass Bonanza, John Hunter and the Book of Tut, Wolf Gold, Buffalo King, Joker's Jewels and Fire Hot 5, 20, 40 and 100. For the four Fire Hots and Joker's Jewels the return on paper is the same as the one
worked out before by another program.

Six slots are left out: on Bigger Bass Bonanza about 1 spin in 400 pays more than its lines (a surprise in the ordinary game), and on the three slots of The Dog House, Wild West Gold and Zeus vs Hades
the wilds carry a multiplier that is drawn apart.

- "1 in N" is the chance that at least one line (or, on Buffalo King, the way from the left) holds exactly that many of the symbol, wilds counted in, and at least one of them the symbol itself.
- On four slots the free spins are the only thing beside the ordinary wins. There the stated RTP less the ordinary spins, times how rarely the bonus comes, is what a bonus has to pay on average.
  That is a sum with the stated RTP in it, not a measurement: the counted average stands beside it.
- File: `prizes.csv` (slot, symbol, how many, pays × the bet, one in how many spins).

## The order on some reels

A spin shows a piece of a reel: the screen, one place above it and one below. On 40 of the 333 reels in `reels.csv` those pieces close into a ring in more than one order (column `orders_that_fit`; 1 = only this one).
The file gives one of them. Every piece comes equally often in each of those orders, so no chance and no pay differs between them. What differs is only what lies further apart than one screen.

The strips a demo sends in its first message are not the reels its spins stop on: on 24 slots none of 328 rebuilt reels was among them (`research/reel-pieces/build.py`).
