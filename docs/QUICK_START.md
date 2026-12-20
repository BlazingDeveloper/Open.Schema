# Quick start

Run these from the project root, after `pip install -r requirements.txt`.

## Generate a dataset

```bash
python cli.py generate --schema-file examples/simple_test_schema.json --target-rows 100 --seed test --out output.csv
```

This writes 100 employees with an ID, department, salary and years of experience. Run it again with the same seed and you get the same file.

## Learn from your own data

Point it at a real CSV with the same columns, and linked columns stay linked:

```bash
python cli.py generate --schema-file schema.json --target-rows 100 --learn-relations --use-relational-generation --reference-csv data.csv --out output.csv
```

## Ask Gemini for realistic distributions

This step is optional and needs an API key. See [SETUP_LLM.md](SETUP_LLM.md).

```bash
python cli.py generate --schema-file examples/simple_test_schema.json --target-rows 100 --use-llm-priors --llm-model gemini --out output.csv
```

If the model can't be reached, the data is generated from the schema alone.

## Next

Write a schema of your own, using the files in `examples/` as a starting point. For every option, run `python cli.py generate --help`.
