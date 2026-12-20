# OpenSchema

Describe a table in JSON and get a synthetic dataset that matches it. The same schema and seed always give the same data.

![OpenSchema showing a generated e-commerce dataset with 1,000 rows](docs/app.jpg)

## What it does

- **Generates** int, float, text, category, boolean, datetime and IP columns from a JSON schema
- **Reproduces** a dataset exactly from its schema and seed
- **Learns relationships** from a reference CSV, so linked columns stay linked (a Gaussian copula for numbers, conditional tables for categories)
- **Checks the result** against the schema and scores how realistic it looks
- **Measures usefulness and privacy**: model performance on synthetic data, and re-identification risk
- **Optional Gemini step** that suggests realistic distributions from a description

## Run the app

You need Python 3.10+ and Node.js 22+.

```bash
pip install -r requirements.txt
uvicorn backend.app.main:app --port 8000
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173, choose an example and select **Generate**. You don't need to sign in or add an API key.

## Use the command line

```bash
python cli.py generate \
  --schema-file examples/simple_test_schema.json \
  --target-rows 1000 --seed demo --out output/people.csv
```

Learn relationships from your own data:

```bash
python cli.py generate \
  --schema-file schema.json --reference-csv real.csv \
  --learn-relations --use-relational-generation --out output/synthetic.csv
```

Run `python cli.py generate --help` for every option. The Gemini step is covered in [docs/SETUP_LLM.md](docs/SETUP_LLM.md).

## API

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/v1/examples` | Example schemas |
| `POST` | `/v1/generate` | Start a job with `schema`, `target_rows` (up to 50,000) and `seed` |
| `GET` | `/v1/jobs/{id}` | Status, quality checks and a 10-row preview |
| `GET` | `/v1/jobs/{id}/csv` | Download the data |

Interactive docs are at http://localhost:8000/docs.

## How it fits together

```
frontend/     React app
backend/      FastAPI service that runs generation jobs
openschema/   The engine: generators, learners, metrics, privacy and tuning
cli.py        The same engine from the command line
```

## Tests

```bash
pip install -r requirements-dev.txt
pytest
```

## Limits

- The API keeps the last 50 jobs in memory. They are lost when the server restarts.
- The API has no access control, so run it locally or behind your own login. Sign-in is off until you add your own Firebase project (see `frontend/.env.example`), and it doesn't protect the API.
- Text columns without a format are filled with random words.

OpenSchema started as a team project and is now developed independently.
