# How model suggestions are used

The model never writes the dataset. It suggests *priors*: likely categories, distributions and links between columns. The normal seeded generator then produces the rows.

## Steps

1. The schema is validated.
2. A prompt is built from the schema, its description and, if you supplied one, a sample of your CSV.
3. The cache is checked. The model is called only if there is no saved reply.
4. The reply is parsed, personal data is redacted, and the result is cached.
5. The generator uses the priors. With `--use-relational-generation`, they are first converted by `prior_converter.py`.

## Where the code is

| File | Role |
|---|---|
| `openschema/llm/gemini_client.py` | Calls Gemini or OpenAI, with a mock mode for tests |
| `openschema/llm/prior_extractor.py` | Builds the prompt, reads the reply, redacts and caches |
| `openschema/llm/prior_converter.py` | Converts priors for the relational generator |
| `openschema/pipeline.py` | Runs the step before generation |
| `tests/test_llm_priors_extractor.py` | Tests for caching, parsing, redaction and fallback |

## Format

```json
{
  "schema_hint": { "columns": [], "notes": "" },
  "priors": {
    "department": { "type": "categorical", "categories": ["sales", "hr"], "probs": [0.7, 0.3] },
    "salary": { "type": "numeric", "distribution": { "type": "normal", "params": {} } }
  },
  "dependencies": [{ "parent": "department", "child": "salary", "explanation": "" }],
  "examples": []
}
```

## Caching

Replies are saved in `~/.openschema/llm_cache/`. The key is a SHA-256 hash of the model, prompt, schema, description, sample and settings, and it is part of the dataset's fingerprint. Repeating a run therefore reuses the same priors. Use `--llm-bypass-cache` to ask again, or `--llm-cache-dir` to store replies elsewhere.

## Personal data

Emails, phone numbers, US social security numbers, card numbers and IBANs are matched by pattern and removed from the reply. The counts are in `generation_report['llm']['redactions']`. Pattern matching can miss things, so don't send sensitive samples to a model.

## When the model fails

A cached reply is used if there is one. Otherwise the data is generated without priors, and the reason is listed in `generation_report['llm']['warnings']`.
