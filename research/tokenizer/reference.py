"""Generate reference token IDs from a synthetic corpus; no chat data."""
import json
from pathlib import Path
from importlib.metadata import version
import tiktoken

root = Path(__file__).resolve().parent
corpus = json.loads((root / "corpus.json").read_text(encoding="utf-8"))
result = {"tiktoken": version("tiktoken"), "encodings": {}}
for name in ("o200k_base", "cl100k_base"):
    enc = tiktoken.get_encoding(name)
    result["encodings"][name] = [
        {"text": sample, "ids": enc.encode_ordinary(sample)}
        for sample in corpus
    ]
print(json.dumps(result, ensure_ascii=False, indent=2))
