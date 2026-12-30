"""The two tables of the Hugging Face copy (https://huggingface.co/datasets/slotaudit/counted-slot-rounds) as Parquet files.

rounds.parquet: every counted round, the rows of each study's rounds.csv in order, with the study in front.
summary.parquet: the rows of summary.csv, an empty cell as null. Hugging Face reads all tables of one data set with the reader of the
first, so a CSV file beside a Parquet file does not load there.
Usage: uv run --no-project --python 3.13 --with pyarrow python tools/parquet-files.py <folder to write into>
"""
import sys
from pathlib import Path

import pyarrow as pa
import pyarrow.parquet as pq
from pyarrow import csv

root, out = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
types = {
    "mode": pa.string(), "session": pa.int32(), "round": pa.int32(),
    "debit_credits": pa.float64(), "return_credits": pa.float64(), "free_spin_steps": pa.int32(),
}
schema = pa.schema([("study", pa.string()), *types.items()])
rows = 0
with pq.ParquetWriter(out / "rounds.parquet", schema, compression="zstd", use_dictionary=["study", "mode"]) as writer:
    for study in sorted(file.parent.relative_to(root / "studies").as_posix() for file in (root / "studies").rglob("rounds.csv")):
        table = csv.read_csv(root / "studies" / study / "rounds.csv", convert_options=csv.ConvertOptions(column_types=types))
        if table.column_names != list(types):
            raise SystemExit(f"{study}: unexpected columns {table.column_names}")
        writer.write_table(table.add_column(0, "study", pa.array([study] * table.num_rows, pa.string())).cast(schema))
        rows += table.num_rows
print(f"rounds.parquet: {rows:,} rounds, {(out / 'rounds.parquet').stat().st_size:,} bytes")

numbers = {"paid_rounds": pa.int32(), "sessions": pa.int32()}
with (root / "summary.csv").open(encoding="utf-8") as file:
    names = file.readline().strip().split(",")
of_column = {name: numbers.get(name, pa.float64() if name.endswith(("_credits", "_percent", "_low", "_high")) else pa.string()) for name in names}
summary = csv.read_csv(root / "summary.csv", convert_options=csv.ConvertOptions(column_types=of_column, null_values=[""], strings_can_be_null=True))
pq.write_table(summary, out / "summary.parquet", compression="zstd")
print(f"summary.parquet: {summary.num_rows} rows, {(out / 'summary.parquet').stat().st_size:,} bytes")
