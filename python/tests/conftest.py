import os
from pathlib import Path

# Read the files of this checkout, whether or not the package is installed.
os.environ.setdefault("SLOTAUDIT_DATA", str(Path(__file__).resolve().parents[2]))
