"""Bundled top-package corpora, Node/Python built-ins, and known hallucinated CLI flags."""

from __future__ import annotations

import sys

PYTHON_STDLIB = set(getattr(sys, "stdlib_module_names", set())) | {
    "abc", "argparse", "ast", "asyncio", "base64", "collections", "concurrent",
    "contextlib", "copy", "csv", "dataclasses", "datetime", "decimal", "difflib",
    "email", "enum", "functools", "glob", "gzip", "hashlib", "hmac", "html",
    "http", "importlib", "inspect", "io", "itertools", "json", "logging", "math",
    "multiprocessing", "os", "pathlib", "pickle", "platform", "pprint", "re",
    "secrets", "shutil", "signal", "socket", "sqlite3", "ssl", "stat",
    "statistics", "string", "subprocess", "sys", "tempfile", "textwrap",
    "threading", "time", "traceback", "typing", "unittest", "urllib", "uuid",
    "warnings", "xml", "zipfile", "zlib",
}

NODE_BUILTINS = {
    "assert", "buffer", "child_process", "cluster", "console", "constants",
    "crypto", "dgram", "dns", "domain", "events", "fs", "http", "http2", "https",
    "inspector", "module", "net", "os", "path", "perf_hooks", "process",
    "punycode", "querystring", "readline", "repl", "stream", "string_decoder",
    "timers", "tls", "trace_events", "tty", "url", "util", "v8", "vm", "wasi",
    "worker_threads", "zlib", "test",
}

# Popular PyPI packages & import-name aliases for offline slopsquatting/typosquat checks
TOP_PYPI_PACKAGES = {
    "requests", "urllib3", "httpx", "aiohttp", "fastapi", "flask", "django",
    "starlette", "uvicorn", "gunicorn", "pydantic", "sqlalchemy", "alembic",
    "psycopg2", "pymongo", "redis", "celery", "pytest", "numpy", "pandas",
    "scipy", "scikit-learn", "torch", "tensorflow", "transformers", "openai",
    "anthropic", "google-genai", "langchain", "llama-index", "tiktoken",
    "beautifulsoup4", "lxml", "pyyaml", "toml", "tomli", "click", "typer",
    "rich", "loguru", "pillow", "cryptography", "pyjwt", "boto3", "botocore",
    "python-dotenv", "jinja2", "markupsafe", "packaging", "setuptools", "wheel",
    "tqdm", "matplotlib", "seaborn", "plotly", "gradio", "streamlit", "celery",
    "mcp", "fastmcp", "websockets", "orjson", "msgpack", "tenacity", "structlog",
}

PYPI_IMPORT_MAP = {
    "bs4": "beautifulsoup4",
    "yaml": "pyyaml",
    "dotenv": "python-dotenv",
    "pil": "pillow",
    "sklearn": "scikit-learn",
    "cv2": "opencv-python",
    "jwt": "pyjwt",
    "dateutil": "python-dateutil",
}

TOP_NPM_PACKAGES = {
    "react", "react-dom", "next", "vue", "svelte", "typescript", "vite",
    "esbuild", "webpack", "express", "fastify", "koa", "axios", "zod", "yup",
    "lodash", "dayjs", "date-fns", "chalk", "commander", "yargs", "inquirer",
    "dotenv", "cors", "helmet", "jsonwebtoken", "prisma", "drizzle-orm",
    "mongoose", "pg", "redis", "ioredis", "openai", "@anthropic-ai/sdk",
    "@google/genai", "@modelcontextprotocol/sdk", "langchain", "ai", "vitest",
    "jest", "mocha", "eslint", "prettier", "tailwindcss", "glob", "yaml",
    "js-yaml", "playwright", "puppeteer", "cheerio", "ws", "uuid", "nanoid",
}

# Known AI-hallucinated CLI flags that fail on real tools
HALLUCINATED_CLI_FLAGS = {
    "git": {
        "--amend-message": "Use `git commit --amend -m <msg>` instead of `--amend-message`.",
        "--no-edit-message": "Use `git commit --amend --no-edit`.",
        "--force-push": "Use `git push --force` or `--force-with-lease`.",
    },
    "pytest": {
        "--no-warnings": "Use `-p no:warnings` or `--disable-warnings` (`--no-warnings` does not exist).",
        "--silent": "Use `-q` / `--quiet`.",
        "--fail-fast": "Use `-x` or `--exitfirst` (`--fail-fast` is not a pytest flag).",
    },
    "pip": {
        "--save": "pip has no `--save` flag (unlike npm); freeze into requirements.txt instead.",
        "--save-dev": "pip has no `--save-dev` flag; use `[project.optional-dependencies]`.",
        "--global": "pip installs globally outside virtualenvs by default; `--global` does not exist.",
    },
    "npm": {
        "--no-cache-dir": "Use `--prefer-online` or `npm cache clean` (`--no-cache-dir` is a pip flag).",
    },
    "curl": {
        "--follow-redirects": "Use `-L` or `--location` (`--follow-redirects` does not exist in curl).",
        "--timeout": "Use `--max-time` or `--connect-timeout` (`--timeout` is invalid in curl).",
    },
    "docker": {
        "--no-daemon": "Use foreground `docker run` without `-d` (`--no-daemon` is invalid).",
    },
}

HALLUCINATION_AFFIXES = ("python-", "-py", "-python", "py-", "-js", "-node", "ai-", "-ai", "-sdk", "easy-", "auto-")
