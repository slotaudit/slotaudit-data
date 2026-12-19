// Builds the upload folders for the mirrors of this data (Kaggle, Hugging Face, OSF) in dist/. Zenodo is the one archive
// with a DOI (10.5281/zenodo.25420147, made from the GitHub releases); no mirror gets a DOI of its own.
// Each folder holds the same files: rounds.csv (every study in one table, with a `study` column), summary.csv,
// the per-study folders as published here, the licences and the mirror's own card. dist/ is not committed.
// Usage: node tools/build-mirrors.mjs   (run tools/build-metadata.mjs first)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });

const slugs = fs.readdirSync(path.join(root, 'studies')).sort();
const lines = ['study,mode,session,round,debit_credits,return_credits,free_spin_steps'];
for (const slug of slugs) {
  const [header, ...rows] = fs.readFileSync(path.join(root, 'studies', slug, 'rounds.csv'), 'utf8').trim().split(/\r?\n/);
  if (header.trim() !== 'mode,session,round,debit_credits,return_credits,free_spin_steps') throw new Error(`${slug}: unexpected header ${header}`);
  for (const row of rows) lines.push(`${slug},${row}`);
}
const flat = lines.join('\n') + '\n';

const copyDir = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const entry of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, entry.name), b = path.join(to, entry.name); entry.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b); } };
const common = ['summary.csv', 'LICENSE-DATA.md', 'LICENSE-CODE.md', 'CITATION.cff'];

for (const mirror of ['kaggle', 'huggingface', 'osf']) {
  // Kaggle takes a dataset folder and a notebook folder, each with its own metadata file.
  const dir = path.join(dist, mirror, mirror === 'kaggle' ? 'dataset' : '');
  fs.mkdirSync(dir, { recursive: true });
  // On Kaggle the rounds sit in the folder rounds/ (uploaded zipped, unpacked by Kaggle); everywhere else at the top.
  const roundsAt = mirror === 'kaggle' ? path.join(dir, 'rounds', 'rounds.csv') : path.join(dir, 'rounds.csv');
  fs.mkdirSync(path.dirname(roundsAt), { recursive: true });
  fs.writeFileSync(roundsAt, flat);
  for (const file of common) fs.copyFileSync(path.join(root, file), path.join(dir, file));
  copyDir(path.join(root, 'mirrors', mirror, mirror === 'kaggle' ? 'dataset' : ''), dir);
  // Kaggle and Hugging Face get the flat tables only (their viewers read one table per file);
  // OSF also gets the study folders as published, with manifests and the reproduce scripts.
  if (mirror === 'osf') copyDir(path.join(root, 'studies'), path.join(dir, 'studies'));
  // The casino table (stated by the casino, not measured; source https://slotaudit.com/casinos) goes to OSF.
  if (mirror === 'osf' && fs.existsSync(path.join(root, 'casinos'))) copyDir(path.join(root, 'casinos'), path.join(dir, 'casinos'));
  if (mirror === 'osf') fs.copyFileSync(path.join(root, 'notebooks', 'median-session-vs-stated-rtp.ipynb'), path.join(dir, 'median-session-vs-stated-rtp.ipynb'));
  // The Kaggle notebook is the copy as published there (it also finds rounds/rounds.csv and names the source in its first cell).
  if (mirror === 'kaggle') copyDir(path.join(root, 'mirrors', 'kaggle', 'notebook'), path.join(dist, 'kaggle', 'notebook'));
}
console.log(`dist/: ${lines.length - 1} rounds from ${slugs.length} studies in kaggle, huggingface, osf`);
