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
// played after a session had its registered number of spins. The manifest lists them; the oldest one has no such list, and its text names
// one bonus buy. The cards say that the study pages name them, so a study without a word about its own stops the build, and so does a
// finished round left out for any other reason.
const inTextOnly = { 'gates-of-olympus-1000-standard-v-ante': { unseen: 1, words: 'One bonus buy is excluded.' } };
const outsideOf = (slug, manifest, readme) => {
  const list = manifest.roundsOutsideTheCount, text = inTextOnly[slug];
  if (!list && !(text && readme.includes(text.words))) throw new Error(`${slug}: manifest.json has no roundsOutsideTheCount and inTextOnly does not know the study`);
  const unseen = list ? list.openRounds.length : text.unseen, late = list?.settledNotAccepted ?? [];
  if (late.some(round => round.kind !== 'overrun') || (list?.sessionsExcludedInFull ?? []).some(session => session.settledRounds)) throw new Error(`${slug}: finished rounds are left out for a reason the cards do not name`);
  if (unseen + late.length && !/not among the [\d,]+|never finished/.test(readme)) throw new Error(`${slug}: README.md does not name the ${unseen + late.length} rounds outside the count`);
  return { unseen, late: late.length };
};
const studies = fs.readdirSync(path.join(root, 'studies')).sort().map(slug => {
  const dir = path.join(root, 'studies', slug);
  const readme = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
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
  let other = null;
  if (fs.existsSync(path.join(dir, 'other-bonuses.csv'))) {
    const bytes = fs.readFileSync(path.join(dir, 'other-bonuses.csv')), [head, ...rows] = bytes.toString('utf8').trim().split('\n');
    if (head !== otherFields.map(field => field.name).join(',')) throw new Error(`${slug}/other-bonuses.csv: unexpected header ${head}`);
    const paid = new Map(lines.slice(1).map(line => { const cells = line.split(','); return [['mode', 'session', 'round'].map(name => cells[col(name)]).join(), Number(cells[col('return_credits')])]; }));
    for (const row of rows) { const cells = row.split(','), back = paid.get(cells.slice(0, 3).join()); if (back == null || Math.abs(back / base - Number(cells.at(-1))) > 1e-9) throw new Error(`${slug}/other-bonuses.csv: "${row}" is not a counted round with that return`); }
    other = { rows: rows.length, bytes: bytes.length, sha: crypto.createHash('sha256').update(bytes).digest('hex') };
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
  return { slug, slot: manifest.gameSlug, base, maximum: manifest.roundsOutsideTheCount?.maximumWinMultiplier, bought: new Map([...byMode].filter(([, rows]) => rows[0].cost >= 10 * base)), bonuses: new Map([...byMode].map(([mode, rows]) => [mode, rows.filter(bonus)])), title, game, studio, published, other, feedings, digest: manifest.sourceEvidenceSha256, url: `${site}/studies/${slug}`, rounds: lines.length - 1, bytes: csv.length, sha, modes, standard: byMode.get('standard') ?? [], outside: outsideOf(slug, manifest, readme), noMaximum: manifest.roundsOutsideTheCount?.maximumWinMultiplier === null, providerGameId: manifest.measurement.providerGameId };
});

const total = studies.reduce((sum, s) => sum + s.rounds, 0);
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
// of The Dog House Megaways says bonus_buy without naming which of its two buys, at one price.
for (const row of trials?.rows ?? []) {
  const own = studies.find(s => s.slug === row.study), mode = own?.modes.find(m => m.mode === row.way_of_playing || m.mode.startsWith(`${row.way_of_playing}_`)), limits = own && fs.readFileSync(path.join(root, 'studies', own.slug, 'README.md'), 'utf8').split('\n## Limits\n')[1];
  if (!mode || Math.abs(mode.costCredits * Number(row.rounds) - Number(row.cost_credits)) > 0.0051 || row.last_day > own.published || !limits.includes(` ${fmt(Number(row.rounds))} `)) throw new Error(`trial-rounds/trials.csv: the ${row.way_of_playing} row of ${row.study} does not fit the study or its Limits; take the file from the site again`);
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
const noScatterFile = { 'Gates of Olympus 1000': 'the recordings are no longer complete', 'Sugar Rush 1000': 'the recordings are no longer complete', 'Wolf Gold 4 Pack': 'it has no free spins' };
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
if (placeCourse && (fishingSlots.size !== 6 || fishingPlaces.middle - fishingPlaces.edges < 4 || Math.abs(otherPlaces.middle - otherPlaces.edges) > 1.5 || Math.max(...bassPlaces.places) !== bassPlaces.places[6])) throw new Error(`${placeCourse.path}: the figures are no longer those of the text; read what DATA-DICTIONARY.md says about it again`);

// What README.md, LICENSE-DATA.md and the abstract say about each guide or page; one whose files are not in this folder is left out.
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
].filter(guide => guide.tables.every(Boolean)).map(guide => ({ ...guide, url: guide.tables[0].guide, files: [...guide.tables.map(table => table.path), ...(guide.also ?? [])] }));
const guideTables = guides.flatMap(guide => guide.tables);
const withOther = studies.filter(s => s.other), withFeedings = studies.filter(s => s.feedings);
const collectionTitle = `SlotAudit data: ${studies.length} studies, ${fmt(total)} counted slot rounds from official studio demos`;
const abstract = `Round-by-round results of online slots, counted by SlotAudit (${site}) in the studios' official demo versions: ${studies.length} studies, ${fmt(total)} paid rounds. ` +
  'Each study holds every counted round (mode, session, round, cost, return, free-spin steps), its analysis.json (the returns with their 95% ranges and the other figures of that file), a manifest of what was registered before counting with file digests, and reproduce.cjs, which rebuilds analysis.json from the rounds. ' +
  (withOther.length ? `For ${andList(withOther.map(s => s.game))}, other-bonuses.csv lists every counted round that started a bonus other than free spins (a respin or a bonus wheel): descriptive counts, read from the game's messages afterwards. ` : '') +
  (withFeedings.length ? `For ${andList(withFeedings.map(s => s.game))}, fishermen.csv lists every counted spin that fed one of the fishermen beside the reels, read from the game's messages afterwards. ` : '') +
  `Demo credits, not money; a count of one sample, not proof of a game's true return and not a statement about any casino. The study pages with charts and plain answers are at ${site}/studies; the method is at ${site}/methodology.` +
  (hasCasinos ? ` A second table, casinos/stated-rtp.csv, lists the RTP that licensed online casinos state on their own public game pages beside the studio's top figure (${casinoRows.toLocaleString('en-US')} rows): stated by the casino, not measured; source ${site}/casinos.` : '') +
  (hoursBytes ? ` A third, time-of-day/hours.csv, gives the standard spins of ${hourSlots.length} of the studies by the clock hour in which they were played; source ${hoursGuide}.` : '') +
  (guides.length ? ` Tables that belong to a page on the site: ${guides.map(guide => `${andList(guide.files)}, ${guide.says()} (${guide.url})`).join('; ')}.` : '');
const keywords = ['slot machines', 'online slots', 'return to player', 'RTP', 'volatility', 'gambling research', 'bonus buy', 'ante bet', 'Pragmatic Play', 'open data', ...(hasCasinos ? ['online casinos', 'consumer information'] : []), 'online gambling', 'probability', 'heavy-tailed distribution'];

// summary.csv
const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v);
const summary = [['study', 'game', 'studio', 'published', 'mode', 'paid_rounds', 'sessions', 'cost_per_round_credits', 'stated_rtp_percent', 'stated_rtp_source', 'observed_return_percent', 'observed_return_ci95_low', 'observed_return_ci95_high', 'middle_100_spin_return_percent', 'study_page']];
for (const s of studies) for (const m of s.modes) summary.push([s.slug, s.game, s.studio, s.published, m.mode, m.rounds, m.sessions, m.costCredits.toFixed(2), m.stated.value == null ? '' : m.stated.value.toFixed(2), m.stated.source, m.observedRtp.toFixed(2), m.ci95[0].toFixed(2), m.ci95[1].toFixed(2), m.middle100 == null ? '' : m.middle100.toFixed(2), s.url]);
fs.writeFileSync(path.join(root, 'summary.csv'), summary.map(row => row.map(q).join(',')).join('\n') + '\n');

// datapackage.json (Frictionless Data Package v1)
const summaryColumns = {
  study: 'the study, as in its address https://slotaudit.com/studies/<study>', game: 'the slot', studio: 'its studio', published: 'the day the study was published', mode: orList(allModes),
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
    ...studies.map(s => ({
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
  ],
};
fs.writeFileSync(path.join(root, 'datapackage.json'), JSON.stringify(datapackage, null, 2) + '\n');

// The data paper, a preprint at Zenodo (all-versions DOI): how the rounds were counted and checked, and what they cannot show.
// It describes version 1.7.0 and stays that way; the citation of the data is the data's own DOI.
const paper = { doi: '10.5281/zenodo.25591067', published: '2026-12-24', title: "1,878,000 counted rounds of 23 online slot games: an open, round-by-round data set from the studio's official demos" };

// .zenodo.json (read by Zenodo's GitHub integration; it takes precedence over CITATION.cff there)
const studyList = studies.map(s => `<li><a href="${s.url}">${s.title}</a> (${fmt(s.rounds)} rounds)</li>`).join('');
const zenodo = {
  upload_type: 'dataset', title: collectionTitle, version, language: 'eng', access_right: 'open', license: 'cc-by-4.0', imprint_publisher: 'SlotAudit',
  creators: [{ name: 'Karajanov, Matze', affiliation: 'SlotAudit', orcid }],
  description: `<p>${abstract}</p><p>Studies in this version:</p><ul>${studyList}</ul>${hasCasinos ? `<p>The casino table (casinos/stated-rtp.csv, ${casinoRows.toLocaleString('en-US')} rows) holds figures stated by the casinos on their own public game pages, not measured; source <a href="${site}/casinos">${site}/casinos</a>.</p>` : ''}<p>Data files (rounds.csv, ${withOther.length ? 'other-bonuses.csv, ' : ''}${withFeedings.length ? 'fishermen.csv, ' : ''}analysis.json, manifest.json, summary.csv${hasCasinos ? ', casinos/stated-rtp.csv' : ''}${hoursBytes ? ', time-of-day/hours.csv' : ''}${guides.flatMap(guide => guide.files).map(file => `, ${file}`).join('')}) under CC BY 4.0; scripts under MIT. Credit SlotAudit and link the study page you used${hasCasinos ? ', or https://slotaudit.com/casinos for the casino table' : ''}${hoursBytes ? `, or ${hoursGuide} for the clock hours` : ''}${guideTables.length ? ', or for each other table the page given above as its source' : ''}.</p><p>${knownIssue.replaceAll('`', '')}</p>`,
  keywords,
  related_identifiers: [
    { identifier: `${site}/studies`, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-report' },
    { identifier: `${site}/methodology`, relation: 'isDocumentedBy', scheme: 'url', resource_type: 'publication-other' },
    { identifier: paper.doi, relation: 'isDocumentedBy', scheme: 'doi', resource_type: 'publication-preprint' },
    ...(hasCasinos ? [{ identifier: `${site}/casinos`, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-report' }] : []),
    ...[...new Set([...(hoursBytes ? [hoursGuide] : []), ...guideTables.map(table => table.guide)])].filter(url => url !== `${site}/methodology`).map(identifier => ({ identifier, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-article' })),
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
const studyTable = byGame.map(s => `| ${s.game} | ${fmt(s.rounds)} | ${s.url} |`).join('\n');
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
const code = items => andList(items.map(item => `\`${item}\``)), hoursFile = hoursBytes ? ['time-of-day/hours.csv'] : [];
rewrite('README.md', /(?<=- `casinos\/stated-rtp\.csv`[^\n]*\n)(?:- `[a-z-]+\/[a-z-]+\.csv(?:\.gz)?`[^\n]*\n)*(?=- `notebooks\/)/,
  hoursFile.map(file => `- \`${file}\`: standard spins by the clock hour in which they were played, one row per slot and hour: how many, how many paid anything and what came back per 100 staked. Source ${hoursGuide}. Method, columns and the study behind each slot: \`time-of-day/README.md\`.\n`).join('') +
  guides.map(guide => `- ${code(guide.files)}: ${guide.says()}. Source ${guide.url}. Columns and how it was made: \`DATA-DICTIONARY.md\`.\n`).join(''));
rewrite('README.md', /(?<=- \*\*Method\*\* and \*\*corrections\*\*: [^\n]*\n\n)(?:## Known issues\n\n(?:- [^\n]*\n)+\n)?/, `## Known issues\n\n- ${oneTooMany.replace(/^in /, 'In ').replace(' Source: ', ' The files stay as they were published; `DATA-DICTIONARY.md` gives the right numbers. Source: ')}\n\n`);
rewrite('LICENSE-DATA.md', /Applies to every `rounds\.csv`[^\n]*/, `Applies to every ${code(['rounds.csv', ...(withOther.length ? ['other-bonuses.csv'] : []), ...(withFeedings.length ? ['fishermen.csv'] : []), 'analysis.json', 'manifest.json'])} in this repository, to \`summary.csv\`, to ${code(['casinos/stated-rtp.csv', ...hoursFile, ...guides.flatMap(guide => guide.files)])}.`);
rewrite('LICENSE-DATA.md', /\(for the casino table: [^\n]*\)(?=, and say if you changed it)/, `(for the casino table: ${site}/casinos, and say the figures are stated by the casinos, not measured${hoursFile.map(() => `; for the clock hours: ${hoursGuide}`).join('')}${guides.map(guide => `; ${guide.credit}: ${guide.url}`).join('')})`);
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
  rewrite('DATA-DICTIONARY.md', /\d+ against \d+ in 100, over [\d,]+ bonuses/, `${Math.round(fishingPlaces.middle)} against ${Math.round(fishingPlaces.edges)} in 100, over ${fmt(fishingPlaces.bonuses)} bonuses`);
  rewrite('DATA-DICTIONARY.md', /the seventh free spin paid something in \d+ of 100 bonuses and the first six in \d+ to \d+, in one count of [\d,]+ bonuses/, `the seventh free spin paid something in ${Math.round(bassPlaces.places[6])} of 100 bonuses and the first six in ${firstSix.join(' to ')}, in one count of ${fmt(bassPlaces.bonuses)} bonuses`);
  rewrite('DATA-DICTIONARY.md', /in \d+ of 100 cases when nothing had come yet, and in \d+ at the same place/, `in ${Math.round(fishingPlaces.next)} of 100 cases when nothing had come yet, and in ${Math.round(fishingPlaces.same)} at the same place`);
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
const outside = key => fmt(studies.reduce((sum, study) => sum + study.outside[key], 0));
const outsideLine = ` Not among the rows: ${outside('unseen')} paid rounds whose end was never seen and ${outside('late')} that finished after their session had reached its registered number of spins. The study pages name them.`;
const cardText = (text, where) => {
  let out = put(text, /Every counted round of [\w-]+ slot studies/, `Every counted round of ${word(studies.length)} slot studies`, where);
  out = put(out, /\*\*[\d,]+ paid rounds\*\* of [^,]+? slots,/, `**${fmt(total)} paid rounds** of ${slotsPhrase},`, where);
  out = put(out, /(\| Game \| Paid rounds \| Study page \|\n\|---\|---\|---\|\n)(?:\|[^\n]*\n)+/, `| Game | Paid rounds | Study page |\n|---|---|---|\n${studyTable}\n`, where);
  out = put(out, /(?<=every paid round played [^\n]*? before and after it\.)(?: Not among the rows: [^\n]*? The study pages name them\.)?(?= Each study's `manifest\.json`)/, outsideLine, where);
  out = put(out, /(?<=## Limits\n\n)(?:- Known issue: [^\n]*\n)?/, `- ${knownIssue}\n`, where);
  return putAll(out, /SlotAudit data: \d+ studies, [\d,]+ counted slot rounds from official studio demos/, collectionTitle, where);
};
const card = (file, change) => { const at = path.join(root, 'mirrors', file); if (fs.existsSync(at)) fs.writeFileSync(at, change(fs.readFileSync(at, 'utf8'), `mirrors/${file}`)); };
card('huggingface/README.md', (text, where) => {
  let out = cardText(text, where);
  out = put(out, /- `mode`: [^\n]+/, modeLine, where);
  out = put(out, /\| `rounds` \(default\) \| `rounds\.parquet` \| [\d,]+ \|/, `| \`rounds\` (default) | \`rounds.parquet\` | ${fmt(total)} |`, where);
  return put(out, /\| `summary` \| `summary\.parquet`, the same rows also as `summary\.csv` \| \d+ \|[^|\n]*\|/, `| \`summary\` | \`summary.parquet\`, the same rows also as \`summary.csv\` | ${summaryRows} | one study and mode: the stated RTP and who states it, what the sample paid back, its 95% range, the middle 100-spin stretch |`, where);
});
card('kaggle/dataset/dataset-metadata.json', (text, where) => {
  const k = JSON.parse(text);
  k.title = `SlotAudit: ${fmt(total)} counted slot rounds`;
  k.subtitle = `Every counted round of ${studies.length} slot studies in official studio demos, with stated RTP`;
  let d = cardText(k.description, where);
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
