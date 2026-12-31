// Where does the money go? Of every 100 credits bet on the standard spins of a study: what ordinary spins gave back, what bonus rounds gave
// back and what the game kept. Counted from studies/*/rounds.csv (and other-bonuses.csv) and nothing else:
// money-split/slots.csv and the figures in money-split/README.md.
//   node tools/money-split.mjs         writes both files and prints the average
// tools/build-metadata.mjs calls it too, so the table always belongs to the studies in this folder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const micro = text => Math.round(Number(text) * 1e6), fmt = n => n.toLocaleString('en-US'), sum = (list, value) => list.reduce((all, own) => all + value(own), 0);
export const splitFields = ['slot', 'standard_spins', 'bonus_rounds', 'ordinary_spins_gave_back', 'bonus_rounds_gave_back', 'game_kept', 'returned', 'returned_low_95', 'returned_high_95', 'best_hundredth_brought_percent', 'paid_nothing_percent', 'paid_less_than_cost_percent', 'paid_more_than_cost_percent'];

// Two slots of which a handful of rounds lifted the count far over 100%: five spins on Fruit Party and ten bonuses in the first count of Big Bass
// Bonanza 1000. `lift` is what those rounds, stake and all, add to what the slot gave back per 100 bet.
const lifters = { 'fruit-party-slot': [5, () => true], 'big-bass-bonanza-1000': [10, row => Number(row.free) > 0] };
const liftOf = (slot, rows) => {
  if (!lifters[slot]) return 0;
  const [many, only] = lifters[slot], top = new Set(rows.filter(only).toSorted((a, b) => micro(b.paid) - micro(a.paid)).slice(0, many)), back = list => 100 * sum(list, row => micro(row.paid)) / sum(list, row => micro(row.cost));
  return back(rows) - back(rows.filter(row => !top.has(row)));
};

// On two slots the demo names an RTP that differs a hair from the one on the studio's page, which summary.csv has. The guide takes the demo's, so the
// average of what the games state does too.
const demoRtp = { 'fruit-party-slot': 96.47, 'wolf-gold-slot': 96.00 };

// The slots without a bonus of any kind, by their rules.
export const noBonus = ['jokers-jewels-slot'];

// A bonus round is a paid spin with free spins in it, with everything it paid. On a slot whose rounds never hold a free spin it is a round of
// other-bonuses.csv. A coin round on a slot that has free spins too stays with the ordinary spins; `coin` says how much that is.
const slotOf = ({ slot, game, rows, other, low, high, stated }) => {
  const started = new Set(other), key = row => `${row.session},${row.round}`, free = rows.some(row => Number(row.free) > 0), isBonus = row => free ? Number(row.free) > 0 : started.has(key(row));
  // A slot with neither has no bonus: everything came back in ordinary spins and its two cells about bonus rounds stay empty. That it has none at
  // all, and none that merely never came, is for a person to say.
  const none = !free && !started.size;
  if (none && !noBonus.includes(slot)) throw new Error(`${slot}: no free spins and no other-bonuses.csv. Has the game no bonus at all? Then add it to noBonus`);
  const bet = sum(rows, row => micro(row.cost)), back = sum(rows, row => micro(row.paid)), of = list => 100 * sum(list, row => micro(row.paid)) / bet, per = list => 100 * list.length / rows.length;
  const bonuses = rows.filter(isBonus), best = rows.map(row => micro(row.paid)).sort((a, b) => b - a).slice(0, Math.ceil(rows.length / 100)), coins = free ? rows.filter(row => started.has(key(row)) && !isBonus(row)) : [];
  return {
    slot, game, spins: rows.length, bonuses: bonuses.length, ordinary: of(rows.filter(row => !isBonus(row))), bonus: of(bonuses), returned: 100 * back / bet, kept: 100 * (bet - back) / bet, low, high, stated: demoRtp[slot] ?? stated,
    best: 100 * sum(best, paid => paid) / back, nothing: per(rows.filter(row => micro(row.paid) === 0)), less: per(rows.filter(row => micro(row.paid) > 0 && micro(row.paid) < micro(row.cost))), more: per(rows.filter(row => micro(row.paid) > micro(row.cost))),
    coin: coins.length ? of(coins) : 0, without: !free && !none, none, lift: liftOf(slot, rows),
  };
};
export const moneySplit = studies => {
  const slots = studies.map(slotOf), mean = name => sum(slots, own => own[name]) / slots.length, ranked = slots.toSorted((a, b) => b.ordinary - a.ordinary);
  const average = Object.fromEntries(['ordinary', 'bonus', 'kept', 'returned', 'best', 'nothing', 'stated'].map(name => [name, mean(name)]));
  // As on the page: what the game kept is what the two printed amounts leave of $100, so a reader who adds the three up gets $100.
  const cents = n => Math.round(100 * n), left = (10000 - cents(average.ordinary) - cents(average.bonus)) / 100;
  if (Math.abs(left - average.kept) > 0.011) throw new Error(`money-split/: the three parts of $100 do not add up (${left} against ${average.kept})`);
  average.kept = left;
  // The most among the slots with a bonus that kept something: one that luck lifted over 100% makes no split of $100, and one without a bonus has nothing to split.
  return { slots, average, lift: mean('lift'), most: ranked.find(own => own.kept > 0 && !own.none), least: ranked.at(-1), above: slots.filter(own => own.kept < 0).length, spins: sum(slots, own => own.spins) };
};

// The figures of the README, and a stop when one of its sentences no longer holds.
export const writeSplit = (root, studies) => {
  const own = moneySplit(studies), folder = path.join(root, 'money-split'), usd = n => `${n < 0 ? '−' : ''}$${Math.abs(n).toFixed(2)}`, { average, most, least } = own;
  if (!(average.ordinary > average.bonus && average.bonus > average.kept && average.kept > 0)) throw new Error(`money-split/: the order of the three parts changed (${average.ordinary}, ${average.bonus}, ${average.kept}); write anew what the texts say about it`);
  const coins = own.slots.filter(slot => slot.coin), without = own.slots.filter(slot => slot.without), none = own.slots.filter(slot => slot.none);
  if (coins.length !== 1 || without.length !== 1 || none.length !== 1) throw new Error('money-split/README.md names one slot with a coin round beside its free spins, one with a bonus but no free spins and one without a bonus; write that part anew');
  const cells = slot => [slot.slot, slot.spins, slot.none ? '' : slot.bonuses, ...[slot.ordinary, slot.none ? null : slot.bonus, slot.kept, slot.returned, slot.low, slot.high, slot.best, slot.nothing, slot.less, slot.more].map(n => n == null ? '' : n.toFixed(3).replace(/^-(0\.0+)$/, '$1'))];
  fs.writeFileSync(path.join(folder, 'slots.csv'), [splitFields, ...own.slots.map(cells)].map(row => row.join(',')).join('\n') + '\n');
  const at = path.join(folder, 'README.md'); let text = fs.readFileSync(at, 'utf8');
  const put = (pattern, value) => { if ((text.match(new RegExp(pattern, 'g')) ?? []).length !== 1) throw new Error(`money-split/README.md: not one match for ${pattern}`); text = text.replace(pattern, () => value); };
  put(/\*\*[\d,]+ counted spins on \d+ slots\*\*/, `**${fmt(own.spins)} counted spins on ${own.slots.length} slots**`);
  put(/ordinary spins gave back \$\d+\.\d\d and bonus rounds \$\d+\.\d\d, and the game kept \$\d+\.\d\d/, `ordinary spins gave back ${usd(average.ordinary)} and bonus rounds ${usd(average.bonus)}, and the game kept ${usd(average.kept)}`);
  put(/(?<=\| Of every \$100 bet [^\n]*\n\|[-|]+\|\n)(?:\|[^\n]*\n)+/, [['The average slot', average], [`${most.game}, most from ordinary spins`, most], [`${least.game}, least from ordinary spins`, least]].map(([name, row]) => `| ${name} | ${usd(row.ordinary)} | ${usd(row.bonus)} | ${usd(row.kept)} |\n`).join(''));
  put(/By the RTP these games state the game would keep about \$\d+\.\d\d, and on \d+ of the \d+ slots it even gave back more than was bet/, `By the RTP these games state the game would keep about ${usd(100 - average.stated)}, and on ${own.above} of the ${own.slots.length} slots it even gave back more than was bet`);
  // As on the page: the printed amount and what those rounds took off it.
  if (own.lift < 0.7 * (100 - average.stated - average.kept) || own.slots.filter(slot => slot.lift).length !== 2) throw new Error('money-split/README.md: the rounds of two slots no longer make most of the difference with the stated RTP; write that sentence anew');
  put(/without those rounds the game would have kept about \$\d+\.\d\d/, `without those rounds the game would have kept about ${usd(Number(average.kept.toFixed(2)) + own.lift)}`);
  put(/On [^\n.]*?, which has no free spins, a bonus round is/, `On ${without[0].game}, which has no free spins, a bonus round is`);
  put(/\*\*[^\n*]*? has no bonus at all\.\*\* All \$\d+\.\d\d that came back/, `**${none[0].game} has no bonus at all.** All ${usd(none[0].ordinary)} that came back`);
  put(/\*\*[^\n*]*? has a coin round beside its free spins\.\*\* It counts as an ordinary spin here, and \$\d+\.\d\d of the \$\d+\.\d\d/, `**${coins[0].game} has a coin round beside its free spins.** It counts as an ordinary spin here, and ${usd(coins[0].coin)} of the ${usd(coins[0].ordinary)}`);
  fs.writeFileSync(at, text);
  return own;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = (...at) => fs.readFileSync(path.join(root, ...at), 'utf8'), table = text => { const [head, ...lines] = text.trim().split(/\r?\n/), names = head.split(','); return lines.map(line => { const cells = line.split(','); return Object.fromEntries(names.map((name, i) => [name, cells[i]])); }); };
  const summary = table(read('summary.csv'));
  const studies = fs.readdirSync(path.join(root, 'studies')).sort().map(id => {
    const standard = file => fs.existsSync(path.join(root, 'studies', id, file)) ? table(read('studies', id, file)).filter(row => row.mode === 'standard') : [], [low, high] = JSON.parse(read('studies', id, 'analysis.json')).modes.standard?.returnPercentInterval95 ?? [];
    return { slot: JSON.parse(read('studies', id, 'manifest.json')).gameSlug, game: read('studies', id, 'README.md').match(/^\*\*(.+?)\*\* by /m)[1], low, high, stated: Number(summary.find(row => row.study === id && row.mode === 'standard')?.stated_rtp_percent),
      rows: standard('rounds.csv').map(row => ({ session: row.session, round: row.round, cost: row.debit_credits, paid: row.return_credits, free: row.free_spin_steps })), other: standard('other-bonuses.csv').map(row => `${row.session},${row.round}`) };
  }).filter(own => own.rows.length);
  const { average, slots, spins, above, most, least } = writeSplit(root, studies);
  console.log(`${fmt(spins)} standard spins on ${slots.length} slots; of every 100 bet, every slot weighing the same: ordinary spins ${average.ordinary.toFixed(3)}, bonus rounds ${average.bonus.toFixed(3)}, kept ${average.kept.toFixed(3)} (stated: ${(100 - average.stated).toFixed(3)})`);
  console.log(`most from ordinary spins: ${most.game} ${most.ordinary.toFixed(3)}; least: ${least.game} ${least.ordinary.toFixed(3)}; gave back more than was bet: ${above} slots`);
}
