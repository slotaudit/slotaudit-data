// Writes casinos/stated-rtp.csv and casinos/README.md from the casino figures slotaudit.com publishes.
// Default source: https://slotaudit.com/data/v1/casino-figures.json (only released figures). Or a local file:
//   node tools/casino-table.mjs [url-or-file] [output folder, default casinos]
// One row per figure a licensed casino states on its own public game page, beside the studio's top figure.
// No pictures, no score. Every row says "stated by the casino, not measured" and names https://slotaudit.com/casinos.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const input = process.argv[2] ?? 'https://slotaudit.com/data/v1/casino-figures.json';
const outDir = path.resolve(root, process.argv[3] ?? 'casinos');
const raw = /^https?:\/\//.test(input)
  ? await (async () => { const response = await fetch(input, { headers: { 'user-agent': 'slotaudit-data/1.0 (+https://github.com/slotaudit/slotaudit-data)' } }); if (!response.ok) throw new Error(`${input}: HTTP ${response.status}`); return response.json(); })()
  : JSON.parse(fs.readFileSync(input, 'utf8'));
// The site's feed calls the rows "figures"; the monitor prototype called them "observations".
const feed = { observations: raw.figures ?? raw.observations, totals: raw.totals };
if (!Array.isArray(feed.observations) || !feed.totals?.all || !feed.totals?.countries) throw new Error('unexpected shape: need figures[] and totals.all / totals.countries');
const kind = 'stated by the casino, not measured';
const source = 'https://slotaudit.com/casinos';

const cols = [
  ['read_on', o => o.checked, 'date the public game page was read (YYYY-MM-DD)'],
  ['country', o => o.country, 'market of the licence'],
  ['regulator', o => o.regulator, 'regulator of that market'],
  ['casino', o => o.casino, 'casino brand'],
  ['domain', o => o.domain, 'address of the casino site'],
  ['licence_holder', o => o.licence_holder, 'licence holder as named in the regulator\'s register'],
  ['slot', o => o.slot, 'slot name'],
  ['studio', o => o.studio, 'studio that makes the slot'],
  ['studio_top_rtp', o => o.studio_top_rtp, 'the studio\'s top figure, in percent; empty when no studio figure is on file'],
  ['studio_top_basis', o => o.studio_top_basis, 'where the studio\'s top figure comes from'],
  ['stated_rtp', o => o.stated_rtp, 'the RTP the casino states on the page, in percent'],
  ['stated_as_printed', o => o.stated_as_printed, 'the words on the page, as printed'],
  ['figure_kind', () => kind, 'always "stated by the casino, not measured"'],
  ['state', o => o.state, 'low (below the studio\'s top figure), top (within 0.05 points of it), rounded (a whole number less than a point from the top figure: says nothing about the version) or unknown (no studio figure on file)'],
  ['compared', o => o.compared, 'true when the figure counts in the comparison (state low or top)'],
  ['below_top', o => o.below_top, 'true when state is low'],
  ['difference_points', o => o.difference_points, 'stated_rtp minus studio_top_rtp, in percentage points'],
  ['cost_per_100_credits', o => o.cost_per_100_credits, 'studio_top_rtp minus stated_rtp: the extra credits the game keeps, on average over a long run, per 100 staked'],
  ['stated_is_a_listed_version', o => o.stated_is_a_listed_version, 'true when the stated figure is one of the versions on the studio\'s own list'],
  ['own_jackpot', o => o.own_jackpot, 'name of the casino\'s own jackpot shown on the game page; the page does not say whether it is inside the percentage'],
  ['counted_once_with', o => o.counted_once_with, 'filled when another brand on the same platform shows the same page; such rows are left out of totals'],
  ['read_times', o => Array.isArray(o.read_times) ? [...o.read_times].sort().join(' ') : o.read_times, 'the times of the readings behind the figure (ISO 8601, separated by spaces), where recorded'],
  ['casino_page', o => o.casino_page, 'the public game page that was read'],
  ['archived_copy', o => o.archived_copy, 'an archived copy of that page, where one was made'],
  ['page_sha256', o => o.page_sha256, 'sha256 of the page\'s HTML at the last reading, where recorded'],
  ['country_page', o => o.country_page, 'the country page on slotaudit.com with this figure'],
  ['source', () => source, 'always https://slotaudit.com/casinos'],
];
const cell = v => { if (v == null) return ''; if (typeof v === 'number' || typeof v === 'boolean') return String(v); const s = String(v); return /^[=+\-@\t\r]/.test(s) ? `'${s}` : /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
const rows = feed.observations;
const csv = [cols.map(c => c[0]).join(','), ...rows.map(o => cols.map(([, get]) => cell(get(o))).join(','))].join('\n') + '\n';
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'stated-rtp.csv'), csv);

const T = feed.totals.all, C = feed.totals.countries;
const dates = [...new Set(rows.map(o => o.checked))].sort();
const readOn = dates.length === 1 ? dates[0] : `${dates[0]} to ${dates.at(-1)}`;
const countryRows = Object.values(C).filter(c => c.figures_read > 0).map(c => `| ${c.name} | ${c.regulator} | ${c.licence_holders_in_register} | ${c.licence_holders_read} | ${c.figures_read} | ${c.figures_compared} | ${c.below_top} | ${c.page} |`).join('\n');
fs.writeFileSync(path.join(outDir, 'README.md'), `# The RTP licensed casinos state: open table

**Source: https://slotaudit.com/casinos. Every figure here is stated by the casino, not measured.**

One row per RTP figure that a licensed online casino printed on its own public game page, read by SlotAudit without an account, beside the highest version the slot's studio lists. ${rows.length} rows, read on ${readOn}. Country by country, casino by casino, with the picture kept of each page: https://slotaudit.com/casinos

## What the rows add up to

The totals count a page once where brands on one platform show the same page (\`counted_once_with\`), and licence holders per market, exactly as https://slotaudit.com/casinos counts them: at ${T.casinos_read} casinos run by ${T.licence_holders_read} licence holders a figure could be read; at ${T.casinos_compared} of them, run by ${T.licence_holders_compared} licence holders, ${T.figures_compared} figures could be compared with the studio's top figure, and ${T.below_top} were below it.

| Market | Regulator | Licence holders in the register | With figures read | Figures read | Figures compared | Below the studio's top | Country page |
|---|---|---|---|---|---|---|---|
${countryRows}

## How the figures were read

The public game page is opened as a visitor without an account, at least twice, and what it says is written down with the address and the date; SlotAudit keeps a picture of each page (on slotaudit.com, not in this table). The reading is done from the Netherlands, and many sites turn away visitors from abroad, so a missing casino often says more about where the reading is done than about the casino. The studio's top figure is the figure the studio states for the game, or the highest version on its own list; where a studio states a range that only spans its modes, the low end. Method: https://slotaudit.com/methodology

## What it is not

- Not a measurement of what any game pays, and not a statement about what a casino's game shows inside its own help screen, which is the figure that counts for a player.
- Not a sample of a whole market: only licence holders whose public pages show a figure without an account, readable from the Netherlands.
- Not a reason: a page states a version; it does not say why the casino chose it.
- No score and no ranking of casinos.

## Columns

${cols.map(([name, , what]) => `- \`${name}\`: ${what}`).join('\n')}

## Licence and credit

CC BY 4.0. Credit "SlotAudit, https://slotaudit.com/casinos" and say the figures are stated by the casinos, not measured. Corrections: https://slotaudit.com/corrections

Data brief 1 on these figures, with a summary in Dutch: Matze Karajanov, "The RTP casinos state for the same slot: 267 figures in 14 markets", SlotAudit data brief 1, 19 December 2026. https://doi.org/10.5281/zenodo.25420936
`);
console.log(JSON.stringify({ rows: rows.length, readOn, compared: T.figures_compared, below: T.below_top }));
