// Does a spin depend on what came before it? Counted from the standard spins in studies/*/rounds.csv and nothing else:
// rng-memory/results.csv, rng-memory/dead-streaks.csv and the figures in rng-memory/README.md.
//   node tools/rng-memory.mjs          writes the three files and prints the totals
// tools/build-metadata.mjs calls it too, so the tables always belong to the studies in this folder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const micro = text => Math.round(Number(text) * 1e6), fmt = n => n.toLocaleString('en-US'), sum = (list, value) => list.reduce((all, own) => all + value(own), 0);
export const lengths = [10, 20, 30];
export const questions = ['a spin that paid', 'a spin that paid 20x or more', '10 dead spins or more'];
export const resultFields = ['came_before', 'slot', 'spins_after', 'spins_after_that_paid', 'other_spins', 'other_spins_that_paid', 'share_after_percent', 'share_other_percent', 'difference_low_95', 'difference_high_95'];
export const streakFields = ['slot', 'standard_spins', 'sessions', 'spins_that_paid', ...lengths.flatMap(k => [`streaks_of_${k}_or_more`, `streaks_of_${k}_or_more_by_chance`]), 'longest_streak'];

// One slot. A session is never joined to the next one, and only spins that follow each other in it are laid side by side. A cell holds the
// spins after what the question asks for, how many of them paid, all other spins that can be asked the same, and how many of those paid.
const slotOf = ({ slot, game, rows }) => {
  const cells = questions.map(() => [0, 0, 0, 0]), streaks = [], sizes = [], put = (cell, hit, paid) => { cell[hit ? 0 : 2] += 1; cell[hit ? 1 : 3] += paid; };
  let session = null, place = 0, dead = 0, last = null, won = 0;
  const close = () => { if (dead) streaks.push(dead); dead = 0; };
  for (const row of rows) {
    if (row.session !== session) { close(); if (place) sizes.push(place); session = row.session; place = 0; }
    else if (Number(row.round) !== Number(last.round) + 1) throw new Error(`${slot}: round ${row.round} of session ${session} does not follow round ${last.round}`);
    const paid = micro(row.paid) > 0 ? 1 : 0;
    if (place >= 1) { put(cells[0], micro(last.paid) > 0, paid); put(cells[1], micro(last.paid) >= 20 * micro(last.cost), paid); }
    if (place >= 10) put(cells[2], dead >= 10, paid);
    if (paid) { won += 1; close(); } else dead += 1;
    place += 1; last = row;
  }
  close(); sizes.push(place);
  // What a draw without memory makes: a streak of k or more starts at the first spin of a session with chance q^k, and right after a spin that
  // paid with chance (1 - q)q^k. Two starts within k places of each other rule each other out, two further apart have nothing to do with each
  // other; the variance follows from that.
  const spins = rows.length, q = 1 - won / spins;
  const chance = lengths.map(k => {
    const first = q ** k, later = (1 - q) * first; let mean = 0, variance = 0;
    for (const n of sizes) if (n >= k) {
      const m = n - k, near = Math.min(k, m), pairs = near * m - near * (near + 1) / 2;
      mean += first + m * later; variance += first * (1 - first) + m * later * (1 - later) - 2 * (first * later * near + later * later * pairs);
    }
    return { mean, variance };
  });
  return { slot, game, spins, won, sessions: sizes.length, cells, counted: lengths.map(k => streaks.filter(own => own >= k).length), chance, longest: Math.max(0, ...streaks) };
};
// Two shares and the 95% range of their difference, in percent. Over all slots every slot is held against itself: its difference counts for
// a x b / (a + b), with a and b its spins on both sides.
const compare = cells => {
  let weight = 0, after = 0, other = 0, variance = 0;
  for (const [a, x, b, y] of cells.filter(([a, , b]) => a && b)) { const w = a * b / (a + b), p = x / a, r = y / b; weight += w; after += w * p; other += w * r; variance += w * w * (p * (1 - p) / a + r * (1 - r) / b); }
  const difference = (after - other) / weight, half = 1.96 * Math.sqrt(variance) / weight;
  return [after / weight, other / weight, difference - half, difference + half, difference].map(value => 100 * value);
};
const outside = ([, , low, high]) => low > 0 || high < 0;

export const rngMemory = studies => {
  const slots = studies.map(slotOf);
  const results = questions.flatMap((question, i) => slots.filter(own => own.cells[i][0] && own.cells[i][2]).map(own => { const [after, other, low, high] = compare([own.cells[i]]); return [question, own.slot, ...own.cells[i], after.toFixed(4), other.toFixed(4), low.toFixed(4), high.toFixed(4)]; }));
  const streaks = slots.map(own => [own.slot, own.spins, own.sessions, own.won, ...lengths.flatMap((_, i) => [own.counted[i], own.chance[i].mean.toFixed(1)]), own.longest]);
  const totals = questions.map((question, i) => { const [after, other, low, high, difference] = compare(slots.map(own => own.cells[i])); return { question, spins: sum(slots, own => own.cells[i][0]), after, other, low, high, difference, outside: slots.filter(own => own.cells[i][0] && own.cells[i][2] && outside(compare([own.cells[i]]))).length }; });
  const runs = lengths.map((k, i) => { const mean = sum(slots, own => own.chance[i].mean), half = 1.96 * Math.sqrt(sum(slots, own => own.chance[i].variance)); return { k, counted: sum(slots, own => own.counted[i]), mean, low: mean - half, high: mean + half }; });
  return { slots, results, streaks, totals, runs, spins: sum(slots, own => own.spins), longest: slots.toSorted((a, b) => b.longest - a.longest)[0] };
};

// The figures of the README, and a stop when they no longer say that no memory was found.
export const writeMemory = (root, studies) => {
  const own = rngMemory(studies), folder = path.join(root, 'rng-memory'), csv = (names, rows) => [names, ...rows].map(row => row.join(',')).join('\n') + '\n', one = n => n.toFixed(1), two = n => n.toFixed(2).replace('-', '−');
  for (const { question, low, high } of own.totals) if (outside([0, 0, low, high])) throw new Error(`rng-memory/: after ${question} the next spin differs by more than chance explains (${low.toFixed(3)} to ${high.toFixed(3)} in 100); write anew what the texts say about it`);
  for (const { k, counted, low, high } of own.runs) if (counted < low || counted > high) throw new Error(`rng-memory/: ${counted} streaks of ${k} or more where chance gives ${low.toFixed(0)} to ${high.toFixed(0)}; write anew what the texts say about it`);
  fs.writeFileSync(path.join(folder, 'results.csv'), csv(resultFields, own.results)); fs.writeFileSync(path.join(folder, 'dead-streaks.csv'), csv(streakFields, own.streaks));
  const at = path.join(folder, 'README.md'), [win, big, dry] = own.totals, reach = row => one(Math.max(-row.low, row.high));
  let text = fs.readFileSync(at, 'utf8');
  const put = (pattern, value) => { if ((text.match(new RegExp(pattern, 'g')) ?? []).length !== 1) throw new Error(`rng-memory/README.md: not one match for ${pattern}`); text = text.replace(pattern, () => value); };
  put(/\*\*[\d,]+ counted spins on \d+ slots\*\*/, `**${fmt(own.spins)} counted spins on ${own.slots.length} slots**`);
  put(/the next one paid something [\d.]+ times in 100, and after a spin that paid nothing [\d.]+ times in 100/, `the next one paid something ${one(win.after)} times in 100, and after a spin that paid nothing ${one(win.other)} times in 100`);
  put(/(?<=\| What came before [^\n]*\n\|[-|]+\|\n)(?:\|[^\n]*\n)+/, [[win, 'A spin that paid something'], [big, 'A spin that paid 20 times the bet or more'], [dry, 'Ten dead spins in a row or more']].map(([row, name]) => `| ${name} | ${fmt(row.spins)} | ${one(row.after)} in 100 | ${one(row.other)} in 100 | ${two(row.difference)} | ${two(row.low)} to ${two(row.high)} |\n`).join(''));
  put(/(?<=\| Dead spins in a row [^\n]*\n\|[-|]+\|\n)(?:\|[^\n]*\n)+/, own.runs.map(run => `| ${run.k} or more | ${fmt(run.counted)} | ${fmt(Math.round(run.mean))} | ${fmt(Math.round(run.low))} to ${fmt(Math.round(run.high))} |\n`).join(''));
  put(/The longest streak was \d+ dead spins, on [^\n]*?\.(?=\n)/, `The longest streak was ${own.longest.longest} dead spins, on ${own.longest.game}.`);
  put(/Of the \d+ rows \d+ (?:lie|lies) outside (?:their|its) own 95% range, where luck alone puts about \d+/, (() => { const n = sum(own.totals, row => row.outside); return `Of the ${own.results.length} rows ${n} ${n === 1 ? 'lies outside its' : 'lie outside their'} own 95% range, where luck alone puts about ${Math.round(own.results.length / 20)}`; })());
  put(/the last spin moves the next one by less than about [\d.]+ in 100 would not show, and after a big win the count leaves room for up to [\d.]+ in 100/, `the last spin moves the next one by less than about ${reach(win)} in 100 would not show, and after a big win the count leaves room for up to ${reach(big)} in 100`);
  fs.writeFileSync(at, text);
  return own;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), json = (...at) => JSON.parse(fs.readFileSync(path.join(root, ...at), 'utf8'));
  const studies = fs.readdirSync(path.join(root, 'studies')).sort().map(id => {
    const [head, ...lines] = fs.readFileSync(path.join(root, 'studies', id, 'rounds.csv'), 'utf8').trim().split(/\r?\n/), names = head.split(',');
    const rows = lines.filter(line => line.startsWith('standard,')).map(line => { const cells = line.split(','), cell = name => cells[names.indexOf(name)]; return { session: cell('session'), round: cell('round'), cost: cell('debit_credits'), paid: cell('return_credits') }; });
    return { slot: json('studies', id, 'manifest.json').gameSlug, game: fs.readFileSync(path.join(root, 'studies', id, 'README.md'), 'utf8').match(/^\*\*(.+?)\*\* by /m)[1], rows };
  }).filter(own => own.rows.length);
  const own = writeMemory(root, studies);
  console.log(`${fmt(own.spins)} standard spins on ${own.slots.length} slots`);
  for (const row of own.totals) console.log(`after ${row.question}: the next spin paid ${row.after.toFixed(3)} in 100 (${fmt(row.spins)} spins), other spins ${row.other.toFixed(3)}; difference ${row.difference.toFixed(3)}, 95% range ${row.low.toFixed(3)} to ${row.high.toFixed(3)}; ${row.outside} of ${own.slots.length} slots outside theirs`);
  for (const run of own.runs) console.log(`${run.k} dead spins in a row or more: ${fmt(run.counted)} times; chance alone makes ${fmt(Math.round(run.mean))}, in 95 of 100 cases ${fmt(Math.round(run.low))} to ${fmt(Math.round(run.high))}`);
  console.log(`longest: ${own.longest.longest}, on ${own.longest.game}`);
}
