# Testing with a small schema

`examples/simple_test_schema.json` describes four columns, which makes it easy to check the output by eye:

| Column | Type | Values |
|---|---|---|
| `employee_id` | string | UUID |
| `department` | category | engineering, sales, hr |
| `salary` | float | 40,000 to 200,000 |
| `years_experience` | int | 0 to 40 |

```bash
python cli.py generate --schema-file examples/simple_test_schema.json --target-rows 100 --seed test --out output.csv
```

With no reference data, departments come out roughly even and salaries are spread across the whole range.

## With Gemini

Add `--use-llm-priors --llm-model gemini`. Long replies can be cut off at the token limit. If that happens, raise it with `--llm-max-tokens 16384`. When a reply can't be read, the schema alone is used, so you still get a dataset.
