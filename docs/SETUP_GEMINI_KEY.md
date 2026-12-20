# Set the Gemini key on Windows

## For one session

In PowerShell, run the helper script. It asks for the key without showing it on screen:

```powershell
. .\scripts\set_gemini_key.ps1
```

Or set it yourself:

```powershell
$env:GEMINI_API_KEY="your-api-key"
```

## Permanently

1. Search for "environment variables" in the Start menu and open **Edit the system environment variables**.
2. Select **Environment Variables**, then **New** under your user variables.
3. Name it `GEMINI_API_KEY` and paste the key as the value.
4. Open a new terminal so it picks up the change.

## Try it

```powershell
python cli.py generate --schema-file examples/simple_test_schema.json --target-rows 100 --use-llm-priors --llm-model gemini --seed test --out output.csv
```

Keep the key out of Git. If you ever commit it by accident, revoke it and create a new one.
