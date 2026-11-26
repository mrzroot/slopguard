# slopguard

> **Offline-first guard against slopsquatting, hallucinated packages, fake library APIs, and invented CLI flags in AI-generated code.**

[فارسی](README.fa.md) · [Interactive Scanner & Docs](https://mrzroot.github.io/slopguard/)

AI coding assistants frequently hallucinate non-existent package names (creating **slopsquatting** supply-chain risks), invent plausible-sounding methods on real libraries, or emit fake CLI flags like `pytest --no-warnings` or `pip install --save`.

`slopguard` verifies Python (`ast`), JS/TS imports, and shell/CLI invocations offline against your local environment, `pyproject.toml`/`package.json`, and a curated top-package corpus — and can scan only newly added lines in `git diff --staged`.

## Features

- **Zero runtime dependencies** (Python 3.9+ standard library).
- **Slopsquatting & Typosquatting Guard**: flags edit-distance 1–2 lookalikes (`reqeusts`, `axois`) and common AI affixes (`python-fastapi`, `requests-py`).
- **Safe AST Symbol Check**: verifies `from pkg import sym` and `pkg.attr` exist in installed Python modules without executing scanned code.
- **Hallucinated CLI Flags**: catches invented flags for `git`, `pytest`, `pip`, `npm`, `curl`, and `docker`.
- **Git Diff Mode**: `slopguard scan --staged` checks only newly added lines in pre-commit or CI.
- **Optional Registry Lookup**: pass `--check-registry` to verify unknown packages against PyPI / npm JSON APIs.

## Install & Run

```bash
pip install .
slopguard scan src/ --json
slopguard scan --staged --strict
```

## Running Tests

```bash
python -m pytest
```

## License

[MIT](LICENSE)
