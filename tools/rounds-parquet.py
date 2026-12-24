"""Every counted round in one Parquet file: the rows of each study's rounds.csv, in order, with the study in front.

For the Hugging Face copy (https://huggingface.co/datasets/slotaudit/counted-slot-rounds).
Usage: uv run --no-project --python 3.13 --with pyarrow python tools/rounds-parquet.py <file to write>
"""
import sys
from pathlib import Path

import pyarrow as pa
import pyarrow.csv as csv
import pyarrow.parquet as pq

root, out = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
types = {
    "mode": pa.string(), "session": pa.int32(), "round": pa.int32(),
    "debit_credits": pa.float64(), "return_credits": pa.float64(), "free_spin_steps": pa.int32(),
}
schema = pa.schema([("study", pa.string()), *types.items()])
rows = 0
with pq.ParquetWriter(out, schema, compression="zstd", use_dictionary=["study", "mode"]) as writer:
    for study in sorted(folder.name for folder in (root / "studies").iterdir()):
        table = csv.read_csv(root / "studies" / study / "rounds.csv", convert_options=csv.ConvertOptions(column_types=types))
        if table.column_names != list(types):
            raise SystemExit(f"{study}: unexpected columns {table.column_names}")
        writer.write_table(table.add_column(0, "study", pa.array([study] * table.num_rows, pa.string())).cast(schema))
        rows += table.num_rows
print(f"{out}: {rows:,} rounds, {out.stat().st_size:,} bytes")
