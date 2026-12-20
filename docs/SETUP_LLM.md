# Set up the model step

OpenSchema works without a language model. With one, it can suggest realistic distributions from your schema and description.

## 1. Install the client

```bash
pip install google-generativeai   # Gemini
pip install openai                # only if you want to use OpenAI
```

## 2. Get a key

Create a Gemini key in [Google AI Studio](https://aistudio.google.com/app/apikey).

## 3. Set it

On Linux or macOS:

```bash
export GEMINI_API_KEY="your-api-key"
```

On Windows, see [SETUP_GEMINI_KEY.md](SETUP_GEMINI_KEY.md). For OpenAI, set `OPENAI_API_KEY` instead.

## 4. Test it

```bash
python cli.py generate --schema-file examples/ecommerce_fraud_schema.json --target-rows 100 --use-llm-priors --llm-model gemini --seed test --out output.csv
```

If something goes wrong, see [LLM_TROUBLESHOOTING.md](LLM_TROUBLESHOOTING.md). Keep keys in environment variables and never commit them.
