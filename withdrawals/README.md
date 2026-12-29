# What casinos say about paying you out

**Source: https://slotaudit.com/guides/how-long-does-a-casino-withdrawal-take. Every time and cost here is the casino's own promise. I did not test a payout.**

I read the public pages of 81 licensed casinos in 14 countries and regions on 26 December 2026, twice, and wrote down what they say about how long a withdrawal takes and what it costs.

- `casinos.csv`: one line per casino, with the shortest and the longest time it names. This is the table of the guide. A brand with a licence in two countries has two lines, because its pages can differ: the 81 lines are 65 brands.
- `times.csv`: one line per page and way of being paid, 422 lines from 204 pages, with the casino's words and the address.

`notebooks/what-does-instant-withdrawal-mean.ipynb` answers one question with them: when a casino says minutes, how long can you still wait?

## `casinos.csv`

| Column | Type | Meaning |
|---|---|---|
| `country`, `casino`, `casino_id` | text | the market of the licence, the brand, and the brand as in its address on slotaudit.com |
| `shortest_named` | text | the shortest time it names for itself, put into English; empty where it names none |
| `longest_named` | text | the longest time it names; empty where it names none |
| `handled_within_24_hours` | true/false | true where it says it handles a request within 24 hours; the bank can come after that |
| `cost_named` | text | what it says a withdrawal can cost; empty where I found nothing on it, which is not the same as free |
| `pages_read` | integer | how many of its pages are behind the line |
| `read_on` | date | the day they were read |
| `casino_page` | text | the page of the casino on slotaudit.com, with its words quoted |
| `source` | text | the guide |

## `times.csv`

| Column | Type | Meaning |
|---|---|---|
| `country`, `casino`, `casino_id` | text | as above |
| `page` | text | the casino's page |
| `read_first`, `read_again` | time | both visits, in UTC |
| `casino_time` | text | the time the casino names for its own part, as printed; empty where the line names none |
| `casino_hours_from`, `casino_hours_to` | decimal, hours | the same in hours; empty where the page gives no number ("a few minutes") |
| `casino_working_days` | true/false | true where the page counts in working days; 24 hours each |
| `way_to_be_paid` | text | the card, bank or wallet the line is about |
| `payment_time`, `payment_hours_from`, `payment_hours_to`, `payment_working_days` | as above | the same for the payment after the approval |
| `smallest`, `largest` | text | the smallest and largest withdrawal named, as printed |
| `fee` | text | the fee named, as printed |
| `weekend` | true/false | whether it says it pays out in the weekend; empty where it does not say |
| `checks` | text | what it says it can ask for first |
| `quote`, `quote_in_english` | text | its words, at most 15, and what they mean; the second is empty where the page is in English |
| `note` | text | what I noted beside it, for example where another page of the same casino says something else |
| `source` | text | the guide |

**Read the hours with care.** A 0 means the page says "at once", and often only about the last step, after the approval. A page that says "a few minutes" has no number, so its hours are empty. For the question how fast a casino says it is, take the words in `casinos.csv`.

## What it is not

- Not a measurement: nobody was paid out for this table.
- Not a ranking. A casino that names a long time may only be the one that writes it down.
- Not every casino. I looked at casinos with a page on slotaudit.com whose pages open from the Netherlands without an account. A page that said something else at the second visit was left out.
- Not the terms of today. Casinos change these pages. Every line has its address and its date.

## Licence and credit

CC BY 4.0. Credit "SlotAudit" with a link to the guide, and say these are the casinos' own promises. The words under `quote` and in the "as printed" columns are the casinos'. Corrections: https://slotaudit.com/corrections
