# The RTP licensed casinos state: open table

**Source: https://slotaudit.com/casinos. Every figure here is stated by the casino, not measured.**

One row per RTP figure that a licensed online casino printed on its own public game page, read by SlotAudit without an account, beside the highest version the slot's studio lists. 379 rows, read on 2026-12-16 to 2026-12-21. Country by country, casino by casino, with the picture kept of each page: https://slotaudit.com/casinos

## What the rows add up to

The totals count a page once where brands on one platform show the same page (`counted_once_with`), and licence holders per market, exactly as https://slotaudit.com/casinos counts them: at 78 casinos run by 58 licence holders a figure could be read; at 78 of them, run by 58 licence holders, 325 figures could be compared with the studio's top figure, and 239 were below it.

| Market | Regulator | Licence holders in the register | With figures read | Figures read | Figures compared | Below the studio's top | Country page |
|---|---|---|---|---|---|---|---|
| Netherlands | Kansspelautoriteit | 30 | 8 | 39 | 39 | 34 | https://slotaudit.com/casinos |
| Sweden | Spelinspektionen | 75 | 6 | 58 | 52 | 34 | https://slotaudit.com/casinos/sweden |
| Denmark | Spillemyndigheden | 39 | 5 | 48 | 48 | 38 | https://slotaudit.com/casinos/denmark |
| Ontario | iGaming Ontario | 47 | 2 | 12 | 11 | 4 | https://slotaudit.com/casinos/ontario |
| United Kingdom | Gambling Commission | 137 | 10 | 46 | 43 | 31 | https://slotaudit.com/casinos/united-kingdom |
| Germany | GGL | 36 | 6 | 42 | 37 | 37 | https://slotaudit.com/casinos/germany |
| Spain | DGOJ | 61 | 7 | 60 | 50 | 40 | https://slotaudit.com/casinos/spain |
| Italy | ADM | 46 | 2 | 6 | 6 | 4 | https://slotaudit.com/casinos/italy |
| Romania | ONJN | 27 | 3 | 9 | 8 | 1 | https://slotaudit.com/casinos/romania |
| Czechia | Ministry of Finance | 29 | 1 | 2 | 2 | 1 | https://slotaudit.com/casinos/czechia |
| Latvia | State Revenue Service | 21 | 2 | 2 | 2 | 1 | https://slotaudit.com/casinos/latvia |
| Colombia | Coljuegos | 15 | 2 | 8 | 8 | 0 | https://slotaudit.com/casinos/colombia |
| Mexico | SEGOB (Dirección General de Juegos y Sorteos) | 19 | 1 | 6 | 6 | 5 | https://slotaudit.com/casinos/mexico |
| Peru | MINCETUR | 39 | 2 | 8 | 8 | 4 | https://slotaudit.com/casinos/peru |
| Buenos Aires City | LOTBA | 11 | 1 | 5 | 5 | 5 | https://slotaudit.com/casinos/buenos-aires-city |

## The companies behind it

`licence-holders.csv` has one row for every company on the licence lists I read, the ones without a figure too. A company on the lists of two countries has two rows. `countries.csv` has the sums per market. They answer a plainer question: can you see what a casino's slots pay back before you sign up? `notebooks/which-casinos-show-their-rtp.ipynb` works it out.

`what_a_visitor_sees` is one of four:

- `figures read`: one of its public game pages prints an RTP for a slot, and printed the same one at a second visit. The figures are in `stated-rtp.csv`.
- `shows no rtp`: I read its public pages and saw no RTP. It can still stand inside the game or behind the login. I did not look there.
- `figure not usable`: it prints a figure I could not use; `note` says why.
- `not checked`: I could not read its pages. Most often I got a block page, or the site is closed to visitors from the Netherlands, where I read; some have no website in the register. The column `note` says which. It says nothing about what the company shows its own visitors.

| Column | Meaning |
|---|---|
| `country`, `regulator`, `register`, `register_read_on` | the market, its regulator, and the register with the day I read it |
| `licence_holder`, `brands`, `sites` | the company as the register names it, its brands with a figure, and its sites as in the register |
| `what_a_visitor_sees`, `note` | see above, and what I met on the site |
| `casinos_with_figures`, `figures_read`, `figures_compared`, `below_top` | what of `stated-rtp.csv` belongs to this company, a page shown by two brands counted once |
| `country_page`, `source` | the page of the market on slotaudit.com, and https://slotaudit.com/casinos |
| `name`, `register_name`, `licence_holders`, `figures_read_at`, `shows_no_rtp`, `figure_not_usable`, `not_checked` | only in `countries.csv`: the market and its register in words, how many companies are on it and how many fall under each of the four |

## How the figures were read

The public game page is opened as a visitor without an account, at least twice, and what it says is written down with the address and the date; SlotAudit keeps a picture of each page (on slotaudit.com, not in this table). The reading is done from the Netherlands, and many sites turn away visitors from abroad, so a missing casino often says more about where the reading is done than about the casino. The studio's top figure is the figure the studio states for the game, or the highest version on its own list; where a studio states a range that only spans its modes, the low end. Method: https://slotaudit.com/methodology

## What it is not

- Not a measurement of what any game pays, and not a statement about what a casino's game shows inside its own help screen, which is the figure that counts for a player.
- Not a sample of a whole market: only licence holders whose public pages show a figure without an account, readable from the Netherlands.
- Not a reason: a page states a version; it does not say why the casino chose it.
- No score and no ranking of casinos.

## Columns

- `read_on`: date the public game page was read (YYYY-MM-DD)
- `country`: market of the licence
- `regulator`: regulator of that market
- `casino`: casino brand
- `domain`: address of the casino site
- `licence_holder`: licence holder as named in the regulator's register
- `slot`: slot name
- `studio`: studio that makes the slot
- `studio_top_rtp`: the studio's top figure, in percent; empty when no studio figure is on file
- `studio_top_basis`: where the studio's top figure comes from
- `stated_rtp`: the RTP the casino states on the page, in percent
- `stated_as_printed`: the words on the page, as printed
- `figure_kind`: always "stated by the casino, not measured"
- `state`: low (below the studio's top figure), top (within 0.05 points of it), rounded (a whole number less than a point from the top figure: says nothing about the version) or unknown (no studio figure on file)
- `compared`: true when the figure counts in the comparison (state low or top)
- `below_top`: true when state is low
- `difference_points`: stated_rtp minus studio_top_rtp, in percentage points
- `cost_per_100_credits`: studio_top_rtp minus stated_rtp: the extra credits the game keeps, on average over a long run, per 100 staked
- `stated_is_a_listed_version`: true when the stated figure is one of the versions on the studio's own list
- `own_jackpot`: name of the casino's own jackpot shown on the game page; the page does not say whether it is inside the percentage
- `counted_once_with`: filled when another brand on the same platform shows the same page; such rows are left out of totals
- `read_times`: the times of the readings behind the figure (ISO 8601, separated by spaces), where recorded
- `casino_page`: the public game page that was read
- `archived_copy`: an archived copy of that page, where one was made
- `page_sha256`: sha256 of the page's HTML at the last reading, where recorded
- `country_page`: the country page on slotaudit.com with this figure
- `source`: always https://slotaudit.com/casinos

## Licence and credit

CC BY 4.0. Credit "SlotAudit, https://slotaudit.com/casinos" and say the figures are stated by the casinos, not measured. Corrections: https://slotaudit.com/corrections

Data brief 1 on these figures, with a summary in Dutch: Matze Karajanov, "The RTP casinos state for the same slot: 267 figures in 14 markets", SlotAudit data brief 1, 19 December 2026. https://doi.org/10.5281/zenodo.25420936
