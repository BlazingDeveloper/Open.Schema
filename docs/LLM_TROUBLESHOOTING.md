# Model troubleshooting

A model error never stops generation. OpenSchema falls back to a cached reply, then to your reference CSV if you gave one, then to the schema alone. Check `generation_report['llm']['warnings']` to see what happened.

| Message | What to do |
|---|---|
| `API key not found in environment variable GEMINI_API_KEY` | Set the key. See [SETUP_LLM.md](SETUP_LLM.md) |
| `google-generativeai package not installed` | `pip install google-generativeai` |
| `Gemini response blocked by safety filters` | Reword the schema description and try again |
| `Gemini response empty after hitting max tokens` | Raise `--llm-max-tokens` from 4096 to 8192 or 16384 |
| `404 models/... is not found` | Check which models your key can use, or try `--llm-model gemini-pro` |

## Multi-line commands in PowerShell

PowerShell continues a line with a backtick, not a backslash:

```powershell
python cli.py generate `
  --schema-file examples/simple_test_schema.json `
  --use-llm-priors --llm-model gemini
```

## Test the connection

```python
import asyncio
from openschema.llm.gemini_client import call_llm

print(asyncio.run(call_llm("Say hello", model="gemini", temperature=0.0)))
```

## Getting an old answer?

Replies are cached in `~/.openschema/llm_cache/`. Add `--llm-bypass-cache` to ask again.
