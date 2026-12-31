// Writes the citation and catalogue files of this repository from the study folders:
// CITATION.cff, .zenodo.json, datapackage.json and summary.csv, and what README.md, LICENSE-DATA.md and the cards say about the tables.
// Run after the studies are rebuilt: node tools/build-metadata.mjs [version] [date]
// Every figure in summary.csv is computed from rounds.csv or read from analysis.json / manifest.json of the same study;
// the "middle 100-spin stretch" uses the same rule as the study pages on slotaudit.com
// (consecutive 100 paid rounds of one mode in file order, return = paid / cost, median with linear interpolation).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { writeMemory, resultFields, streakFields, questions as cameBefore, lengths as streakLengths } from './rng-memory.mjs';
import { writeSplit, splitFields, noBonus } from './money-split.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const version = process.argv[2] ?? '1.0.0';
const released = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const site = 'https://slotaudit.com';
const repository = 'https://github.com/slotaudit/slotaudit-data';
// Matze Karajanov's ORCID iD (signed in by himself, 19 December 2026).
const orcid = '0009-0004-4790-4717';
const doi = fs.existsSync(path.join(root, 'tools/doi.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'tools/doi.json'), 'utf8')) : {};
// The version DOI exists only after Zenodo archived that release: versions['1.1.0'] is written in afterwards.
const versionDoi = doi.versions?.[version] ?? null;

const quantile = (sorted, p) => { const at = (sorted.length - 1) * p, low = Math.floor(at); return sorted[low] + (sorted[Math.ceil(at)] - sorted[low]) * (at - low); };
// Every way of playing a study has counted so far, in the order the data dictionary gives them. A study with a mode not
// listed here stops the build until the dictionary, the cards, the Python loader and the R package know it.
const allModes = ['standard', 'ante', 'bonus_buy', 'super_bonus_buy', 'bonus_buy_raining_wilds', 'bonus_buy_sticky_wilds'];
const modeName = { standard: 'standard spin', ante: 'ante bet', bonus_buy: 'bonus buy', super_bonus_buy: 'super bonus buy', bonus_buy_raining_wilds: 'Raining Wilds bonus buy', bonus_buy_sticky_wilds: 'Sticky Wilds bonus buy' };
const orList = items => items.length > 1 ? `${items.slice(0, -1).join(', ')} or ${items.at(-1)}` : items.join('');
const andList = items => items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items.join('');

// The demo of these games states no RTP per way of playing (The Dog House shows none; the others name a figure, Sweet Bonanza two, without
// saying for which bet), so the figure is the studio's own, from its game page. The studio states one RTP for the whole game: it stands in the
// standard row, and every other way of playing has no stated figure of its own, so its row is left empty. The key is the game code of the demo
// (measurement.providerGameId). A new study without a native RTP stops here until its studio figure and source are written in, so no row ever
// carries a guessed RTP. DATA-DICTIONARY.md gets its list of these games from here.
const studioRtp = {
  vs20doghouse: { rtp: 96.51, source: 'https://www.pragmaticplay.com/en/games/the-dog-house-slot/', readOn: '2026-12-16' },
  vswaysdogs: { rtp: 96.55, source: 'https://www.pragmaticplay.com/en/games/the-dog-house-megaways-slot/', readOn: '2026-12-16' },
  vs12bbb: { rtp: 96.71, source: 'https://www.pragmaticplay.com/en/games/bigger-bass-bonanza/', readOn: '2026-12-23' },
  vs20fruitsw: { rtp: 96.48, source: 'https://www.pragmaticplay.com/en/games/sweet-bonanza-slot/', readOn: '2026-12-24', demo: 'names 96.49 and 96.60 without saying for which bet' },
  vs20sbxmas: { rtp: 96.48, source: 'https://www.pragmaticplay.com/en/games/sweet-bonanza-xmas-slot/', readOn: '2026-12-29', demo: 'names 96.49 without saying for which bet' },
  vs20fruitparty: { rtp: 96.50, source: 'https://www.pragmaticplay.com/en/games/fruit-party-slot/', readOn: '2026-12-30', demo: 'names 96.47 without saying for which bet, the figure its study page uses' },
  vswayswerewolf: { rtp: 96.50, source: 'https://www.pragmaticplay.com/en/games/curse-of-the-werewolf-megaways-slot/', readOn: '2026-12-30', demo: 'names the same figure without saying for which bet' },
  vs10bookoftut: { rtp: 96.50, source: 'https://www.pragmaticplay.com/en/games/john-hunter-and-the-book-of-tut-slot/', readOn: '2026-12-25', demo: 'names the same figure without saying for which bet' },
  vs5joker: { rtp: 96.50, source: 'https://www.pragmaticplay.com/en/games/jokers-jewels-slot/', readOn: '2026-12-30' },
  vs4096bufking: { rtp: 96.06, source: 'https://www.pragmaticplay.com/en/games/buffalo-king-slot/', readOn: '2026-12-31', demo: 'names the same figure without saying for which bet' },
  vs40wildwest: { rtp: 96.51, source: 'https://www.pragmaticplay.com/en/games/wild-west-gold-slot/', readOn: '2026-12-23' },
  vs25wolfgold: { rtp: 96.01, source: 'https://www.pragmaticplay.com/en/games/wolf-gold-slot/', readOn: '2026-12-23', demo: 'names 96.00 without saying for which bet, the figure its study page uses' },
};
const statedRtp = (slug, manifest, mode) => {
  const native = manifest.measurement.rtp.percentByMode?.[mode];
  if (native != null) return { value: Number(native), source: 'game' };
  const studio = studioRtp[manifest.measurement.providerGameId];
  if (!studio) throw new Error(`${slug}: the demo states no RTP for ${mode}; add the studio's figure and source to studioRtp under ${manifest.measurement.providerGameId}`);
  return mode === 'standard' ? { value: studio.rtp, source: 'studio' } : { value: null, source: '' };
};

// studies/<study>/other-bonuses.csv: the rounds that started a bonus other than free spins, as published with the study page.
const otherFields = [
  { name: 'mode', type: 'string', description: 'which way of playing the round belongs to, as in rounds.csv of the study', constraints: { required: true, enum: allModes } },
  { name: 'session', type: 'integer', description: 'number of the playing session inside that mode, as in rounds.csv', constraints: { required: true } },
  { name: 'round', type: 'integer', description: 'number of the paid round inside that session, as in rounds.csv', constraints: { required: true } },
  { name: 'started_by', type: 'string', description: 'what started it: moons on the reels of a paid spin, three scatters that turned the bonus wheel, the bonus buy, or moons during free spins', constraints: { required: true, enum: ['moons', 'scatters', 'bought', 'during free spins'] } },
  { name: 'wheel_stop', type: 'string', description: 'where the bonus wheel stopped: Bonus, Super bonus or a prize (Mini 10, Midi 25, Minor 100, Major 500, Grand 5,000 times the bet); empty when no wheel turned', constraints: { enum: ['Bonus', 'Super bonus', 'Mini', 'Midi', 'Minor', 'Major', 'Grand'] } },
  { name: 'bonus', type: 'string', description: 'the bonus that was played; empty when the wheel stopped on a prize', constraints: { enum: ['money respin', 'bonus', 'super bonus'] } },
  { name: 'lower_grids_opened_later', type: 'string', description: 'for bonus only: whether a gold moon opened the lower grids on the way; empty in the other rows', constraints: { enum: ['yes', 'no'] } },
  { name: 'round_return_x_bet', type: 'number', description: 'what the whole round paid back, line wins included, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
];

// studies/<study>/fishermen.csv: the spins that fed one of the fishermen beside the reels, as published with the study page.
const feedingFields = [
  ...otherFields.slice(0, 3),
  { name: 'fisherman_free_spins', type: 'integer', description: 'which fisherman was fed, named by the free spins he gives', constraints: { required: true, enum: [10, 15, 20] } },
  { name: 'earlier_feedings', type: 'integer', description: 'how often he had been fed before, counted since he last started the free spins or since the session began', constraints: { required: true, minimum: 0 } },
  { name: 'fisherman_started_free_spins', type: 'integer', description: '1 when this feeding started his free spins, 0 when it did not', constraints: { required: true, enum: [0, 1] } },
  { name: 'scatters_on_the_reels', type: 'integer', description: 'scatters on the reels of that spin; three start the free spins by themselves, so on such a spin the start is not counted as his', constraints: { required: true, minimum: 2 } },
];

// studies/<study>/expanding-symbols.csv: the free-spin bonuses of a book slot with the symbol that grew in them, as published with the study page.
const growthFields = [
  ...otherFields.slice(0, 3),
  { name: 'expanding_symbol', type: 'string', description: 'the symbol the game drew for this bonus', constraints: { required: true } },
  { name: 'free_spins', type: 'integer', description: 'how many free spins the bonus had, extra ones included; the same number as free_spin_steps in rounds.csv', constraints: { required: true, minimum: 1 } },
  { name: 'free_spins_with_growth', type: 'integer', description: 'on how many of them the symbol grew over its reels', constraints: { required: true, minimum: 0 } },
  { name: 'full_screens', type: 'integer', description: 'on how many of them it filled all five reels', constraints: { required: true, minimum: 0 } },
  { name: 'free_spins_return_x_bet', type: 'number', description: 'what the free spins paid together, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
  { name: 'round_return_x_bet', type: 'number', description: 'what the whole round paid back, the opening spin included, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
];

// The other files beside the rounds of a study, each read from the game's messages after the count and published with the study page. `fits` holds
// the lines of one round against that round in rounds.csv: `free` is its number of free spins, `back` what it paid in multiples of the bet, `top`
// the top prize of the game. `rounds` says which rounds must have lines; `also` lets others in. `method` is the folder of its METHOD.md on
// slotaudit.com when that has another name. `both`: the first column says which of the two counts of the slot the line belongs to.
const withFreeSpins = round => round.free > 0, everyRound = () => true, addUp = (rows, column) => rows.reduce((sum, row) => sum + Number(row[column]), 0);
const near = (a, b) => Math.abs(a - b) < 1e-6;
const beside = [
  {
    file: 'collecting-symbols', rounds: withFreeSpins, what: 'every free-spin bonus, with how often the collecting symbol came and what it paid',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'free_spins', type: 'integer', description: 'how many free spins the bonus had, extra ones included; the same number as free_spin_steps in rounds.csv', constraints: { required: true, minimum: 1 } },
      { name: 'times_extra_free_spins', type: 'integer', description: 'how many times extra free spins were won during the bonus', constraints: { required: true, minimum: 0 } },
      { name: 'collectors', type: 'integer', description: 'on how many of the free spins the collecting symbol came', constraints: { required: true, minimum: 0 } },
      { name: 'collectors_that_paid', type: 'integer', description: 'how many of those paid something', constraints: { required: true, minimum: 0 } },
      { name: 'highest_multiplier', type: 'integer', description: 'the highest multiplier among them; 1 when none was higher, 0 when no collector came', constraints: { required: true, enum: [0, 1, 2, 3, 5, 10] } },
      { name: 'collectors_return_x_bet', type: 'number', description: 'what the collectors paid together, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'free_spins_return_x_bet', type: 'number', description: 'what the free spins paid together, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'round_return_x_bet', type: 'number', description: 'what the whole round paid back, the opening spin included, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'before_last_free_spin_x_bet', type: 'number', description: 'what the free spins had paid when the last one began, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'collector_on_last_free_spin', type: 'integer', description: '1 when the collector came on the last free spin, 0 when it did not', constraints: { required: true, enum: [0, 1] } },
      { name: 'collector_on_last_free_spin_x_bet', type: 'number', description: 'what that one paid, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
    ],
    primaryKey: ['mode', 'session', 'round'],
    fits: (rows, free, back) => {
      const [spins, , came, did, high, theirs, together, round, before, last, lastPaid] = rows[0].slice(3).map(Number);
      return rows.length === 1 && spins === free && near(round, back) && did <= came && came <= spins && (came === 0) === (high === 0) && theirs <= together + 1e-6 && together <= round + 1e-6 && before + lastPaid <= together + 1e-6 && last <= came && (last === 1 || lastPaid === 0);
    },
  },
  {
    file: 'empty-multipliers', rounds: withFreeSpins, what: 'every free spin, with its multipliers and what it had won before them',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'free_spin', type: 'integer', description: 'which free spin of the bonus, from 1', constraints: { required: true, minimum: 1 } },
      { name: 'multipliers', type: 'string', description: 'every multiplier on the screen when the symbols had stopped falling, joined with a plus sign; empty when there was none' },
      { name: 'win_before_multipliers_x_bet', type: 'number', description: 'what the free spin had won before the multipliers were counted, as a multiple of the bet; 0 when they landed on nothing', constraints: { required: true, minimum: 0 } },
      { name: 'paid_x_bet', type: 'number', description: 'what the free spin paid, as a multiple of the bet: that win times the sum of the multipliers', constraints: { required: true, minimum: 0 } },
    ],
    primaryKey: ['mode', 'session', 'round', 'free_spin'],
    // The rest of the round is what the scatters and the opening spin paid, so the free spins never add up to more than the round.
    fits: (rows, free, back) => rows.length === free && rows.every((row, at) => Number(row[3]) === at + 1 && near(Number(row[5]) * (row[4] ? row[4].split('+').reduce((sum, one) => sum + Number(one), 0) : 1), Number(row[6]))) && rows.reduce((sum, row) => sum + Number(row[6]), 0) <= back + 1e-6,
  },
  {
    file: 'ways-and-wins', rounds: everyRound, what: 'every spin and every free spin, with the height of its reels, its ways and what it paid',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'free_spin', type: 'integer', description: 'which free spin of the bonus, from 1; 0 for the spin that was paid for', constraints: { required: true, minimum: 0 } },
      { name: 'reels', type: 'string', description: 'how many symbols stood on each of the six reels, joined with a hyphen', constraints: { required: true } },
      { name: 'ways', type: 'integer', description: 'those six multiplied with each other', constraints: { required: true, minimum: 1 } },
      { name: 'wilds', type: 'integer', description: 'how many wilds counted on a free spin that won something, or stood on one that did not; empty for a paid spin, and in every row of a slot whose multiplier comes from a wheel', constraints: { minimum: 0 } },
      { name: 'multiplier', type: 'integer', description: 'the values of the wilds multiplied with each other, or on a slot with a wheel what the wheel gave; 1 when there was none', constraints: { required: true, minimum: 1 } },
      { name: 'won_x_bet', type: 'number', description: 'what the spin had won before the multiplier, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'paid_x_bet', type: 'number', description: 'what it paid, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
    ],
    primaryKey: ['mode', 'session', 'round', 'free_spin'],
    fits: (rows, free, back, top, noWilds) => rows.length === free + 1 && rows.every((row, at) => Number(row[3]) === at && row[4].split('-').length === 6 && row[4].split('-').reduce((product, one) => product * Number(one), 1) === Number(row[5]) && (at === 0 ? row[6] === '' : (row[6] === '') === noWilds) && near(Number(row[8]) * Number(row[7]), Number(row[9]))) && near(rows.reduce((sum, row) => sum + Number(row[9]), 0), back),
  },
  {
    file: 'wheel', rounds: withFreeSpins, what: 'every free-spin bonus, with the free spins and the multiplier the wheel gave and what they paid',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'place', type: 'integer', description: 'which combination of the wheel came, by its place in the list of 28 the game sends, from 1', constraints: { required: true, minimum: 1, maximum: 28 } },
      { name: 'free_spins', type: 'integer', description: 'how many free spins that combination gave', constraints: { required: true, enum: [5, 8, 10, 12] } },
      { name: 'multiplier', type: 'integer', description: 'what it multiplied every win of the free spins with', constraints: { required: true, enum: [2, 3, 5, 8, 10, 15, 20, 25] } },
      { name: 'worth', type: 'integer', description: 'the two multiplied with each other, a sum of SlotAudit that the game does not show', constraints: { required: true, minimum: 10 } },
      { name: 'later_wheels', type: 'string', description: 'what the wheel gave when it turned again during the free spins, as in 8+8x: 8 more free spins and 8 added to the multiplier; empty when it did not turn again' },
      { name: 'free_spins_played', type: 'integer', description: 'how many free spins the bonus had in the end; the same number as free_spin_steps in rounds.csv', constraints: { required: true, minimum: 5 } },
      { name: 'last_multiplier', type: 'integer', description: 'the multiplier on the last free spin', constraints: { required: true, minimum: 2 } },
      { name: 'opening_paid_x_bet', type: 'number', description: 'what the spin that opened the bonus had paid, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'free_spins_paid_x_bet', type: 'number', description: 'what the free spins paid, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'free_spins_paid_at_1x_x_bet', type: 'number', description: 'what they would have paid without the multiplier, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
    ],
    primaryKey: ['mode', 'session', 'round'],
    fits: (rows, free, back) => {
      const [, , , , spins, times, worth, later, played, last, opening, paid, plain] = rows[0].map((cell, at) => at === 7 ? cell.split(' ').filter(Boolean).map(one => one.match(/^(\d+)\+(\d+)x$/).slice(1).map(Number)) : Number(cell));
      return rows.length === 1 && worth === spins * times && played === free && played === spins + later.reduce((sum, own) => sum + own[0], 0) && last === times + later.reduce((sum, own) => sum + own[1], 0) && near(opening + paid, back) && plain <= paid + 1e-6 && (later.length > 0 || near(plain * times, paid));
    },
  },
  {
    file: 'multiplied-wins', rounds: round => round.back > 0, what: 'every win, on spins and free spins, with the multipliers on its symbols',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'free_spin', type: 'integer', description: 'which free spin of the bonus, from 1; 0 for the spin that was paid for', constraints: { required: true, minimum: 0 } },
      { name: 'fall', type: 'integer', description: '1 for the first drop of symbols in that spin, 2 for the one after the first wins disappeared, and so on', constraints: { required: true, minimum: 1 } },
      { name: 'symbol', type: 'string', description: 'the winning symbol', constraints: { required: true, enum: ['plum', 'star', 'heart', 'strawberry', 'orange', 'apple', 'grapes'] } },
      { name: 'symbols', type: 'integer', description: 'how many of them touched', constraints: { required: true, minimum: 5 } },
      { name: 'with_2x', type: 'integer', description: 'how many of those symbols carried 2x', constraints: { required: true, minimum: 0 } },
      { name: 'with_4x', type: 'integer', description: 'how many of them carried 4x', constraints: { required: true, minimum: 0 } },
      { name: 'multiplier', type: 'integer', description: 'their values multiplied with each other, at most 256; 1 when there was none', constraints: { required: true, minimum: 1, maximum: 256 } },
      { name: 'won_x_bet', type: 'number', description: 'what the win was worth without a multiplier, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'paid_x_bet', type: 'number', description: 'what it paid, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
    ],
    // Two wins of one fall can be equal in every column, so the lines have no key of their own.
    primaryKey: null,
    fits: (rows, free, back) => rows.every(row => Number(row[3]) <= free && Number(row[7]) + Number(row[8]) <= Number(row[6]) && Math.min(256, 2 ** Number(row[7]) * 4 ** Number(row[8])) === Number(row[9]) && near(Number(row[10]) * Number(row[9]), Number(row[11]))) && near(addUp(rows, 11), back),
  },
  {
    file: 'free-spins-and-fish', method: 'big-fish', both: true, rounds: withFreeSpins, what: 'every free spin of both counts, with the fish and the fishermen on it, the spins that opened a bonus and the ordinary spins with the 1,000x fish',
    fields: [
      { name: 'count', type: 'string', description: 'which of the two counts of the slot the round belongs to: first (rounds.csv of the study) or repeat (repeat/rounds.csv)', constraints: { required: true, enum: ['first', 'repeat'] } },
      ...otherFields.slice(0, 3),
      { name: 'free_spin', type: 'integer', description: 'which free spin of the bonus, from 1; 0 for the spin that was paid for', constraints: { required: true, minimum: 0 } },
      { name: 'money_times', type: 'integer', description: 'what the level multiplied the fish with on that free spin; empty for the spin that was paid for', constraints: { enum: [1, 2, 3, 10] } },
      { name: 'fishermen', type: 'integer', description: 'how many fishermen stood on the screen', constraints: { required: true, minimum: 0 } },
      { name: 'fish', type: 'integer', description: 'how many fish stood on it', constraints: { required: true, minimum: 0 } },
      { name: 'big_fish', type: 'integer', description: 'how many of those were worth 1,000 times the bet', constraints: { required: true, minimum: 0 } },
      { name: 'fish_worth_x_bet', type: 'number', description: 'what all fish on the screen were worth together, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'money_paid_x_bet', type: 'number', description: 'what the fishermen collected, as a multiple of the bet: that worth, once for every fisherman, times money_times', constraints: { required: true, minimum: 0 } },
      { name: 'paid_x_bet', type: 'number', description: 'what the spin paid, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'help', type: 'string', description: 'what changed the screen before it paid; empty when nothing did', constraints: { enum: ['hook', 'dynamite', 'bazooka'] } },
    ],
    primaryKey: ['count', 'mode', 'session', 'round', 'free_spin'],
    // An ordinary spin has a line only when the 1,000x fish was on it. A bonus that reached the top prize shows more than it paid.
    also: rows => rows.length === 1 && Number(rows[0][7]) > 0,
    fits: (rows, free, back, top) => rows.length === free + 1 && rows.every((row, at) => Number(row[3]) === at && (at === 0) === (row[4] === '') && Number(row[7]) <= Number(row[6]) && near(at === 0 ? 0 : Number(row[8]) * Number(row[5]) * Number(row[4]), Number(row[9])) && Number(row[9]) <= Number(row[10]) + 1e-6) && (near(addUp(rows, 10), back) || (near(back, top) && addUp(rows, 10) > top && addUp(rows.slice(0, -1), 10) < top)),
  },
  {
    file: 'spins-and-people', method: 'turned', rounds: everyRound, what: 'every spin and every free spin, with the height of its reels, the werewolves and the people who turned',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'free_spin', type: 'integer', description: 'which free spin of the bonus, from 1; 0 for the spin that was paid for', constraints: { required: true, minimum: 0 } },
      { name: 'kind', type: 'string', description: 'the kind of spin the game named: plain, super or guaranteed; empty on free spins', constraints: { enum: ['plain', 'super', 'guaranteed'] } },
      { name: 'reels', type: 'string', description: 'how many symbols stood on each of the six reels, joined with a hyphen', constraints: { required: true } },
      { name: 'ways', type: 'integer', description: 'those six multiplied with each other', constraints: { required: true, minimum: 1, maximum: 46656 } },
      { name: 'bonus_symbols', type: 'integer', description: 'how many bonus symbols stood on the screen', constraints: { required: true, minimum: 0 } },
      { name: 'werewolves', type: 'integer', description: 'how many werewolves stood on it', constraints: { required: true, minimum: 0 } },
      { name: 'lives_taken', type: 'integer', description: 'how many lives the attacking werewolves took from the four people beside the reels; empty for the spin that was paid for', constraints: { minimum: 0 } },
      { name: 'turned_before', type: 'integer', description: 'how many of the four had turned before this free spin; empty for the spin that was paid for', constraints: { minimum: 0, maximum: 4 } },
      { name: 'turned_now', type: 'integer', description: 'how many turned on it; empty for the spin that was paid for', constraints: { minimum: 0, maximum: 4 } },
      { name: 'free_spins_added', type: 'integer', description: 'how many free spins this spin gave', constraints: { required: true, minimum: 0 } },
      { name: 'paid_x_bet', type: 'number', description: 'what the spin paid itself, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
    ],
    primaryKey: ['mode', 'session', 'round', 'free_spin'],
    fits: (rows, free, back) => rows.length === free + 1 && rows.every((row, at) => Number(row[3]) === at && (at === 0) === (row[4] !== '') && row[5].split('-').length === 6 && row[5].split('-').reduce((product, one) => product * Number(one), 1) === Number(row[6]) && [9, 10, 11].every(cell => (row[cell] === '') === (at === 0)) && (at === 0 || Number(row[10]) === addUp(rows.slice(1, at), 11))) && addUp(rows, 11) <= 4 && addUp(rows, 12) === free && near(addUp(rows, 13), back),
  },
  {
    file: 'free-spins-and-screens', method: 'four-screens', rounds: withFreeSpins, what: 'every free spin, with the screens that were open and what each of them paid',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'free_spin', type: 'integer', description: 'which free spin of the bonus, from 1; 0 for the spin that opened it', constraints: { required: true, minimum: 0 } },
      { name: 'screens_before', type: 'integer', description: 'how many screens were open before it, the ones that played along; 0 for the spin that opened the bonus', constraints: { required: true, minimum: 0, maximum: 4 } },
      { name: 'screens_after', type: 'integer', description: 'how many were open after it', constraints: { required: true, minimum: 1, maximum: 4 } },
      { name: 'collected', type: 'integer', description: 'how many symbols it collected for the next screen; three of them open one', constraints: { required: true, minimum: 0 } },
      { name: 'free_spins_added', type: 'integer', description: 'how many free spins it gave', constraints: { required: true, minimum: 0 } },
      { name: 'opening_spin_paid_x_bet', type: 'number', description: 'what the spin that opened the bonus paid itself, as a multiple of the bet; empty on free spins', constraints: { minimum: 0 } },
      ...[1, 2, 3, 4].map(n => ({ name: `screen_${n}_paid_x_bet`, type: 'number', description: `what screen ${n} paid, as a multiple of the bet: 0 on the free spin that opened it, empty while it was closed`, constraints: { minimum: 0 } })),
      ...[2, 3, 4].map(n => ({ name: `stood_on_new_${n}_x_bet`, type: 'number', description: `what the lines on screen ${n} would have been worth on the free spin that opened it, as a multiple of the bet; the game paid none of it. Empty on every other free spin`, constraints: { minimum: 0 } })),
    ],
    primaryKey: ['mode', 'session', 'round', 'free_spin'],
    // Three collected symbols open the next screen, and a new screen pays nothing on the free spin that opens it.
    fits: (rows, free, back) => rows.length === free + 1 && rows.every((row, at) => {
      const before = Number(row[4]), after = Number(row[5]), opened = n => at > 0 && before < n && n <= after;
      return Number(row[3]) === at && before === (at ? Number(rows[at - 1][5]) : 0) && after === Math.min(4, 1 + Math.floor(addUp(rows.slice(0, at + 1), 6) / 3)) && (row[8] !== '') === (at === 0)
        && [1, 2, 3, 4].every(n => (row[8 + n] !== '') === (at > 0 && n <= after) && (!opened(n) || Number(row[8 + n]) === 0)) && [2, 3, 4].every(n => (row[11 + n] !== '') === opened(n));
    }) && near([8, 9, 10, 11, 12].reduce((sum, cell) => sum + addUp(rows, cell), 0), back),
  },
  {
    file: 'wins-and-wilds', method: 'wild-products', rounds: round => round.back > 0, what: 'every kind of win, on spins and free spins, with the wilds in it and their multipliers',
    fields: [
      ...otherFields.slice(0, 3),
      { name: 'free_spin', type: 'integer', description: 'which free spin of the bonus, from 1; 0 for the spin that was paid for', constraints: { required: true, minimum: 0 } },
      { name: 'symbol', type: 'string', description: 'the winning symbol', constraints: { required: true } },
      { name: 'symbols', type: 'integer', description: 'on how many reels in a row it stood, from the first one on', constraints: { required: true, minimum: 2, maximum: 6 } },
      { name: 'wilds', type: 'integer', description: 'how many wilds stood in the win, each on a reel of its own', constraints: { required: true, minimum: 0, maximum: 5 } },
      { name: 'multipliers', type: 'string', description: 'what those wilds carried on a free spin, from low to high, with a space between them; empty without a wild and on a spin that was paid for, where a wild multiplies nothing' },
      { name: 'product', type: 'integer', description: 'those multipliers multiplied with each other; 1 when there was none', constraints: { required: true, minimum: 1 } },
      { name: 'ways', type: 'integer', description: 'how many wins of exactly this kind the spin held', constraints: { required: true, minimum: 1 } },
      { name: 'won_x_bet', type: 'number', description: 'what one of them is worth in the pay table, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
      { name: 'paid_x_bet', type: 'number', description: 'what all of them paid together, as a multiple of the bet', constraints: { required: true, minimum: 0 } },
    ],
    primaryKey: ['mode', 'session', 'round', 'free_spin', 'symbol', 'symbols', 'wilds', 'multipliers'],
    // Every win of the round is here, so the lines add up to what the round paid.
    fits: (rows, free, back) => rows.every(row => { const own = row[7] ? row[7].split(' ').map(Number) : []; return Number(row[3]) <= free && own.length === (row[3] === '0' ? 0 : Number(row[6])) && own.reduce((product, one) => product * one, 1) === Number(row[8]) && near(Number(row[10]) * Number(row[8]) * Number(row[9]), Number(row[11])); }) && near(addUp(rows, 11), back),
  },
];

// What the spins around a marked spin did, beside any spin on the same slot. A bonus is a round with free spins. A spin counts once, also when
// it lies near two marks, and a session is never joined to the next one. Before a bonus (step -1) the bonus rounds stay out, and a spin takes
// part only when that many spins follow it in its session. In whole micro-credits.
const micro = value => Math.round(value * 1e6);
const bonus = row => row.free > 0, paid = row => row.paid > 0, atLeast = times => row => micro(row.paid) >= times * micro(row.cost), bigBonus = row => bonus(row) && atLeast(100)(row);
const besideIn = rows => {
  const sessions = [...Map.groupBy(rows, row => row.session).values()];
  return (mark, step, places, did) => {
    const near = [0, 0], any = [0, 0];
    for (const own of sessions) {
      const looked = new Set();
      own.forEach((row, at) => { if (mark(row)) for (let k = 1; k <= places; k += 1) looked.add(at + step * k); });
      own.forEach((row, at) => {
        if (step < 0 && (bonus(row) || at + places >= own.length)) return;
        for (const cell of looked.has(at) ? [near, any] : [any]) { cell[0] += 1; cell[1] += did(row); }
      });
    }
    const [n, hits] = near, rate = any[1] / any[0], gap = hits / n - rate, half = 1.96 * Math.sqrt(rate * (1 - rate) / n);
    return [n, hits, ...[hits / n, rate, gap - half, gap + half].map(value => 100 * value)];
  };
};
// The rows of signs-before-a-bonus/results.csv for one slot, counted from its standard spins: the spins before a bonus and after a win of 50
// bets or more.
const signsOf = rows => {
  const beside = besideIn(rows);
  return Object.fromEntries([
    ...[10, 25, 50].flatMap(places => [
      [`${places} spins before a bonus: paid something`, beside(bonus, -1, places, paid)],
      [`${places} spins before a bonus: paid 5x or more`, beside(bonus, -1, places, atLeast(5))],
      [`${places} spins before a bonus of 100x or more: paid something`, beside(bigBonus, -1, places, paid)],
    ]),
    ['100 spins after a win of 50x or more: paid something', beside(atLeast(50), 1, 100, paid)],
    ['100 spins after a win of 50x or more: started a bonus', beside(atLeast(50), 1, 100, bonus)],
  ]);
};
// The rows of after-a-bonus/results.csv for one slot and one way of spinning: how many spins were looked at, how many did it, and both shares.
// The last comparison is about runs of 100 spins: one from every bonus with 100 spins after it in its session that lies in no run before it,
// beside every run of 100 that can be cut from the sessions.
const afterOf = rows => {
  const beside = besideIn(rows), smallBonus = row => bonus(row) && !atLeast(20)(row), runs = [0, 0], any = [0, 0];
  for (const own of Map.groupBy(rows, row => row.session).values()) {
    const sums = [0];
    for (const row of own) sums.push(sums.at(-1) + micro(row.paid) - micro(row.cost));
    for (let at = 0; at + 100 <= own.length; at += 1) { any[0] += 1; any[1] += sums[at + 100] > sums[at]; }
    for (let at = 0; at + 100 < own.length; at += 1) if (bonus(own[at])) { runs[0] += 1; runs[1] += sums[at + 101] > sums[at + 1]; at += 100; }
  }
  return Object.fromEntries([
    ...[20, 50, 100].flatMap(places => [['paid something', paid], ['paid 5x or more', atLeast(5)], ['started the next bonus', bonus]].map(([words, did]) => [`${places} spins after a bonus: ${words}`, beside(bonus, 1, places, did)])),
    ...[['of 100x or more', bigBonus], ['under 20x', smallBonus]].flatMap(([size, mark]) => [['paid something', paid], ['started the next bonus', bonus]].map(([words, did]) => [`100 spins after a bonus ${size}: ${words}`, beside(mark, 1, 100, did)])),
    ['the next 100 spins together: ended ahead', [...runs, 100 * runs[1] / runs[0], 100 * any[1] / any[0]]],
  ].map(([name, counted]) => [name, counted.slice(0, 4)]));
};

// One row of when-to-stop/results.csv, counted from the rounds: evenings of 500 standard spins in a row inside one session, cut from its first
// spin on, with the balance in bets. The sums are whole micro-credits, so a balance of exactly 50 bets counts as 50.
const eveningsOf = rows => {
  const bet = micro(rows[0].cost), evenings = [];
  for (const own of Map.groupBy(rows, row => row.session).values()) for (let at = 0; at + 500 <= own.length; at += 500) {
    let sum = 0;
    evenings.push(own.slice(at, at + 500).map(row => (sum += micro(row.paid) - micro(row.cost)) / bet));
  }
  const count = test => evenings.filter(test).length, percent = test => 100 * count(test) / evenings.length;
  const top = run => Math.max(0, ...run), up = run => top(run) >= 50;
  const down = bets => count(run => run.some(x => x <= -bets)), back = bets => count(run => { const at = run.findIndex(x => x <= -bets); return at >= 0 && run.slice(at + 1).some(x => x >= 0); });
  return [evenings.length, ...[10, 25, 50, 100].map(bets => percent(run => top(run) >= bets)), percent(run => run.at(-1) > 0), quantile(evenings.map(top).sort((a, b) => a - b), 0.5),
    count(up), count(run => up(run) && run.at(-1) >= 50), count(run => up(run) && run.at(-1) > 0 && run.at(-1) < 50), count(run => up(run) && run.at(-1) <= 0), down(50), back(50), down(100), back(100)];
};

// Paid rounds that are on file and not among the rows, for the line on the cards: those whose end was never seen (open rounds) and those
// played after a session had its registered number of spins, and those of a session that was left out in full because it was played at another
// stake than the registered one. The manifest lists them; the oldest one has no such list, and its text names
// one bonus buy. The cards say that the study pages name them, so a study without a word about its own stops the build, and so does a
// finished round left out for any other reason.
const inTextOnly = { 'gates-of-olympus-1000-standard-v-ante': { unseen: 1, words: 'One bonus buy is excluded.' } };
const outsideOf = (slug, manifest, readme) => {
  const list = manifest.roundsOutsideTheCount, text = inTextOnly[slug];
  if (!list && !(text && readme.includes(text.words))) throw new Error(`${slug}: manifest.json has no roundsOutsideTheCount and inTextOnly does not know the study`);
  const unseen = list ? list.openRounds.length : text.unseen, late = list?.settledNotAccepted ?? [];
  const sessions = (list?.sessionsExcludedInFull ?? []).filter(session => session.settledRounds), perRound = session => Number(session.stakeCredits) / session.settledRounds;
  const otherStake = sessions.filter(session => session.mode === 'standard' && !session.openRound && perRound(session) !== Number(manifest.cohorts.baseStake) && /\bleft (?:it )?out (?:in full|for the stake)\b/.test(readme) && readme.includes(`at a stake of ${perRound(session).toFixed(2)} instead of ${Number(manifest.cohorts.baseStake).toFixed(2)}`)).reduce((sum, session) => sum + session.settledRounds, 0);
  if (late.some(round => round.kind !== 'overrun') || sessions.reduce((sum, session) => sum + session.settledRounds, 0) !== otherStake) throw new Error(`${slug}: finished rounds are left out for a reason the cards do not name`);
  if (unseen + late.length && !/not among the [\d,]+|never finished/.test(readme)) throw new Error(`${slug}: README.md does not name the ${unseen + late.length} rounds outside the count`);
  return { unseen, late: late.length, otherStake };
};
// One count: the rounds in a folder with their manifest and analysis. A slot that was counted twice has the second count in the folder repeat/ of
// its study, registered on its own before its first round. It has its own rows in summary.csv, under <study>/repeat, and counts in the total of all
// rounds. The two are never added up or averaged, and every table with one row per slot rests on the first count (since 1.13.0).
const readCount = (slug, dir, readme) => {
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const analysis = JSON.parse(fs.readFileSync(path.join(dir, 'analysis.json'), 'utf8'));
  const csv = fs.readFileSync(path.join(dir, 'rounds.csv'));
  const sha = crypto.createHash('sha256').update(csv).digest('hex');
  if (manifest.files?.['rounds.csv']?.sha256 && manifest.files['rounds.csv'].sha256 !== sha) throw new Error(`${slug}: rounds.csv digest differs from manifest.json`);
  const [, game, studio] = readme.match(/^\*\*(.+?)\*\* by (.+?):/m);
  const title = readme.split('\n')[0].replace(/^# /, '');
  const published = readme.match(/SlotAudit, (\d{4}-\d{2}-\d{2})\./)[1];
  const lines = csv.toString('utf8').trim().split(/\r?\n/);
  const header = lines[0].split(',');
  const col = name => header.indexOf(name);
  const byMode = new Map();
  for (const line of lines.slice(1)) {
    const cells = line.split(',');
    const mode = cells[col('mode')];
    if (!byMode.has(mode)) byMode.set(mode, []);
    byMode.get(mode).push({ cost: Number(cells[col('debit_credits')]), paid: Number(cells[col('return_credits')]), free: Number(cells[col('free_spin_steps')]), session: cells[col('session')], round: cells[col('round')] });
  }
  const base = Number(manifest.cohorts.baseStake);
  const modes = [...byMode].map(([mode, rows]) => {
    if (!allModes.includes(mode)) throw new Error(`${slug}: mode ${mode} is new; add it to allModes and describe it in DATA-DICTIONARY.md, the cards, python/ and slotauditr`);
    const a = analysis.modes[mode];
    const isBuy = rows[0].cost >= 10 * base;
    let middle100 = null;
    if (!isBuy) {
      const out = [];
      for (let start = 0; start + 100 <= rows.length; start += 100) {
        let cost = 0, paid = 0;
        for (let i = start; i < start + 100; i += 1) { cost += rows[i].cost; paid += rows[i].paid; }
        out.push(100 * paid / cost);
      }
      middle100 = quantile(out.sort((x, y) => x - y), 0.5);
    }
    return {
      mode, label: modeName[mode] ?? mode, kind: isBuy ? 'buy' : 'spin', rounds: rows.length, paying: rows.filter(r => r.paid > 0).length, ahead: rows.filter(r => r.paid > r.cost + 1e-9).length, atLeast: rows.filter(r => r.paid >= r.cost - 1e-9).length, sessions: new Set(rows.map(r => r.session)).size,
      costCredits: rows[0].cost, stated: statedRtp(slug, manifest, mode),
      observedRtp: a.observedReturnPercent, ci95: a.returnPercentInterval95, middle100, signs: mode === 'standard' ? signsOf(rows) : null, after: !isBuy && rows.some(bonus) ? afterOf(rows) : null, evenings: mode === 'standard' ? eveningsOf(rows) : null,
    };
  });
  const every = lines.slice(1).map(line => line.split(',')).map(cells => ({ key: ['mode', 'session', 'round'].map(name => cells[col(name)]).join(), free: Number(cells[col('free_spin_steps')]), back: Number(cells[col('return_credits')]) / base }));
  let other = null;
  if (fs.existsSync(path.join(dir, 'other-bonuses.csv'))) {
    const bytes = fs.readFileSync(path.join(dir, 'other-bonuses.csv')), [head, ...rows] = bytes.toString('utf8').trim().split('\n');
    if (head !== otherFields.map(field => field.name).join(',')) throw new Error(`${slug}/other-bonuses.csv: unexpected header ${head}`);
    const paid = new Map(lines.slice(1).map(line => { const cells = line.split(','); return [['mode', 'session', 'round'].map(name => cells[col(name)]).join(), Number(cells[col('return_credits')])]; }));
    for (const row of rows) { const cells = row.split(','), back = paid.get(cells.slice(0, 3).join()); if (back == null || Math.abs(back / base - Number(cells.at(-1))) > 1e-9) throw new Error(`${slug}/other-bonuses.csv: "${row}" is not a counted round with that return`); }
    other = { rows: rows.length, started: rows.map(row => row.split(',')).filter(cells => cells[0] === 'standard').map(cells => `${cells[1]},${cells[2]}`), bytes: bytes.length, sha: crypto.createHash('sha256').update(bytes).digest('hex') };
  }
  let feedings = null;
  if (fs.existsSync(path.join(dir, 'fishermen.csv'))) {
    const bytes = fs.readFileSync(path.join(dir, 'fishermen.csv')), [head, ...rows] = bytes.toString('utf8').trim().split('\n');
    if (head !== feedingFields.map(field => field.name).join(',')) throw new Error(`${slug}/fishermen.csv: unexpected header ${head}`);
    const freeSpins = new Map(lines.slice(1).map(line => { const cells = line.split(','); return [['mode', 'session', 'round'].map(name => cells[col(name)]).join(), Number(cells[col('free_spin_steps')])]; })), fed = new Map();
    // Free spins on such a spin come from him or from three scatters, and his count starts again after his own start only.
    for (const row of rows) {
      const [mode, session, round, man, earlier, his, scatters] = row.split(','), steps = freeSpins.get([mode, session, round].join()), key = [mode, session, man].join(), three = Number(scatters) >= 3;
      if (steps == null || (steps > 0) !== (his === '1' || three) || (his === '1' && three) || Number(earlier) !== (fed.get(key) ?? 0)) throw new Error(`${slug}/fishermen.csv: "${row}" does not fit rounds.csv or the feedings before it`);
      fed.set(key, his === '1' ? 0 : Number(earlier) + 1);
    }
    feedings = { rows: rows.length, bytes: bytes.length, sha: crypto.createHash('sha256').update(bytes).digest('hex') };
  }
  let growth = null;
  if (fs.existsSync(path.join(dir, 'expanding-symbols.csv'))) {
    const bytes = fs.readFileSync(path.join(dir, 'expanding-symbols.csv')), [head, ...rows] = bytes.toString('utf8').trim().split('\n');
    if (head !== growthFields.map(field => field.name).join(',')) throw new Error(`${slug}/expanding-symbols.csv: unexpected header ${head}`);
    // Every round with free spins has its line and no other round has one, in the order of rounds.csv, with the same free spins and the same return.
    const counted = lines.slice(1).map(line => line.split(',')).filter(cells => Number(cells[col('free_spin_steps')]) > 0);
    if (rows.length !== counted.length) throw new Error(`${slug}/expanding-symbols.csv: ${rows.length} rows for ${counted.length} rounds with free spins`);
    rows.forEach((row, at) => {
      const [mode, session, round, , spins, grew, full, fromSpins, whole] = row.split(','), cells = counted[at];
      if (['mode', 'session', 'round'].map(name => cells[col(name)]).join() !== [mode, session, round].join() || cells[col('free_spin_steps')] !== spins || Math.abs(Number(cells[col('return_credits')]) / base - Number(whole)) > 1e-9 || Number(full) > Number(grew) || Number(grew) > Number(spins) || Number(fromSpins) > Number(whole)) throw new Error(`${slug}/expanding-symbols.csv: "${row}" does not fit rounds.csv`);
    });
    growth = { rows: rows.length, bought: rows.filter(row => !row.startsWith('standard,')).length, bytes: bytes.length, sha: crypto.createHash('sha256').update(bytes).digest('hex') };
  }
  return { slug, slot: manifest.gameSlug, base, maximum: manifest.roundsOutsideTheCount?.maximumWinMultiplier, bought: new Map([...byMode].filter(([, rows]) => rows[0].cost >= 10 * base)), bonuses: new Map([...byMode].map(([mode, rows]) => [mode, rows.filter(bonus)])), title, game, studio, published, other, feedings, growth, every, digest: manifest.sourceEvidenceSha256, url: `${site}/studies/${slug.split('/')[0]}`, rounds: lines.length - 1, bytes: csv.length, sha, modes, standard: byMode.get('standard') ?? [], outside: outsideOf(slug, manifest, readme), noMaximum: manifest.roundsOutsideTheCount?.maximumWinMultiplier === null, providerGameId: manifest.measurement.providerGameId };
};
const besideRounds = (slug, dir, first, repeat) => beside.filter(kind => fs.existsSync(path.join(dir, `${kind.file}.csv`))).map(kind => {
  const bytes = fs.readFileSync(path.join(dir, `${kind.file}.csv`)), [head, ...rows] = bytes.toString('utf8').trim().split('\n'), where = `${slug}/${kind.file}.csv`;
  if (head !== kind.fields.map(field => field.name).join(',')) throw new Error(`${where}: unexpected header ${head}`);
  if (kind.both && !repeat) throw new Error(`${where}: the file is about two counts and the study has one`);
  const cells = rows.map(row => row.split(',')), noWilds = kind.file === 'ways-and-wins' && cells.every(row => row[6] === '');
  for (const [name, count] of kind.both ? [['first', first], ['repeat', repeat]] : [['', first]]) {
    const lines = kind.both ? cells.filter(row => row[0] === name).map(row => row.slice(1)) : cells, own = Map.groupBy(lines, row => row.slice(0, 3).join()), top = Number(count.maximum);
    let used = 0;
    for (const round of count.every) {
      const its = own.get(round.key);
      if (!its) { if (kind.rounds(round)) throw new Error(`${where}: no line for ${name} ${round.key}`); continue; }
      used += 1;
      if (!(kind.rounds(round) || kind.also?.(its)) || !kind.fits(its, round.free, round.back, top, noWilds)) throw new Error(`${where}: the lines of ${name} ${round.key} do not fit rounds.csv`);
    }
    if (used !== own.size) throw new Error(`${where}: lines for ${own.size - used} rounds that are not in rounds.csv`);
  }
  // A slot with a wheel has the questions about its ways in the METHOD.md of the wheel.
  const method = kind.file === 'ways-and-wins' && fs.existsSync(path.join(dir, 'wheel.csv')) ? 'wheel' : kind.method ?? kind.file;
  return { ...kind, method, rows: rows.length, bytes: bytes.length, sha: crypto.createHash('sha256').update(bytes).digest('hex') };
});
const studies = fs.readdirSync(path.join(root, 'studies')).sort().map(slug => {
  const dir = path.join(root, 'studies', slug), readme = fs.readFileSync(path.join(dir, 'README.md'), 'utf8'), first = readCount(slug, dir, readme), at = path.join(dir, 'repeat');
  const repeat = fs.existsSync(at) ? readCount(`${slug}/repeat`, at, readme) : null;
  if (repeat && (repeat.slot !== first.slot || repeat.base !== first.base || repeat.digest === first.digest || !readme.includes('`repeat/`'))) throw new Error(`${slug}/repeat: not a second count of the same slot at the same bet, or README.md does not name it`);
  if (repeat) repeat.title = `${first.title}: the second count`;
  return { ...first, repeat, extra: besideRounds(slug, dir, first, repeat) };
});
// Every count, the repeats too: for what is summed over all rounds and for the list of files. What has one row per slot reads `studies`.
const counts = studies.flatMap(s => s.repeat ? [s, s.repeat] : [s]), twice = studies.filter(s => s.repeat);

const total = counts.reduce((sum, s) => sum + s.rounds, 0);
const casinoPath = path.join(root, 'casinos', 'stated-rtp.csv');
const hasCasinos = fs.existsSync(casinoPath);
const casinoBytes = hasCasinos ? fs.readFileSync(casinoPath) : null;
const casinoHeader = hasCasinos ? casinoBytes.toString('utf8').split('\n', 1)[0].trim().split(',') : [];
const casinoRows = hasCasinos ? casinoBytes.toString('utf8').trim().split('\n').length - 1 : 0;
const casinoTypes = { read_on: 'date', studio_top_rtp: 'number', stated_rtp: 'number', difference_points: 'number', cost_per_100_credits: 'number', compared: 'boolean', below_top: 'boolean', stated_is_a_listed_version: 'boolean' };
const fmt = n => n.toLocaleString('en-US');
const word = n => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n] ?? String(n);
// The rounds DATA-DICTIONARY.md names as showing one free spin too many, held against the files, and the sentence README.md, Zenodo and
// the mirror cards say about them. The paragraph has to go once the files are put right.
const [tooMany, howMany] = fs.readFileSync(path.join(root, 'DATA-DICTIONARY.md'), 'utf8').match(/\*\*(\w+) rounds show one free spin too many\.\*\*[^\n]*/);
const named = studies.map(s => ({ s, rounds: [...(tooMany.split(`${s.game} (`)[1] ?? '').split(')')[0].matchAll(/(\d+)\/(\d+): (\d+), should be (\d+)/g)].map(([, session, round, given, right]) => ({ session, round, given, right })) })).filter(own => own.rounds.length);
const wrongRounds = word(named.flatMap(own => own.rounds).length);
if (wrongRounds !== howMany.toLowerCase()) throw new Error(`DATA-DICTIONARY.md: ${howMany} rounds with one free spin too many, but ${wrongRounds} of them can be read`);
for (const { s, rounds } of named) for (const { session, round, given, right } of rounds) {
  const start = `super_bonus_buy,${session},${round},`, line = fs.readFileSync(path.join(root, 'studies', s.slug, 'rounds.csv'), 'utf8').split(/\r?\n/).find(own => own.startsWith(start));
  if (Number(line?.split(',')[5]) !== Number(given) || given - right !== 1) throw new Error(`DATA-DICTIONARY.md names ${start} of ${s.game} with ${given} free spins; the file says ${line}`);
}
const placesOf = own => `session/round ${andList(own.rounds.map(at => `${at.session}/${at.round}`))}`;
const oneTooMany = `in ${wrongRounds} super bonus buys that reached the top prize, \`free_spin_steps\` is one too high: ${andList(named.map(own => `${word(own.rounds.length)} on ${own.s.game} (${placesOf(own)})`))}. What those rounds cost and paid is right. Source: ${site}/corrections`;
const knownIssue = `Known issue: ${oneTooMany}`;
// time-of-day/hours.csv is the file of a guide on slotaudit.com, byte for byte. Its slots are matched to the studies here by
// their totals (standard spins, spins that paid, return), so a study that changes without its hours stops the build.
const hoursPath = path.join(root, 'time-of-day', 'hours.csv');
const hoursGuide = `${site}/guides/do-slots-pay-more-at-night`;
const hoursBytes = fs.existsSync(hoursPath) ? fs.readFileSync(hoursPath) : null;
const hourSlots = Object.values((hoursBytes?.toString('utf8').trim().split('\n').slice(1) ?? []).reduce((slots, line) => {
  const [slot, , spins, paid, back] = line.split(',');
  const own = slots[slot] ??= { slot, hours: 0, spins: 0, paid: 0, returned: 0 };
  own.hours += 1; own.spins += Number(spins); own.paid += Number(paid); own.returned += Number(spins) * Number(back);
  return slots;
}, {})).map(own => {
  const same = studies.filter(s => s.modes.some(m => m.mode === 'standard' && m.rounds === own.spins && m.paying === own.paid && Math.abs(m.observedRtp - own.returned / own.spins) < 0.001));
  if (same.length !== 1) throw new Error(`time-of-day/hours.csv: the hours of ${own.slot} add up to the standard spins of ${same.length} studies; take the file from the guide again`);
  return { ...own, study: same[0] };
});
const hourSpins = hourSlots.reduce((sum, own) => sum + own.spins, 0);
// Played on another computer, so their clock times are not in the logs; every other study without hours came out after the guide.
const hoursElsewhere = ['gates-of-olympus-1000-standard-v-ante', 'sugar-rush-1000-spins-v-two-bonus-buys'];
const hoursLater = studies.filter(s => !hoursElsewhere.includes(s.slug) && !hourSlots.some(own => own.study === s)).map(s => s.game).sort((a, b) => a.localeCompare(b));
// The other tables that come from a guide on slotaudit.com, byte for byte as published there. What rests on the counted rounds is held
// against the studies here, so a study that changes without its table stops the build. A table of another page gives the path of that page.
const cellsOf = line => [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^",]*))/g)].map(cell => (cell[1] ?? cell[2]).replaceAll('""', '"'));
const guideTable = table => {
  const at = path.join(root, table.path);
  if (!fs.existsSync(at)) return null;
  const bytes = fs.readFileSync(at), [head, ...lines] = (at.endsWith('.gz') ? zlib.gunzipSync(bytes) : bytes).toString('utf8').trim().split('\n'), names = table.fields.map(field => field.name);
  if (head !== names.join(',')) throw new Error(`${table.path}: unexpected header ${head}`);
  return { ...table, guide: new URL(table.guide, `${site}/guides/`).href, bytes: bytes.length, sha: crypto.createHash('sha256').update(bytes).digest('hex'), rows: lines.map(line => Object.fromEntries(cellsOf(line).map((cell, i) => [names[i], cell]))) };
};
const slotField = { name: 'slot', type: 'string', description: 'the slot, as in its address https://slotaudit.com/games/<slot>', constraints: { required: true } };
const figure = (name, description, constraints = { minimum: 0 }) => ({ name, type: 'number', description, constraints: { required: true, ...constraints } });
const share = { minimum: 0, maximum: 100 };

const sameSlot = guideTable({
  name: 'same-slot-other-name', path: 'same-slot/groups.csv', guide: 'same-slot-different-name',
  title: 'Slots that open with the same settings and carry the same stated figures, under different names',
  about: rows => `One row per slot: ${rows.length} slots in ${new Set(rows.map(row => row.group)).size} groups. It says what is equal; a count of one slot is never the result of another.`,
  fields: [
    { name: 'group', type: 'integer', description: 'number of the group: the rows with the same number belong together', constraints: { required: true, minimum: 1 } },
    { name: 'studio', type: 'string', description: 'the studio of the slots; every group is within one studio', constraints: { required: true } },
    slotField,
    { name: 'rtp', type: 'number', description: 'the RTP stated for the slot, in percent, as on its page; empty where the page gives a list of versions instead' },
    { name: 'max_win', type: 'integer', description: 'the maximum win stated for the slot, as a multiple of the bet, as on its page; empty where none is stated' },
    { name: 'volatility_word', type: 'string', description: "the studio's word for its volatility: the one on the game's rules screen where that was read, else the one on its page; empty where there is none" },
    { name: 'same_stated_odds', type: 'string', description: "yes where Pragmatic Play's own odds of winning agree within the group too; empty where fewer than two of its slots are in the list of those odds", constraints: { enum: ['yes'] } },
  ],
  primaryKey: ['slot'],
});
const sameGroups = [...(sameSlot?.rows ?? []).reduce((groups, row) => groups.set(row.group, [...(groups.get(row.group) ?? []), row]), new Map()).values()];
for (const group of sameGroups) {
  const rtps = group.map(row => row.rtp).filter(Boolean).map(Number);
  if (group.length < 2 || new Set(group.map(row => row.studio)).size > 1 || Math.max(...rtps) - Math.min(...rtps) > 0.0301) throw new Error(`same-slot/groups.csv: group ${group[0].group} is not two or more slots of one studio with one stated RTP`);
}
// Which groups show two maximums, and why, is written by hand: the sentence must count as many as the file holds.
const twoMaximums = sameGroups.filter(group => new Set(group.map(row => row.max_win).filter(Boolean)).size > 1);
const saidMaximums = [/\nNo group shows two maximums/, /\nOne group shows two maximums/, /\nTwo groups show two maximums/][twoMaximums.length];
if (sameSlot && !saidMaximums?.test(fs.readFileSync(path.join(root, 'DATA-DICTIONARY.md'), 'utf8'))) throw new Error(`DATA-DICTIONARY.md: its sentence on two maximums does not fit same-slot/groups.csv, where they stand in ${twoMaximums.length} groups (${twoMaximums.map(group => group.map(row => row.slot).join(' and ')).join('; ')})`);

const volatilityWord = guideTable({
  name: 'volatility-word-and-counts', path: 'volatility-label/results.csv', guide: 'can-you-trust-slot-volatility',
  title: "The volatility word on a slot's own rules screen beside what its counted standard spins did",
  about: rows => `One row per slot: ${rows.length} slots, ${fmt(rows.reduce((sum, row) => sum + Number(row.standard_spins), 0))} standard spins of the studies in this package.`,
  fields: [
    slotField,
    { name: 'word_on_rules_screen', type: 'string', description: 'the word on the rules screen of the official demo', constraints: { required: true, enum: ['low', 'medium', 'high'] } },
    { name: 'standard_spins', type: 'integer', description: 'paid standard spins counted', constraints: { required: true, minimum: 100 } },
    { name: 'stretches_of_100', type: 'integer', description: 'stretches of 100 spins, cut in the order they were played', constraints: { required: true, minimum: 1 } },
    figure('return_1_in_10_below', '1 in 10 stretches gave back less than this, in percent of the stake'),
    figure('return_middle', 'what the middle stretch gave back, in percent of the stake'),
    figure('return_1_in_10_above', '1 in 10 stretches gave back more than this, in percent of the stake'),
    figure('range', 'return_1_in_10_above minus return_1_in_10_below, in percentage points: how far 100 spins swing'),
    figure('range_low_95', 'lower end of the 95% range of range, in percentage points'),
    figure('range_high_95', 'upper end of the 95% range of range, in percentage points'),
    figure('stretches_back_under_half_percent', 'share of the stretches that gave back less than half of the stake, in percent', share),
    figure('stretches_ahead_percent', 'share of the stretches that gave back at least the stake, in percent', share),
    figure('money_from_wins_100x_percent', 'share of all the money paid back that came from spins of 100 times the bet or more, in percent', share),
    figure('spins_that_paid_percent', 'share of the spins that paid anything, in percent', share),
    figure('wins_of_100x', 'spins that paid 100 times the bet or more, their bonus included'),
    figure('one_100x_win_in', 'one such win in this many spins'),
    figure('return_all_spins_percent', 'what all the spins together gave back, in percent of the stake'),
  ],
  primaryKey: ['slot'],
});
for (const row of volatilityWord?.rows ?? []) {
  const near = (counted, told) => Math.abs(counted - Number(told)) < 0.0051;
  const same = studies.filter(s => s.modes.some(m => m.mode === 'standard' && m.rounds === Number(row.standard_spins) && near(m.observedRtp, row.return_all_spins_percent) && near(m.middle100, row.return_middle) && near(100 * m.paying / m.rounds, row.spins_that_paid_percent)));
  if (same.length !== 1) throw new Error(`volatility-label/results.csv: the row of ${row.slot} fits the standard spins of ${same.length} studies; take the file from the guide again`);
}

const beforeBonus = guideTable({
  name: 'spins-before-a-bonus', path: 'signs-before-a-bonus/results.csv', guide: 'can-you-tell-when-a-slot-will-pay',
  title: 'What the spins before a bonus and after a big win did, beside any spin on the same slot',
  about: rows => `One row per slot and comparison: ${rows.length} rows, ${new Set(rows.map(row => row.slot)).size} slots, counted from the standard spins of the studies in this package.`,
  fields: [
    { name: 'comparison', type: 'string', description: 'which spins were looked at and what was asked of them; x is times the bet, and a bonus is a round with free spins', constraints: { required: true } },
    slotField,
    { name: 'spins_looked_at', type: 'integer', description: 'the spins in those places; a spin counts once, also when two bonuses follow it', constraints: { required: true, minimum: 1 } },
    { name: 'spins_that_did_it', type: 'integer', description: 'how many of them did what the comparison asks', constraints: { required: true, minimum: 0 } },
    figure('share_percent', 'spins_that_did_it out of spins_looked_at, in percent', share),
    figure('any_spin_percent', 'the same share over any spin of that slot, in percent', share),
    figure('difference_low_95', 'lower end of the 95% range of share_percent minus any_spin_percent, in percentage points', {}),
    figure('difference_high_95', 'upper end of that range, in percentage points', {}),
  ],
  primaryKey: ['comparison', 'slot'],
});
// The complementary error function for x of 0 and up, as in Numerical Recipes: off by less than 1.2e-7 of its value.
const erfc = x => { const t = 1 / (1 + x / 2); return t * Math.exp(-x * x + [0.17087277, -0.82215223, 1.48851587, -1.13520398, 0.27886807, -0.18628806, 0.09678418, 0.37409196, 1.00002368, -1.26551223].reduce((sum, c) => c + t * sum, 0)); };
const besideChance = { above: 0, below: 0 }, beforeSlots = Map.groupBy(beforeBonus?.rows ?? [], row => row.slot);
for (const [slot, rows] of beforeSlots) {
  const told = row => beforeBonus.fields.slice(2).map(field => Number(row[field.name]));
  const same = studies.filter(s => s.modes.some(m => m.signs && rows.length === Object.keys(m.signs).length && rows.every(row => m.signs[row.comparison]?.every((counted, i) => Math.abs(counted - told(row)[i]) < 0.000051))));
  if (same.length !== 1) throw new Error(`signs-before-a-bonus/results.csv: the rows of ${slot} fit the standard spins of ${same.length} studies; take the file from the guide again`);
  for (const row of rows) { besideChance.above += Number(row.difference_low_95) > 0; besideChance.below += Number(row.difference_high_95) < 0; }
}
const byLuck = Math.round(0.05 * (beforeBonus?.rows.length ?? 0));

const afterBonus = guideTable({
  name: 'spins-after-a-bonus', path: 'after-a-bonus/results.csv', guide: 'should-you-stop-after-a-bonus',
  title: 'What the spins after a bonus did, beside all spins on the same slot',
  about: rows => `One row per way of spinning, comparison and slot: ${rows.length} rows, ${new Set(rows.map(row => row.slot)).size} slots, counted from the standard and ante spins of the studies in this package.`,
  fields: [
    { name: 'mode', type: 'string', description: 'which way of spinning, as in rounds.csv of the study', constraints: { required: true, enum: ['standard', 'ante'] } },
    { name: 'comparison', type: 'string', description: 'which spins were looked at and what was asked of them; x is times what a spin costs, and a bonus is a round with free spins', constraints: { required: true } },
    slotField,
    { name: 'looked_at', type: 'integer', description: 'the spins in those places, each counted once; in the last comparison the runs of 100 spins', constraints: { required: true, minimum: 1 } },
    { name: 'did_it', type: 'integer', description: 'how many of them did what the comparison asks', constraints: { required: true, minimum: 0 } },
    figure('share_percent', 'did_it out of looked_at, in percent', share),
    figure('any_time_percent', 'the same share over all spins of that slot in that way of spinning, in percent; in the last comparison over every run of 100 spins inside a session', share),
  ],
  primaryKey: ['mode', 'comparison', 'slot'],
});
// One row of numbers per slot: held against its rounds, then the slots added up as the guide does it (never thrown on one heap: the
// differences and their variances are added). README.md and DATA-DICTIONARY.md say that no comparison differs by more than chance explains.
const afterRows = Map.groupBy(afterBonus?.rows ?? [], row => `${row.mode} ${row.slot}`), afterSums = new Map();
for (const [key, rows] of afterRows) {
  const told = row => afterBonus.fields.slice(3).map(field => Number(row[field.name]));
  const same = studies.filter(s => s.modes.some(m => m.after && m.mode === rows[0].mode && rows.length === Object.keys(m.after).length && rows.every(row => m.after[row.comparison]?.every((counted, i) => Math.abs(counted - told(row)[i]) < 0.000051))));
  if (same.length !== 1) throw new Error(`after-a-bonus/results.csv: the rows of ${key} fit the spins of ${same.length} studies; take the file from the guide again`);
  for (const row of rows) {
    const [n, hits, , any] = told(row), sum = afterSums.get(`${row.mode}: ${row.comparison}`) ?? [0, 0], rate = any / 100;
    afterSums.set(`${row.mode}: ${row.comparison}`, [sum[0] + hits - n * rate, sum[1] + n * rate * (1 - rate)]);
  }
}
const afterQuestions = new Set((afterBonus?.rows ?? []).map(row => row.comparison)).size, afterSlots = mode => new Set((afterBonus?.rows ?? []).filter(row => row.mode === mode).map(row => row.slot)).size;
for (const [name, [difference, variance]] of afterSums) if (erfc(Math.abs(difference) / Math.sqrt(2 * variance)) < 0.05 / afterQuestions) throw new Error(`after-a-bonus/results.csv: "${name}" differs by more than chance explains; reword what the tables say`);

const winStated = guideTable({
  name: 'odds-of-winning-stated', path: 'win-odds/stated.csv', guide: 'what-are-the-odds-of-winning-on-a-slot',
  title: "Pragmatic Play's own odds that a spin or a bought feature pays back more than it cost (stated by the studio, not measured)",
  about: rows => `One row per slot, way of playing and RTP version: ${fmt(rows.length)} rows for ${new Set(rows.map(row => row.slot)).size} slots. Stated by the studio, not measured.`,
  fields: [
    slotField,
    { name: 'option', type: 'string', description: "the way of playing, in the studio's words; Normal spin is a standard spin", constraints: { required: true } },
    { name: 'price_in_bets', type: 'number', description: "what one round costs, as a multiple of the normal bet; empty where the studio's line could not be matched for certain with a priced option of the slot", constraints: { minimum: 1 } },
    figure('rtp_version', 'the RTP version the odds belong to, in percent', share),
    figure('stated_one_in', 'one round in this many pays back more than it cost', { minimum: 1 }),
  ],
  primaryKey: ['slot', 'option', 'rtp_version'],
});
const winCounted = guideTable({
  name: 'odds-of-winning-counted', path: 'win-odds/counted.csv', guide: 'what-are-the-odds-of-winning-on-a-slot',
  title: "Pragmatic Play's stated odds of winning beside the counted rounds of the studies",
  about: rows => `One row per study and way of playing: ${rows.length} rows, ${new Set(rows.map(row => row.slot)).size} slots.`,
  fields: [
    slotField,
    { name: 'study', type: 'string', description: 'the study, as in its address https://slotaudit.com/studies/<study>', constraints: { required: true } },
    { name: 'mode', type: 'string', description: 'which way of playing, as in rounds.csv of the study', constraints: { required: true, enum: allModes } },
    { name: 'rounds', type: 'integer', description: 'paid rounds counted', constraints: { required: true, minimum: 1 } },
    { name: 'rounds_that_paid_something', type: 'integer', description: 'how many of them paid anything back, their bonus included', constraints: { required: true, minimum: 0 } },
    { name: 'rounds_that_paid_more_than_they_cost', type: 'integer', description: 'how many of them paid back more than they cost', constraints: { required: true, minimum: 1 } },
    figure('counted_one_in', 'rounds divided by the rounds that paid back more than they cost', { minimum: 1 }),
    figure('stated_one_in', "the studio's figure for the highest RTP version it names", { minimum: 1 }),
    figure('chance_of_a_gap_this_large', 'the chance of a gap at least this large when the stated odds are right (two-sided binomial test; the normal curve where 200 or more such rounds are expected)', { minimum: 0, maximum: 1 }),
  ],
  primaryKey: ['study', 'mode'],
});
// The two-sided binomial test of that guide: exact, or the normal curve where 200 or more such rounds are expected.
const logFactorial = [0];
const chanceOfGap = (hits, rounds, p) => {
  const expected = rounds * p;
  if (expected >= 200) {
    return erfc(Math.abs(hits - expected) / Math.sqrt(2 * expected * (1 - p)));
  }
  while (logFactorial.length <= rounds) logFactorial.push(logFactorial.at(-1) + Math.log(logFactorial.length));
  const log = k => logFactorial[rounds] - logFactorial[k] - logFactorial[rounds - k] + k * Math.log(p) + (rounds - k) * Math.log(1 - p), own = log(hits) + 1e-9;
  let sum = 0;
  for (let k = 0; k <= rounds; k += 1) { const at = log(k); if (at <= own) sum += Math.exp(at); }
  return Math.min(1, sum);
};
// Rows that differ by more than chance when "winning" is read as "at least the price": the reading the guide does not take.
let atLeastDiffers = 0;
for (const row of winCounted?.rows ?? []) {
  const own = studies.find(s => s.slug === row.study)?.modes.find(m => m.mode === row.mode), told = winStated?.rows.some(line => line.slot === row.slot && Number(line.stated_one_in) === Number(row.stated_one_in));
  if (own?.rounds !== Number(row.rounds) || own.paying !== Number(row.rounds_that_paid_something) || own.ahead !== Number(row.rounds_that_paid_more_than_they_cost) || Math.abs(own.rounds / own.ahead - Number(row.counted_one_in)) > 0.0051 || !told || Number(row.chance_of_a_gap_this_large) < 0.05 / winCounted.rows.length || Math.abs(chanceOfGap(own.ahead, own.rounds, 1 / Number(row.stated_one_in)) - Number(row.chance_of_a_gap_this_large)) > 0.000051) throw new Error(`win-odds/counted.csv: the ${row.mode} row of ${row.study} does not fit its rounds or win-odds/stated.csv, or differs by more than chance; take the files from the guide again or reword what the tables say`);
  atLeastDiffers += chanceOfGap(own.atLeast, own.rounds, 1 / Number(row.stated_one_in)) < 0.05 / winCounted.rows.length;
}
const evening = (name, description) => ({ name, type: 'integer', description, constraints: { required: true, minimum: 0 } });
const whenToStop = guideTable({
  name: 'evenings-of-500-spins', path: 'when-to-stop/results.csv', guide: 'when-to-stop-playing-a-slot',
  title: 'Evenings of 500 counted standard spins: how far ahead they stood, how they ended and how many came back from a loss',
  about: rows => `One row per slot: ${rows.length} slots, ${fmt(rows.reduce((sum, row) => sum + Number(row.evenings_of_500_spins), 0))} evenings cut from the standard spins of the studies in this package, at one flat bet.`,
  fields: [
    slotField,
    evening('evenings_of_500_spins', 'evenings: 500 standard spins in a row inside one session, cut from its first spin on'),
    ...[10, 25, 50, 100].map(bets => figure(`stood_${bets}_bets_ahead_percent`, `share of the evenings that stood at least ${bets} bets ahead at some moment, in percent`, share)),
    figure('ended_ahead_percent', 'share of the evenings that ended above the start, in percent', share),
    figure('highest_point_middle_bets', "the middle of the evenings' highest points, in bets above the start; an evening that never got above the start counts as 0"),
    evening('evenings_up_50', 'evenings that stood at least 50 bets ahead at some moment'),
    evening('of_those_ended_50_or_more_ahead', 'how many of the evenings_up_50 ended at least 50 bets ahead'),
    evening('of_those_ended_a_little_ahead', 'how many of the evenings_up_50 ended ahead by less than 50 bets'),
    evening('of_those_ended_at_or_below_start', 'how many of the evenings_up_50 ended at the start or below it'),
    ...[50, 100].flatMap(bets => [evening(`evenings_down_${bets}`, `evenings that stood at least ${bets} bets below the start at some moment`), evening(`of_those_${bets}_down_back_to_even`, `how many of the evenings_down_${bets} stood at the start or above it again later in the same evening`)]),
  ],
  primaryKey: ['slot'],
});
for (const row of whenToStop?.rows ?? []) {
  const told = whenToStop.fields.slice(1).map(field => Number(row[field.name]));
  const same = studies.filter(s => s.modes.some(m => m.evenings?.every((counted, i) => Math.abs(counted - told[i]) < 0.0051)));
  if (same.length !== 1) throw new Error(`when-to-stop/results.csv: the row of ${row.slot} fits the standard spins of ${same.length} studies; take the file from the guide again`);
}
const trials = guideTable({
  name: 'trial-rounds', path: 'trial-rounds/trials.csv', guide: '/methodology',
  title: 'Trial rounds played to test the software before a count was registered; none of them is in a study',
  about: rows => `One row per study and way of playing that had a trial: ${rows.length} rows, ${new Set(rows.map(row => row.study)).size} studies.`,
  fields: [
    { ...slotField, name: 'slug' },
    { name: 'way_of_playing', type: 'string', description: 'which way of playing, as mode in rounds.csv of the study; bonus_buy on The Dog House Megaways, without naming which of its two buys', constraints: { required: true, enum: allModes } },
    { name: 'sessions', type: 'integer', description: 'playing sessions of the trial', constraints: { required: true, minimum: 1 } },
    { name: 'rounds', type: 'integer', description: 'paid rounds the software read to the end', constraints: { required: true, minimum: 0 } },
    figure('cost_credits', 'what those rounds cost, in demo credits'),
    figure('returned_credits', 'what those rounds paid back, in demo credits, their bonuses included'),
    { name: 'rounds_not_read', type: 'integer', description: 'paid rounds on which the software stopped; they are in none of the other figures', constraints: { required: true, minimum: 0 } },
    { name: 'first_day', type: 'date', description: 'the first day of the trial' },
    { name: 'last_day', type: 'date', description: 'the last day of the trial' },
    { name: 'study', type: 'string', description: 'the study that followed, as in its address https://slotaudit.com/studies/<study>', constraints: { required: true } },
  ],
  primaryKey: ['study', 'way_of_playing'],
});
// A trial is held against the price of a round in its study and against the Limits of that study, which name its number of rounds. The trial
// of The Dog House Megaways says bonus_buy without naming which of its two buys, at one price. A way of playing that was tried and not counted
// has no price in the study: there the Limits have to name what those rounds cost and paid back.
for (const row of trials?.rows ?? []) {
  const own = studies.find(s => s.slug === row.study), mode = own?.modes.find(m => m.mode === row.way_of_playing || m.mode.startsWith(`${row.way_of_playing}_`)), limits = own && fs.readFileSync(path.join(root, 'studies', own.slug, 'README.md'), 'utf8').split('\n## Limits\n')[1];
  const money = text => Number(text).toLocaleString('en-US', { minimumFractionDigits: 2 }), fits = mode ? Math.abs(mode.costCredits * Number(row.rounds) - Number(row.cost_credits)) <= 0.0051 : limits?.includes(` cost ${money(row.cost_credits)} and paid back ${money(row.returned_credits)}`);
  if (!fits || row.last_day > own.published || !limits.includes(` ${fmt(Number(row.rounds))} `)) throw new Error(`trial-rounds/trials.csv: the ${row.way_of_playing} row of ${row.study} does not fit the study or its Limits; take the file from the site again`);
}
const trialStudies = new Set((trials?.rows ?? []).map(row => row.study)).size, trialRounds = (trials?.rows ?? []).reduce((sum, row) => sum + Number(row.rounds), 0);
// two-scatters/: where the scatters stood on every standard spin of a slot, one file per slot in spins/, and two tables made from those lines.
// A spin file must have the sessions and the bonuses of its study, line for line; both tables are counted again from the lines and the rounds.
const whole = (name, description, minimum = 0) => ({ name, type: 'integer', description, constraints: { required: true, minimum } });
const scatterGuide = 'why-do-you-keep-getting-two-scatters', mostReels = 7, reelShare = reel => `reel_${reel}_scatter_percent`;
const scatterSlots = guideTable({
  name: 'two-scatters-by-slot', path: 'two-scatters/slots.csv', guide: scatterGuide,
  title: 'Standard spins that ended one scatter short of the bonus, beside the bonuses, per slot',
  about: rows => `One row per slot: ${rows.length} slots, ${fmt(rows.reduce((sum, row) => sum + Number(row.spins), 0))} standard spins of the studies in this package.`,
  fields: [
    slotField,
    whole('scatters_needed', "how many scatters start the free spins, by the game's rules", 1),
    whole('spins', 'standard spins read', 1),
    whole('bonuses', 'how many of them started free spins'),
    whole('spins_one_short', 'spins whose last screen held exactly one scatter fewer than needed and that started no free spins'),
    figure('one_short_per_bonus', 'spins_one_short for every bonus'),
    whole('spins_that_opened_one_short', 'spins whose first screen held exactly one scatter fewer than needed'),
    whole('of_those_still_a_bonus', 'how many of the spins_that_opened_one_short started the free spins after all'),
    whole('one_short_if_reels_were_separate', 'how many spins would have opened one short if every reel held a scatter as often as it did in the count, each without regard to the others'),
  ],
  primaryKey: ['slot'],
});
const scatterReels = guideTable({
  name: 'two-scatters-by-set-of-reels', path: 'two-scatters/reels.csv', guide: scatterGuide,
  title: 'The same spins by the set of reels they used, with how often each reel held a scatter',
  about: rows => `One row per slot and set of reels: ${rows.length} rows.`,
  fields: [
    slotField,
    { name: 'set_of_reels', type: 'string', description: 'the set of reels, by the number the game gives it in its message with the spin; - for a game that names none', constraints: { required: true } },
    whole('spins', 'standard spins on that set', 1),
    whole('spins_that_opened_one_short', 'spins whose first screen held exactly one scatter fewer than needed'),
    whole('spins_that_opened_with_enough', 'spins whose first screen held the scatters needed, or more'),
    whole('spins_that_paid', 'spins that paid anything back, free spins included'),
    figure('returned_percent', 'what those spins paid back, in percent of what they cost, free spins included'),
    ...Array.from({ length: mostReels }, (_, i) => ({ name: reelShare(i + 1), type: 'number', description: `share of those spins with a scatter on reel ${i + 1} on the first screen, in percent${i > 4 ? '; empty for a game with fewer reels' : ''}`, constraints: { required: i < 5, ...share } })),
  ],
  primaryKey: ['slot', 'set_of_reels'],
});
const scatterFields = [
  whole('session', 'number of the playing session, as in rounds.csv of the study', 1),
  { name: 'scatters_per_reel', type: 'string', description: 'one digit per reel, from left to right: how many scatters it held on the first screen of the spin; read it as text, or the zeros in front are lost', constraints: { required: true, pattern: `[0-9]{5,${mostReels}}` } },
  whole('scatters_at_the_end', 'scatters on the last screen of the spin, before any free spins began'),
  { name: 'free_spins_started', type: 'integer', description: '1 when the spin started free spins, otherwise 0', constraints: { required: true, enum: [0, 1] } },
  { name: 'set_of_reels', type: 'string', description: 'the set of reels the game named for this spin; - when it names none', constraints: { required: true } },
];
if (scatterSlots && fs.readdirSync(path.join(root, 'two-scatters/spins')).length !== scatterSlots.rows.length) throw new Error('two-scatters/spins: another number of files than slots.csv has rows');
const scatterFiles = (scatterSlots?.rows ?? []).map(row => {
  const file = `two-scatters/spins/${row.slot}.csv.gz`, bytes = fs.readFileSync(path.join(root, file)), [head, ...lines] = zlib.gunzipSync(bytes).toString('utf8').trim().split('\n');
  if (head !== scatterFields.map(field => field.name).join(',')) throw new Error(`${file}: unexpected header ${head}`);
  const spins = lines.map(line => { const [session, reels, last, started, set] = line.split(','); return { session, reels, opened: [...reels].reduce((sum, digit) => sum + Number(digit), 0), last: Number(last), bonus: started === '1', set }; });
  const same = studies.filter(s => s.standard.length === spins.length && s.standard.every((round, i) => round.session === spins[i].session && bonus(round) === spins[i].bonus));
  if (same.length !== 1) throw new Error(`${file}: its lines fit the standard spins of ${same.length} studies; take the file from the guide again`);
  spins.forEach((spin, i) => { spin.round = same[0].standard[i]; });
  const need = Number(row.scatters_needed), count = (test, from = spins) => from.filter(test).length, openedShort = spin => spin.opened === need - 1, endedShort = spin => spin.last === need - 1 && !spin.bonus;
  if (spins.some(spin => spin.last >= need && !spin.bonus)) throw new Error(`${file}: a spin with ${need} scatters started no free spins; DATA-DICTIONARY.md says there is none`);
  // Every reel on its own: the chance of each number of scatters, from the share of spins with 0, 1, 2 ... of them on each reel.
  const width = spins[0].reels.length;
  let chance = [1];
  for (let reel = 0; reel < width; reel += 1) {
    const next = Array(chance.length + 9).fill(0);
    for (const [held, own] of Map.groupBy(spins, spin => Number(spin.reels[reel]))) chance.forEach((p, i) => { next[i + held] += p * own.length / spins.length; });
    chance = next;
  }
  const bonuses = count(spin => spin.bonus), short = count(endedShort);
  const counted = [need, spins.length, bonuses, short, (short / bonuses).toFixed(2), count(openedShort), count(spin => openedShort(spin) && spin.bonus), Math.round(spins.length * chance[need - 1])];
  scatterSlots.fields.slice(1).forEach((field, i) => { if (row[field.name] !== String(counted[i])) throw new Error(`two-scatters/slots.csv: ${field.name} of ${row.slot} is ${row[field.name]}, the lines give ${counted[i]}`); });
  const sets = Map.groupBy(spins, spin => spin.set), told = scatterReels.rows.filter(line => line.slot === row.slot);
  if (told.length !== sets.size) throw new Error(`two-scatters/reels.csv: ${told.length} rows for ${row.slot}, the lines name ${sets.size} sets of reels`);
  for (const line of told) {
    const on = sets.get(line.set_of_reels) ?? [], near = (name, value) => line[name] !== '' && Math.abs(Number(line[name]) - value) < 0.0051;
    const whole = [on.length, count(openedShort, on), count(spin => spin.opened >= need, on), count(spin => paid(spin.round), on)];
    if (!scatterReels.fields.slice(2, 6).every((field, i) => Number(line[field.name]) === whole[i]) || !near('returned_percent', 100 * on.reduce((sum, spin) => sum + spin.round.paid / spin.round.cost, 0) / on.length)
      || !Array.from({ length: mostReels }, (_, i) => i + 1).every(reel => reel > width ? line[reelShare(reel)] === '' : near(reelShare(reel), 100 * count(spin => spin.reels[reel - 1] !== '0', on) / on.length))) throw new Error(`two-scatters/reels.csv: the row of ${row.slot}, set ${line.set_of_reels}, differs from the lines`);
  }
  // The spins in the first places after a spin that ended one short, in the same session, and the bonuses among them; a spin counts once.
  const after = [1, 10, 50].map(places => {
    const cell = [0, 0];
    for (const own of Map.groupBy(spins, spin => spin.session).values()) { let until = -1; own.forEach((spin, at) => { if (at <= until) { cell[0] += 1; cell[1] += spin.bonus; } if (endedShort(spin)) until = at + places; }); }
    return { looked: cell[0], bonuses: cell[1], rate: bonuses / spins.length };
  });
  return { slot: row.slot, path: file, study: same[0], lines: spins, spins: spins.length, bonuses, short, fewer: count(spin => spin.bonus && spin.last < need), after, bytes: bytes.length, sha: crypto.createHash('sha256').update(bytes).digest('hex') };
});
// Why a study has no file there. One that came out after the guide was written has none yet.
const noScatterFile = { 'Gates of Olympus 1000': 'the recordings are no longer complete', 'Sugar Rush 1000': 'the recordings are no longer complete', 'Wolf Gold 4 Pack': 'it has no free spins', "Joker's Jewels": 'it has no bonus' };
const scatterSum = key => scatterFiles.reduce((sum, own) => sum + own[key], 0);
// Slot by slot, then added up. README.md and DATA-DICTIONARY.md say that a bonus follows no more often; a difference that chance does not explain stops the build.
const afterShort = [0, 1, 2].map(i => {
  const cells = scatterFiles.map(own => own.after[i]), came = cells.reduce((sum, own) => sum + own.bonuses, 0), expected = cells.reduce((sum, own) => sum + own.looked * own.rate, 0), spread = Math.sqrt(cells.reduce((sum, own) => sum + own.looked * own.rate * (1 - own.rate), 0));
  if (Math.abs(came - expected) > 1.96 * spread) throw new Error(`two-scatters/: after a spin one short ${came} bonuses came where ${expected.toFixed(1)} were to be expected; write anew what the texts say about it`);
  return { came, expected };
});
const evenings = (whenToStop?.rows ?? []).reduce((sum, row) => sum + Number(row.evenings_of_500_spins), 0);
// reel-sets/: how often each set of reels came by what went before the spin, and the tests of it. Counted again here from the lines in
// two-scatters/spins/ and the rounds beside them; the chance that goes with a chi-square is not worked out again.
const reelGuide = 'are-all-spins-on-a-slot-the-same', setField = { name: 'set_of_reels', type: 'string', description: 'the set of reels, by the number the game gives it; other for the sets used on fewer than 1,000 spins, put together', constraints: { required: true } };
const reelQuestions = ['set of the spin before', 'spin before paid something', 'session ahead so far', 'first 100 spins of the session'];
const reelCounts = guideTable({
  name: 'reel-sets-by-what-went-before', path: 'reel-sets/sets.csv', guide: reelGuide,
  title: 'How often each set of reels came, by what went before the spin',
  about: rows => `One row per slot and set of reels: ${rows.length} rows for ${new Set(rows.map(row => row.slot)).size} slots.`,
  fields: [
    slotField, setField,
    whole('spins', 'standard spins on that set', 1),
    whole('after_a_spin_that_paid', 'how many of them came right after a spin that paid something'),
    whole('after_a_spin_that_paid_nothing', 'how many of them came right after a spin that paid nothing'),
    whole('while_ahead', 'how many of them came while the session so far had paid back more than it had cost'),
    whole('while_not_ahead', 'how many of them came while the session so far had not paid back more than it had cost'),
    whole('in_the_first_100', 'how many of them were among the first 100 spins of their session'),
  ],
  primaryKey: ['slot', 'set_of_reels'],
});
const reelTests = guideTable({
  name: 'reel-sets-tests', path: 'reel-sets/tests.csv', guide: reelGuide,
  title: 'Does the set of reels of a spin depend on what went before it? The tests',
  about: rows => `One row per slot and question: ${rows.length} chi-square tests on ${new Set(rows.map(row => row.slot)).size} slots.`,
  fields: [
    slotField,
    { name: 'question', type: 'string', description: 'what the set of reels was held against', constraints: { required: true, enum: reelQuestions } },
    whole('spins', 'spins in the test', 1),
    whole('sets_compared', 'sets of reels left after the small ones were put together', 2),
    figure('chi_square', 'the outcome of the chi-square test'),
    whole('degrees_of_freedom', 'its degrees of freedom', 1),
    figure('p_value', 'how often chance alone gives an outcome this large or larger', { minimum: 0, maximum: 1 }),
    figure('smallest_expected_count', 'the smallest expected count in the table of the test', { minimum: 5 }),
  ],
  primaryKey: ['slot', 'question'],
});
// The smallest set goes with the next smallest until every expected count is 5 or more; where sets stand on both sides, on both.
const chiSquare = (pairs, both) => {
  const count = side => pairs.reduce((all, pair) => all.set(pair[side], (all.get(pair[side]) ?? 0) + 1), new Map());
  for (;;) {
    const rows = count(0), sets = count(1), least = Math.min(...rows.values()) * Math.min(...sets.values()) / pairs.length;
    if (least < 5 && sets.size > 2) {
      const [small, next] = [...sets].sort((a, b) => a[1] - b[1]).map(([name]) => name), put = name => name === small ? next : name;
      pairs = pairs.map(([row, set]) => [both ? put(row) : row, put(set)]);
      continue;
    }
    const cells = pairs.reduce((all, pair) => all.set(pair.join('|'), (all.get(pair.join('|')) ?? 0) + 1), new Map());
    let chi = 0;
    for (const [row, own] of rows) for (const [set, came] of sets) { const expected = own * came / pairs.length; chi += ((cells.get(`${row}|${set}`) ?? 0) - expected) ** 2 / expected; }
    return [pairs.length, sets.size, chi, (rows.size - 1) * (sets.size - 1), null, least];
  }
};
for (const [slot, told] of Map.groupBy(reelCounts?.rows ?? [], row => row.slot)) {
  const own = scatterFiles.find(file => file.slot === slot), tests = reelTests.rows.filter(row => row.slot === slot);
  if (!own || tests.map(row => row.question).join() !== reelQuestions.join()) throw new Error(`reel-sets/: ${slot} has no lines in two-scatters/spins/ or not its four tests`);
  const times = own.lines.reduce((all, spin) => all.set(spin.set, (all.get(spin.set) ?? 0) + 1), new Map());
  const pairs = reelQuestions.map(() => []), counts = new Map(told.map(row => [row.set_of_reels, [0, 0, 0, 0, 0, 0]]));
  let before = null, place = 0, balance = 0;
  for (const spin of own.lines) {
    const set = times.get(spin.set) >= 1000 ? spin.set : 'other', row = counts.get(set);
    if (!row) throw new Error(`reel-sets/sets.csv: no row for set ${set} of ${slot}`);
    if (before?.session !== spin.session) { before = null; place = 0; balance = 0; }
    row[0] += 1; if (place < 100) row[5] += 1;
    pairs[3].push([place < 100, set]);
    if (before) { row[before.paid ? 1 : 2] += 1; row[balance > 0 ? 3 : 4] += 1; pairs[0].push([before.set, set]); pairs[1].push([before.paid, set]); pairs[2].push([balance > 0, set]); }
    before = { session: spin.session, set, paid: spin.round.paid > 0 }; place += 1; balance += micro(spin.round.paid) - micro(spin.round.cost);
  }
  for (const row of told) if (reelCounts.fields.slice(2).map(field => row[field.name]).join() !== counts.get(row.set_of_reels).join()) throw new Error(`reel-sets/sets.csv: the row of ${slot}, set ${row.set_of_reels}, differs from the lines: ${counts.get(row.set_of_reels)}`);
  tests.forEach((row, i) => { const own = chiSquare(pairs[i], i === 0); reelTests.fields.slice(2).forEach((field, at) => { if (own[at] != null && Math.abs(Number(row[field.name]) - own[at]) > 0.0501) throw new Error(`reel-sets/tests.csv: ${field.name} of ${slot}, ${row.question}, is ${row[field.name]}, the lines give ${own[at]}`); }); });
}
const reelSpins = (reelCounts?.rows ?? []).reduce((sum, row) => sum + Number(row.spins), 0), reelChances = (reelTests?.rows ?? []).map(row => Number(row.p_value));
if (reelChances.some(p => p < 0.001)) throw new Error('reel-sets/tests.csv: a test passes the line of 1 in 1,000; write anew what the texts say about it');

// max-win-reached/rounds.csv: the rounds that were paid the top prize of their game, and bad-start/bonuses.csv.gz: every purchase of free
// spins, free spin by free spin. Both were read from the games' messages; each row is held against rounds.csv here.
const placeFields = mode => [{ name: mode, type: 'string', description: 'the way of playing, as in the column mode of rounds.csv of the study', constraints: { required: true } }, whole('session', 'number of the playing session, as in rounds.csv of the study', 1), whole('round', 'number of the round in its session, as in rounds.csv of the study', 1)];
const topPrizes = guideTable({
  name: 'rounds-that-reached-the-top-prize', path: 'max-win-reached/rounds.csv', guide: 'what-happens-when-you-hit-the-max-win',
  title: 'The counted rounds that were paid the top prize of their game, and what the reels showed when it stopped',
  about: rows => `One row per round: ${rows.length} rounds on ${new Set(rows.map(row => row.slot)).size} slots, all of them bought bonuses in the free demo.`,
  fields: [
    slotField, ...placeFields('mode'),
    figure('price_x_bet', 'what the bonus cost, as a multiple of the bet'),
    whole('free_spins_awarded', 'free spins the bonus had in all, those won on the way included', 1),
    whole('free_spins_played', 'how many of them were played', 1),
    figure('before_the_last_spin_x_bet', 'what the bonus stood at before the last free spin that was played, as a multiple of the bet'),
    figure('shown_x_bet', "the total without the limit when the game stopped, as the game's own message gave it, as a multiple of the bet"),
    figure('paid_x_bet', 'what was paid: the top prize of the game, as a multiple of the bet'),
  ],
  primaryKey: ['slot', 'mode', 'session', 'round'],
});
const bonusCourse = guideTable({
  name: 'bought-bonuses-spin-by-spin', path: 'bad-start/bonuses.csv.gz', guide: 'can-a-bad-bonus-still-pay',
  title: 'What every bought bonus stood at after each free spin',
  about: rows => `One row per bought bonus: ${fmt(rows.length)} on ${new Set(rows.map(row => row.slot)).size} slots.`,
  fields: [
    slotField, ...placeFields('way_of_buying'),
    figure('price_x_bet', 'what the bonus cost, as a multiple of the bet'),
    whole('free_spins_at_start', 'free spins the bonus began with', 1),
    { name: 'total_x_bet_after_each_free_spin', type: 'string', description: 'numbers with a space between them, as multiples of the bet: what the bonus stood at after the spin that opens it, and then after every free spin', constraints: { required: true } },
  ],
  primaryKey: ['slot', 'way_of_buying', 'session', 'round'],
});
const boughtRounds = new Map(studies.map(s => [s.slot, new Map([...s.bought].flatMap(([mode, rows]) => rows.map(row => [`${mode},${row.session},${row.round}`, row])))]));
// The free spins of a round, with the eight rounds of the known issue put right.
const stepsOf = (s, mode, round) => round.free - (named.find(own => own.s === s && mode === 'super_bonus_buy')?.rounds.some(at => at.session === round.session && at.round === round.round) ? 1 : 0);
const boughtRound = (row, mode, file) => {
  const s = studies.find(own => own.slot === row.slot), round = boughtRounds.get(row.slot)?.get(`${row[mode]},${row.session},${row.round}`);
  if (!round || Math.abs(round.cost - Number(row.price_x_bet) * s.base) > 1e-6) throw new Error(`${file}: ${row.slot}, ${row[mode]} ${row.session}/${row.round} is not a counted purchase at that price`);
  return { ...round, study: s, steps: stepsOf(s, row[mode], round) };
};
// Some games name a maximum of 5,001 in their settings and pay 5,000.
for (const row of topPrizes?.rows ?? []) {
  const round = boughtRound(row, 'mode', topPrizes.path), [awarded, played, before, shown, given] = topPrizes.fields.slice(5).map(field => Number(row[field.name]));
  if (round.steps !== played || awarded < played || Math.abs(round.paid - given * round.study.base) > 1e-6 || Math.abs(given - Number(round.study.maximum)) > 1 || before >= given || shown <= given) throw new Error(`${topPrizes.path}: ${row.slot}, ${row.mode} ${row.session}/${row.round} does not fit rounds.csv or the top prize of the game`);
}
if (topPrizes) for (const s of studies.filter(own => own.maximum != null)) {
  const lines = topPrizes.rows.filter(row => row.slot === s.slot).length, top = (Number(s.maximum) - 1) * s.base - 1e-6, reached = [...s.bought.values(), s.standard].flat().filter(row => row.paid >= top).length;
  if (reached !== lines) throw new Error(`${topPrizes.path}: ${lines} rounds of ${s.game}, its rounds.csv has ${reached} with the top prize`);
}
let sixDigits = null;
const halfSixth = value => value > 0 ? 10 ** (Math.floor(Math.log10(value)) - 5) / 2 : 0;
const courseWays = Map.groupBy(bonusCourse?.rows ?? [], row => `${row.slot},${row.way_of_buying}`);
for (const rows of courseWays.values()) {
  for (const row of rows) {
    const round = boughtRound(row, 'way_of_buying', bonusCourse.path), course = row.total_x_bet_after_each_free_spin.split(' ').map(Number);
    if (course.some((value, i) => !Number.isFinite(value) || value < course[i - 1]) || course.length - 1 !== round.steps || Math.abs(course.at(-1) * round.study.base - round.paid) > halfSixth(course.at(-1)) * round.study.base + 1e-6) throw new Error(`${bonusCourse.path}: ${row.slot}, ${row.way_of_buying} ${row.session}/${row.round} does not end where rounds.csv does`);
    if (Math.abs(course.at(-1) * round.study.base - round.paid) > 1e-6) sixDigits ??= `. They are rounded to six digits, so ${fmt(round.paid / round.study.base)} reads ${course.at(-1)}`;
  }
  if (rows.length !== studies.find(s => s.slot === rows[0].slot).bought.get(rows[0].way_of_buying).length) throw new Error(`${bonusCourse.path}: ${rows.length} bonuses for ${rows[0].slot}, ${rows[0].way_of_buying}; the study has another number`);
}
// Halfway as on the page: after half of the free spins at the start, rounded down.
const halfway = { bad: 0, back: 0, badBack: 0 };
for (const row of bonusCourse?.rows ?? []) {
  const course = row.total_x_bet_after_each_free_spin.split(' ').map(Number), price = Number(row.price_x_bet), at = course[Math.min(Math.floor(row.free_spins_at_start / 2), course.length - 1)];
  const bad = at < 0.1 * price - 1e-9, back = course.at(-1) >= price - 1e-9;
  halfway.bad += bad; halfway.back += back; halfway.badBack += bad && back;
}
// Why a purchase has no line there. A study that came out after the guide was written has none yet.
const noCourse = Map.groupBy(bonusCourse ? studies.filter(s => [...s.bought.keys()].some(mode => !courseWays.has(`${s.slot},${mode}`))) : [], s => ({ 'Wolf Gold 4 Pack': 'its bought bonus is a wheel' })[s.game] ?? noScatterFile[s.game] ?? 'not read yet');

// free-spins-by-place/bonuses.csv.gz: every bonus of the slots in it, from spins and bought, read from the messages in the same way.
const placeCourse = guideTable({
  name: 'bonuses-spin-by-spin', path: 'free-spins-by-place/bonuses.csv.gz', guide: 'are-all-free-spins-in-a-bonus-the-same',
  title: 'What every bonus on eight slots stood at after each free spin, and when the fisherman collected',
  about: rows => `One row per bonus, the ones from spins and the bought ones: ${fmt(rows.length)} on ${new Set(rows.map(row => row.slot)).size} slots.`,
  fields: [
    slotField, ...placeFields('way_of_playing'),
    whole('free_spins_at_start', 'free spins the bonus began with', 1),
    { name: 'total_x_bet_after_each_free_spin', type: 'string', description: 'numbers with a space between them, as multiples of the standard bet: what the bonus stood at after the spin that opens it, and then after every free spin', constraints: { required: true } },
    { name: 'fisherman_collected', type: 'string', description: 'a 1 or a 0 for every free spin, with a space between them: 1 when the fisherman paid out the fish on the reels in that free spin', constraints: { required: true } },
  ],
  primaryKey: ['slot', 'way_of_playing', 'session', 'round'],
});
const placeStart = new Map((placeCourse?.rows ?? []).map(row => [[row.slot, row.way_of_playing, row.session, row.round].join(), Number(row.free_spins_at_start)]));
const placeWays = Map.groupBy(placeCourse?.rows ?? [], row => `${row.slot},${row.way_of_playing}`), boughtCourse = new Map((bonusCourse?.rows ?? []).map(row => [[row.slot, row.way_of_buying, row.session, row.round].join(), row.total_x_bet_after_each_free_spin.split(' ').map(Number)]));
for (const rows of placeWays.values()) {
  const s = studies.find(own => own.slot === rows[0].slot), mode = rows[0].way_of_playing, counted = new Map((s?.bonuses.get(mode) ?? []).map(round => [`${round.session},${round.round}`, round]));
  for (const row of rows) {
    const round = counted.get(`${row.session},${row.round}`), course = row.total_x_bet_after_each_free_spin.split(' ').map(Number), collected = row.fisherman_collected.split(' '), own = boughtCourse.get([row.slot, mode, row.session, row.round].join());
    if (!round || course.some((value, i) => !Number.isFinite(value) || value < course[i - 1]) || course.length - 1 !== stepsOf(s, mode, round) || Math.abs(course.at(-1) * s.base - round.paid) > 0.005 * s.base + 1e-6) throw new Error(`${placeCourse.path}: ${row.slot}, ${mode} ${row.session}/${row.round} does not end where rounds.csv does`);
    if (collected.length !== course.length - 1 || collected.some(cell => cell !== '0' && cell !== '1') || Number(row.free_spins_at_start) < 10 || course.length < 11) throw new Error(`${placeCourse.path}: ${row.slot}, ${mode} ${row.session}/${row.round} has another number of free spins than of fishermen, or fewer than ten`);
    if (s.bought.has(mode) && bonusCourse && (!own || own.length !== course.length || own.some((value, i) => Math.abs(value - course[i]) > 0.005 + halfSixth(value) + 1e-9))) throw new Error(`${placeCourse.path}: ${row.slot}, ${mode} ${row.session}/${row.round} differs from ${bonusCourse.path}`);
  }
  if (rows.length !== counted.size || new Set(rows.map(row => `${row.session},${row.round}`)).size !== rows.length) throw new Error(`${placeCourse.path}: ${rows.length} bonuses for ${rows[0].slot}, ${mode}; the study has ${counted.size}`);
}
// The figures of the page: the first ten free spins of the bonuses from ordinary and ante spins, on the slots where a fisherman collects.
const fishingSlots = new Set((placeCourse?.rows ?? []).filter(row => row.fisherman_collected.includes('1')).map(row => row.slot));
const spunPlaces = (placeCourse?.rows ?? []).filter(row => !studies.find(s => s.slot === row.slot).bought.has(row.way_of_playing)).map(row => { const course = row.total_x_bet_after_each_free_spin.split(' ').map(Number); return { slot: row.slot, paid: Array.from({ length: 10 }, (_, i) => course[i + 1] > course[i] + 1e-9) }; });
const inHundred = (rows, places) => 100 * rows.reduce((sum, row) => sum + places.filter(i => row.paid[i]).length, 0) / (rows.length * places.length);
const bonusPlaces = own => {
  const rows = spunPlaces.filter(row => own.has(row.slot)); let cases = 0, next = 0, same = 0;
  for (let i = 1; i < 10; i += 1) { const empty = rows.filter(row => !row.paid.slice(0, i).includes(true)), won = rows.filter(row => row.paid.slice(0, i).includes(true)); cases += empty.length; next += empty.filter(row => row.paid[i]).length; same += empty.length * inHundred(won, [i]) / 100; }
  return { bonuses: rows.length, places: Array.from({ length: 10 }, (_, i) => inHundred(rows, [i])), middle: inHundred(rows, [2, 3, 4, 5, 6, 7]), edges: inHundred(rows, [0, 1, 8, 9]), next: 100 * next / cases, same: 100 * same / cases };
};
const fishingPlaces = placeCourse && bonusPlaces(fishingSlots), otherPlaces = placeCourse && bonusPlaces(new Set(placeCourse.rows.map(row => row.slot).filter(slot => !fishingSlots.has(slot)))), bassPlaces = placeCourse && bonusPlaces(new Set(['big-bass-bonanza']));
const firstSix = bassPlaces && [Math.min, Math.max].map(pick => Math.round(pick(...bassPlaces.places.slice(0, 6))));
if (placeCourse && (fishingSlots.size !== 8 || fishingPlaces.middle - fishingPlaces.edges < 4 || Math.abs(otherPlaces.middle - otherPlaces.edges) > 1.5 || Math.max(...bassPlaces.places) !== bassPlaces.places[6])) throw new Error(`${placeCourse.path}: the figures are no longer those of the text; read what DATA-DICTIONARY.md says about it again`);

// more-scatters/bonuses.csv.gz: with how many scatters each bonus began. Every line is a published round with the same payout and the same free spins.
const startCourse = guideTable({
  name: 'bonuses-by-number-of-scatters', path: 'more-scatters/bonuses.csv.gz', guide: 'do-more-scatters-give-a-better-bonus',
  title: 'With how many scatters every bonus began, the free spins that gave and what it paid',
  about: rows => `One row per bonus, the ones from spins and the bought ones: ${fmt(rows.length)} on ${new Set(rows.map(row => row.slot)).size} slots. How it was made and what is not in it: more-scatters/README.md.`,
  fields: [
    slotField, ...placeFields('way_of_playing'),
    whole('scatters', 'scatters on the screen just before the free spins, super scatters included', 3),
    whole('super_scatters', 'how many of them were super scatters, which only Gates of Olympus Super Scatter and Sugar Rush Super Scatter have'),
    whole('free_spins_at_start', 'free spins the bonus began with', 1),
    whole('free_spins_played', 'free spins played in all, those won on the way included', 1),
    figure('paid_by_the_scatters_x_bet', 'what the scatters paid themselves, as a multiple of the standard bet'),
    figure('total_x_bet', 'what the whole round paid, the scatters included, as a multiple of the standard bet'),
  ],
  primaryKey: ['slot', 'way_of_playing', 'session', 'round'],
});
const startWays = [...Map.groupBy(startCourse?.rows ?? [], row => `${row.slot},${row.way_of_playing}`).values()].map(rows => {
  const s = studies.find(own => own.slot === rows[0].slot), mode = rows[0].way_of_playing, counted = new Map((s?.bonuses.get(mode) ?? []).map(round => [`${round.session},${round.round}`, round]));
  for (const row of rows) {
    const round = counted.get(`${row.session},${row.round}`), [scatters, supers, start, played, direct, whole] = startCourse.fields.slice(4).map(field => Number(row[field.name])), course = placeCourse && placeWays.get(`${row.slot},${mode}`);
    if (!round || stepsOf(s, mode, round) !== played || Math.abs(whole * s.base - round.paid) > 0.005 * s.base + 1e-6 || direct > whole + 1e-9 || supers > scatters) throw new Error(`${startCourse.path}: ${row.slot}, ${mode} ${row.session}/${row.round} is not the round in rounds.csv`);
    // A bonus stops before its free spins are played only when it reaches the top prize.
    if (played < start && whole < Number(s.maximum) - 1) throw new Error(`${startCourse.path}: ${row.slot}, ${mode} ${row.session}/${row.round} played ${played} of its ${start} free spins`);
    if (course && placeStart.get([row.slot, mode, row.session, row.round].join()) !== start) throw new Error(`${startCourse.path}: ${row.slot}, ${mode} ${row.session}/${row.round} begins with another number of free spins than in ${placeCourse.path}`);
  }
  // Left out: the bonuses a fisherman started, as fishermen.csv of the study names them, and what the recordings no longer hold.
  const fishermen = s.feedings ? fs.readFileSync(path.join(root, 'studies', s.slug, 'fishermen.csv'), 'utf8').split('\n').map(line => line.split(',')).filter(cells => cells[0] === mode && cells[5] === '1').map(cells => `${cells[1]},${cells[2]}`) : [], own = new Set(rows.map(row => `${row.session},${row.round}`));
  if (own.size !== rows.length || fishermen.some(at => own.has(at) || !counted.has(at)) || (rows.length + fishermen.length !== counted.size && !noScatterFile[s.game])) throw new Error(`${startCourse.path}: ${rows.length} bonuses for ${rows[0].slot}, ${mode}; the study has ${counted.size}, ${fishermen.length} of them started by a fisherman`);
  const bonuses = rows.map(row => ({ slot: row.slot, scatters: Number(row.scatters), start: Number(row.free_spins_at_start), total: Number(row.total_x_bet), rest: Number(row.total_x_bet) - Number(row.paid_by_the_scatters_x_bet) })), least = Math.min(...bonuses.map(row => row.scatters));
  return { s, slot: rows[0].slot, bought: s.bought.has(mode), least, few: bonuses.filter(row => row.scatters === least), more: bonuses.filter(row => row.scatters > least), apart: fishermen.length, rows: rows.length, counted: counted.size };
});
// A slot whose bonuses do begin with more or fewer, and that the guide leaves out on purpose.
const ownScatterStudy = {
  'Buffalo King Megaways': 'its free spins start at four bonus symbols, and what a fifth or a sixth brings is in its own study',
  'Fruit Party': 'it gives ten free spins, however many scatters land',
  "Joker's Jewels": 'it has no bonus',
  'Madame Destiny Megaways': 'a wheel decides how many free spins it gives',
};
// Two kinds of slots: more scatters start more free spins, or they only pay more themselves.
const longerSlots = new Set(startWays.filter(way => way.more.some(row => row.start > way.few[0].start + 2)).map(way => way.slot));
const middleOf = values => { const own = [...values].sort((a, b) => a - b), half = own.length / 2; return own.length % 2 ? own[Math.floor(half)] : (own[half - 1] + own[half]) / 2; };
const besideFewest = (ways, value, only = () => true) => { const all = ways.flatMap(way => { const beside = middleOf(way.few.map(value)); return way.more.filter(row => only(row.scatters - way.least)).map(row => ({ slot: row.slot, times: value(row) / beside, start: row.start / (way.few.reduce((sum, own) => sum + own.start, 0) / way.few.length) })); }); return { bonuses: all.length, times: middleOf(all.map(row => row.times)), start: all.reduce((sum, row) => sum + row.start, 0) / all.length, of: slot => all.filter(row => row.slot === slot).length }; };
const [oneMore, oneMoreBought] = [false, true].map(bought => startCourse && besideFewest(startWays.filter(way => longerSlots.has(way.slot) && way.bought === bought), row => row.total, more => more === 1));
const payOnly = startCourse && besideFewest(startWays.filter(way => !longerSlots.has(way.slot) && !way.bought), row => row.rest);
if (startCourse && (longerSlots.size !== 15 || oneMore.times < 1.35 || oneMore.times > 1.98 || oneMoreBought.times < 1.6 || payOnly.times < 0.93 || payOnly.times > 1.31)) throw new Error(`${startCourse.path}: the figures are no longer those of the text; read more-scatters/README.md again`);

// multipliers/bonuses.csv.gz and splash-extras/bonuses.csv.gz: what the free spins of a bonus won without and with multipliers, and which
// modifiers a bonus on the Splash slots got. Every line is a published round with the same payout, and every bonus of those slots is in it.
const startLine = new Map((startCourse?.rows ?? []).map(row => [[row.slot, row.way_of_playing, row.session, row.round].join(), row]));
const wholeWays = (table, fits) => [...Map.groupBy(table?.rows ?? [], row => `${row.slot},${row.way_of_playing}`).values()].map(rows => {
  const s = studies.find(own => own.slot === rows[0].slot), mode = rows[0].way_of_playing, counted = new Map((s?.bonuses.get(mode) ?? []).map(round => [`${round.session},${round.round}`, round]));
  for (const row of rows) {
    const round = counted.get(`${row.session},${row.round}`), begun = startLine.get([row.slot, mode, row.session, row.round].join());
    if (!round || Math.abs(Number(row.total_x_bet) * s.base - round.paid) > 0.005 * s.base + 1e-6 || !fits(row, s, mode, round) || (begun && ['scatters', 'free_spins_at_start', 'free_spins_played', 'total_x_bet'].some(name => row[name] != null && row[name] !== begun[name]))) throw new Error(`${table.path}: ${row.slot}, ${mode} ${row.session}/${row.round} does not fit rounds.csv, ${startCourse?.path} or itself`);
  }
  if (rows.length !== counted.size || new Set(rows.map(row => `${row.session},${row.round}`)).size !== rows.length) throw new Error(`${table.path}: ${rows.length} bonuses for ${rows[0].slot}, ${mode}; the study has ${counted.size}`);
  return { s, slot: s.slot, mode, rows, price: rows.length && s.bought.has(mode) ? Math.round(s.bought.get(mode)[0].cost / s.base) : null };
});
const mustSay = (file, sentences) => { const text = fs.readFileSync(path.join(root, file), 'utf8'); for (const sentence of sentences) if (!text.includes(sentence)) throw new Error(`${file} does not say "${sentence}"; the figures have changed, so read it again`); };
const multiplied = guideTable({
  name: 'bonuses-wins-and-multipliers', path: 'multipliers/bonuses.csv.gz', guide: 'what-makes-a-big-bonus-on-gates-of-olympus',
  title: 'What the free spins of every bonus won before the multipliers and what they paid with them',
  about: rows => `One row per bonus, the ones from spins and the bought ones: ${fmt(rows.length)} on ${new Set(rows.map(row => row.slot)).size} slots. How it was made and what is not in it: multipliers/README.md.`,
  fields: [
    slotField, ...placeFields('way_of_playing'),
    whole('free_spins_at_start', 'free spins the bonus began with', 1),
    whole('free_spins_played', 'free spins played in all, those won on the way included', 1),
    figure('wins_without_multipliers_x_bet', 'what the free spins won before any multiplier, the scatters that paid during them included, as a multiple of the standard bet'),
    figure('free_spins_paid_x_bet', 'what the free spins paid, with the multipliers, as a multiple of the standard bet'),
    whole('free_spins_with_a_multiplied_win', 'free spins with a win that was multiplied'),
    whole('multiplier_symbols', 'multiplier symbols that came during the free spins'),
    whole('multiplier_symbols_that_did_nothing', 'how many of them came on a free spin that paid nothing'),
    whole('highest_multiplier_symbol', 'the highest value on one of them; 0 when none came'),
    { name: 'running_total_at_the_end', type: 'integer', description: 'the total multiplier the game showed when the bonus ended; empty on the slots that keep no total', constraints: { minimum: 0 } },
    figure('total_x_bet', 'what the whole round paid, the spin that opened it included, as a multiple of the standard bet'),
  ],
  primaryKey: ['slot', 'way_of_playing', 'session', 'round'],
});
const multipliedWays = wholeWays(multiplied, (row, s, mode, round) => {
  const [start, played, wins, paid, used, symbols, idle, highest] = multiplied.fields.slice(4, 12).map(field => Number(row[field.name])), total = Number(row.total_x_bet);
  return stepsOf(s, mode, round) === played && (played >= start || total >= Number(s.maximum) - 1) && wins <= paid + 0.011 && paid <= total + 1e-9 && used <= played && idle <= symbols && (highest > 1) === (symbols > 0) && (used ? idle < symbols : Math.abs(paid - wins) < 0.011);
});
if (multiplied) {
  const number = name => row => Number(row[name]), wins = number('wins_without_multipliers_x_bet'), paid = number('free_spins_paid_x_bet'), sum = (rows, value) => rows.reduce((all, row) => all + value(row), 0);
  const normal = multipliedWays.filter(way => way.mode === 'bonus_buy'), notSuper = multipliedWays.filter(way => way.mode !== 'super_bonus_buy').flatMap(way => way.rows), running = normal.filter(way => way.rows.every(row => row.running_total_at_the_end !== ''));
  if (multipliedWays.some(way => way.rows.some(row => (row.running_total_at_the_end === '') !== (way.rows[0].running_total_at_the_end === '')))) throw new Error(`${multiplied.path}: a slot with a running total on some lines only`);
  const order = [...normal.find(way => way.slot === 'gates-of-olympus').rows].sort((a, b) => paid(a) - paid(b)), usual = order.slice(Math.floor(0.4 * order.length), Math.floor(0.6 * order.length)), best = order.slice(Math.floor(0.9 * order.length)), middle = (rows, value) => Math.round(middleOf(rows.map(value)));
  const due = normal.map(way => 100 * (1 - sum(way.rows, wins) / sum(way.rows, paid))), top = running.flatMap(way => way.rows.map(row => ({ row, game: way.s.game }))).sort((a, b) => paid(b.row) - paid(a.row)), four = Map.groupBy(top.slice(0, 4), own => own.game);
  multiplied.due = [Math.min(...due), Math.max(...due)].map(Math.round);
  // Of the spread between the bonuses of one slot (in logarithms), the part that goes with the multiplier: about half, as the guide says.
  const spread = normal.map(way => { const rows = way.rows.filter(wins), made = rows.map(row => Math.log(paid(row) / wins(row))), all = rows.map(row => Math.log(paid(row))), mean = values => values.reduce((a, b) => a + b, 0) / values.length, [a, b] = [mean(made), mean(all)]; return { with: all.reduce((total, value, i) => total + (value - b) * (made[i] - a), 0), of: all.reduce((total, value) => total + (value - b) ** 2, 0) }; }), part = 100 * sum(spread, own => own.with) / sum(spread, own => own.of);
  if (part < 48 || part > 58) throw new Error(`multipliers/README.md says about equal parts, but ${part.toFixed(1)} in 100 of the spread goes with the multiplier; read it again`);
  if (normal.some(way => way.rows.length !== 1000)) throw new Error(`${multiplied.path}: not 1,000 normal bonus buys on every slot; read multipliers/README.md again`);
  mustSay('multipliers/README.md', [
    `**${fmt(multiplied.rows.length)} bonuses on ${new Set(multipliedWays.map(way => way.slot)).size} slots, ${multipliedWays.length} ways of playing**`, `In each of the ${fmt(sum(multiplied.rows, number('free_spins_played')))} free spins`,
    `The slots are ${andList([...new Set(multipliedWays.map(way => way.s.game))].sort())}.`, `four of the ${fmt(top.length)} normal bonus buys on the ${word(running.length)} slots with a running total`,
    `by session and round: ${andList([...four].map(([game, own]) => `${game} ${andList(own.map(({ row }) => `${row.session}/${row.round}`))}`))}.`,
    `a usual bonus had wins of ${middle(usual, wins)} times the bet, and its free spins paid ${middle(usual, paid)} times. In the best tenth the wins were ${middle(best, wins)} times the bet and the free spins paid ${middle(best, paid)} times.`,
    `${multiplied.due.join(' to ')} were there because a win was multiplied`, `${Math.round(100 * sum(notSuper, number('multiplier_symbols_that_did_nothing')) / sum(notSuper, number('multiplier_symbols')))} in 100 did nothing`,
  ]);
}
const modifiers = { start_from_level_2: 'Start from level 2', more_fish: 'More fish', more_fishermen: 'More fishermen', two_spins_more: 'Two spins more', more_dynamites_hooks_bazookas: 'More dynamites, hooks and bazookas' };
const splashCourse = guideTable({
  name: 'bonuses-with-splash-modifiers', path: 'splash-extras/bonuses.csv.gz', guide: 'which-big-bass-splash-modifier-is-best',
  title: 'Which modifiers every bonus on the Big Bass Splash slots got, and what it paid',
  about: rows => `One row per bonus, the ones from spins and the bought ones: ${fmt(rows.length)} on ${new Set(rows.map(row => row.slot)).size} slots. How it was made and what the guide compared: splash-extras/README.md.`,
  fields: [
    slotField, ...placeFields('way_of_playing'),
    whole('scatters', 'scatters on the screen just before the free spins', 3),
    ...Object.entries({ start_from_level_2: 'the bonus began one level up', more_fish: 'there were more fish with money on the reels', more_fishermen: 'there were more fishermen on the reels', two_spins_more: 'the bonus began with two free spins more', more_dynamites_hooks_bazookas: 'the animations that add fish or a fisherman came more often' }).map(([name, text]) => ({ name, type: 'integer', description: `1 when ${text}, 0 when not`, constraints: { required: true, enum: [0, 1] } })),
    figure('total_x_bet', 'what the whole round paid, as a multiple of the standard bet'),
  ],
  primaryKey: ['slot', 'way_of_playing', 'session', 'round'],
});
const splashNames = Object.keys(modifiers), modifiersIn = row => splashNames.filter(name => row[name] === '1').length;
const splashWays = wholeWays(splashCourse, row => splashNames.every(name => row[name] === '0' || row[name] === '1'));
if (splashCourse) {
  // The super buy that always has all five has nothing to be compared with.
  const always = splashWays.filter(way => way.rows.every(row => modifiersIn(row) === 5)), compared = splashWays.filter(way => !always.includes(way)), payout = row => Number(row.total_x_bet);
  splashCourse.worth = splashNames.map(name => {
    const like = Map.groupBy(compared.flatMap(way => way.rows), row => [row.slot, row.way_of_playing, row.scatters, ...splashNames.filter(own => own !== name).map(own => row[own])].join());
    const times = [...like.values()].flatMap(rows => { const without = rows.filter(row => row[name] === '0').map(payout); return without.length < 5 ? [] : rows.filter(row => row[name] === '1').map(row => payout(row) / middleOf(without)); });
    return { name, bonuses: times.length, times: middleOf(times) };
  });
  const buys = compared.filter(way => way.mode === 'bonus_buy'), back = own => { const rows = buys.flatMap(way => way.rows.filter(row => own(modifiersIn(row))).map(row => payout(row) >= way.price)); return Math.round(100 * rows.filter(Boolean).length / rows.length); };
  if (always.length !== 1 || always[0].slot !== 'bigger-bass-splash' || buys.some(way => way.price !== 100)) throw new Error(`${splashCourse.path}: another buy than the super buy of Bigger Bass Splash always has all five modifiers, or a bonus buy costs another price than 100 times the bet; read splash-extras/README.md again`);
  mustSay('splash-extras/README.md', [
    `**${fmt(splashCourse.rows.length)} bonuses on ${new Set(splashWays.map(way => way.slot)).size} slots, ${splashWays.length} ways of playing**`, `The slots are ${andList([...new Set(splashWays.map(way => way.s.game))].sort())}.`, `those ${fmt(always[0].rows.length)} bonuses always have all five modifiers`,
    `Of the ${fmt(buys.reduce((sum, way) => sum + way.rows.length, 0))} bonuses bought for 100 times the bet, the ones without a modifier earned their price back in ${back(n => !n)} of 100 cases, the ones with three or more in ${back(n => n >= 3)} of 100.`,
  ]);
  // The ranges come from the guide, which drew them; the point has to lie inside its range, and the bonuses have to be as many.
  const told = fs.readFileSync(path.join(root, 'splash-extras/README.md'), 'utf8');
  for (const own of splashCourse.worth) { const [, times, low, high, bonuses] = told.match(new RegExp(`\\| ${modifiers[own.name]} \\| ([\\d.]+) times \\| ([\\d.]+) to ([\\d.]+) \\| ([\\d,]+) \\|`)) ?? []; if (times !== own.times.toFixed(2) || bonuses !== fmt(own.bonuses) || !(own.times > Number(low) && own.times < Number(high))) throw new Error(`splash-extras/README.md: ${modifiers[own.name]} is ${own.times.toFixed(2)} times over ${fmt(own.bonuses)} bonuses; take its line from the guide again`); }
}

// rng-memory/: does a spin depend on what came before it? No file of the site: tools/rng-memory.mjs counts both tables from the rounds above, writes
// them and the figures in rng-memory/README.md, and stops when they no longer say that no memory was found.
const memory = fs.existsSync(path.join(root, 'rng-memory')) ? writeMemory(root, studies.filter(s => s.standard.length).map(s => ({ slot: s.slot, game: s.game, rows: s.standard }))) : null;
const memoryGuide = 'how-does-a-slot-rng-work', inOrder = (names, fields) => { if (names.join() !== fields.map(field => field.name).join()) throw new Error(`a counted table has the columns ${names.join()}, described are ${fields.map(field => field.name).join()}`); return fields; };
const memoryTests = memory && guideTable({
  name: 'rng-memory-tests', path: 'rng-memory/results.csv', guide: memoryGuide,
  title: 'Does a spin depend on what came before it? What the spins after a spin that paid, after a big win and after ten dead spins did, per slot',
  about: rows => `One row per question and slot: ${cameBefore.length} questions, ${new Set(rows.map(row => row.slot)).size} slots, ${fmt(memory.spins)} standard spins.`,
  fields: inOrder(resultFields, [
    { name: 'came_before', type: 'string', description: 'what came before the spin in the same session', constraints: { required: true, enum: cameBefore } }, slotField,
    whole('spins_after', 'spins that came right after that', 1), whole('spins_after_that_paid', 'how many of them paid something'),
    whole('other_spins', 'all other spins of the slot that could be asked the same', 1), whole('other_spins_that_paid', 'how many of those paid something'),
    figure('share_after_percent', 'share of the spins after it that paid something, in percent', share), figure('share_other_percent', 'share of the other spins that paid something, in percent', share),
    figure('difference_low_95', 'lower end of the 95% range of the first share minus the second, in percentage points', {}), figure('difference_high_95', 'upper end of that range', {}),
  ]),
  primaryKey: ['came_before', 'slot'],
});
const memoryStreaks = memory && guideTable({
  name: 'dead-streaks', path: 'rng-memory/dead-streaks.csv', guide: memoryGuide,
  title: 'Streaks of dead spins per slot, beside the number that a draw without memory makes',
  about: rows => `One row per slot: ${rows.length} slots. A dead spin is a spin that paid nothing.`,
  fields: inOrder(streakFields, [
    slotField, whole('standard_spins', 'standard spins of the study', 1), whole('sessions', 'playing sessions they were played in', 1), whole('spins_that_paid', 'how many of the spins paid something'),
    ...streakLengths.flatMap(k => [whole(`streaks_of_${k}_or_more`, `streaks of at least ${k} dead spins in one session; a longer one counts once`), figure(`streaks_of_${k}_or_more_by_chance`, 'how many of them a draw without memory makes on average, with the same sessions and the same share of dead spins')]),
    whole('longest_streak', 'dead spins in the longest streak'),
  ]),
  primaryKey: ['slot'],
});

// money-split/: of every 100 bet on standard spins, what ordinary spins gave back, what bonus rounds gave back and what the game kept. Counted
// from the rounds above by tools/money-split.mjs, which writes the table and the figures in money-split/README.md.
const splitOf = s => { const { ci95: [low, high], stated } = s.modes.find(m => m.mode === 'standard'); return { slot: s.slot, game: s.game, rows: s.standard, other: s.other?.started, low, high, stated: stated.value }; };
const split = fs.existsSync(path.join(root, 'money-split')) ? writeSplit(root, studies.filter(s => s.standard.length).map(splitOf)) : null;
const per100 = (name, description, constraints) => figure(name, `${description}, per 100 credits bet`, constraints);
const splitTable = split && guideTable({
  name: 'money-split', path: 'money-split/slots.csv', guide: 'how-do-online-slots-work',
  title: 'Where 100 credits in bets go: what ordinary spins gave back, what bonus rounds gave back and what the game kept, per slot',
  about: rows => `One row per slot: ${rows.length} slots, ${fmt(split.spins)} standard spins. Counts with luck in them, not the RTP of the games.`,
  fields: inOrder(splitFields, [
    slotField, whole('standard_spins', 'standard spins of the study', 1), { name: 'bonus_rounds', type: 'integer', description: 'how many of them held a bonus round; empty where the slot has no bonus', constraints: { minimum: 1 } },
    per100('ordinary_spins_gave_back', 'what the spins without a bonus round paid'), { ...per100('bonus_rounds_gave_back', 'what the spins with a bonus round paid, everything in the round included'), constraints: { minimum: 0 }, description: 'what the spins with a bonus round paid, everything in the round included, per 100 credits bet; empty where the slot has no bonus, which counts as nothing in the average' },
    per100('game_kept', 'what did not come back (below zero where more came back than was bet)', {}), per100('returned', 'ordinary spins and bonus rounds together'),
    per100('returned_low_95', 'lower end of the 95% range of that return'), per100('returned_high_95', 'upper end of that range'),
    figure('best_hundredth_brought_percent', 'share of all money that came back which the best 1 in 100 spins brought, in percent', share), figure('paid_nothing_percent', 'spins that paid nothing, in percent', share),
    figure('paid_less_than_cost_percent', 'spins that paid something, but less than they cost, in percent', share), figure('paid_more_than_cost_percent', 'spins that paid more than they cost, in percent', share),
  ]),
  primaryKey: ['slot'],
});

// super-scatters/bonuses.csv.gz: the prize a super scatter pays beside the free spins, on the one counted slot where the study names it. The prizes
// follow from the number of super scatters, as the help screen of the game gives them: the ones at the start together, the added ones per time.
const superPrizes = { 1: 100, 2: 500, 3: 5000, 4: 50000 }, prizesOf = count => count ? Object.keys(superPrizes).map(Number).filter(size => size <= count).flatMap(size => prizesOf(count - size).map(rest => superPrizes[size] + rest)) : [0];
const prizeCourse = guideTable({
  name: 'bonuses-with-super-scatters', path: 'super-scatters/bonuses.csv.gz', guide: '/studies/sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys',
  title: 'What the super scatters of every bonus paid',
  about: rows => `One row per bonus, the ones from spins and the bought ones: ${fmt(rows.length)} on ${new Set(rows.map(row => row.slot)).size === 1 ? 'Sugar Rush Super Scatter' : `${new Set(rows.map(row => row.slot)).size} slots`}. How it was made: super-scatters/README.md.`,
  fields: [
    slotField, ...placeFields('way_of_playing'),
    whole('scatters', 'scatters on the screen that started the free spins, super scatters included', 3),
    whole('super_scatters_at_start', 'how many of them were super scatters'),
    whole('super_scatters_during', 'super scatters on the screens that added free spins'),
    whole('prize_x_bet', 'what the super scatters paid, at the start and during the free spins together, as a multiple of the standard bet'),
    whole('free_spins', 'free spins played in all, those won on the way included', 1),
    figure('total_x_bet', 'what the whole round paid, the prize included, as a multiple of the standard bet'),
  ],
  primaryKey: ['slot', 'way_of_playing', 'session', 'round'],
});
const prizeWays = wholeWays(prizeCourse, (row, s, mode, round) => {
  const [scatters, atStart, during, prize, played] = prizeCourse.fields.slice(4, 9).map(field => Number(row[field.name])), begun = startLine.get([row.slot, mode, row.session, row.round].join());
  if (begun && (Number(begun.super_scatters) !== atStart || Number(begun.free_spins_played) !== played || (during && played === Number(begun.free_spins_at_start)))) return false;
  return stepsOf(s, mode, round) === played && atStart <= scatters && prizesOf(during).includes(prize - (superPrizes[atStart] ?? 0)) && prize <= Number(row.total_x_bet) + 1e-9;
});
if (prizeCourse) {
  if (new Set(prizeWays.map(way => way.slot)).size !== 1) throw new Error(`${prizeCourse.path}: another slot than Sugar Rush Super Scatter; read super-scatters/README.md again`);
  // Every single prize: what is left after the prize of the start was won during the free spins.
  const single = rows => { const seen = Object.fromEntries(Object.values(superPrizes).map(size => [size, 0])); for (const row of rows) { const first = superPrizes[row.super_scatters_at_start] ?? 0; if (first) seen[first] += 1; let rest = Number(row.prize_x_bet) - first; for (const size of Object.values(superPrizes).reverse()) while (rest >= size) { seen[size] += 1; rest -= size; } } return seen; };
  const withPrize = rows => rows.filter(row => Number(row.prize_x_bet)).length, line = (name, rows) => `| ${name} | ${[rows.length, withPrize(rows), ...Object.values(single(rows))].map(fmt).join(' | ')} |`;
  prizeCourse.single = single(prizeCourse.rows); prizeCourse.withPrize = withPrize(prizeCourse.rows);
  mustSay('super-scatters/README.md', [
    `**${fmt(prizeCourse.rows.length)} bonuses on ${prizeWays[0].s.game}, ${prizeWays.length} ways of playing**`,
    ...prizeWays.map(way => line({ standard: 'Standard bet', ante: 'Ante bet', bonus_buy: 'Bonus buy', super_bonus_buy: 'Super bonus buy' }[way.mode], way.rows)), line('Together', prizeCourse.rows),
    `${word(prizeCourse.rows.filter(row => Number(row.super_scatters_at_start) && Number(row.super_scatters_during)).length).replace(/^./, letter => letter.toUpperCase())} bonuses had a prize at the start and another one during the free spins`,
  ]);
}

// false-wins/results.csv: four outcomes of a spin, held against its own cost. The counts and shares are counted again here; the ranges come from
// 4,000 draws of whole sessions.
const outcomes = { paid_nothing: 'spins that paid nothing', paid_less_than_cost: 'spins that paid something, but less than they cost', paid_exactly_cost: 'spins that paid exactly what they cost', paid_more_than_cost: 'spins that paid more than they cost' };
const outcomeRange = (name, low, high, what) => [figure(name, what, share), figure(low, 'lower end of its 95% range', share), figure(high, 'upper end of its 95% range', share)];
const falseWins = guideTable({
  name: 'wins-below-the-cost-of-a-spin', path: 'false-wins/results.csv', guide: '/data/losses-disguised-as-wins',
  title: 'How often a payout is worth less than the spin that brought it, per slot and way of playing',
  about: rows => `One row per study and way of playing: ${rows.length} on ${new Set(rows.map(row => row.slot)).size} slots. A spin that starts a bonus counts with everything that bonus paid; a bought bonus is no spin and stands apart in kind.`,
  fields: [
    slotField, { name: 'study', type: 'string', description: 'the study, as in the folder studies/<study>', constraints: { required: true } },
    { name: 'way_of_playing', type: 'string', description: 'the mode in rounds.csv of that study', constraints: { required: true, enum: allModes } },
    { name: 'kind', type: 'string', description: 'normal spin, ante bet or bought bonus', constraints: { required: true, enum: ['normal spin', 'ante bet', 'bought bonus'] } },
    figure('cost_credits', 'what one round cost, in demo credits'), figure('cost_in_bets', 'the same as a multiple of the standard bet', { minimum: 1 }),
    whole('sessions', 'playing sessions', 1), whole('spins', 'paid rounds: spins, or purchases where the kind is bought bonus', 1), ...Object.entries(outcomes).map(([name, what]) => whole(name, what)),
    ...outcomeRange('less_than_cost_per_100_that_paid', 'low_95', 'high_95', 'of every 100 that paid something, how many paid less than they cost'),
    ...outcomeRange('paid_something_per_100', 'paid_something_low_95', 'paid_something_high_95', 'of every 100, how many paid something'),
    ...outcomeRange('paid_more_per_100', 'paid_more_low_95', 'paid_more_high_95', 'of every 100, how many paid more than they cost'),
    { name: 'average_given_back_when_less_percent_of_cost', type: 'number', description: 'what the ones that paid less than they cost gave back on average, in percent of the cost; empty where none did', constraints: share },
  ],
  primaryKey: ['study', 'way_of_playing'],
});
const falseNormal = (falseWins?.rows ?? []).filter(row => row.kind === 'normal spin');
if (falseWins) {
  const own = studies.flatMap(s => s.modes.map(m => ({ s, m })));
  if (own.length !== falseWins.rows.length) throw new Error(`${falseWins.path}: ${falseWins.rows.length} rows for ${own.length} ways of playing`);
  for (const { s, m } of own) {
    const row = falseWins.rows.find(one => one.study === s.slug && one.way_of_playing === m.mode), less = m.paying - m.atLeast;
    const told = row && [row.slot, row.kind, ...['sessions', 'spins', ...Object.keys(outcomes)].map(name => Number(row[name])), ...['less_than_cost_per_100_that_paid', 'paid_something_per_100', 'paid_more_per_100'].map(name => Number(row[name]).toFixed(2))].join();
    const counted = [s.slot, m.kind === 'buy' ? 'bought bonus' : m.mode === 'standard' ? 'normal spin' : 'ante bet', m.sessions, m.rounds, m.rounds - m.paying, less, m.atLeast - m.ahead, m.ahead, ...[less / m.paying, m.paying / m.rounds, m.ahead / m.rounds].map(part => (100 * part).toFixed(2))].join();
    if (told !== counted) throw new Error(`${falseWins.path}: ${s.slug}, ${m.mode} says ${told}, the rounds give ${counted}`);
  }
}
const lessOf = rows => rows.reduce((sum, row) => sum + Number(row.paid_less_than_cost), 0) / rows.reduce((sum, row) => sum + Number(row.spins) - Number(row.paid_nothing), 0), lessPer100 = row => Number(row.less_than_cost_per_100_that_paid);
const falseOrder = [...falseNormal].sort((a, b) => lessPer100(a) - lessPer100(b)), gameOf = row => studies.find(s => s.slug === row.study).game;

// no-bonus/slots.csv: stretches of 100 standard spins on every counted slot, beside the one that has no bonus. Every row is counted again here. The
// stretches run over the borders of the sessions, as in middle_100_spin_return_percent of summary.csv.
const part = { minimum: 0, maximum: 1 };
const calm = guideTable({
  name: 'stretches-of-100-spins', path: 'no-bonus/slots.csv', guide: '/studies/jokers-jewels-50000-spins',
  title: 'What 100 standard spins gave back on every counted slot, their best spin and their longest run without a win',
  about: rows => `One row per slot: ${rows.length}. Joker's Jewels is the only one without a bonus. One slot beside the others, without a test: it says nothing about slots without a bonus in general.`,
  fields: [
    slotField, whole('standard_spins', 'standard spins of the study, of the first count where a slot was counted twice', 1), whole('stretches_of_100', 'the stretches of 100 spins they make in the order they were played, the sessions laid end to end', 1),
    figure('back_of_100_p10', 'what a stretch gave back for every 100 bets staked: 1 in 10 gave back less than this'), figure('back_of_100_middle', 'the same for the middle stretch'), figure('back_of_100_p90', 'and 1 in 10 gave back more than this'),
    figure('share_ahead', 'share of the stretches that gave back at least what they cost', part), figure('share_lost_more_than_half', 'share of the stretches that gave back less than half', part),
    figure('best_spin_x_bet_middle', 'the best spin inside a stretch, everything its bonus paid included, as a multiple of the bet: the middle one'),
    ...[10, 50, 100].map(size => figure(`share_with_${size}x`, `share of the stretches with a spin that paid ${size} times the bet or more`, part)),
    figure('longest_silence_middle', 'the longest run of spins without a win inside a stretch: the middle one'), figure('longest_silence_p90', 'the same: 1 stretch in 10 had a longer one'),
    whole('winning_spins', 'spins that paid anything', 1), figure('share_of_wins_under_the_bet', 'share of those that paid less than the bet', part),
  ],
  primaryKey: ['slot'],
});
if (calm) {
  const longestSilence = rows => rows.reduce(([run, most], row) => { const now = paid(row) ? 0 : run + 1; return [now, Math.max(most, now)]; }, [0, 0])[1], counted = studies.filter(s => s.standard.length);
  if (calm.rows.length !== counted.length) throw new Error(`${calm.path}: ${calm.rows.length} rows for ${counted.length} slots`);
  for (const s of counted) {
    const row = calm.rows.find(own => own.slot === s.slot), stretches = Array.from({ length: Math.floor(s.standard.length / 100) }, (_, i) => s.standard.slice(100 * i, 100 * i + 100)), wins = s.standard.filter(paid);
    const upOf = value => stretches.map(value).sort((a, b) => a - b), back = upOf(rows => 100 * rows.reduce((sum, own) => sum + micro(own.paid), 0) / rows.reduce((sum, own) => sum + micro(own.cost), 0)), best = upOf(rows => Math.max(...rows.map(own => own.paid / own.cost))), silence = upOf(longestSilence);
    const partOf = (list, test) => list.filter(test).length / list.length, from = size => partOf(best, value => value >= size - 1e-9);
    const own = [s.standard.length, stretches.length, quantile(back, 0.1), quantile(back, 0.5), quantile(back, 0.9), partOf(back, value => value >= 100 - 1e-9), partOf(back, value => value < 50 - 1e-9), quantile(best, 0.5), from(10), from(50), from(100), quantile(silence, 0.5), quantile(silence, 0.9), wins.length, partOf(wins, win => micro(win.paid) < micro(win.cost))];
    calm.fields.slice(1).forEach((field, i) => { const told = row?.[field.name] ?? '', room = field.name.startsWith('share') ? 0.00005 : 0.005; if (told === '' || Math.abs(Number(told) - own[i]) > room + 1e-9) throw new Error(`${calm.path}: ${s.slot}, ${field.name} says ${told}, the rounds give ${own[i]}`); });
  }
  calm.own = calm.rows.find(row => noBonus.includes(row.slot)); calm.of = field => calm.rows.map(row => Number(row[field]));
  if (noBonus.length !== 1 || Number(calm.own.share_with_10x) !== Math.max(...calm.of('share_with_10x')) || Number(calm.own.share_with_100x) !== Math.min(...calm.of('share_with_100x'))) throw new Error(`${calm.path}: the slot without a bonus no longer stands at both ends, or there is more than one; write its sentences anew`);
}

// winners-list/big-wins-lists-and-spins.csv: our rows are counted again here. The rows about public bet lists are not ours: each has to name its source and licence.
const bigWins = guideTable({
  name: 'big-wins-on-bet-lists-and-in-spins', path: 'winners-list/big-wins-lists-and-spins.csv', guide: 'are-the-wins-on-a-casino-site-real',
  title: 'How often a win of 2, 10, 100 or 1,000 times the bet stands on public bet lists, and how often it came in counted demo spins',
  about: rows => `${word(rows.filter(row => !row.wins).length).replace(/^./, letter => letter.toUpperCase())} rows on public bet lists, from The Betaro Slot Study 2026 (CC BY 4.0, not our count), and ${rows.filter(row => row.wins).length} on our own standard spins: four sizes of win for every slot and for all of them together.`,
  fields: [
    { name: 'source', type: 'string', description: 'whose figure it is, with the address and the licence', constraints: { required: true } },
    { name: 'share_of', type: 'string', description: 'what the share is a share of', constraints: { required: true, enum: ['bets on public bet lists', 'counted demo spins at the normal bet'] } },
    { name: 'slot', type: 'string', description: 'the slot, as in its address https://slotaudit.com/games/<slot>, or the group of slots', constraints: { required: true } },
    whole('rounds', 'bets on the lists, or counted spins', 1),
    { name: 'win_of_at_least_times_the_bet', type: 'integer', description: 'the size of win: this many times the bet or more', constraints: { required: true, enum: [2, 10, 100, 1000] } },
    { name: 'wins', type: 'integer', description: 'how many there were; empty in the rows about the lists, whose source gives the share only', constraints: { minimum: 0 } },
    figure('share', 'the share of rounds with such a win, from 0 to 1', { minimum: 0, maximum: 1 }),
    { name: 'one_in', type: 'number', description: 'the same as one in how many rounds; empty where there was none', constraints: { minimum: 1 } },
    ...['low', 'high'].map(end => ({ name: `share_${end}_95`, type: 'number', description: `${end === 'low' ? 'lower' : 'upper'} end of the 95% range of the share; only for all counted slots together`, constraints: { minimum: 0, maximum: 1 } })),
  ],
  primaryKey: ['share_of', 'slot', 'win_of_at_least_times_the_bet'],
});
const winSizes = [2, 10, 100, 1000], listRows = (bigWins?.rows ?? []).filter(row => row.share_of === 'bets on public bet lists'), allSlotsRow = size => bigWins.rows.find(row => row.slot === `all ${studies.length} counted slots` && Number(row.win_of_at_least_times_the_bet) === size);
if (bigWins) {
  if (listRows.length !== 4 || listRows.some(row => !/^The Betaro Slot Study 2026, https:\/\/betaro\.net\/\S+ \(CC BY 4\.0\)$/.test(row.source) || row.wins)) throw new Error(`${bigWins.path}: the rows about the bet lists have to be four, each with its source and licence and without a count`);
  const winsOf = (rows, size) => rows.filter(row => micro(row.paid) >= size * micro(row.cost)).length, expected = studies.flatMap(s => winSizes.map(size => [s.slot, s.standard.length, size, winsOf(s.standard, size)]));
  for (const size of winSizes) { const own = expected.filter(row => row[2] === size); expected.push([`all ${studies.length} counted slots`, own.reduce((sum, row) => sum + row[1], 0), size, own.reduce((sum, row) => sum + row[3], 0)]); }
  const ours = new Set(bigWins.rows.filter(row => !listRows.includes(row)).map(row => [row.slot, row.rounds, row.win_of_at_least_times_the_bet, row.wins].join()));
  if (ours.size !== expected.length || expected.some(row => !ours.has(row.join()))) throw new Error(`${bigWins.path}: ${ours.size} rows of ours, ${expected.length} expected; not counted like this: ${expected.filter(row => !ours.has(row.join())).slice(0, 3).join(' / ')}`);
}

// bonus-replay/results.csv: a casino bonus played again on the standard spins, in the order they fell. Four cells (100 bets at 10, 20, 35 and 50
// times) are played again here; replay.py beside the table plays every one.
const replayed = guideTable({
  name: 'casino-bonus-played-again', path: 'bonus-replay/results.csv', guide: 'chance-of-clearing-a-casino-bonus',
  title: 'How often a casino bonus is cleared, by its size in bets and its wagering, played on counted slot spins',
  about: rows => `One row per bonus in bets and wagering: ${rows.length}. The bonus is played with none of your own money in it, at one fixed bet, on the standard spins of ${studies.length} slots; the shares are the plain average of the slots. Which slot stands lowest or highest is mostly luck. bonus-replay/replay.py plays the bonuses.`,
  fields: [
    whole('bets_at_start', 'the money at the start, in bets', 1), figure('times_to_stake', 'the wagering: how many times that start has to be staked', { minimum: 1 }), whole('spins_needed', 'spins that takes', 1),
    whole('runs', 'how often it was played: from every hundredth spin of a slot, where all the spins it needs still follow', 1), whole('runs_sharing_no_spin', 'how many runs fit without using a spin twice', 1),
    figure('finished_percent', 'runs that staked it all, in percent', share), figure('finished_low95', 'lower end of its 95% range', share), figure('finished_high95', 'upper end of its 95% range', share),
    figure('lowest_slot_percent', 'the same share on the slot with the fewest', share), figure('highest_slot_percent', 'and on the slot with the most', share),
    figure('start_or_more_left_percent', 'runs that finished with the start or more left, in percent of all runs', share), figure('start_or_more_low95', 'lower end of its 95% range', share), figure('start_or_more_high95', 'upper end of its 95% range', share),
    figure('half_or_more_left_percent', 'runs that finished with half of the start or more left, in percent of all runs', share), figure('average_left_percent_of_start', 'what was left on average, in percent of the start, a run that did not finish as nothing'),
    figure('average_spins_played', 'spins a run lasted on average'), figure('middle_left_when_finished_percent_of_start', 'what the middle one of the finished runs had left, in percent of the start'),
    figure('finished_percent_from_blocks', 'finished_percent by a second method, on blocks of 50 spins in a row drawn at random', share),
  ],
  primaryKey: ['bets_at_start', 'times_to_stake'],
});
const replayedAt = times => replayed.rows.find(row => row.bets_at_start === '100' && row.times_to_stake === String(times));
if (replayed) {
  if (!fs.existsSync(path.join(root, 'bonus-replay/replay.py'))) throw new Error('bonus-replay/replay.py is not beside its table');
  for (const row of replayed.rows) if (Number(row.spins_needed) !== Math.ceil(row.bets_at_start * row.times_to_stake) || !(Number(row.finished_low95) <= Number(row.finished_percent) && Number(row.finished_percent) <= Number(row.finished_high95))) throw new Error(`${replayed.path}: ${row.bets_at_start} bets at ${row.times_to_stake} times does not add up`);
  for (const times of [10, 20, 35, 50]) {
    const need = 100 * times;
    let runs = 0;
    const shares = studies.map(s => {
      const line = [0], bet = micro(s.standard[0].cost);
      for (const row of s.standard) line.push(line.at(-1) + micro(row.paid) - micro(row.cost));
      let own = 0, done = 0;
      for (let begin = 0; begin + need < line.length; begin += 100) {
        // Less than one bet left before the last spin: the bonus is gone.
        let at = begin + 1;
        while (at < begin + need && line[at] - line[begin] >= -99 * bet) at += 1;
        own += 1; done += at === begin + need;
      }
      runs += own;
      return done / own;
    });
    const row = replayedAt(times), finished = 100 * shares.reduce((sum, part) => sum + part, 0) / shares.length;
    if (Number(row.runs) !== runs || Math.abs(Number(row.finished_percent) - finished) > 0.0051) throw new Error(`${replayed.path}: 100 bets at ${times} times says ${row.runs} runs and ${row.finished_percent}%, the rounds give ${runs} and ${finished.toFixed(2)}%`);
  }
}

// What README.md, LICENSE-DATA.md and the abstract say about each guide or page; one whose files are not in this folder is left out.
// casinos/licence-holders.csv and countries.csv: every company on the licence lists and what a visitor sees there. withdrawals/: what casinos say about
// paying out. Both are what somebody else states, never a count of ours; the sums are held against each other and against casinos/stated-rtp.csv.
const text = (name, description, needed = true, more = {}) => ({ name, type: 'string', description, constraints: { ...(needed ? { required: true } : {}), ...more } });
const number = (name, description) => ({ name, type: 'integer', description, constraints: { required: true, minimum: 0 } });
const optional = (name, type, description) => ({ name, type, description });
const day = (name, description) => ({ name, type: 'date', description, constraints: { required: true } });
const market = text('country', 'the market of the licence, as in its address on slotaudit.com'), pageOnSite = text('source', 'the page on slotaudit.com this table belongs to');
const seenWords = { 'figures read': 'figures_read_at', 'shows no rtp': 'shows_no_rtp', 'figure not usable': 'figure_not_usable', 'not checked': 'not_checked' };
const holders = guideTable({
  name: 'casino-licence-holders', path: 'casinos/licence-holders.csv', guide: '/casinos',
  title: 'Every company on the online casino licence lists that were read, and whether a visitor sees an RTP there',
  about: rows => `One row per licence holder and market: ${rows.length} rows, ${new Set(rows.map(row => row.country)).size} countries and regions. Read from the Netherlands, without an account.`,
  fields: [
    market, text('regulator', 'the regulator of that market'), text('licence_holder', "the company, as named in the regulator's register"),
    text('brands', 'its casino brands with a figure in stated-rtp.csv, separated by semicolons', false), text('sites', 'its sites as in the register, separated by semicolons', false),
    text('what_a_visitor_sees', 'figures read (a public page prints an RTP that could be used), shows no rtp, figure not usable, or not checked (its pages could not be read)', true, { enum: Object.keys(seenWords) }),
    text('note', 'what was met on the site', false), number('casinos_with_figures', 'casinos of this company with a figure in stated-rtp.csv'), number('figures_read', 'figures read there, a page shown by two brands counted once'),
    number('figures_compared', "how many of them could be compared with the studio's top figure"), number('below_top', 'how many of those were below it'),
    text('register', 'address of the register'), day('register_read_on', 'date the register was read'), text('country_page', 'the page of the market on slotaudit.com'), pageOnSite,
  ],
  primaryKey: ['country', 'licence_holder'],
});
const markets = guideTable({
  name: 'casino-countries', path: 'casinos/countries.csv', guide: '/casinos',
  title: 'The markets whose licence lists were read: how many companies, and at how many a visitor sees an RTP',
  about: rows => `One row per market: ${rows.length} countries and regions, the sums of licence-holders.csv.`,
  fields: [
    market, text('name', 'the market in words'), text('regulator', 'its regulator'), text('register_name', 'the register, in words'), text('register', 'address of the register'), day('register_read_on', 'date the register was read'),
    number('licence_holders', 'companies in the register with a licence for online casino games'), number('figures_read_at', 'companies where an RTP could be read'), number('shows_no_rtp', 'companies whose public pages show none'),
    number('figure_not_usable', 'companies that print a figure that could not be used'), number('not_checked', 'companies whose pages could not be read'), number('figures_read', 'figures read'), number('figures_compared', "figures that could be compared with the studio's top figure"),
    number('below_top', 'how many of those were below it'), text('country_page', 'the page of the market on slotaudit.com'), pageOnSite,
  ],
  primaryKey: ['country'],
});
const sumOf = (rows, field) => rows.reduce((sum, row) => sum + Number(row[field]), 0), seenAt = words => holders.rows.filter(row => row.what_a_visitor_sees === words).length;
if (holders && markets) {
  for (const row of markets.rows) {
    const own = holders.rows.filter(holder => holder.country === row.country), wrong = own.length !== Number(row.licence_holders) || Object.entries(seenWords).some(([words, field]) => own.filter(holder => holder.what_a_visitor_sees === words).length !== Number(row[field])) || ['figures_read', 'figures_compared', 'below_top'].some(field => sumOf(own, field) !== Number(row[field]));
    if (wrong) throw new Error(`casinos/countries.csv: ${row.country} is not the sum of its rows in licence-holders.csv`);
  }
  const once = casinoBytes.toString('utf8').trim().split('\n').slice(1).map(line => Object.fromEntries(cellsOf(line).map((cell, i) => [casinoHeader[i], cell]))).filter(row => !row.counted_once_with);
  for (const [field, there] of [['figures_read', once.length], ['figures_compared', once.filter(row => row.compared === 'true').length], ['below_top', once.filter(row => row.below_top === 'true').length]]) if (sumOf(holders.rows, field) !== there) throw new Error(`casinos/licence-holders.csv: ${field} adds up to ${sumOf(holders.rows, field)}, stated-rtp.csv has ${there}`);
}
const payouts = guideTable({
  name: 'withdrawals-casinos', path: 'withdrawals/casinos.csv', guide: 'how-long-does-a-casino-withdrawal-take',
  title: 'The shortest and the longest withdrawal time each casino names, and what it says it can cost',
  about: rows => `One row per casino: ${rows.length} casinos in ${new Set(rows.map(row => row.country)).size} countries and regions. The casinos' own promises; no payout was tested.`,
  fields: [
    market, text('casino', 'the brand'), text('casino_id', 'the brand as in its address on slotaudit.com'), text('shortest_named', 'the shortest time it names for itself, in English; empty where it names none', false),
    text('longest_named', 'the longest time it names; empty where it names none', false), { name: 'handled_within_24_hours', type: 'boolean', description: 'true where it says it handles a request within 24 hours', constraints: { required: true } },
    text('cost_named', 'what it says a withdrawal can cost; empty where nothing was found, which is not the same as free', false), number('pages_read', 'pages behind the row'), day('read_on', 'the day they were read'),
    text('casino_page', 'the page of the casino on slotaudit.com'), pageOnSite,
  ],
  primaryKey: ['country', 'casino_id'],
});
const stepOf = (own, words) => [text(`${own}_time`, `${words}, as printed`, false), optional(`${own}_hours_from`, 'number', 'the same in hours, from; empty where the page gives no number'), optional(`${own}_hours_to`, 'number', 'the same in hours, to'), optional(`${own}_working_days`, 'boolean', 'true where the page counts in working days, 24 hours each')];
const payoutTimes = guideTable({
  name: 'withdrawals-times', path: 'withdrawals/times.csv', guide: 'how-long-does-a-casino-withdrawal-take',
  title: 'What casinos print about withdrawals, page by page and per way of being paid',
  about: rows => `${rows.length} rows from ${new Set(rows.map(row => row.page)).size} pages, each read twice. The casinos' own words; no payout was tested.`,
  fields: [
    market, text('casino', 'the brand'), text('casino_id', 'the brand as in its address on slotaudit.com'), text('page', "the casino's page"), { name: 'read_first', type: 'datetime', description: 'first visit, UTC', constraints: { required: true } }, { name: 'read_again', type: 'datetime', description: 'second visit, UTC', constraints: { required: true } },
    ...stepOf('casino', 'the time the casino names for its own part'), text('way_to_be_paid', 'the card, bank or wallet the row is about', false), ...stepOf('payment', 'the time it names for the payment after the approval'),
    text('smallest', 'smallest withdrawal named, as printed', false), text('largest', 'largest withdrawal named, as printed', false), text('fee', 'fee named, as printed', false), optional('weekend', 'boolean', 'whether it says it pays out in the weekend; empty where it does not say'),
    text('checks', 'what it says it can ask for first', false), text('quote', "the casino's words, at most 15"), text('quote_in_english', 'what they mean; empty where the page is in English', false), text('note', 'what was noted beside it', false), pageOnSite,
  ],
});
if (payouts && payoutTimes) for (const row of payouts.rows) {
  const pages = new Set(payoutTimes.rows.filter(own => own.country === row.country && own.casino_id === row.casino_id).map(own => own.page)).size;
  if (pages !== Number(row.pages_read)) throw new Error(`withdrawals/casinos.csv: ${row.casino}, ${row.country} has ${row.pages_read} pages, times.csv ${pages}`);
}
// bonus-lists/: the games casinos print as left out of a bonus. Their lists, not ours; the counts per casino are held against the lines.
const bonusCasinos = guideTable({
  name: 'bonus-lists-casinos', path: 'bonus-lists/casinos.csv', guide: 'which-slots-do-not-count-towards-a-casino-bonus',
  title: 'Casinos that print by name which slots do not count, or count for less, towards a bonus',
  about: rows => `One row per casino: ${rows.length} casinos. The lists are the casinos' own.`,
  fields: [
    text('casino', 'the brand'), text('casino_id', 'the brand as in its address on slotaudit.com'), text('countries', 'the markets whose list was read, separated by semicolons'), number('games_named', 'different names on its lists'),
    text('counts_for', 'which of the values of games.csv it uses, separated by semicolons'), text('list_says', 'the words above the list'), text('in_english', 'what they mean'),
    text('same_house_as', 'casino_id of another casino in the table with the same list or nearly the same one: count the two as one', false), text('list_pages', 'addresses of the lists, separated by spaces'), day('read_on', 'the day they were read'),
    text('casino_page', 'the page of the casino on slotaudit.com, where it has one', false), pageOnSite,
  ],
  primaryKey: ['casino_id'],
});
const bonusGames = guideTable({
  name: 'bonus-lists-games', path: 'bonus-lists/games.csv', guide: 'which-slots-do-not-count-towards-a-casino-bonus',
  title: 'The games on those lists, as printed',
  about: rows => `One row per game, casino, market and offer: ${fmt(rows.length)} rows. Most lists print no studio, so two slots with one name can be mixed up.`,
  fields: [
    market, text('casino', 'the brand'), text('casino_id', 'the brand as in its address on slotaudit.com'), text('game_as_printed', 'the name as it stands on the list'),
    text('counts_for', 'share of a bet that counts towards the wagering, or excluded where the list only says the game is left out', true, { enum: ['0%', '10%', '25%', '70%', 'excluded'] }), text('offer', 'the bonus the list belongs to'),
    text('slot_id', 'the slot the name was taken for, as in its address on slotaudit.com; empty where that is not sure or there is no page', false), text('slot_page', 'the page of that slot', false), text('series_of', 'where the list names a series: its first slot', false),
    text('list_page', 'address of the list'), { name: 'read_first', type: 'datetime', description: 'first visit, UTC', constraints: { required: true } }, { name: 'read_again', type: 'datetime', description: 'second visit, UTC', constraints: { required: true } }, pageOnSite,
  ],
  primaryKey: ['country', 'casino_id', 'game_as_printed', 'counts_for', 'offer'],
});
if (bonusCasinos && bonusGames) for (const row of bonusCasinos.rows) {
  const names = new Set(bonusGames.rows.filter(own => own.casino_id === row.casino_id).map(own => `${own.game_as_printed} ${own.counts_for}`)).size;
  if (names !== Number(row.games_named)) throw new Error(`bonus-lists/casinos.csv: ${row.casino} names ${row.games_named} games, games.csv has ${names}`);
}
// real-reels/: the reels of a slot, rebuilt from the windows its spins showed. reels.csv holds them, sets.csv the odds of the bonus that follow from
// them, prizes.csv how often each prize comes. Every set of reels is laid beside its row, and the odds of the bonus are worked out again from the reels.
const stripGuide = 'how-many-symbols-are-on-a-slot-reel', stripSetField = { name: 'set_of_reels', type: 'string', description: 'the number the game gives this set of reels; - where it names none', constraints: { required: true } }, stripBetField = { name: 'extra_bet', type: 'string', description: 'yes for spins with the ante bet, no for standard spins', constraints: { required: true, enum: ['yes', 'no'] } };
const rebuiltReels = guideTable({
  name: 'rebuilt-reels', path: 'real-reels/reels.csv', guide: stripGuide,
  title: 'The reels of counted slots as they can be rebuilt from their spins, symbol by symbol',
  about: rows => `One row per reel: ${rows.length} reels of ${new Set(rows.map(row => row.slot)).size} slots, in the official demo on the days of the count. A casino can run another version with other reels. How it was made: real-reels/METHOD.md.`,
  fields: [
    slotField, stripSetField, stripBetField, whole('spins_on_this_set', 'counted spins that ran on this set', 1), whole('reel', 'which reel, from the left', 1), whole('places', 'the places on the reel', 1),
    { name: 'symbols_in_order', type: 'string', description: 'the symbol on every place, in order, as the number the game uses for it, with a space between them; after the last one comes the first again', constraints: { required: true } },
    { name: 'orders_that_fit', type: 'string', description: 'in how many orders the pieces of this reel fit together; 1 when only this one does. The odds are the same in each', constraints: { required: true } },
  ],
  primaryKey: ['slot', 'set_of_reels', 'extra_bet', 'reel'],
});
const reelSets = guideTable({
  name: 'rebuilt-reel-sets', path: 'real-reels/sets.csv', guide: stripGuide,
  title: 'Every set of reels of those slots: its places, its bonus symbols, how often the bonus stands on the first screen on paper and how often it was counted',
  about: rows => `One row per set of reels: ${rows.length}, of which ${rows.filter(row => row.rebuilt === 'yes').length} could be rebuilt whole. On paper means: worked out with every place as likely as the next.`,
  fields: [
    slotField, stripBetField, stripSetField, whole('spins', 'counted spins that ran on this set', 1), { name: 'rebuilt', type: 'string', description: 'yes when every reel of the set could be rebuilt; no when one did not close', constraints: { required: true, enum: ['yes', 'no'] } },
    { name: 'places_per_reel', type: 'string', description: 'the places on each reel, with a space between them; empty when not rebuilt' }, { name: 'bonus_symbols_per_reel', type: 'string', description: 'how many of them hold the bonus symbol; empty when not rebuilt or when no bonus symbol was looked for' },
    { name: 'bonus_symbols_needed', type: 'integer', description: 'how many the screen has to show for the bonus; empty when none was looked for', constraints: { minimum: 1 } },
    { name: 'one_in_on_paper', type: 'string', description: 'the bonus stands on the first screen once in this many spins, by these reels; never when it cannot; empty when not worked out' },
    { name: 'counted_on_first_screen', type: 'integer', description: 'how many of the counted spins on this set showed enough bonus symbols on the first screen', constraints: { minimum: 0 } },
  ],
  primaryKey: ['slot', 'extra_bet', 'set_of_reels'],
});
const paperPrizes = guideTable({
  name: 'prizes-on-paper', path: 'real-reels/prizes.csv', guide: stripGuide,
  title: 'How often each prize of the pay table comes on the ordinary spins, worked out on the rebuilt reels',
  about: rows => `One row per slot, symbol and number of them: ${rows.length} rows for ${word(new Set(rows.map(row => row.slot)).size)} slots. Worked out, not counted.`,
  fields: [
    slotField, { name: 'symbol', type: 'string', description: 'the symbol, in words', constraints: { required: true } }, whole('how_many', 'how many of them in one win', 2), figure('pays_times_the_bet', 'what that pays, as a multiple of the bet'),
    figure('one_in_spins_on_paper', 'once in this many spins at least one line, or on Buffalo King one way from the left, holds exactly that many, wilds counted in', { minimum: 1 }),
  ],
  primaryKey: ['slot', 'symbol', 'how_many'],
});
// Counted, on the page of the guide, and without a study of their own yet: DATA-DICTIONARY.md names them.
const reelsWithoutStudy = ['fire-hot-100', 'fire-hot-20', 'fire-hot-40', 'fire-hot-5'];
const stripTables = [rebuiltReels, reelSets, paperPrizes], wholeSets = (reelSets?.rows ?? []).filter(row => row.rebuilt === 'yes');
if (stripTables.every(Boolean)) {
  const keyOf = row => [row.slot, row.set_of_reels, row.extra_bet].join(), laid = Map.groupBy(rebuiltReels.rows, keyOf), stop = (row, what) => { throw new Error(`real-reels/: ${keyOf(row)}: ${what}`); };
  if (laid.size !== wholeSets.length) throw new Error(`real-reels/: ${laid.size} sets in reels.csv, ${wholeSets.length} rebuilt in sets.csv`);
  // How often `need` or more of one symbol stand on a screen of that many rows, every place as likely as the next.
  const oneIn = (reels, symbol, need, rows) => {
    let odds = [1];
    for (const reel of reels) {
      const shown = reel.map((_, at) => Array.from({ length: rows }, (_, k) => reel[(at + k) % reel.length]).filter(own => own === symbol).length), next = [];
      odds.forEach((chance, had) => shown.forEach(more => { next[had + more] = (next[had + more] ?? 0) + chance / reel.length; }));
      odds = Array.from(next, own => own ?? 0);
    }
    return 1 / odds.slice(need).reduce((sum, own) => sum + own, 0);
  };
  for (const row of wholeSets) {
    const reels = (laid.get(keyOf(row)) ?? stop(row, 'no reels')).map(own => own.symbols_in_order.split(' ')), told = row.bonus_symbols_per_reel;
    if (laid.get(keyOf(row)).some((own, at) => Number(own.reel) !== at + 1 || Number(own.places) !== reels[at].length || own.spins_on_this_set !== row.spins) || reels.map(reel => reel.length).join(' ') !== row.places_per_reel) stop(row, 'the reels are not the ones of its row in sets.csv');
    if (!told) continue;
    const symbols = [...new Set(reels.flat()), 'none'].filter(own => reels.map(reel => reel.filter(symbol => symbol === own).length).join(' ') === told);
    const fits = symbols.some(own => [3, 4, 5, 7].some(rows => { const once = oneIn(reels, own, Number(row.bonus_symbols_needed), rows); return row.one_in_on_paper === 'never' ? once === Infinity : Math.abs(once - Number(row.one_in_on_paper)) < 0.051; }));
    if (!fits) stop(row, `${row.one_in_on_paper} does not come out of its reels`);
  }
  for (const [key, rows] of Map.groupBy(reelSets.rows, row => [row.slot, row.extra_bet].join())) {
    if (reelsWithoutStudy.includes(rows[0].slot) && !studies.some(s => s.slot === rows[0].slot)) continue;
    const mode = studies.filter(s => s.slot === rows[0].slot).flatMap(s => s.modes).find(m => m.mode === (rows[0].extra_bet === 'yes' ? 'ante' : 'standard')), spins = rows.reduce((sum, row) => sum + Number(row.spins), 0);
    if (!mode || spins < mode.rounds || spins > 1.05 * mode.rounds) throw new Error(`real-reels/sets.csv: ${key} has ${spins} spins, its study ${mode?.rounds}`);
  }
  if (reelsWithoutStudy.some(slot => studies.some(s => s.slot === slot))) throw new Error('real-reels/: a slot that had no study has one now; take it out of reelsWithoutStudy and out of the sentences about them');
  if (paperPrizes.rows.some(row => !laid.has([row.slot, wholeSets.find(own => own.slot === row.slot)?.set_of_reels, 'no'].join()))) throw new Error('real-reels/prizes.csv: a slot without rebuilt reels');
}

// toto-casino/slots.csv: what one casino prints for every slot it has. The casino's own figure beside the studio's; nobody measured either of them.
const totoWords = { same: ['the same', 'the same as far as the studio gives decimals'], lower: ['lower than the studio says', 'a lower version the studio names', 'a lower version the owner of the studio names', 'lower, and not one of the versions the studio names'], higher: ['higher than the studio says'], other: ['inside the range of the studio', 'too round to say', 'a second figure of the studio or its owner', 'the alternative version of the studio', 'the figure with an extra bet', 'the two do not measure the same thing', 'not a slot', 'a slip on the page of TOTO'] };
const toto = guideTable({
  name: 'toto-casino-stated-rtp', path: 'toto-casino/slots.csv', guide: '/casinos/toto-casino/slots-by-rtp',
  title: 'The RTP that TOTO Casino prints on the page of every slot it has, beside the figure of the studio',
  about: rows => `One row per page: ${fmt(rows.length)}. Stated by the casino and by the studios, not measured by anybody here.`,
  fields: [
    text('slot', 'the slot, as TOTO names it'), text('studio_as_toto_names_it', 'the studio, as TOTO names it'), figure('rtp_printed_by_toto', 'the RTP on the page of TOTO Casino, in percent', share),
    text('toto_says_changed_since', 'the day on which that page says the RTP was changed; no date given where it says so without a day; empty where it says nothing', false),
    day('read_first', 'the day the page was read'), { name: 'read_again', type: 'date', description: 'the day it was read a second time, with the same figure; empty for one page that was gone by then' }, text('toto_page', 'the page that was read'),
    { name: 'rtp_of_the_studio', type: 'number', description: 'the RTP the studio gives, in percent; empty where none was found', constraints: share }, optional('difference_in_points', 'number', 'the first minus the second, in percentage points; empty where the two cannot be compared'),
    text('beside_the_studio', 'what the two say beside each other; empty where there is nothing to compare', false, { enum: Object.values(totoWords).flat() }), text('slotaudit_page', 'the page of the slot on slotaudit.com, where there is one', false),
  ],
  primaryKey: ['toto_page'],
});
if (toto) for (const row of toto.rows) {
  const gap = Number(row.rtp_printed_by_toto) - Number(row.rtp_of_the_studio), words = row.beside_the_studio, wrong = row.difference_in_points && (!row.rtp_of_the_studio || Math.abs(gap - Number(row.difference_in_points)) > 0.0051);
  if (wrong || (totoWords.lower.includes(words) && gap > 0) || (totoWords.higher.includes(words) && gap <= 0) || (words === 'the same' && Math.abs(gap) > 0.0551) || !row.toto_page.startsWith('https://casino.toto.nl/casino/games/')) throw new Error(`${toto.path}: the row of ${row.slot} does not add up`);
}
// Mega Joker is left out, as on the page: it has two figures that are both right.
const totoCompared = toto?.rows.filter(row => row.difference_in_points && row.slot !== 'Mega Joker') ?? [];

// beside-the-original/results.csv: four figures of one slot beside the same four of another, each from its own standard spins. The values, their
// differences, the distances and the chances of the first two questions are worked out again; the ranges come from drawing again, and are not.
// The two distances of the second pair in the file are 0.112 and 0.104 where whole numbers give 0.110 and 0.101: the amounts behind them were not
// rounded, so some equal ones were taken for different. DATA-DICTIONARY.md says so.
const pairQuestions = { wins: 'the share of the spins that paid something', bonuses: 'the share of the spins that brought free spins', stretch: 'what the middle stretch of 100 spins gave back, per 100 credits bet', bonus: 'what the middle bonus paid, as a multiple of the bet' };
const pairs = guideTable({
  name: 'two-slots-beside-each-other', path: 'beside-the-original/results.csv', guide: '/studies/christmas-big-bass-bonanza-50000-spins-1000-bonus-buys',
  title: 'Christmas Big Bass Bonanza beside Big Bass Bonanza: four figures of each count, their difference and its range',
  about: rows => `${word(rows.length).replace(/^./, letter => letter.toUpperCase())} rows: four questions for that pair, and the same four for Big Bass Bonanza beside Bigger Bass Bonanza, to see whether the tests can tell two slots apart.`,
  fields: [
    { ...slotField, name: 'first' }, { ...slotField, name: 'second' }, { name: 'question', type: 'string', description: Object.entries(pairQuestions).map(([name, what]) => `${name}: ${what}`).join('; '), constraints: { required: true, enum: Object.keys(pairQuestions) } },
    figure('first_value', 'the figure on the first slot'), figure('second_value', 'the same on the second'), figure('difference', 'the first minus the second', {}), figure('range_low', 'lower end of the 95% range of the difference, from drawing again 10,000 times', {}), figure('range_high', 'upper end of that range', {}),
    { name: 'distance', type: 'number', description: 'the largest gap between the two spreads (Kolmogorov-Smirnov), for stretch and bonus only', constraints: { minimum: 0, maximum: 1 } }, figure('p_value', 'how often luck alone makes a gap this large or larger; the limit set beforehand was 0.01', { minimum: 0, maximum: 1 }),
  ],
  primaryKey: ['first', 'second', 'question'],
});
if (pairs) {
  const spread = (slot, question) => { const rows = studies.find(s => s.slot === slot).standard; return (question === 'bonus' ? rows.filter(bonus).map(row => row.paid / row.cost) : Array.from({ length: Math.floor(rows.length / 100) }, (_, i) => { const own = rows.slice(100 * i, 100 * i + 100); return 100 * addMicro(own, 'paid') / addMicro(own, 'cost'); })).sort((a, b) => a - b); };
  const addMicro = (rows, field) => rows.reduce((sum, row) => sum + micro(row[field]), 0), upTo = (list, value) => list.filter(own => own <= value + 1e-9).length / list.length;
  for (const row of pairs.rows) {
    const [first, second] = [row.first, row.second].map(slot => studies.find(s => s.slot === slot).standard), told = ['first_value', 'second_value', 'difference'].map(name => Number(row[name])), asked = row.question;
    let own, distance = null, chance = null;
    if (asked === 'wins' || asked === 'bonuses') {
      const did = asked === 'wins' ? paid : bonus, [a, b] = [first, second].map(rows => rows.filter(did).length), pool = (a + b) / (first.length + second.length);
      own = [a / first.length, b / second.length]; chance = erfc(Math.abs(own[0] - own[1]) / Math.sqrt(2 * pool * (1 - pool) * (1 / first.length + 1 / second.length)));
    } else { const [a, b] = [spread(row.first, asked), spread(row.second, asked)]; own = [quantile(a, 0.5), quantile(b, 0.5)]; distance = Math.max(...[...a, ...b].map(value => Math.abs(upTo(a, value) - upTo(b, value)))); }
    if (Math.abs(own[0] - told[0]) > 1e-6 || Math.abs(own[1] - told[1]) > 1e-6 || Math.abs(told[0] - told[1] - told[2]) > 1e-6 || Number(row.range_low) > told[2] || Number(row.range_high) < told[2] || (distance == null) !== (row.distance === '') || (distance != null && Math.abs(distance - Number(row.distance)) > (row.second === 'bigger-bass-bonanza' ? 0.0025 : 1e-6)) || (chance != null && Math.abs(chance - Number(row.p_value)) > 0.0005)) throw new Error(`${pairs.path}: ${row.first} beside ${row.second}, ${asked} does not follow from the rounds: ${[...own, distance, chance].join(', ')}`);
  }
}
const pairRows = second => (pairs?.rows ?? []).filter(row => row.second === second), underLimit = rows => rows.filter(row => Number(row.p_value) < 0.01).length;
if (pairs && (pairs.rows.length !== 8 || underLimit(pairRows('big-bass-bonanza')) !== 0 || underLimit(pairRows('bigger-bass-bonanza')) !== 3)) throw new Error(`${pairs.path}: not the outcome its sentences tell; write them anew`);

const guides = [
  { tables: [sameSlot], credit: 'for the slots under another name', says: () => `${sameSlot.rows.length} slots in ${sameGroups.length} groups that open with the same settings and carry the same stated figures under different names, found among 1,194 demos of ten studios` },
  { tables: [volatilityWord], credit: 'for the volatility word', says: () => `the volatility word on the rules screen of ${volatilityWord.rows.length} counted slots beside what 100 of their standard spins gave back` },
  { tables: [beforeBonus], credit: 'for the spins before a bonus', says: () => `what the spins just before a bonus and after a big win did on ${beforeSlots.size} counted slots, beside any spin on the same slot: ${besideChance.above + besideChance.below} of ${beforeBonus.rows.length} comparisons fall outside the range of chance, where luck alone gives about ${byLuck}` },
  { tables: [afterBonus], credit: 'for the spins after a bonus', says: () => `what the spins after a bonus did on ${afterSlots('standard')} counted slots, and on the ${afterSlots('ante')} of them that were counted with the ante bet too, beside all spins on the same slot: added up over the slots, none of the ${afterQuestions} comparisons differs by more than chance explains` },
  { tables: [winStated, winCounted], credit: "for the odds of winning, with a word that the stated ones are Pragmatic Play's own and not measured", says: () => `the odds Pragmatic Play itself states that a spin or a bought feature pays back more than it cost, for ${new Set(winStated.rows.map(row => row.slot)).size} slots and per RTP version (stated, not measured), and those odds beside the counts in this repository: ${winCounted.rows.length} ways of playing on ${new Set(winCounted.rows.map(row => row.slot)).size} slots, none of which differs by more than chance explains` },
  { tables: [whenToStop], credit: 'for the evenings of 500 spins', says: () => `what ${fmt(evenings)} evenings of 500 counted standard spins did on ${whenToStop.rows.length} slots: how many stood 10, 25, 50 or 100 bets ahead at some moment, how many ended ahead, and how many came back to even from 50 or 100 bets down` },
  { tables: [trials], credit: 'for the trial rounds', says: () => `the trial rounds played to test the software before ${trialStudies} of the ${studies.length} counts were registered, with what they cost and paid back: ${fmt(trialRounds)} rounds, none of them in a study` },
  { tables: [scatterSlots, scatterReels], also: ['two-scatters/spins/*.csv.gz'], credit: 'for the scatters', says: () => `where the scatters stood on ${fmt(scatterSum('spins'))} counted standard spins of ${scatterFiles.length} slots, one line per spin: ${fmt(scatterSum('short'))} ended one scatter short of the bonus and ${fmt(scatterSum('bonuses'))} brought it, and in the spins after one that ended short the bonus came no more often than chance explains` },
  { tables: [reelCounts, reelTests], credit: 'for the sets of reels', says: () => `how often each set of reels came on ${fmt(reelSpins)} counted standard spins of ${new Set(reelCounts.rows.map(row => row.slot)).size} slots, by what went before the spin, with ${reelTests.rows.length} tests, none of which found that the choice of the set depends on it` },
  { tables: [topPrizes], credit: 'for the rounds with the top prize', says: () => `the ${word(topPrizes.rows.length)} bought bonuses that were paid the top prize of their game, with the free spins that were left and what the reels showed when it stopped` },
  { tables: [bonusCourse], credit: 'for the bonuses spin by spin', says: () => `what ${fmt(bonusCourse.rows.length)} bought bonuses on ${new Set(bonusCourse.rows.map(row => row.slot)).size} slots stood at after every free spin` },
  { tables: [placeCourse], credit: 'for the free spins by place', says: () => `what ${fmt(placeCourse.rows.length)} bonuses on ${new Set(placeCourse.rows.map(row => row.slot)).size} slots stood at after every free spin, the ones from spins and the bought ones, and when the fisherman collected: on Big Bass Bonanza the seventh free spin paid something in ${Math.round(bassPlaces.places[6])} of 100 bonuses, the first six in ${firstSix.join(' to ')}` },
  { tables: [startCourse], how: 'more-scatters/README.md', credit: 'for the number of scatters', says: () => `with how many scatters ${fmt(startCourse.rows.length)} bonuses on ${new Set(startWays.map(way => way.slot)).size} slots began, how many free spins that gave and what they paid: where a fourth scatter starts more free spins, the usual bonus with four paid ${oneMore.times.toFixed(1)} times the usual one with three (${fmt(oneMore.bonuses)} bonuses from spins)` },
  { tables: [multiplied], how: 'multipliers/README.md', credit: 'for the wins and multipliers', says: () => `what the free spins of ${fmt(multiplied.rows.length)} bonuses on ${new Set(multipliedWays.map(way => way.slot)).size} slots won before the multipliers and what they paid with them: of every 100 credits the free spins of a normal bonus buy paid, ${multiplied.due.join(' to ')} were there because a win was multiplied, depending on the slot` },
  { tables: [splashCourse], how: 'splash-extras/README.md', credit: 'for the Big Bass Splash modifiers', says: () => `which of the five modifiers ${fmt(splashCourse.rows.length)} bonuses on the ${word(new Set(splashWays.map(way => way.slot)).size)} Big Bass Splash slots got before their free spins, and what they paid: with a start from level 2 the usual bonus paid ${splashCourse.worth[0].times.toFixed(1)} times as much as a like one without (${fmt(splashCourse.worth[0].bonuses)} bonuses; looked at afterwards, not a question written down beforehand)` },
  { tables: [prizeCourse], how: 'super-scatters/README.md', credit: 'for the prizes of the super scatters', says: () => `what the super scatters paid in each of ${fmt(prizeCourse.rows.length)} bonuses on Sugar Rush Super Scatter: ${fmt(prizeCourse.withPrize)} had such a prize, 100 times the bet came ${fmt(prizeCourse.single[100])} times, 500 times the bet ${fmt(prizeCourse.single[500])} times and 5,000 times the bet ${fmt(prizeCourse.single[5000])} times, all in the free demo (looked at afterwards, not a question written down beforehand)` },
  { tables: [memoryTests, memoryStreaks], how: 'rng-memory/README.md', credit: 'for the test of the random number generator', says: () => `whether the random number generator of a slot remembers the last spin, tested on ${fmt(memory.spins)} counted standard spins of ${memory.slots.length} slots: after a spin that paid the next one paid something ${memory.totals[0].after.toFixed(1)} times in 100, after a spin that paid nothing ${memory.totals[0].other.toFixed(1)} times in 100; with the streaks of dead spins beside the number that chance alone makes` },
  { tables: [splitTable], how: 'money-split/README.md', credit: 'for the division of the money', says: () => `where the money goes on ${split.slots.length} counted slots: of every $100 bet on ${fmt(split.spins)} standard spins, ordinary spins gave back $${split.average.ordinary.toFixed(2)}, bonus rounds $${split.average.bonus.toFixed(2)}, and the game kept $${split.average.kept.toFixed(2)}, on average over the slots (a count with luck in it, not their RTP)` },
  { tables: [falseWins], credit: 'for the wins below the cost of a spin', says: () => `how often a payout is worth less than the spin that brought it: ${(100 * lessOf(falseNormal)).toFixed(0)} of every 100 normal spins that paid something on ${falseNormal.length} counted slots paid back less than they cost, from ${lessPer100(falseOrder[0]).toFixed(0)} on ${gameOf(falseOrder[0])} to ${lessPer100(falseOrder.at(-1)).toFixed(0)} on ${gameOf(falseOrder.at(-1))}; ante bets and bought bonuses have rows of their own` },
  { tables: [calm], credit: 'for the stretches of 100 spins beside a slot without a bonus', says: () => `what 100 standard spins gave back on ${calm.rows.length} counted slots, their best spin and their longest run without a win: on Joker's Jewels, the only one without a bonus, ${(100 * calm.own.share_with_10x).toFixed(0)} in 100 stretches held a win of 10 times the bet or more and ${(100 * calm.own.share_with_100x).toFixed(1)} in 100 one of 100 times or more, the most and the fewest of all` },
  { tables: [bigWins], credit: 'for the big wins on bet lists and in counted spins', says: () => `how often a win of 2, 10, 100 or 1,000 times the bet came in ${fmt(Number(allSlotsRow(100).rounds))} counted normal spins, beside how often one stands on public bet lists: 100 times the bet or more came on 1 in ${fmt(Math.round(Number(allSlotsRow(100).one_in)))} spins and stands on 1 in ${fmt(Math.round(Number(listRows[2].one_in)))} listed bets (the ${word(listRows.length)} rows about the lists are not our count but The Betaro Slot Study 2026, CC BY 4.0)` },
  { tables: [replayed], also: ['bonus-replay/replay.py'], credit: 'for the casino bonus played again', says: () => `how often a casino bonus is cleared, played again on the counted normal spins of ${studies.length} slots in the order they fell: a bonus of 100 bets with none of your own money in it was cleared ${Math.round(Number(replayedAt(10).finished_percent))} times in 100 at 10 times wagering and ${Math.round(Number(replayedAt(35).finished_percent))} times in 100 at 35 times, on average over the slots, with the script that plays it` },
  { tables: [holders, markets], how: 'casinos/README.md', credit: 'for what a visitor sees at each licence holder', says: () => `the ${holders.rows.length} licence holders on the online casino licence lists of ${markets.rows.length} countries and regions (a company on two lists counts twice), and whether a visitor without an account sees an RTP there: ${holders.rows.length - seenAt('not checked')} have pages that could be read from the Netherlands, and ${seenAt('figures read')} of those print a figure that could be used` },
  { tables: [payouts, payoutTimes], how: 'withdrawals/README.md', credit: "for the withdrawals, with a word that they are the casinos' own promises", says: () => `what ${payouts.rows.length} licensed casinos in ${new Set(payouts.rows.map(row => row.country)).size} countries and regions say about how long a withdrawal takes and what it can cost, from ${new Set(payoutTimes.rows.map(row => row.page)).size} pages read twice: ${payouts.rows.filter(row => row.handled_within_24_hours === 'true').length} say they handle a request within 24 hours, ${payouts.rows.filter(row => row.cost_named).length} name a cost (their own promises; no payout was tested)` },
  { tables: [bonusCasinos, bonusGames], how: 'bonus-lists/README.md', credit: "for the bonus lists, with a word that they are the casinos' own", says: () => `the games that ${bonusCasinos.rows.length} casinos print as left out of a bonus or counting for less, ${fmt(new Set(bonusGames.rows.map(row => row.game_as_printed)).size)} names as printed, with what a bet on them counts for` },
  { tables: stripTables, also: ['real-reels/METHOD.md'], credit: 'for the rebuilt reels', says: () => `the reels of ${new Set(rebuiltReels.rows.map(row => row.slot)).size} counted slots as they can be rebuilt from their spins, in the official demo on the days of the count (${word(reelsWithoutStudy.length)} of them, the Fire Hot slots, have no study here yet): ${rebuiltReels.rows.length} reels, symbol by symbol, with how often the bonus stands on the first screen by those reels beside how often it was counted, and for ${word(new Set(paperPrizes.rows.map(row => row.slot)).size)} slots how often each prize comes. A casino can run another version with other reels` },
  { tables: [pairs], credit: 'for the two Big Bass slots beside each other', says: () => `Christmas Big Bass Bonanza beside Big Bass Bonanza, from 50,000 standard spins of each: how often a spin wins, how often the bonus comes, what 100 spins give back and what a bonus pays, with the 95% range of every gap. None of the four tests showed a difference; the same four do tell Big Bass Bonanza from Bigger Bass Bonanza, on ${word(underLimit(pairRows('bigger-bass-bonanza')))} of them` },
  { tables: [toto], credit: 'for the RTP at TOTO Casino, with a word that the casino and the studios state it', says: () => `the RTP that TOTO Casino prints on the page of each of its ${fmt(toto.rows.length)} slots, beside the figure of the studio where one was found: ${fmt(totoCompared.length)} could be compared and ${fmt(totoCompared.filter(row => Number(row.difference_in_points) <= -1).length)} of those stand a full point or more lower (stated by the casino and the studios, not measured)` },
].filter(guide => guide.tables.every(Boolean)).map(guide => ({ ...guide, url: guide.tables[0].guide, files: [...guide.tables.map(table => table.path), ...(guide.also ?? [])] }));
// Every table with a readme of its own is named in that readme. (1.12.0 went out without the part on licence-holders.csv in casinos/README.md.)
for (const guide of guides.filter(guide => guide.how)) {
  const text = fs.readFileSync(path.join(root, guide.how), 'utf8');
  for (const table of guide.tables) if (!text.includes(path.basename(table.path))) throw new Error(`${guide.how} says nothing about ${table.path}: run tools/casino-table.mjs, or write it`);
}
const guideTables = guides.flatMap(guide => guide.tables);
const withOther = studies.filter(s => s.other), withFeedings = studies.filter(s => s.feedings), withGrowth = studies.filter(s => s.growth), withExtra = studies.flatMap(s => s.extra.map(own => ({ s, own })));
const collectionTitle = `SlotAudit data: ${studies.length} studies, ${fmt(total)} counted slot rounds from official studio demos`;
// What SlotAudit is, in the same words on every place that holds the data, with the counts of this version.
const opening = `counts slot rounds in the studios' free demos and publishes every counted round as open data: ${studies.length} studies, ${fmt(total)} paid rounds. Run by Matze Karajanov. No casino or studio pays for a number.`;
// A slot that was counted twice, in the same words on every place that holds the rounds.
const secondCount = twice.length ? `${andList(twice.map(s => s.game))} ${twice.length > 1 ? 'were' : 'was'} counted twice. The second count has rows of its own, under <study>/repeat. The total holds both; their results are never averaged.` : '';
if (twice.length > 1) throw new Error('more than one slot was counted twice: write the sentence about the second count anew');
const abstract = `SlotAudit (${site}) ${opening} ` +
  'Each study holds every counted round (mode, session, round, cost, return, free-spin steps), its analysis.json (the returns with their 95% ranges and the other figures of that file), a manifest of what was registered before counting with file digests, and reproduce.cjs, which rebuilds analysis.json from the rounds. ' +
  (secondCount ? `${secondCount} ` : '') +
  (withOther.length ? `For ${andList(withOther.map(s => s.game))}, other-bonuses.csv lists every counted round that started a bonus other than free spins (a respin or a bonus wheel): descriptive counts, read from the game's messages afterwards. ` : '') +
  (withFeedings.length ? `For ${andList(withFeedings.map(s => s.game))}, fishermen.csv lists every counted spin that fed one of the fishermen beside the reels, read from the game's messages afterwards. ` : '') +
  (withGrowth.length ? `For ${andList(withGrowth.map(s => s.game))}, expanding-symbols.csv lists every free-spin bonus with the symbol that grew in it, read from the game's messages afterwards. ` : '') +
  withExtra.map(({ s, own }) => `For ${s.game}, ${own.file}.csv lists ${own.what}, read from the game's messages afterwards. `).join('') +
  `Demo credits, not money; a count of one sample, not proof of a game's true return and not a statement about any casino. The study pages with charts and plain answers are at ${site}/studies; the method is at ${site}/methodology.` +
  (hasCasinos ? ` A second table, casinos/stated-rtp.csv, lists the RTP that licensed online casinos state on their own public game pages beside the studio's top figure (${casinoRows.toLocaleString('en-US')} rows): stated by the casino, not measured; source ${site}/casinos.` : '') +
  (hoursBytes ? ` A third, time-of-day/hours.csv, gives the standard spins of ${hourSlots.length} of the studies by the clock hour in which they were played; source ${hoursGuide}.` : '') +
  (guides.length ? ` Tables that belong to a page on the site: ${guides.map(guide => `${andList(guide.files)}, ${guide.says()} (${guide.url})`).join('; ')}.` : '');
const keywords = ['slot machines', 'online slots', 'return to player', 'RTP', 'volatility', 'gambling research', 'bonus buy', 'ante bet', 'Pragmatic Play', 'open data', ...(hasCasinos ? ['online casinos', 'consumer information'] : []), 'online gambling', 'probability', 'heavy-tailed distribution'];

// summary.csv
const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v);
const summary = [['study', 'game', 'studio', 'published', 'mode', 'paid_rounds', 'sessions', 'cost_per_round_credits', 'stated_rtp_percent', 'stated_rtp_source', 'observed_return_percent', 'observed_return_ci95_low', 'observed_return_ci95_high', 'middle_100_spin_return_percent', 'study_page']];
for (const s of counts) for (const m of s.modes) summary.push([s.slug, s.game, s.studio, s.published, m.mode, m.rounds, m.sessions, m.costCredits.toFixed(2), m.stated.value == null ? '' : m.stated.value.toFixed(2), m.stated.source, m.observedRtp.toFixed(2), m.ci95[0].toFixed(2), m.ci95[1].toFixed(2), m.middle100 == null ? '' : m.middle100.toFixed(2), s.url]);
fs.writeFileSync(path.join(root, 'summary.csv'), summary.map(row => row.map(q).join(',')).join('\n') + '\n');

// datapackage.json (Frictionless Data Package v1)
const summaryColumns = {
  study: 'the study, as in its address https://slotaudit.com/studies/<study>, and the folder in studies/ with its rounds; <study>/repeat is the second count of a slot that was counted twice', game: 'the slot', studio: 'its studio', published: 'the day the study was published', mode: orList(allModes),
  paid_rounds: 'paid rounds counted in the mode', sessions: 'playing sessions in the mode', cost_per_round_credits: 'what one round cost, in demo credits',
  stated_rtp_percent: 'the RTP stated for the mode, in percent; empty where no figure is stated for that mode', stated_rtp_source: "who states it: game (the demo itself) or studio (the studio's own game page, where the demo states none for that mode); empty with the figure",
  observed_return_percent: 'what the sample paid back, in percent of what it staked', observed_return_ci95_low: 'lower end of its 95% range, in percent', observed_return_ci95_high: 'upper end of its 95% range, in percent',
  middle_100_spin_return_percent: 'median return of consecutive runs of 100 paid rounds, in percent; empty for bonus buys', study_page: 'the study page on slotaudit.com',
};
const roundsSchema = { fields: [
  { name: 'mode', type: 'string', description: `which way of playing the round belongs to: ${orList(allModes)}`, constraints: { required: true, enum: allModes } },
  { name: 'session', type: 'integer', description: 'number of the playing session inside that mode; it starts again at 1 in every mode', constraints: { required: true } },
  { name: 'round', type: 'integer', description: 'number of the paid round inside that session, in the order played; it starts again at 1 in every session', constraints: { required: true } },
  { name: 'debit_credits', type: 'number', description: 'what the round cost, in demo credits', constraints: { required: true } },
  { name: 'return_credits', type: 'number', description: 'what the round paid back, in demo credits, free spins included', constraints: { required: true } },
  { name: 'free_spin_steps', type: 'integer', description: 'how many free spins the round contained; 0 means no free spins', constraints: { required: true } },
] };
const datapackage = {
  profile: 'tabular-data-package', name: 'slotaudit-data', id: doi.concept ? `https://doi.org/${doi.concept}` : repository, title: collectionTitle, description: abstract, version, created: `${released}T00:00:00Z`,
  homepage: `${site}/studies`, keywords,
  licenses: [{ name: 'CC-BY-4.0', title: 'Creative Commons Attribution 4.0 International', path: 'https://creativecommons.org/licenses/by/4.0/' }],
  sources: [{ title: 'SlotAudit', path: site }],
  contributors: [{ title: 'Matze Karajanov', role: 'author', organization: 'SlotAudit', path: `https://orcid.org/${orcid}` }],
  resources: [
    { name: 'summary', path: 'summary.csv', profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8', title: 'One row per study and mode: stated RTP, observed return, its 95% range and the middle 100-spin stretch', schema: { fields: summary[0].map(name => ({ name, type: /percent|credits|ci95/.test(name) ? 'number' : /rounds|sessions/.test(name) ? 'integer' : name === 'published' ? 'date' : 'string', description: summaryColumns[name] })) } },
    ...(hasCasinos ? [{
      name: 'casino-stated-rtp', path: 'casinos/stated-rtp.csv', profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: 'The RTP licensed casinos state on their own public game pages, beside the studio\'s top figure (stated by the casino, not measured)',
      description: `One row per figure, read without an account, with the date and the casino page. Source: ${site}/casinos. Licence holders are counted per market; rows with counted_once_with are left out of totals.`,
      bytes: casinoBytes.length, hash: `sha256:${crypto.createHash('sha256').update(casinoBytes).digest('hex')}`, sources: [{ title: 'SlotAudit: the RTP casinos state', path: `${site}/casinos` }],
      schema: { fields: casinoHeader.map(name => ({ name, type: casinoTypes[name] ?? 'string' })) },
    }] : []),
    ...(hoursBytes ? [{
      name: 'standard-spins-by-hour', path: 'time-of-day/hours.csv', profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: 'Standard spins by the clock hour in which they were played',
      description: `One row per slot and clock hour (UTC+1): ${fmt(hourSpins)} standard spins of ${hourSlots.length} studies. Source: ${hoursGuide}. How it was made, and the study behind each slot: time-of-day/README.md.`,
      bytes: hoursBytes.length, hash: `sha256:${crypto.createHash('sha256').update(hoursBytes).digest('hex')}`, sources: [{ title: 'SlotAudit: do slots pay more at night?', path: hoursGuide }],
      schema: { fields: [
        { name: 'slot', type: 'string', description: 'the slot, as in its address https://slotaudit.com/games/<slot>', constraints: { required: true } },
        { name: 'hour_utc_plus_1', type: 'integer', description: "the clock hour in which the game's answer to the spin arrived, in UTC+1", constraints: { required: true, minimum: 0, maximum: 23 } },
        { name: 'standard_spins', type: 'integer', description: 'paid standard spins played in that hour', constraints: { required: true, minimum: 1 } },
        { name: 'spins_that_paid', type: 'integer', description: 'how many of them paid anything back, free spins included', constraints: { required: true, minimum: 0 } },
        { name: 'returned_per_100_staked', type: 'number', description: 'what they paid back per 100 credits staked, free spins included', constraints: { required: true, minimum: 0 } },
      ], primaryKey: ['slot', 'hour_utc_plus_1'] },
    }] : []),
    ...guideTables.map(table => ({
      name: table.name, path: table.path, profile: 'tabular-data-resource', format: 'csv', ...(table.path.endsWith('.gz') ? { compression: 'gz' } : {}), mediatype: 'text/csv', encoding: 'utf-8', title: table.title,
      description: `${table.about(table.rows)} Source: ${table.guide}. How it was made, and every column: DATA-DICTIONARY.md.`,
      bytes: table.bytes, hash: `sha256:${table.sha}`, sources: [{ title: 'SlotAudit', path: table.guide }], schema: { fields: table.fields, primaryKey: table.primaryKey },
    })),
    ...scatterFiles.map(own => ({
      name: `two-scatters-${own.slot}`, path: own.path, profile: 'tabular-data-resource', format: 'csv', compression: 'gz', mediatype: 'text/csv', encoding: 'utf-8',
      title: `${own.study.game}: where the scatters stood, spin by spin`,
      description: `${fmt(own.spins)} standard spins, one line each, in the order of the standard rounds in studies/${own.study.slug}/rounds.csv. Source: ${scatterSlots.guide}. Every column: DATA-DICTIONARY.md.`,
      bytes: own.bytes, hash: `sha256:${own.sha}`, sources: [{ title: 'SlotAudit', path: scatterSlots.guide }], schema: { fields: scatterFields },
    })),
    ...counts.map(s => ({
      name: s.slug.replace(/[^a-z0-9._-]/g, '-'), path: `studies/${s.slug}/rounds.csv`, profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: s.title, description: `${s.game} by ${s.studio}: ${fmt(s.rounds)} paid rounds in the official demo. Study page: ${s.url}${named.filter(own => own.s === s).map(own => `. Known issue: free_spin_steps is one too high in super_bonus_buy, ${placesOf(own)}`).join('')}`,
      bytes: s.bytes, hash: `sha256:${s.sha}`, sources: [{ title: s.title, path: s.url }], schema: roundsSchema,
    })),
    ...withOther.map(s => ({
      name: `${s.slug}-other-bonuses`, path: `studies/${s.slug}/other-bonuses.csv`, profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: `${s.game}: every counted round that started a bonus other than free spins`,
      description: `${fmt(s.other.rows)} of the ${fmt(s.rounds)} counted rounds, with what started the bonus, where the bonus wheel stopped if one turned, and what the round paid back. Descriptive: read from the game's messages after the count. Study page: ${s.url}`,
      bytes: s.other.bytes, hash: `sha256:${s.other.sha}`, sources: [{ title: s.title, path: s.url }],
      schema: { fields: otherFields, primaryKey: ['mode', 'session', 'round'], foreignKeys: [{ fields: ['mode', 'session', 'round'], reference: { resource: s.slug, fields: ['mode', 'session', 'round'] } }] },
    })),
    ...withFeedings.map(s => ({
      name: `${s.slug}-fishermen`, path: `studies/${s.slug}/fishermen.csv`, profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: `${s.game}: every spin that fed a fisherman`,
      description: `${fmt(s.feedings.rows)} of the ${fmt(s.rounds)} counted rounds, with which fisherman was fed, how often he had been fed before and whether it started his free spins. Read from the game's messages after the count. Study page: ${s.url}`,
      bytes: s.feedings.bytes, hash: `sha256:${s.feedings.sha}`, sources: [{ title: s.title, path: s.url }],
      schema: { fields: feedingFields, primaryKey: ['mode', 'session', 'round'], foreignKeys: [{ fields: ['mode', 'session', 'round'], reference: { resource: s.slug, fields: ['mode', 'session', 'round'] } }] },
    })),
    ...withGrowth.map(s => ({
      name: `${s.slug}-expanding-symbols`, path: `studies/${s.slug}/expanding-symbols.csv`, profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: `${s.game}: every free-spin bonus with the symbol that grew in it`,
      description: `${fmt(s.growth.rows)} of the ${fmt(s.rounds)} counted rounds, with the symbol the game drew, how many free spins the bonus had, on how many of them the symbol grew and what they paid. Read from the game's messages after the count; the questions asked of it were fixed before the first round. Study page: ${s.url}`,
      bytes: s.growth.bytes, hash: `sha256:${s.growth.sha}`, sources: [{ title: s.title, path: s.url }],
      schema: { fields: growthFields, primaryKey: ['mode', 'session', 'round'], foreignKeys: [{ fields: ['mode', 'session', 'round'], reference: { resource: s.slug, fields: ['mode', 'session', 'round'] } }] },
    })),
    ...withExtra.map(({ s, own }) => ({
      name: `${s.slug}-${own.file}`, path: `studies/${s.slug}/${own.file}.csv`, profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: `${s.game}: ${own.what}`,
      description: `${fmt(own.rows)} lines, read from the game's messages after the count. The questions asked of them and what was seen before: ${site}/data/${own.method}/METHOD.md . Study page: ${s.url}`,
      bytes: own.bytes, hash: `sha256:${own.sha}`, sources: [{ title: s.title, path: s.url }],
      schema: { fields: own.fields, ...(own.primaryKey && { primaryKey: own.primaryKey }), ...(!own.both && { foreignKeys: [{ fields: ['mode', 'session', 'round'], reference: { resource: s.slug, fields: ['mode', 'session', 'round'] } }] }) },
    })),
  ],
};
fs.writeFileSync(path.join(root, 'datapackage.json'), JSON.stringify(datapackage, null, 2) + '\n');

// The data paper, a preprint at Zenodo (all-versions DOI): how the rounds were counted and checked, and what they cannot show.
// It describes version 1.7.0 and stays that way; the citation of the data is the data's own DOI.
const paper = { doi: '10.5281/zenodo.25591067', published: '2026-12-24', title: "1,878,000 counted rounds of 23 online slot games: an open, round-by-round data set from the studio's official demos" };

// .zenodo.json (read by Zenodo's GitHub integration; it takes precedence over CITATION.cff there)
// The description is short and has few links, as Zenodo advises (https://support.zenodo.org/help/en-gb/2/146): every study, guide and page of the
// site stands under related_identifiers below, which Zenodo shows as related works.
const page = (url, words = url) => `<a href="${url}">${words}</a>`;
const among = [scatterSlots && `where the scatters stood on ${fmt(scatterSum('spins'))} spins`, bonusCourse && `what ${fmt(bonusCourse.rows.length)} bought bonuses stood at after every free spin`, winStated && `the odds of winning that Pragmatic Play itself states for ${new Set(winStated.rows.map(row => row.slot)).size} slots (stated, not measured)`].filter(Boolean);
// What the AI did, in the same words in the README, on both cards and at Zenodo. The README comes from the site's builder: a release stops when it came without it.
const whatTheAIDid = 'An AI model, Claude (Anthropic), did most of the work on the code, the texts and the checks in this data set, working on my instructions. Every round was played in the studio\'s own demo; none of them was made by a model. SlotAudit is my project, and I am responsible for what it publishes.';
for (const file of ['README.md', 'mirrors/huggingface/README.md', 'mirrors/kaggle/dataset/dataset-metadata.json']) if (!fs.readFileSync(path.join(root, file), 'utf8').includes(whatTheAIDid)) throw new Error(`${file} does not say what the AI did`);
const forZenodo = [
  `${page(site, 'SlotAudit')} ${opening}`,
  `The slots: ${andList([...new Set(studies.map(s => s.game))].sort((a, b) => a.localeCompare(b)))}.`,
  'Each study holds every counted round (mode, session, round, cost, return, free-spin steps), analysis.json (the returns with their 95% ranges and the other figures of that file), manifest.json (what was registered before counting, with file digests) and reproduce.cjs, which rebuilds analysis.json from the rounds. summary.csv has one line per study and mode.',
  secondCount.replace(/[<>]/g, own => own === '<' ? '&lt;' : '&gt;'),
  hasCasinos && `The casino table (casinos/stated-rtp.csv, ${casinoRows.toLocaleString('en-US')} rows) holds figures stated by the casinos on their own public game pages, not measured; source ${page(`${site}/casinos`)}.`,
  guideTables.length && `The other tables each belong to a page on the site.${among.length ? ` They show, among other things, ${andList(among)}.` : ''} DATA-DICTIONARY.md explains their columns.`,
  `Demo credits, not money; a count of one sample, not proof of a game's true return and not a statement about any casino. The method is at ${page(`${site}/methodology`)}.`,
  knownIssue.replaceAll('`', ''),
  'Data under CC BY 4.0, scripts under MIT. Credit SlotAudit and link the page your figures come from; LICENSE-DATA.md names it for every table.',
  whatTheAIDid,
].filter(Boolean).map(text => `<p>${text}</p>`).join('');
const zenodo = {
  upload_type: 'dataset', title: collectionTitle, version, language: 'eng', access_right: 'open', license: 'cc-by-4.0', imprint_publisher: 'SlotAudit',
  creators: [{ name: 'Karajanov, Matze', affiliation: 'SlotAudit', orcid }],
  description: forZenodo,
  keywords,
  related_identifiers: [
    { identifier: `${site}/studies`, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-report' },
    { identifier: `${site}/methodology`, relation: 'isDocumentedBy', scheme: 'url', resource_type: 'publication-other' },
    { identifier: paper.doi, relation: 'isDocumentedBy', scheme: 'doi', resource_type: 'publication-preprint' },
    ...(hasCasinos ? [{ identifier: `${site}/casinos`, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-report' }] : []),
    ...[...new Set([...(hoursBytes ? [hoursGuide] : []), ...guideTables.map(table => table.guide)])].filter(url => ![`${site}/methodology`, `${site}/casinos`].includes(url) && !studies.some(s => s.url === url)).map(identifier => ({ identifier, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-article' })),
    ...studies.map(s => ({ identifier: s.url, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-report' })),
    { identifier: repository, relation: 'isSupplementTo', scheme: 'url', resource_type: 'dataset' },
    { identifier: `${site}/data`, relation: 'isSupplementTo', scheme: 'url', resource_type: 'dataset' },
    // SlotAudit data brief 1 (all-versions DOI), written from the casino table.
    ...(hasCasinos ? [{ identifier: '10.5281/zenodo.25420936', relation: 'isSupplementedBy', scheme: 'doi', resource_type: 'publication-report' }] : []),
  ],
};
fs.writeFileSync(path.join(root, '.zenodo.json'), JSON.stringify(zenodo, null, 2) + '\n');

// CITATION.cff
const y = s => JSON.stringify(s);
const cff = [
  'cff-version: 1.2.0',
  `message: ${y('If you use this data, please cite it as below and link the SlotAudit study page you used.')}`,
  'type: dataset',
  `title: ${y(collectionTitle)}`,
  `version: ${y(version)}`,
  `date-released: ${released}`,
  ...(doi.concept ? [`doi: ${doi.concept}`] : []),
  'authors:',
  '  - family-names: Karajanov',
  '    given-names: Matze',
  `    orcid: ${y(`https://orcid.org/${orcid}`)}`,
  '    affiliation: SlotAudit',
  `    website: ${site}`,
  'license: CC-BY-4.0',
  `url: ${y(`${site}/studies`)}`,
  `repository: ${y(repository)}`,
  `abstract: ${y(abstract)}`,
  'keywords:',
  ...keywords.map(k => `  - ${y(k)}`),
  ...(doi.concept || versionDoi ? ['identifiers:', ...(doi.concept ? ['  - type: doi', `    value: ${doi.concept}`, `    description: ${y('Concept DOI: all versions')}`] : []), ...(versionDoi ? ['  - type: doi', `    value: ${versionDoi}`, `    description: ${y(`This version (${version})`)}`] : [])] : []),
  'references:',
  '  - type: article',
  `    title: ${y(paper.title)}`,
  '    authors:',
  '      - family-names: Karajanov',
  '        given-names: Matze',
  `        orcid: ${y(`https://orcid.org/${orcid}`)}`,
  '    status: preprint',
  `    doi: ${paper.doi}`,
  `    date-published: ${paper.published}`,
  `    url: ${y(`https://doi.org/${paper.doi}`)}`,
  ...studies.flatMap(s => [
    '  - type: report',
    `    title: ${y(s.title)}`,
    '    authors:',
    '      - family-names: Karajanov',
    '        given-names: Matze',
    `        orcid: ${y(`https://orcid.org/${orcid}`)}`,
    '    publisher:',
    '      name: SlotAudit',
    `    date-published: ${s.published}`,
    `    url: ${y(s.url)}`,
  ]),
];
fs.writeFileSync(path.join(root, 'CITATION.cff'), cff.join('\n') + '\n');
// The mirror cards (Kaggle, Hugging Face, Dataverse, OSF) carry the counts and the study lists of this version.
const makers = [...new Set(studies.map(s => s.studio))];
const slotsPhrase = `${word(new Set(studies.map(s => s.game)).size)} ${makers.length === 1 ? `${makers[0]} ` : ''}slots`;
const summaryRows = summary.length - 1;
const byGame = [...studies].sort((a, b) => a.game.localeCompare(b.game) || a.slug.localeCompare(b.slug));
const studyTable = byGame.map(s => `| ${s.game} | ${fmt(s.rounds + (s.repeat?.rounds ?? 0))} | ${s.url} |`).join('\n');
const studyBullets = byGame.map(s => `- ${s.title} (${s.published}): ${s.url}`).join('\n');
const put = (text, pattern, value, where) => { const hits = text.match(new RegExp(pattern, 'g')) ?? []; if (hits.length !== 1) throw new Error(`${where}: ${hits.length} matches for ${pattern}`); return text.replace(pattern, () => value); };
const modeLine = `- \`mode\`: ${orList(allModes.map(m => `\`${m}\``))}`;
const putAll = (text, pattern, value, where) => { if (!pattern.test(text)) throw new Error(`${where}: no match for ${pattern}`); return text.replace(new RegExp(pattern, 'g'), () => value); };
if (hoursBytes) {
  const at = path.join(root, 'time-of-day', 'README.md'), where = 'time-of-day/README.md';
  const rows = [...hourSlots].sort((a, b) => a.study.game.localeCompare(b.study.game)).map(own => `| \`${own.slot}\` | ${fmt(own.spins)} | ${own.hours} | [${own.study.game}](${own.study.url}) · [data](../studies/${own.study.slug}/) |`).join('\n');
  let text = put(fs.readFileSync(at, 'utf8'), /\*\*[\d,]+ standard spins of \d+ studies\*\*/, `**${fmt(hourSpins)} standard spins of ${hourSlots.length} studies**`, where);
  text = put(text, /Studies published after the guide are not in the file either[^\n]*/, `Studies published after the guide are not in the file either${hoursLater.length ? `: so far ${andList(hoursLater)}` : ''}.`, where);
  fs.writeFileSync(at, put(text, /(\| Slot in the file \|[^\n]*\n\|[-|]+\|\n)(?:\|[^\n]*\n)+/, `| Slot in the file | Standard spins | Hours with spins | Study |\n|---|---|---|---|\n${rows}\n`, where));
}
// The lines about the tables of the guides in README.md and LICENSE-DATA.md, and the counts in the data dictionary. The site's builder
// writes the first two anew and knows only the casino table, so this script runs after it.
const rewrite = (file, pattern, value) => { const at = path.join(root, file); fs.writeFileSync(at, put(fs.readFileSync(at, 'utf8'), pattern, value, file)); };
// The README comes from the site's builder, whose own summary holds the first count only and whose line on the fish names the free spins only.
if (twice.length) {
  rewrite('README.md', /(?<=The two counts are never added up; )`summary\.csv` has [^\n]*(?=\n)/, '`summary.csv` has a row for each.');
  rewrite('README.md', /(?<=- `free-spins-and-fish\.csv`[^\n]*: )one row per free spin[^\n]*?, with the fish/, 'one row per free spin of both counts, and per spin that opened a bonus or had the 1,000x fish, with the fish');
}
// On the cards, where the column `study` is explained.
const studyLine = '- `study`: the study, as in its address `https://slotaudit.com/studies/<study>`';
const onCard = text => put(text, /- `study`: the study, as in its address `https:\/\/slotaudit\.com\/studies\/<study>`(?:\. [^\n]*averaged\.)?(?=\n)/, studyLine + (secondCount ? `. ${secondCount.replace('<study>/repeat', '`<study>/repeat`')}` : ''), 'the card');
{
  const hf = path.join(root, 'mirrors/huggingface/README.md'), kaggle = path.join(root, 'mirrors/kaggle/dataset/dataset-metadata.json'), k = JSON.parse(fs.readFileSync(kaggle, 'utf8'));
  fs.writeFileSync(hf, onCard(fs.readFileSync(hf, 'utf8'))); k.description = onCard(k.description); fs.writeFileSync(kaggle, JSON.stringify(k, null, 2) + '\n');
}
const code = items => andList(items.map(item => `\`${item}\``)), hoursFile = hoursBytes ? ['time-of-day/hours.csv'] : [];
rewrite('README.md', /(?<=- `casinos\/stated-rtp\.csv`[^\n]*\n)(?:- `[a-z-]+\/[a-z-]+\.csv(?:\.gz)?`[^\n]*\n)*(?=- `notebooks\/)/,
  hoursFile.map(file => `- \`${file}\`: standard spins by the clock hour in which they were played, one row per slot and hour: how many, how many paid anything and what came back per 100 staked. Source ${hoursGuide}. Method, columns and the study behind each slot: \`time-of-day/README.md\`.\n`).join('') +
  guides.map(guide => `- ${code(guide.files)}: ${guide.says()}. Source ${guide.url}. Columns and how it was made: \`${guide.how ?? 'DATA-DICTIONARY.md'}\`.\n`).join(''));
rewrite('README.md', /(?<=- \*\*Method\*\* and \*\*corrections\*\*: [^\n]*\n\n)(?:## Known issues\n\n(?:- [^\n]*\n)+\n)?/, `## Known issues\n\n- ${oneTooMany.replace(/^in /, 'In ').replace(' Source: ', ' The files stay as they were published; `DATA-DICTIONARY.md` gives the right numbers. Source: ')}\n\n`);
rewrite('LICENSE-DATA.md', /Applies to every `rounds\.csv`[^\n]*/, `Applies to every ${code(['rounds.csv', ...(withOther.length ? ['other-bonuses.csv'] : []), ...(withFeedings.length ? ['fishermen.csv'] : []), ...(withGrowth.length ? ['expanding-symbols.csv'] : []), ...new Set(withExtra.map(({ own }) => `${own.file}.csv`)), 'analysis.json', 'manifest.json'])} in this repository, to \`summary.csv\`, to ${code(['casinos/stated-rtp.csv', ...hoursFile, ...guides.flatMap(guide => guide.files)])}.`);
rewrite('LICENSE-DATA.md', /\(for the casino table: [^\n]*\)(?=, and say if you changed it)/, `(for the casino table: ${site}/casinos, and say the figures are stated by the casinos, not measured${hoursFile.map(() => `; for the clock hours: ${hoursGuide}`).join('')}${guides.map(guide => `; ${guide.credit}: ${guide.url}`).join('')})`);
if (bigWins) rewrite('LICENSE-DATA.md', /(?<=You may share and adapt [^\n]*\n\n)(?:The \w+ rows of `winners-list[^\n]*\n\n)?/, `The ${word(listRows.length)} rows of \`${bigWins.path}\` about public bet lists are not ours: they come from The Betaro Slot Study 2026, https://betaro.net/reports/slot-data-study-2026, also under CC BY 4.0. Give Betaro the credit for those, with a link to that page. The column \`source\` says which they are.\n\n`);
if (falseWins) rewrite('DATA-DICTIONARY.md', /\*\*\d+ ways to play \d+ slots\*\*/, `**${falseWins.rows.length} ways to play ${falseNormal.length} slots**`);
if (falseWins) rewrite('DATA-DICTIONARY.md', /of which \d+ on the normal bet, \d+ with an ante bet and \d+ bought/, `of which ${falseNormal.length} on the normal bet, ${falseWins.rows.filter(row => row.kind === 'ante bet').length} with an ante bet and ${falseWins.rows.filter(row => row.kind === 'bought bonus').length} bought`);
if (calm) rewrite('DATA-DICTIONARY.md', /(?<=their longest run without a win: )\*\*\d+ slots, [\d,]+ standard spins\*\*/, `**${calm.rows.length} slots, ${fmt(calm.of('standard_spins').reduce((sum, own) => sum + own, 0))} standard spins**`);
if (bigWins) rewrite('DATA-DICTIONARY.md', /\*\*\d+ rows of our own count\*\*/, `**${bigWins.rows.length - listRows.length} rows of our own count**`);
if (replayed) rewrite('DATA-DICTIONARY.md', /\*\*\d+ bonuses on \d+ slots\*\*/, `**${replayed.rows.length} bonuses on ${studies.length} slots**`);
if (withGrowth.length) rewrite('DATA-DICTIONARY.md', /(?<=of a book slot\)\n\nOnly in the folder of )[^\n]*? bought ones\)/, withGrowth.map(s => `${s.game} (${fmt(s.growth.rows)} rows: ${fmt(s.growth.rows - s.growth.bought)} bonuses that spins brought and ${fmt(s.growth.bought)} bought ones)`).join('; '));
if (sameSlot) rewrite('DATA-DICTIONARY.md', /\*\*\d+ slots in \d+ groups\*\*/, `**${sameSlot.rows.length} slots in ${sameGroups.length} groups**`);
if (volatilityWord) rewrite('DATA-DICTIONARY.md', /\*\*\d+ counted slots, [\d,]+ standard spins\*\*/, `**${volatilityWord.rows.length} counted slots, ${fmt(volatilityWord.rows.reduce((sum, row) => sum + Number(row.standard_spins), 0))} standard spins**`);
if (beforeBonus) {
  rewrite('DATA-DICTIONARY.md', /\*\*\d+ comparisons on \d+ counted slots\*\*/, `**${beforeBonus.rows.length} comparisons on ${beforeSlots.size} counted slots**`);
  rewrite('DATA-DICTIONARY.md', /luck alone puts about \d+ of the \d+ rows outside their range; \d+ are, \d+ above and \d+ below\./, `luck alone puts about ${byLuck} of the ${beforeBonus.rows.length} rows outside their range; ${besideChance.above + besideChance.below} are, ${besideChance.above} above and ${besideChance.below} below.`);
}
if (afterBonus) rewrite('DATA-DICTIONARY.md', /\*\*\d+ slots with the standard bet and \d+ with the ante bet\*\*/, `**${afterSlots('standard')} slots with the standard bet and ${afterSlots('ante')} with the ante bet**`);
if (trials) rewrite('DATA-DICTIONARY.md', /\*\*\d+ of the \d+ counts, [\d,]+ rounds\*\*/, `**${trialStudies} of the ${studies.length} counts, ${fmt(trialRounds)} rounds**`);
if (winStated) rewrite('DATA-DICTIONARY.md', /\*\*[\d,]+ rows for \d+ slots\*\*/, `**${fmt(winStated.rows.length)} rows for ${new Set(winStated.rows.map(row => row.slot)).size} slots**`);
if (winCounted) rewrite('DATA-DICTIONARY.md', /\*\*\d+ ways of playing on \d+ slots\*\*/, `**${winCounted.rows.length} ways of playing on ${new Set(winCounted.rows.map(row => row.slot)).size} slots**`);
if (winCounted) rewrite('DATA-DICTIONARY.md', /Read as "at least the price", [^\n]*? do\./, `Read as "at least the price", ${atLeastDiffers} of the ${winCounted.rows.length} rows do.`);
// The sentence on luck under that table comes from a test of its own (evenings dealt over the slots at random), so it is written by a person and dated by its number of slots.
if (whenToStop && Number(fs.readFileSync(path.join(root, 'DATA-DICTIONARY.md'), 'utf8').match(/In this version of the file, with (\d+) slots, \w+ of the twelve shares/)?.[1]) !== whenToStop.rows.length) throw new Error(`DATA-DICTIONARY.md: the sentence on luck under ${whenToStop.path} speaks of another number of slots than ${whenToStop.rows.length}; test the twelve shares again and write it anew`);
if (whenToStop) rewrite('DATA-DICTIONARY.md', /\*\*[\d,]+ evenings on \d+ slots\*\*, [\d,]+ spins/, `**${fmt(evenings)} evenings on ${whenToStop.rows.length} slots**, ${fmt(500 * evenings)} spins`);
if (reelCounts) {
  rewrite('DATA-DICTIONARY.md', /\*\*\d+ rows for \d+ slots, [\d,]+ standard spins\*\*/, `**${reelCounts.rows.length} rows for ${new Set(reelCounts.rows.map(row => row.slot)).size} slots, ${fmt(reelSpins)} standard spins**`);
  rewrite('DATA-DICTIONARY.md', /\*\*\d+ tests on \d+ slots\*\*/, `**${reelTests.rows.length} tests on ${new Set(reelTests.rows.map(row => row.slot)).size} slots**`);
  rewrite('DATA-DICTIONARY.md', /With \d+ tests luck alone puts about [\d.]+ of them under 1 in 20; here it is \d+, and the smallest chance is [\d.]+\./, `With ${reelChances.length} tests luck alone puts about ${(reelChances.length / 20).toFixed(1)} of them under 1 in 20; here it is ${reelChances.filter(p => p < 0.05).length}, and the smallest chance is ${Math.min(...reelChances).toFixed(3)}.`);
}
if (topPrizes) rewrite('DATA-DICTIONARY.md', /\*\*\d+ rounds on \d+ slots\*\*/, `**${topPrizes.rows.length} rounds on ${new Set(topPrizes.rows.map(row => row.slot)).size} slots**`);
if (bonusCourse) {
  rewrite('DATA-DICTIONARY.md', /\*\*[\d,]+ bought bonuses on \d+ slots, \d+ ways of buying\*\*/, `**${fmt(bonusCourse.rows.length)} bought bonuses on ${new Set(bonusCourse.rows.map(row => row.slot)).size} slots, ${courseWays.size} ways of buying**`);
  rewrite('DATA-DICTIONARY.md', /(?<=and then after every free spin)(?:\. They are rounded to six digits, so [\d,.]+ reads [\d.]+)?(?= \|\n)/, sixDigits ?? '');
  rewrite('DATA-DICTIONARY.md', /Counted like that, [\d,]+ of the [\d,]+ stood below a tenth of their price halfway and [\d,]+ of those still earned it back; of all of them [\d,]+ did\./, `Counted like that, ${fmt(halfway.bad)} of the ${fmt(bonusCourse.rows.length)} stood below a tenth of their price halfway and ${fmt(halfway.badBack)} of those still earned it back; of all of them ${fmt(halfway.back)} did.`);
  rewrite('DATA-DICTIONARY.md', /(?<=Purchases without a line: )[^\n]*(?=\.\n)/, [...noCourse].map(([why, own]) => `${andList(own.map(s => s.game))} (${why})`).join('; ') || 'none');
}
if (placeCourse) {
  rewrite('DATA-DICTIONARY.md', /\*\*[\d,]+ bonuses on \d+ slots, \d+ ways of playing\*\*/, `**${fmt(placeCourse.rows.length)} bonuses on ${new Set(placeCourse.rows.map(row => row.slot)).size} slots, ${placeWays.size} ways of playing**`);
  rewrite('DATA-DICTIONARY.md', /for every bonus on \w+ slots, the ones/, `for every bonus on ${word(new Set(placeCourse.rows.map(row => row.slot)).size)} slots, the ones`);
  rewrite('DATA-DICTIONARY.md', /[A-Z]\w+ are fishing slots, where/, `${word(fishingSlots.size).replace(/^./, first => first.toUpperCase())} are fishing slots, where`);
  rewrite('DATA-DICTIONARY.md', /\d+ against \d+ in 100, over [\d,]+ bonuses/, `${Math.round(fishingPlaces.middle)} against ${Math.round(fishingPlaces.edges)} in 100, over ${fmt(fishingPlaces.bonuses)} bonuses`);
  rewrite('DATA-DICTIONARY.md', /the seventh free spin paid something in \d+ of 100 bonuses and the first six in \d+ to \d+, in one count of [\d,]+ bonuses/, `the seventh free spin paid something in ${Math.round(bassPlaces.places[6])} of 100 bonuses and the first six in ${firstSix.join(' to ')}, in one count of ${fmt(bassPlaces.bonuses)} bonuses`);
  rewrite('DATA-DICTIONARY.md', /in \d+ of 100 cases when nothing had come yet, and in \d+ at the same place/, `in ${Math.round(fishingPlaces.next)} of 100 cases when nothing had come yet, and in ${Math.round(fishingPlaces.same)} at the same place`);
}
if (startCourse) {
  const file = 'more-scatters/README.md', apart = startWays.filter(way => way.apart), part = Map.groupBy(startWays.filter(way => way.rows + way.apart !== way.counted), way => way.s), always = studies.filter(s => !startWays.some(way => way.s === s) && !(noScatterFile[s.game] ?? '').startsWith('the recordings') && !ownScatterStudy[s.game]).map(s => s.game);
  rewrite(file, /\*\*[\d,]+ bonuses on \d+ slots, \d+ ways of playing\*\*/, `**${fmt(startCourse.rows.length)} bonuses on ${new Set(startWays.map(way => way.slot)).size} slots, ${startWays.length} ways of playing**`);
  rewrite(file, /\*\*Big Bass Trophy Catch:\*\* [\d,]+ of its bonuses/, `**${andList([...new Set(apart.map(way => way.s.game))])}:** ${fmt(apart.reduce((sum, way) => sum + way.apart, 0))} of its bonuses`);
  rewrite(file, /(?<=- )\*\*Sugar Rush 1000:\*\* [\d,]+ of its [\d,]+ bonuses/, [...part].map(([s, own]) => `**${s.game}:** ${fmt(own.reduce((sum, way) => sum + way.rows, 0))} of its ${fmt(own.reduce((sum, way) => sum + way.counted, 0))} bonuses`).join('; '));
  // Only a person can say that every bonus of a slot begins with three scatters, so a new name does not come in by itself.
  const threeOnly = /(?<=no longer complete\); )[^\n]*(?= \(a bonus there always begins with exactly three scatters\))/, saidThree = fs.readFileSync(path.join(root, file), 'utf8').match(threeOnly)?.[0] ?? '', notSaid = always.filter(name => !saidThree.split(/, | and /).includes(name));
  if (notSaid.length) throw new Error(`${file}: ${startCourse.path} has no line for ${andList(notSaid)}. Add its bonuses, or its name to the slots where a bonus always begins with exactly three scatters`);
  rewrite(file, threeOnly, andList(always.sort((a, b) => a.localeCompare(b))));
  rewrite(file, /(?<=begins with exactly three scatters\))(?:; [^\n]*)?(?=\.\n)/, studies.filter(s => ownScatterStudy[s.game] && !startWays.some(way => way.s === s)).map(s => `; ${s.game} (${ownScatterStudy[s.game]})`).join(''));
  rewrite(file, /\(\d+ slots\), four scatters from ordinary and ante spins began with [\d.]+ times as many free spins and usually paid [\d.]+ times as much, over [\d,]+ bonuses; [\d,]+ of those come from Big Bass Splash 1000\. Bought: [\d.]+ times, over [\d,]+\./, `(${longerSlots.size} slots), four scatters from ordinary and ante spins began with ${oneMore.start.toFixed(2)} times as many free spins and usually paid ${oneMore.times.toFixed(2)} times as much, over ${fmt(oneMore.bonuses)} bonuses; ${fmt(oneMore.of('big-bass-splash-1000'))} of those come from Big Bass Splash 1000. Bought: ${oneMoreBought.times.toFixed(2)} times, over ${fmt(oneMoreBought.bonuses)}.`);
  rewrite(file, /\(\d+ slots\), a bonus with more scatters usually paid [\d.]+ times as much without that payment, over [\d,]+ bonuses/, `(${new Set(startWays.map(way => way.slot)).size - longerSlots.size} slots), a bonus with more scatters usually paid ${payOnly.times.toFixed(2)} times as much without that payment, over ${fmt(payOnly.bonuses)} bonuses`);
}
if (scatterFiles.length) {
  const short = andList(scatterFiles.filter(own => own.fewer).map(own => `${own.fewer} on ${own.study.game}`));
  rewrite('DATA-DICTIONARY.md', /\*\*\d+ slots, [\d,]+ standard spins\*\*, [\d,]+ of them one short and [\d,]+ with a bonus/, `**${scatterFiles.length} slots, ${fmt(scatterSum('spins'))} standard spins**, ${fmt(scatterSum('short'))} of them one short and ${fmt(scatterSum('bonuses'))} with a bonus`);
  rewrite('DATA-DICTIONARY.md', /[\d,]+, [\d,]+ and [\d,]+ bonuses, where [\d,]+, [\d,]+ and [\d,]+ were to be expected/, `${andList(afterShort.map(own => fmt(own.came)))} bonuses, where ${andList(afterShort.map(own => fmt(Math.round(own.expected))))} were to be expected`);
  rewrite('DATA-DICTIONARY.md', /(?<=free spins with fewer scatters than needed on the last screen: )[^\n.]*(?=\.)/, short || 'none');
  const without = Map.groupBy(studies.filter(s => !scatterFiles.some(own => own.study === s)), s => noScatterFile[s.game] ?? 'not read yet');
  rewrite('DATA-DICTIONARY.md', /(?<=Studies without a file: )[^\n]*(?=\.\n)/, [...without].map(([why, own]) => `${andList(own.map(s => s.game))} (${why})`).join('; ') || 'none');
  rewrite('DATA-DICTIONARY.md', /\*\*\d+ rows\*\* for the same slots/, `**${scatterReels.rows.length} rows** for the same slots`);
  rewrite('DATA-DICTIONARY.md', /(?<=\| Slot in the file \| Lines \| Study \|\n\|---\|---\|---\|\n)(?:\|[^\n]*\n)+/, scatterFiles.map(own => `| \`${own.slot}\` | ${fmt(own.spins)} | [${own.study.game}](${own.study.url}) · [data](studies/${own.study.slug}/) |\n`).join(''));
}
// The games whose stated figure is the studio's own, and those whose demo names no maximum win.
const fromStudio = Object.entries(studioRtp).flatMap(([id, told]) => studies.filter(s => s.providerGameId === id && s.modes.some(m => m.stated.source !== 'game')).map(s => ({ ...told, game: s.game, empty: s.modes.filter(m => m.stated.value == null) })));
const emptyWords = ({ game, empty }) => `the ${empty.length === 2 && empty.every(m => m.kind === 'buy') ? 'two bonus buys' : andList(empty.map(m => m.label))} of ${game}`;
rewrite('DATA-DICTIONARY.md', /\(so far [^|\n]*?\)\. Empty with the figure: [^|\n]*? of their own/, `(so far ${fromStudio.map(own => `${own.game}: ${own.rtp.toFixed(2)}${own.empty.length ? ' for the whole game,' : ''} from ${own.source}, read ${own.readOn}${own.empty.length ? ', in its standard row' : ''}${own.demo ? `, while its demo ${own.demo}` : ''}`).join('; ')}). Empty with the figure: ${andList(fromStudio.filter(own => own.empty.length).map(emptyWords))} have no stated figure of their own`);
rewrite('DATA-DICTIONARY.md', /(?<=`maximumWinMultiplier` is null; so far )[^)\n]*(?=\), an open round has a low bound only)/, andList(studies.filter(s => s.noMaximum).map(s => s.game)));
const countSentence = (text, where) => put(text, /\d+ studies, [\d,]+ paid rounds of [^,]+? slots,/, `${studies.length} studies, ${fmt(total)} paid rounds of ${slotsPhrase},`, where);
const outside = key => fmt(counts.reduce((sum, study) => sum + study.outside[key], 0));
const outsideLine = ` Not among the rows: ${andList([`${outside('unseen')} paid rounds whose end was never seen`, `${outside('late')} that finished after their session had reached its registered number of spins`, ...(outside('otherStake') === '0' ? [] : [`${outside('otherStake')} played at another stake than the registered one`])])}. The study pages name them.`;
const cardText = (text, where) => {
  let out = put(text, /(?<=publishes every counted round as open data: )[\w-]+ studies, \*\*[\d,]+ paid rounds\*\* of [^,]+? slots,/, `${word(studies.length)} studies, **${fmt(total)} paid rounds** of ${slotsPhrase},`, where);
  out = put(out, /(\| Game \| Paid rounds \| Study page \|\n\|---\|---\|---\|\n)(?:\|[^\n]*\n)+/, `| Game | Paid rounds | Study page |\n|---|---|---|\n${studyTable}\n`, where);
  out = put(out, /(?<=every paid round played [^\n]*? before and after it\.)(?: Not among the rows: [^\n]*? The study pages name them\.)?(?= Each study's `manifest\.json`)/, outsideLine, where);
  out = put(out, /(?<=## Limits\n\n)(?:- Known issue: [^\n]*\n)?/, `- ${knownIssue}\n`, where);
  return putAll(out, /SlotAudit data: \d+ studies, [\d,]+ counted slot rounds from official studio demos/, collectionTitle, where);
};
// The short answers in README.md and on the cards of Hugging Face and Kaggle. Every figure comes from the tables above; the tool stops when a figure no
// longer carries the words beside it, so read the guide and write the line anew then.
const guidePage = id => `${site}/guides/${id}`, added = (rows, field) => rows.reduce((sum, row) => sum + Number(row[field]), 0), holds = (fits, what) => { if (!fits) throw new Error(`the short answers no longer fit: ${what}`); };
const besideAny = (rows, looked, did, any) => { // the share that did it, and any spin of the same slots in the same proportion; both in 100, and no further apart than chance explains
  const spins = added(rows, looked), own = added(rows, did) / spins, all = rows.reduce((sum, row) => sum + row[looked] * row[any], 0) / spins / 100;
  holds(Math.abs(own - all) < 2.58 * Math.sqrt(all * (1 - all) / spins), `${rows[0].comparison}: ${100 * own} against ${100 * all} in 100`);
  return [own, all].map(share => (100 * share).toFixed(1));
};
// The free spins after a dry stretch, counted once when it reaches 300 standard spins in one session, beside every spin with 100 more after it.
const afterDry = () => {
  const { standard } = studies.find(s => s.slug === 'gates-of-olympus-1000-standard-v-ante'), seen = { cases: 0, came: 0, spins: 0, brought: 0 };
  for (const own of Map.groupBy(standard, row => row.session).values()) {
    const free = own.map(row => Number(row.free) > 0);
    for (let at = 0, stretch = 0; at + 100 < free.length; at++) {
      const comes = free.slice(at + 1, at + 101).includes(true); stretch = free[at] ? 0 : stretch + 1;
      seen.spins++; seen.brought += comes; if (stretch === 300) { seen.cases++; seen.came += comes; }
    }
  }
  const any = seen.brought / seen.spins;
  holds(seen.cases < 100 && Math.abs(seen.came / seen.cases - any) < 1.96 * Math.sqrt(any * (1 - any) / seen.cases), `after 300 dry spins ${seen.came} of ${seen.cases}, any spin ${100 * any} in 100`);
  return { ...seen, share: Math.round(100 * seen.came / seen.cases), any: Math.round(100 * any) };
};
const shortAnswers = () => {
  const before = beforeBonus.rows.filter(row => row.comparison === '25 spins before a bonus: paid something'), after = afterBonus.rows.filter(row => row.mode === 'standard' && row.comparison === '100 spins after a bonus: paid something');
  const near = besideAny(before, 'spins_looked_at', 'spins_that_did_it', 'any_spin_percent'), next = besideAny(after, 'looked_at', 'did_it', 'any_time_percent');
  const bonuses = studies.filter(s => before.some(row => row.slot === s.slot)).reduce((sum, s) => sum + s.standard.filter(row => Number(row.free) > 0).length, 0);
  const hours = [...Map.groupBy(hoursBytes.toString('utf8').trim().split(/\r?\n/).slice(1).map(line => line.split(',')), cells => cells[0]).values()].map(rows => rows.map(([, , spins, paid]) => [Number(spins), Number(paid)]));
  const apart = hours.reduce(([sum, free], rows) => { const p = rows.reduce((all, [, paid]) => all + paid, 0) / rows.reduce((all, [spins]) => all + spins, 0); return [sum + rows.reduce((all, [spins, paid]) => all + (paid - spins * p) ** 2 / (spins * p * (1 - p)), 0), free + rows.length - 1]; }, [0, 0]);
  holds((apart[0] - apart[1]) / Math.sqrt(2 * apart[1]) < 2.58, `the hours differ by more than chance explains (${apart.join(', ')})`);
  const short = scatterSum('short') / scatterSum('bonuses'), [up, ahead] = ['stood_50_bets_ahead_percent', 'ended_ahead_percent'].map(name => Math.round(added(whenToStop.rows, name) / whenToStop.rows.length));          // every slot weighs the same, as on the guide
  const dry = afterDry();
  const back = [halfway.badBack / halfway.bad, halfway.back / bonusCourse.rows.length].map(share => Math.round(100 * share));
  const newest = [...Map.groupBy(winStated.rows.filter(row => row.option === 'Normal spin'), row => row.slot).values()].map(rows => Number(rows.reduce((best, row) => Number(row.rtp_version) > Number(best.rtp_version) ? row : best).stated_one_in)).sort((a, b) => a - b);
  holds(short > 5 && up - ahead >= 5 && back[0] * 1.5 < back[1] && payOnly.times < 1.15, `scatters ${short}, evenings ${up} and ${ahead}, bonuses ${back}, other slots ${payOnly.times}`);
  return [
    ...(split ? [['How do online slots work?', `You press spin, a server draws the result at random, and the reels show what it drew. Of every $100 bet on ${split.slots.length} counted slots, ordinary spins gave back $${split.average.ordinary.toFixed(2)} and bonus rounds $${split.average.bonus.toFixed(2)}. The game kept $${split.average.kept.toFixed(2)}.`, 'how-do-online-slots-work']] : []),
    ['Does the random number generator (RNG) of a slot remember the last spin?', `There is no sign of it. In ${fmt(memory.spins)} counted spins on ${memory.slots.length} slots, the next spin paid something ${memory.totals[0].after.toFixed(1)} times in 100 after a spin that paid, and ${memory.totals[0].other.toFixed(1)} times in 100 after a spin that paid nothing.`, memoryGuide],
    ['Does the next spin pay more often after ten dead spins in a row?', `No. It paid something ${memory.totals[2].after.toFixed(1)} times in 100, and other spins on the same slots ${memory.totals[2].other.toFixed(1)} times in 100.`, memoryGuide],
    ['Is a slot due after a long losing streak?', `No. On Gates of Olympus 1000 the free spins came within 100 spins in ${dry.came} of ${dry.cases} cases after 300 standard spins without them, ${dry.share} in 100. For any 100 spins it was ${dry.any} in 100. With only ${dry.cases} cases luck alone can make that gap.`, 'is-a-slot-ever-due'],
    ['Can you tell when a slot is about to pay?', `No. Of the 25 spins just before each of ${fmt(bonuses)} bonuses on ${before.length} slots, ${near[0]} in 100 paid something. Of all spins on the same slots it was ${near[1]} in 100.`, 'can-you-tell-when-a-slot-will-pay'],
    ['Should you stop playing after a bonus?', `The slot gives no reason to. Of the 100 spins after each bonus, ${next[0]} in 100 paid something. Of all spins on the same slots it was ${next[1]} in 100.`, 'should-you-stop-after-a-bonus'],
    ['When should you stop playing a slot?', `When the money or the time you set is up: no moment on the slot is better than another. In ${fmt(evenings)} counted evenings of 500 spins, with each of the ${whenToStop.rows.length} slots weighing the same, ${up} in 100 stood 50 bets ahead at some point and ${ahead} in 100 ended ahead.`, 'when-to-stop-playing-a-slot'],
    ['Do slots pay more at night?', `No. Over ${fmt(hourSpins)} spins on ${hourSlots.length} slots the hour made no difference to how often a spin paid.`, 'do-slots-pay-more-at-night'],
    ['Why do you keep getting two scatters and no bonus?', `Because one scatter short is about ${Math.round(short)} times as common as the bonus: ${fmt(scatterSum('short'))} times against ${fmt(scatterSum('bonuses'))}, in ${fmt(scatterSum('spins'))} spins on ${scatterFiles.length} slots.`, 'why-do-you-keep-getting-two-scatters'],
    ['Do four scatters give a better bonus than three?', `Only where the fourth also gives more free spins. There the usual bonus with four paid about ${oneMore.times.toFixed(1)} times as much as one with three. On the other slots it was no better.`, 'do-more-scatters-give-a-better-bonus'],
    ['Can a bonus that starts badly still pay?', `Yes, but not often. Of the bought bonuses that stood below a tenth of their price halfway, ${back[0]} in 100 still earned it back. Of all ${fmt(bonusCourse.rows.length)} it was ${back[1]} in 100.`, 'can-a-bad-bonus-still-pay'],
    ['How often does a spin give back more than it cost?', `About 1 in ${Math.round(quantile(newest, 0.5))} spins, on the middle one of ${newest.length} Pragmatic Play slots. These are the studio's own figures: stated, not measured.`, 'what-are-the-odds-of-winning-on-a-slot'],
  ].map(([question, answer, guide]) => `- **${question}** ${answer} Source: ${guidePage(guide)}\n`).join('');
};
const withAnswers = guides.length && memory && hoursBytes ? shortAnswers() : null;
const answersIn = (text, intro, before, where) => withAnswers ? put(text.replace(/## Short answers\n\n[^\n]*\n\n(?:- \*\*[^\n]*\n)+\n/, ''), new RegExp(`(?=${before}\\n)`), `## Short answers\n\n${intro}\n\n${withAnswers}\n`, where) : text;
fs.writeFileSync(path.join(root, 'README.md'), answersIn(fs.readFileSync(path.join(root, 'README.md'), 'utf8'), 'What the rounds and the tables in this repository say. Each page has the charts, the method and the limits.', '## Questions answered, with the rounds to check them', 'README.md'));
// What players say beside what the rounds say: the picture and the table above the list of studies in README.md. The words were written by hand, the
// figures come from the tables; it stops when a figure no longer carries the words. pictures/ is drawn by hundred-spins-dots.py from the same rounds.
const heardAndCounted = () => {
  const own = studies.find(s => s.slug === 'gates-of-olympus-standard-v-ante-v-bonus-buy'), at = summary[0].reduce((names, name, i) => ({ ...names, [name]: i }), {}), line = summary.slice(1).find(cells => cells[at.study] === own.slug && cells[at.mode] === 'standard');
  const runs = Array.from({ length: Math.floor(own.standard.length / 100) }, (_, i) => own.standard.slice(100 * i, 100 * i + 100)).map(run => 100 * run.reduce((sum, row) => sum + row.paid, 0) / run.reduce((sum, row) => sum + row.cost, 0)), ahead = runs.filter(back => back > 100).length;
  const [usual, stated, average] = ['middle_100_spin_return_percent', 'stated_rtp_percent', 'observed_return_percent'].map(name => Number(line[at[name]])), dead = [memory.totals[2].after, memory.totals[2].other].map(share => share.toFixed(1));
  const book = casinoBytes.toString('utf8').trim().split('\n').slice(1).map(row => Object.fromEntries(cellsOf(row).map((cell, i) => [casinoHeader[i], cell]))).filter(row => row.slot === 'Book of Dead' && row.compared === 'true').map(row => Number(row.stated_rtp)).sort((a, b) => a - b);
  const falseShare = Math.round(100 * lessOf(falseNormal)), cleared = [35, 10].map(times => Math.round(Number(replayedAt(times).finished_percent)));
  holds(runs.length === 500 && ahead / runs.length > 0.2 && ahead / runs.length < 0.3 && usual < 70 && average > 90 && dead[0] === dead[1] && falseShare > 50 && cleared[0] < 12 && book.at(-1) - book[0] > 10, `the table of what players say (${[runs.length, ahead, usual, average, dead, falseShare, cleared, book[0], book.at(-1)]})`);
  const rows = [
    ['"It has to be due."', `After ten dead spins or more in a row the next spin paid something ${dead[0]} times in 100. Any other spin on the same slots: ${dead[1]}.`, 'How a slot draws its spins', guidePage(memoryGuide)],
    ['"Two scatters. So close."', `One scatter short came ${fmt(scatterSum('short'))} times, the bonus ${fmt(scatterSum('bonuses'))} times. It came no sooner after a near miss.`, 'Two scatters and no bonus', guidePage('why-do-you-keep-getting-two-scatters')],
    ['"At least I won something."', `${falseShare} of every 100 payouts were smaller than the spin that brought them.`, 'Losses that look like wins', `${site}/data/losses-disguised-as-wins`],
    ['"The bonus is free money."', `I put a bonus of 100 on my counted spins, at 1 a spin. At 35 times wagering ${cleared[0]} in 100 were cleared, at 10 times ${cleared[1]}. In all the others the money was gone first.`, 'The chance of clearing a bonus', guidePage('chance-of-clearing-a-casino-bonus')],
    ['"It is the same slot everywhere."', `One casino states ${book.at(-1).toFixed(2)}% for Book of Dead, another ${book[0]}%. That is what they print themselves, not a count of mine.`, 'Book of Dead, casino by casino', `${site}/games/book-of-dead`],
  ];
  return `## What do players say, and what did I count?

[![A dot for each of ${runs.length} runs of 100 spins on Gates of Olympus. The usual run left ${Math.round(usual)} of the 100 that went in, and ${ahead} runs ended ahead.](pictures/100-spins-on-gates-of-olympus.png)](${own.url})

Gates of Olympus states ${stated.toFixed(2)}%, and over all ${fmt(own.standard.length)} spins I counted ${average.toFixed(2)}%. Yet the usual run of 100 spins left ${Math.round(usual)} of the 100. A few big rounds carry that average, and most runs do not have one. [The study](${own.url}) · [the rounds](studies/${own.slug}/)

| You have heard | I counted | On slotaudit.com |
|---|---|---|
${rows.map(([heard, counted, name, url]) => `| ${heard} | ${counted} | [${name}](${url}) |`).join('\n')}

`;
};
if (withAnswers && falseWins && replayed && hasCasinos) { const at = path.join(root, 'README.md'); fs.writeFileSync(at, put(fs.readFileSync(at, 'utf8').replace(/## What do players say, and what did I count\?\n[\s\S]*?(?=## The studies\n)/, ''), /(?=## The studies\n)/, heardAndCounted(), 'README.md')); }
const answersOnCard = (text, where) => answersIn(text, `What the rounds and the tables made from them say. Each page has the charts, the method and the limits; the tables are at https://github.com/slotaudit/slotaudit-data`, '## The studies', where);
const card = (file, change) => { const at = path.join(root, 'mirrors', file); if (fs.existsSync(at)) fs.writeFileSync(at, change(fs.readFileSync(at, 'utf8'), `mirrors/${file}`)); };
card('huggingface/README.md', (text, where) => {
  let out = answersOnCard(cardText(text, where), where);
  out = put(out, /- `mode`: [^\n]+/, modeLine, where);
  out = put(out, /\| `rounds` \(default\) \| `rounds\.parquet` \| [\d,]+ \|/, `| \`rounds\` (default) | \`rounds.parquet\` | ${fmt(total)} |`, where);
  return put(out, /\| `summary` \| `summary\.parquet`, the same rows also as `summary\.csv` \| \d+ \|[^|\n]*\|/, `| \`summary\` | \`summary.parquet\`, the same rows also as \`summary.csv\` | ${summaryRows} | one study and mode: the stated RTP and who states it, what the sample paid back, its 95% range, the middle 100-spin stretch |`, where);
});
card('kaggle/dataset/dataset-metadata.json', (text, where) => {
  const k = JSON.parse(text);
  k.title = `SlotAudit: ${fmt(total)} counted slot rounds`;
  k.subtitle = `Every counted round of ${studies.length} slot studies in official studio demos, with stated RTP`;
  let d = answersOnCard(cardText(k.description, where), where);
  d = put(d, /- `mode`: [^\n]+/, modeLine, where);
  d = put(d, /\| `rounds\/rounds\.csv` \| [\d,]+ \|/, `| \`rounds/rounds.csv\` | ${fmt(total)} |`, where);
  d = put(d, /\| `summary\.csv` \| \d+ \|[^|\n]*\|/, `| \`summary.csv\` | ${summaryRows} | one study and mode: the stated RTP and who states it, what the sample paid back, its 95% range, the middle 100-spin stretch |`, where);
  k.description = d;
  k.resources = k.resources.map(r => r.path === 'rounds/rounds.csv' ? { ...r, description: `One row per paid round, ${fmt(total)} rows. Source: slotaudit.com/studies`, schema: { fields: [{ name: 'study', type: 'string', description: 'the study, as in its address https://slotaudit.com/studies/<study>' }, ...roundsSchema.fields.map(({ name, type, description }) => ({ name, type, description }))] } } : r);
  return JSON.stringify(k, null, 2) + '\n';
});
for (const [file, heading] of [['osf/README.md', 'Studies in this project:'], ['dataverse/README.md', 'Studies in this deposit:']]) card(file, (text, where) => {
  let out = countSentence(text, where);
  out = put(out, /per study and mode, the (?:RTP the game states|stated RTP and who states it), what the sample paid back/, 'per study and mode, the stated RTP and who states it, what the sample paid back', where);
  out = put(out, new RegExp(`(?:Known issue: [^\\n]*\\n\\n)?${heading}\\n\\n(?:- [^\\n]*\\n)+`), `${knownIssue.replaceAll('`', '')}\n\n${heading}\n\n${studyBullets}\n`, where);
  return /SlotAudit data: \d+ studies/.test(out) ? putAll(out, /SlotAudit data: \d+ studies, [\d,]+ counted slot rounds from official studio demos/, collectionTitle, where) : out;
});
card('dataverse/dataset.json', (text, where) => {
  const j = JSON.parse(text), fields = j.datasetVersion.metadataBlocks.citation.fields, field = name => fields.find(x => x.typeName === name);
  field('title').value = `${collectionTitle}${hasCasinos ? ', and the RTP licensed casinos state' : ''}`;
  const desc = field('dsDescription').value[0].dsDescriptionValue;
  desc.value = `${put(countSentence(desc.value.replace(/ Known issue: .*$/, ''), where), /per study and mode, the (?:RTP the game states|stated RTP and who states it), what the sample paid back/, 'per study and mode, the stated RTP and who states it, what the sample paid back', where)} ${knownIssue.replaceAll('`', '')}`;
  const pub = field('publication'), one = (citation, url) => ({ publicationCitation: { typeName: 'publicationCitation', multiple: false, typeClass: 'primitive', value: citation }, publicationURL: { typeName: 'publicationURL', multiple: false, typeClass: 'primitive', value: url } });
  const others = pub.value.filter(v => !v.publicationURL?.value?.startsWith(`${site}/studies/`));
  pub.value = [...byGame.map(s => one(`Karajanov, M. (2026). ${s.title}. SlotAudit, ${s.published}.`, s.url)), ...others];
  return JSON.stringify(j, null, 2) + '\n';
});

console.log(`${studies.length} studies, ${fmt(total)} rounds; summary.csv, datapackage.json, .zenodo.json, CITATION.cff and the mirror cards written (version ${version}, ${released})`);
