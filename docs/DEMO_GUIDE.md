# Five-minute demo

Run everything from the project root. Check first that `pytest -q` and `python cli.py smoke` pass.

## 1. Generate data

```bash
python cli.py generate --schema-file examples/ecommerce_fraud_schema.json --target-rows 500 --seed reference --out demo_reference.csv
python cli.py generate --schema-file examples/ecommerce_fraud_schema.json --target-rows 1000 --seed demo --out demo.csv
```

Open the CSV, then run the second command again to show that the same seed gives the same data. The first file stands in for real data in the next steps.

## 2. Score its realism

```bash
python cli.py generate --schema-file examples/ecommerce_fraud_schema.json --target-rows 1000 --seed demo --evaluate-realism --reference-csv demo_reference.csv --out demo.csv
```

Show the overall score and how each column compares with the reference.

## 3. Tune it

```bash
python cli.py generate --schema-file examples/ecommerce_fraud_schema.json --target-rows 2000 --seed demo --adaptive-tune --tune-iterations 2 --tune-budget 1000 --objective balanced --reference-csv demo_reference.csv --out demo_tuned.csv
```

Tuning tries several settings and keeps the best one. The balanced score is 0.45 × realism + 0.35 × usefulness − 0.20 × privacy risk. Use `--objective realism`, `utility` or `privacy` to favour one of them.

## Other things to show

- **Privacy risk:** `--simulate-privacy --privacy-reference-csv demo_reference.csv --quasi-identifiers <columns>`
- **Usefulness for machine learning:** `--ml-benchmark --ml-target-column <column> --reference-csv demo_reference.csv`

`python scripts/demo_full.py` runs a longer version from start to finish.

## If something fails

- **`No module named openschema`:** you are not in the project root.
- **Tuning fails:** check the path to the reference CSV.
- **Tuning is slow:** lower `--tune-budget`.
