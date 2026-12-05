<p align="center"><a href="https://mrzroot.github.io/showcase/slopguard/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="slopguard (اسلاپ‌گارد): Anti-slopsquatting guard" width="100%"></picture></a></p>

<p align="center">
  <a href="https://github.com/mrzroot/slopguard/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/mrzroot/slopguard?style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/mrzroot/slopguard?style=flat-square"></a>
  <img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-3776ab?style=flat-square">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-brightgreen?style=flat-square">
  <a href="https://github.com/mrzroot/slopguard/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/mrzroot/slopguard?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/slopguard/">Website</a> · <a href="README.fa.md">فارسی</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="LICENSE">License</a></p>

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
