# Standard spins by the clock hour they were played

**Source: https://slotaudit.com/guides/do-slots-pay-more-at-night**

`hours.csv` sorts **850,000 standard spins of 15 studies** in this repository by the clock hour in which they were played, one row per slot and hour. The guide above uses it to answer whether slots pay more at night.

## Columns

| Column | Type | Unit | Meaning |
|---|---|---|---|
| `slot` | text | | the slot, as in its address `https://slotaudit.com/games/<slot>`; the last table on this page names its study |
| `hour_utc_plus_1` | integer | hour, 0 to 23 | the clock hour in which the game's answer to the spin arrived, in UTC+1 (Dutch winter time): `3` is 03:00 to 03:59 |
| `standard_spins` | integer | spins | paid standard spins played in that hour |
| `spins_that_paid` | integer | spins | how many of them paid anything back, free spins included |
| `returned_per_100_staked` | decimal | demo credits | what they paid back per 100 credits staked, free spins included |

An hour in which a slot was not played has no row.

## How it was made

The question came after the counts and was not part of what was registered for those studies. The method was written down on 23 December 2026, before any figure per hour was looked at.

- **Which spins:** every standard spin of the studies that were out when the method was written and whose raw play logs are kept on the counting PC. Ante spins and bonus buys stay out. The number of spins, the number that paid and the sum they returned must equal the study's `rounds.csv`; a study that differs is left out and named.
- **Left out:** Gates of Olympus 1000 and Sugar Rush 1000, which were played wholly or partly on another computer. Studies published after the guide are not in the file either: so far Big Bass Bonanza 1000, Big Bass Trophy Catch, Buffalo King, Buffalo King Megaways, Christmas Big Bass Bonanza, Curse of the Werewolf Megaways, Fruit Party, Gravity Bonanza, John Hunter and the Book of Tut, Joker's Jewels, Madame Destiny Megaways, Sugar Rush Super Scatter, Sweet Bonanza, Sweet Bonanza Xmas, Sweet Rush Bonanza, The Dog House Multihold, Wild West Gold, Wolf Gold and Wolf Gold 4 Pack.
- **Which hour:** the moment the game's answer to the paid spin arrived. These spins were played from 16 to 23 December 2026.

## The test in the guide

1. Per slot, a chi-square test compares the share of spins that paid over the hours with at least 500 spins. Every slot has its own share, so slots are never added together; only their chi-squares are.
2. Night against day, per slot: the share of spins that paid from 00:00 to 05:59 minus the share in the other hours, with its 95% range.
3. The return per hour swings on a few large wins. To show how far, the guide deals the 100,000 standard spins of The Dog House over the same hours at random, 2,000 times.

Steps 1 and 2 can be redone from `hours.csv` alone, step 3 with the returns in that study's `rounds.csv`. To compare hours yourself, use `spins_that_paid` divided by `standard_spins` within one slot; `returned_per_100_staked` can move by tens of credits on a few wins.

## What it is not

- Not a reason to play at any hour. The guide found no hour and no night at which these slots paid more often than chance explains.
- Not a statement about any casino or any other studio: these are demo spins of one studio, Pragmatic Play, with play money.
- Not a file whose clock times you can check here: `rounds.csv` holds none. What you can check is that the hours of a slot add up to the standard spins of its study; `tools/build-metadata.mjs` stops when they do not.

## The study behind each slot

| Slot in the file | Standard spins | Hours with spins | Study |
|---|---|---|---|
| `big-bass-bonanza` | 50,000 | 17 | [Big Bass Bonanza](https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins) · [data](../studies/big-bass-bonanza-50000-standard-spins/) |
| `big-bass-splash` | 50,000 | 12 | [Big Bass Splash](https://slotaudit.com/studies/big-bass-splash-50000-spins-1000-bonus-buys) · [data](../studies/big-bass-splash-50000-spins-1000-bonus-buys/) |
| `big-bass-splash-1000` | 50,000 | 21 | [Big Bass Splash 1000](https://slotaudit.com/studies/big-bass-splash-1000-standard-v-ante-v-two-bonus-buys) · [data](../studies/big-bass-splash-1000-standard-v-ante-v-two-bonus-buys/) |
| `bigger-bass-bonanza` | 100,000 | 17 | [Bigger Bass Bonanza](https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins) · [data](../studies/bigger-bass-bonanza-100000-standard-spins/) |
| `bigger-bass-splash` | 50,000 | 16 | [Bigger Bass Splash](https://slotaudit.com/studies/bigger-bass-splash-standard-v-ante-v-two-bonus-buys) · [data](../studies/bigger-bass-splash-standard-v-ante-v-two-bonus-buys/) |
| `gates-of-olympus` | 50,000 | 20 | [Gates of Olympus](https://slotaudit.com/studies/gates-of-olympus-standard-v-ante-v-bonus-buy) · [data](../studies/gates-of-olympus-standard-v-ante-v-bonus-buy/) |
| `gates-of-olympus-super-scatter` | 50,000 | 11 | [Gates of Olympus Super Scatter](https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys) · [data](../studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys/) |
| `starlight-princess` | 50,000 | 11 | [Starlight Princess](https://slotaudit.com/studies/starlight-princess-standard-v-ante-v-bonus-buy) · [data](../studies/starlight-princess-standard-v-ante-v-bonus-buy/) |
| `starlight-princess-1000` | 50,000 | 9 | [Starlight Princess 1000](https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy) · [data](../studies/starlight-princess-1000-standard-v-ante-v-bonus-buy/) |
| `sugar-rush` | 50,000 | 20 | [Sugar Rush](https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys) · [data](../studies/sugar-rush-50000-spins-1000-bonus-buys/) |
| `sweet-bonanza-1000` | 50,000 | 19 | [Sweet Bonanza 1000](https://slotaudit.com/studies/sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys) · [data](../studies/sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys/) |
| `the-dog-house-slot` | 100,000 | 14 | [The Dog House](https://slotaudit.com/studies/the-dog-house-100000-standard-spins) · [data](../studies/the-dog-house-100000-standard-spins/) |
| `the-dog-house-dog-or-alive` | 50,000 | 10 | [The Dog House – Dog or Alive](https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys) · [data](../studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys/) |
| `the-dog-house-megaways-slot` | 50,000 | 8 | [The Dog House Megaways](https://slotaudit.com/studies/the-dog-house-megaways-50000-spins-2000-bonus-buys) · [data](../studies/the-dog-house-megaways-50000-spins-2000-bonus-buys/) |
| `zeus-vs-hades-gods-of-war` | 50,000 | 14 | [Zeus vs Hades – Gods of War](https://slotaudit.com/studies/zeus-vs-hades-50000-hades-spins-v-two-bonus-buys) · [data](../studies/zeus-vs-hades-50000-hades-spins-v-two-bonus-buys/) |

## Licence and credit

CC BY 4.0. Credit "SlotAudit, https://slotaudit.com/guides/do-slots-pay-more-at-night". Corrections: https://slotaudit.com/corrections
