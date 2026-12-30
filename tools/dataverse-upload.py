# Usage: python tools/dataverse-upload.py dist/dataverse dist/dataverse-upload   (after node tools/build-mirrors.mjs)
# Packs dist/dataverse into upload pieces under 10 MB each for the Harvard Dataverse web form:
# rounds.zip, casinos.zip, one study-<slug>.zip per study (paths kept, so Dataverse rebuilds the folders), and loose files.
import os, shutil, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
shutil.rmtree(out, ignore_errors=True)
os.makedirs(out)
def pack(name, entries):
    path = os.path.join(out, name)
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for full, arc in entries:
            z.write(full, arc)
    return path
pieces = [pack('rounds.zip', [(os.path.join(src, 'rounds.csv'), 'rounds.csv')])]
pieces.append(pack('casinos.zip', [(os.path.join(src, 'casinos', f), 'casinos/' + f) for f in sorted(os.listdir(os.path.join(src, 'casinos')))]))
for slug in sorted(os.listdir(os.path.join(src, 'studies'))):
    folder = os.path.join(src, 'studies', slug)
    pieces.append(pack(f'study-{slug}.zip', [(os.path.join(at, f), os.path.relpath(os.path.join(at, f), src).replace(os.sep, '/')) for at, _, files in sorted(os.walk(folder)) for f in sorted(files)]))
for f in ['summary.csv', 'README.md', 'CITATION.cff', 'LICENSE-DATA.md', 'LICENSE-CODE.md']:
    shutil.copyfile(os.path.join(src, f), os.path.join(out, f))
limit = 10 * 1024 * 1024
for p in pieces:
    size = os.path.getsize(p)
    print(f"{os.path.basename(p):75s} {size/1048576:6.2f} MB {'OK' if size < limit else 'OVER 10 MB'}")
print(len(pieces), 'zips;', sorted(os.listdir(out)))
