// Builds the upload folders for the mirrors of this data (Kaggle, Hugging Face, Harvard Dataverse, OSF) in dist/.
// The archive to cite is Zenodo (https://doi.org/10.5281/zenodo.25420147, every version); each mirror is a copy. A mirror's own DOI
// (Dataverse gives one) is listed as a mirror identifier, never as the citation. Dataverse upload pieces: python tools/dataverse-upload.py dist/dataverse dist/dataverse-upload
// Each folder holds the same files: rounds.csv (every study in one table, with a `study` column), summary.csv,
// the per-study folders as published here, the licences and the mirror's own card. dist/ is not committed.
// Hugging Face gets the rounds and the summary as Parquet files (its page takes small files, its viewer reads Parquet):
//   uv run --no-project --python 3.13 --with pyarrow python tools/parquet-files.py dist/huggingface
// Usage: node tools/build-mirrors.mjs   (run tools/build-metadata.mjs first)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });

// A slot that was counted twice has its second count in the folder repeat/ of its study; its rows stand under <study>/repeat, as in summary.csv.
const slugs = fs.readdirSync(path.join(root, 'studies')).sort().flatMap(slug => fs.existsSync(path.join(root, 'studies', slug, 'repeat')) ? [slug, `${slug}/repeat`] : [slug]);
const lines = ['study,mode,session,round,debit_credits,return_credits,free_spin_steps'];
for (const slug of slugs) {
  const [header, ...rows] = fs.readFileSync(path.join(root, 'studies', slug, 'rounds.csv'), 'utf8').trim().split(/\r?\n/);
  if (header.trim() !== 'mode,session,round,debit_credits,return_credits,free_spin_steps') throw new Error(`${slug}: unexpected header ${header}`);
  for (const row of rows) lines.push(`${slug},${row}`);
}
const flat = lines.join('\n') + '\n';

const copyDir = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const entry of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, entry.name), b = path.join(to, entry.name); entry.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b); } };
const common = ['summary.csv', 'LICENSE-DATA.md', 'LICENSE-CODE.md', 'CITATION.cff'];

for (const mirror of ['kaggle', 'huggingface', 'dataverse', 'osf']) {
  // Kaggle takes a dataset folder and a notebook folder, each with its own metadata file.
  const dir = path.join(dist, mirror, mirror === 'kaggle' ? 'dataset' : '');
  fs.mkdirSync(dir, { recursive: true });
  // On Kaggle the rounds sit in the folder rounds/ (uploaded zipped, unpacked by Kaggle); everywhere else at the top.
  const roundsAt = mirror === 'kaggle' ? path.join(dir, 'rounds', 'rounds.csv') : path.join(dir, 'rounds.csv');
  fs.mkdirSync(path.dirname(roundsAt), { recursive: true });
  if (mirror !== 'huggingface') fs.writeFileSync(roundsAt, flat);
  for (const file of common) fs.copyFileSync(path.join(root, file), path.join(dir, file));
  copyDir(path.join(root, 'mirrors', mirror, mirror === 'kaggle' ? 'dataset' : ''), dir);
  // Kaggle and Hugging Face get the flat tables only (their viewers read one table per file);
  // Dataverse and OSF also get the study folders as published, with manifests and the reproduce scripts.
  if (mirror === 'dataverse' || mirror === 'osf') copyDir(path.join(root, 'studies'), path.join(dir, 'studies'));
  // The casino table (stated by the casino, not measured; source https://slotaudit.com/casinos) goes to Dataverse and OSF.
  if ((mirror === 'dataverse' || mirror === 'osf') && fs.existsSync(path.join(root, 'casinos'))) copyDir(path.join(root, 'casinos'), path.join(dir, 'casinos'));
  // The notebook finds its data in every layout; for Kaggle it goes beside its own metadata file.
  const notebookAt = { kaggle: path.join(dist, 'kaggle', 'notebook'), osf: dir }[mirror];
  if (mirror === 'kaggle') copyDir(path.join(root, 'mirrors', 'kaggle', 'notebook'), notebookAt);
  if (notebookAt) fs.copyFileSync(path.join(root, 'notebooks', 'median-session-vs-stated-rtp.ipynb'), path.join(notebookAt, 'median-session-vs-stated-rtp.ipynb'));
}
console.log(`dist/: ${lines.length - 1} rounds from ${slugs.length} counts in kaggle, huggingface (its Parquet files: tools/parquet-files.py), dataverse, osf`);
