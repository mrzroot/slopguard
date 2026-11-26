# Changelog

All notable changes to `slopguard` are documented in this file.

## [1.0.0] - 2026-11-26

### Added
- AST-based Python import, symbol (`from x import y`), and module attribute verification without executing untrusted user code.
- JS/TS `import` / `require` scanning against `package.json` and `node_modules`.
- Offline slopsquatting and typosquatting detection (Levenshtein edit distance 1–2 and AI affix patterns against bundled top PyPI + npm corpora).
- Hallucinated CLI flag detection for `git`, `pytest`, `pip`, `npm`, `curl`, and `docker`.
- `--staged` and `--diff <ref>` git diff line-level scanning, `--strict`, `--json`, and optional `--check-registry`.
- Interactive bilingual (EN / فارسی) browser code & diff scanner on GitHub Pages.
