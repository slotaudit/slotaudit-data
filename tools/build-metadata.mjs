// Writes the citation and catalogue files of this repository from the study folders:
// CITATION.cff, .zenodo.json, datapackage.json and summary.csv.
// Run after the studies are rebuilt: node tools/build-metadata.mjs [version] [date]
// Every figure in summary.csv is computed from rounds.csv or read from analysis.json / manifest.json of the same study;
// the "middle 100-spin stretch" uses the same rule as the study pages on slotaudit.com
// (consecutive 100 paid rounds of one mode in file order, return = paid / cost, median with linear interpolation).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const version = process.argv[2] ?? '1.0.0';
const released = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const site = 'https://slotaudit.com';
const repository = 'https://github.com/slotaudit/slotaudit-data';
// Matze Karajanov's ORCID iD (signed in by himself, 19 December 2026).
const orcid = '0009-0004-4790-4717';
const doi = fs.existsSync(path.join(root, 'tools/doi.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'tools/doi.json'), 'utf8')) : {};

const quantile = (sorted, p) => { const at = (sorted.length - 1) * p, low = Math.floor(at); return sorted[low] + (sorted[Math.ceil(at)] - sorted[low]) * (at - low); };
const modeName = { standard: 'standard spin', ante: 'ante bet', bonus_buy: 'bonus buy', super_bonus_buy: 'super bonus buy' };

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
    byMode.get(mode).push({ cost: Number(cells[col('debit_credits')]), paid: Number(cells[col('return_credits')]), session: cells[col('session')] });
  }
  const base = Number(manifest.cohorts.baseStake);
  const modes = [...byMode].map(([mode, rows]) => {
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
      mode, label: modeName[mode] ?? mode, kind: isBuy ? 'buy' : 'spin', rounds: rows.length, sessions: new Set(rows.map(r => r.session)).size,
      costCredits: rows[0].cost, statedRtp: Number(manifest.measurement.rtp.percentByMode[mode]),
      observedRtp: a.observedReturnPercent, ci95: a.returnPercentInterval95, middle100,
    };
  });
  return { slug, title, game, studio, published, digest: manifest.sourceEvidenceSha256, url: `${site}/studies/${slug}`, rounds: lines.length - 1, bytes: csv.length, sha, modes, providerGameId: manifest.measurement.providerGameId };
});

const total = studies.reduce((sum, s) => sum + s.rounds, 0);
const casinoPath = path.join(root, 'casinos', 'stated-rtp.csv');
const hasCasinos = fs.existsSync(casinoPath);
const casinoBytes = hasCasinos ? fs.readFileSync(casinoPath) : null;
const casinoHeader = hasCasinos ? casinoBytes.toString('utf8').split('\n', 1)[0].trim().split(',') : [];
const casinoRows = hasCasinos ? casinoBytes.toString('utf8').trim().split('\n').length - 1 : 0;
const casinoTypes = { read_on: 'date', studio_top_rtp: 'number', stated_rtp: 'number', difference_points: 'number', cost_per_100_credits: 'number', compared: 'boolean', below_top: 'boolean', stated_is_a_listed_version: 'boolean' };
const fmt = n => n.toLocaleString('en-US');
const collectionTitle = `SlotAudit data: ${studies.length} studies, ${fmt(total)} counted slot rounds from official studio demos`;
const abstract = `Round-by-round results of online slots, counted by SlotAudit (${site}) in the studios' official demo versions: ${studies.length} studies, ${fmt(total)} paid rounds. ` +
  'Each study holds every paid round (mode, session, round, cost, return, free-spin steps), its analysis.json (the returns with their 95% ranges and the other figures of that file), a manifest of what was registered before counting with file digests, and reproduce.cjs, which rebuilds analysis.json from the rounds. ' +
  `Demo credits, not money; a count of one sample, not proof of a game's true return and not a statement about any casino. The study pages with charts and plain answers are at ${site}/studies; the method is at ${site}/methodology.` +
  (hasCasinos ? ` A second table, casinos/stated-rtp.csv, lists the RTP that licensed online casinos state on their own public game pages beside the studio's top figure (${casinoRows.toLocaleString('en-US')} rows): stated by the casino, not measured; source ${site}/casinos.` : '');
const keywords = ['slot machines', 'online slots', 'return to player', 'RTP', 'volatility', 'gambling research', 'bonus buy', 'ante bet', 'Pragmatic Play', 'open data', ...(hasCasinos ? ['online casinos', 'consumer information'] : []), 'online gambling', 'probability', 'heavy-tailed distribution'];

// summary.csv
const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v);
const summary = [['study', 'game', 'studio', 'published', 'mode', 'paid_rounds', 'sessions', 'cost_per_round_credits', 'stated_rtp_percent', 'observed_return_percent', 'observed_return_ci95_low', 'observed_return_ci95_high', 'middle_100_spin_return_percent', 'study_page']];
for (const s of studies) for (const m of s.modes) summary.push([s.slug, s.game, s.studio, s.published, m.mode, m.rounds, m.sessions, m.costCredits.toFixed(2), m.statedRtp.toFixed(2), m.observedRtp.toFixed(2), m.ci95[0].toFixed(2), m.ci95[1].toFixed(2), m.middle100 == null ? '' : m.middle100.toFixed(2), s.url]);
fs.writeFileSync(path.join(root, 'summary.csv'), summary.map(row => row.map(q).join(',')).join('\n') + '\n');

// datapackage.json (Frictionless Data Package v1)
const roundsSchema = { fields: [
  { name: 'mode', type: 'string', description: 'which way of playing the round belongs to: standard, ante, bonus_buy or super_bonus_buy', constraints: { required: true, enum: ['standard', 'ante', 'bonus_buy', 'super_bonus_buy'] } },
  { name: 'session', type: 'integer', description: 'number of the playing session inside that mode', constraints: { required: true } },
  { name: 'round', type: 'integer', description: 'number of the paid round inside that mode, in the order played', constraints: { required: true } },
  { name: 'debit_credits', type: 'number', description: 'what the round cost, in demo credits', constraints: { required: true } },
  { name: 'return_credits', type: 'number', description: 'what the round paid back, in demo credits, free spins included', constraints: { required: true } },
  { name: 'free_spin_steps', type: 'integer', description: 'how many free spins the round contained; 0 means no feature', constraints: { required: true } },
] };
const datapackage = {
  profile: 'tabular-data-package', name: 'slotaudit-data', id: doi.concept ? `https://doi.org/${doi.concept}` : repository, title: collectionTitle, description: abstract, version, created: `${released}T00:00:00Z`,
  homepage: `${site}/studies`, keywords,
  licenses: [{ name: 'CC-BY-4.0', title: 'Creative Commons Attribution 4.0 International', path: 'https://creativecommons.org/licenses/by/4.0/' }],
  sources: [{ title: 'SlotAudit', path: site }],
  contributors: [{ title: 'Matze Karajanov', role: 'author', organization: 'SlotAudit', path: `https://orcid.org/${orcid}` }],
  resources: [
    { name: 'summary', path: 'summary.csv', profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8', title: 'One row per study and mode: stated RTP, observed return, its 95% range and the middle 100-spin stretch', schema: { fields: summary[0].map(name => ({ name, type: /percent|credits/.test(name) ? 'number' : /rounds|sessions/.test(name) ? 'integer' : name === 'published' ? 'date' : 'string' })) } },
    ...(hasCasinos ? [{
      name: 'casino-stated-rtp', path: 'casinos/stated-rtp.csv', profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: 'The RTP licensed casinos state on their own public game pages, beside the studio\'s top figure (stated by the casino, not measured)',
      description: `One row per figure, read without an account, with the date and the casino page. Source: ${site}/casinos. Licence holders are counted per market; rows with counted_once_with are left out of totals.`,
      bytes: casinoBytes.length, hash: `sha256:${crypto.createHash('sha256').update(casinoBytes).digest('hex')}`, sources: [{ title: 'SlotAudit: the RTP casinos state', path: `${site}/casinos` }],
      schema: { fields: casinoHeader.map(name => ({ name, type: casinoTypes[name] ?? 'string' })) },
    }] : []),
    ...studies.map(s => ({
      name: s.slug.replace(/[^a-z0-9._-]/g, '-'), path: `studies/${s.slug}/rounds.csv`, profile: 'tabular-data-resource', format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      title: s.title, description: `${s.game} by ${s.studio}: ${fmt(s.rounds)} paid rounds in the official demo. Study page: ${s.url}`,
      bytes: s.bytes, hash: `sha256:${s.sha}`, sources: [{ title: s.title, path: s.url }], schema: roundsSchema,
    })),
  ],
};
fs.writeFileSync(path.join(root, 'datapackage.json'), JSON.stringify(datapackage, null, 2) + '\n');

// .zenodo.json (read by Zenodo's GitHub integration; it takes precedence over CITATION.cff there)
const studyList = studies.map(s => `<li><a href="${s.url}">${s.title}</a> (${fmt(s.rounds)} rounds)</li>`).join('');
const zenodo = {
  upload_type: 'dataset', title: collectionTitle, version, language: 'eng', access_right: 'open', license: 'cc-by-4.0', imprint_publisher: 'SlotAudit',
  creators: [{ name: 'Karajanov, Matze', affiliation: 'SlotAudit', orcid }],
  description: `<p>${abstract}</p><p>Studies in this version:</p><ul>${studyList}</ul>${hasCasinos ? `<p>The casino table (casinos/stated-rtp.csv, ${casinoRows.toLocaleString('en-US')} rows) holds figures stated by the casinos on their own public game pages, not measured; source <a href="${site}/casinos">${site}/casinos</a>.</p>` : ''}<p>Data files (rounds.csv, analysis.json, manifest.json, summary.csv${hasCasinos ? ', casinos/stated-rtp.csv' : ''}) under CC BY 4.0; scripts under MIT. Credit SlotAudit and link the study page you used${hasCasinos ? ', or https://slotaudit.com/casinos for the casino table' : ''}.</p>`,
  keywords,
  related_identifiers: [
    { identifier: `${site}/studies`, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-report' },
    { identifier: `${site}/methodology`, relation: 'isDocumentedBy', scheme: 'url', resource_type: 'publication-other' },
    ...(hasCasinos ? [{ identifier: `${site}/casinos`, relation: 'isSupplementTo', scheme: 'url', resource_type: 'publication-report' }] : []),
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
  ...(doi.concept || doi.version ? ['identifiers:', ...(doi.concept ? ['  - type: doi', `    value: ${doi.concept}`, `    description: ${y('Concept DOI: all versions')}`] : []), ...(doi.version ? ['  - type: doi', `    value: ${doi.version}`, `    description: ${y(`This version (${version})`)}`] : [])] : []),
  'references:',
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
console.log(`${studies.length} studies, ${fmt(total)} rounds; summary.csv, datapackage.json, .zenodo.json, CITATION.cff written (version ${version}, ${released})`);
