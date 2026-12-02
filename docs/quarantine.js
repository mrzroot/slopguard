// Faithful browser port of slopguard/scanner.py + slopguard/corpus.py
// (Levenshtein typosquatting, AI affixes, uninstalled packages, hallucinated CLI flags)
// plus animated Spectral Quarantine Conveyor canvas.

const I18N = {
  en: {
    skip: "Skip to content",
    badge: "v1.0.0 · PYTHON 3.9+ · ZERO DEPS",
    eyebrow: "ANTI-SLOPSQUATTING & HALLUCINATED FLAG GUARD",
    heroTitle: "The Supply-Chain Quarantine Lab for AI Code",
    heroLead: "AI coding assistants invent plausible-looking packages (creating slopsquatting attack targets), fabricate library methods, and emit fake CLI flags like pytest --no-warnings. slopguard audits Python, JS/TS, and shell diffs offline without executing untrusted code.",
    ctaLab: "Open Quarantine Scanner",
    ctaRepo: "Source & Corpus",
    convTitle: "SPECTRAL QUARANTINE CONVEYOR",
    convHint: "Live findings from scanner",
    labTitle: "Interactive Package & CLI Flag Quarantine Lab",
    labBadge: "Browser port of scanner.py + corpus.py (offline)",
    pAttack: "AI Slopsquat + Fake Flags",
    pJs: "JS/TS Typosquat + npm Flag",
    pClean: "Clean Stdlib + Valid Flags",
    btnScan: "Scan Snippet",
    c1Title: "Levenshtein Typosquat Guard",
    c1Desc: "Detects edit-distance 1–2 lookalikes (reqeusts, axois, fastapii) and AI-style affixes (python-fastapi, requests-py) against bundled PyPI & npm corpora.",
    c2Title: "Safe AST Symbol Inspection",
    c2Desc: "CLI uses PathFinder + ast.parse without ever importing parent packages, preventing malicious __init__.py execution during inspection.",
    c3Title: "Hallucinated CLI Flags",
    c3Desc: "Catches invented flags across git, pytest, pip, npm, curl, and docker (such as pip --save, pytest --no-warnings, curl --follow-redirects).",
    c4Title: "Git Staged Diff Gate",
    c4Desc: "slopguard scan --staged --strict inspects only newly added lines in pre-commit or CI; add --check-registry to verify 404s against PyPI/npm.",
    honestyNote: "Note: The browser scanner runs the exact Levenshtein, affix, corpus, and CLI-flag rules from scanner.py/corpus.py; AST symbol resolution against local site-packages requires the Python CLI.",
    footLeft: "slopguard v1.0.0 · Built by Mohammadreza Zare (mrzroot)",
    footPortfolio: "MRZ Ecosystem",
    footRepo: "GitHub Repository",
    themeLabels: { dark: "Dark", light: "Light", system: "System" }
  },
  fa: {
    skip: "پرش به محتوا",
    badge: "v1.0.0 · پایتون ۳٫۹+ · بدون وابستگی",
    eyebrow: "نگهبان ضد Slopsquatting و پرچم‌های جعلی CLI",
    heroTitle: "آزمایشگاه قرنطینهٔ زنجیرهٔ تامین برای کدهای هوش مصنوعی",
    heroLead: "دستیارهای هوش مصنوعی گاهی نام بسته‌های ساختگی (هدف حملهٔ slopsquatting)، متدهای تخیلی کتابخانه‌ها یا پرچم‌های جعلی مثل pytest --no-warnings تولید می‌کنند. slopguard کدهای پایتون، JS/TS و دستورهای شل را بدون اجرای کد مشکوک به‌صورت آفلاین ممیزی می‌کند.",
    ctaLab: "ورود به اسکنر قرنطینه",
    ctaRepo: "کد منبع و پیکره",
    convTitle: "نوار نقالهٔ قرنطینهٔ طیفی",
    convHint: "یافته‌های زنده از اسکنر",
    labTitle: "آزمایشگاه تعاملی اسکن بسته و پرچم CLI",
    labBadge: "پورت دقیق scanner.py + corpus.py در مرورگر (آفلاین)",
    pAttack: "حملهٔ Slopsquat + پرچم جعلی",
    pJs: "تایپواسکوات JS/TS + پرچم npm",
    pClean: "کتابخانهٔ استاندارد و پرچم سالم",
    btnScan: "اسکن قطعه کد",
    c1Title: "تشخیص تایپو و Slopsquat",
    c1Desc: "شباهت‌های فاصلهٔ ویرایشی ۱ و ۲ (مثل reqeusts و axois) و پسوند/پیشوندهای رایج AI (مثل python-fastapi و requests-py) را در برابر پیکرهٔ PyPI و npm می‌گیرد.",
    c2Title: "بازرسی امن AST بدون Import",
    c2Desc: "نسخهٔ CLI با PathFinder و ast.parse صادرات ماژول را می‌خواند بی‌آنکه __init__.py پکیج‌های نصب‌شده را اجرا کند.",
    c3Title: "پرچم‌های تخیلی CLI",
    c3Desc: "پرچم‌های اشتباه برای git، pytest، pip، npm، curl و docker (مثل pip --save، pytest --no-warnings و curl --follow-redirects) را با جایگزین درست نشان می‌دهد.",
    c4Title: "دروازهٔ تغییرات Git Staged",
    c4Desc: "دستور slopguard scan --staged --strict فقط خط‌های افزوده‌شدهٔ جدید را در pre-commit یا CI بررسی می‌کند؛ با --check-registry خطای ۴۰۴ رجیستری هم بررسی می‌شود.",
    honestyNote: "یادداشت: اسکنر مرورگر قواعد دقیق Levenshtein، پیشوند/پسوند، پیکره و پرچم‌های CLI را از scanner.py و corpus.py اجرا می‌کند؛ بررسی نمادهای بسته‌های محلی پایتون در CLI انجام می‌شود.",
    footLeft: "slopguard v1.0.0 · ساختهٔ محمدرضا زارع (mrzroot)",
    footPortfolio: "اکوسیستم MRZ",
    footRepo: "مخزن گیت‌هاب",
    themeLabels: { dark: "تاریک", light: "روشن", system: "سیستم" }
  }
};

const PYTHON_STDLIB = new Set([
  "abc","argparse","ast","asyncio","base64","collections","concurrent","contextlib","copy","csv","dataclasses",
  "datetime","decimal","difflib","email","enum","functools","glob","gzip","hashlib","hmac","html","http",
  "importlib","inspect","io","itertools","json","logging","math","multiprocessing","os","pathlib","pickle",
  "platform","pprint","re","secrets","shutil","signal","socket","sqlite3","ssl","stat","statistics","string",
  "subprocess","sys","tempfile","textwrap","threading","time","traceback","typing","unittest","urllib","uuid",
  "warnings","xml","zipfile","zlib"
]);

const NODE_BUILTINS = new Set([
  "assert","buffer","child_process","cluster","console","constants","crypto","dgram","dns","domain","events",
  "fs","http","http2","https","inspector","module","net","os","path","perf_hooks","process","punycode",
  "querystring","readline","repl","stream","string_decoder","timers","tls","trace_events","tty","url","util",
  "v8","vm","wasi","worker_threads","zlib","test"
]);

const TOP_PYPI = new Set([
  "requests","urllib3","httpx","aiohttp","fastapi","flask","django","starlette","uvicorn","gunicorn","pydantic",
  "sqlalchemy","alembic","psycopg2","pymongo","redis","celery","pytest","numpy","pandas","scipy","scikit-learn",
  "torch","tensorflow","transformers","openai","anthropic","google-genai","langchain","llama-index","tiktoken",
  "beautifulsoup4","lxml","pyyaml","toml","tomli","click","typer","rich","loguru","pillow","cryptography",
  "pyjwt","boto3","botocore","python-dotenv","jinja2","markupsafe","packaging","setuptools","wheel","tqdm",
  "matplotlib","seaborn","plotly","gradio","streamlit","mcp","fastmcp","websockets","orjson","msgpack","tenacity","structlog"
]);

const PYPI_IMPORT_MAP = { bs4: "beautifulsoup4", yaml: "pyyaml", dotenv: "python-dotenv", pil: "pillow", sklearn: "scikit-learn", cv2: "opencv-python", jwt: "pyjwt", dateutil: "python-dateutil" };

const TOP_NPM = new Set([
  "react","react-dom","next","vue","svelte","typescript","vite","esbuild","webpack","express","fastify","koa",
  "axios","zod","yup","lodash","dayjs","date-fns","chalk","commander","yargs","inquirer","dotenv","cors",
  "helmet","jsonwebtoken","prisma","drizzle-orm","mongoose","pg","redis","ioredis","openai","@anthropic-ai/sdk",
  "@google/genai","@modelcontextprotocol/sdk","langchain","ai","vitest","jest","mocha","eslint","prettier",
  "tailwindcss","glob","yaml","js-yaml","playwright","puppeteer","cheerio","ws","uuid","nanoid"
]);

const HALLUCINATED_CLI_FLAGS = {
  git: { "--amend-message": "Use `git commit --amend -m <msg>` instead of `--amend-message`.", "--no-edit-message": "Use `git commit --amend --no-edit`.", "--force-push": "Use `git push --force` or `--force-with-lease`." },
  pytest: { "--no-warnings": "Use `-p no:warnings` or `--disable-warnings` (`--no-warnings` does not exist).", "--silent": "Use `-q` / `--quiet`.", "--fail-fast": "Use `-x` or `--exitfirst` (`--fail-fast` is not a pytest flag)." },
  pip: { "--save": "pip has no `--save` flag (unlike npm); freeze into requirements.txt instead.", "--save-dev": "pip has no `--save-dev` flag; use `[project.optional-dependencies]`.", "--global": "pip installs globally outside virtualenvs by default; `--global` does not exist." },
  npm: { "--no-cache-dir": "Use `--prefer-online` or `npm cache clean` (`--no-cache-dir` is a pip flag)." },
  curl: { "--follow-redirects": "Use `-L` or `--location` (`--follow-redirects` does not exist in curl).", "--timeout": "Use `--max-time` or `--connect-timeout` (`--timeout` is invalid in curl)." },
  docker: { "--no-daemon": "Use foreground `docker run` without `-d` (`--no-daemon` is invalid)." }
};

const AFFIXES = ["python-","-py","-python","py-","-js","-node","ai-","-ai","-sdk","easy-","auto-"];

function levenshtein(a, b) {
  if (a === b) return 0;
  if (a.length < b.length) [a, b] = [b, a];
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr.push(Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost));
    }
    prev = curr;
  }
  return prev[b.length];
}

function detectSlopsquat(pkg, corpus) {
  const norm = pkg.toLowerCase().replace(/_/g, "-");
  if (corpus.has(norm)) return null;
  for (const target of corpus) {
    if (Math.abs(norm.length - target.length) <= 2) {
      const d = levenshtein(norm, target);
      if (d === 1 || d === 2) return `Close to popular package \`${target}\` (edit distance ${d}; possible slopsquat).`;
    }
  }
  for (const af of AFFIXES) {
    let stripped = "";
    if (norm.startsWith(af)) stripped = norm.slice(af.length);
    else if (norm.endsWith(af)) stripped = norm.slice(0, -af.length);
    if (stripped && corpus.has(stripped)) return `Suspicious AI-style affix around known package \`${stripped}\`.`;
  }
  return null;
}

function scanSnippet(text) {
  const findings = [];
  const tokensForConveyor = [];
  const lines = text.split(/\r?\n/);

  lines.forEach((line, idx) => {
    const lineno = idx + 1;
    // Python imports
    const pyImp = line.match(/^\s*(?:import|from)\s+([A-Za-z_][A-Za-z0-9_]*)/);
    if (pyImp && !line.trim().startsWith("import {")) {
      const top = pyImp[1];
      if (PYTHON_STDLIB.has(top)) {
        tokensForConveyor.push({ label: top, status: "ok" });
      } else {
        const norm = top.toLowerCase().replace(/_/g, "-");
        const mapped = PYPI_IMPORT_MAP[top.toLowerCase()] || norm;
        const slop = detectSlopsquat(mapped, TOP_PYPI);
        if (slop) {
          findings.push({ rule: "slopsquat-risk", severity: "high", line: lineno, symbol: top, message: `Python \`${top}\`: ${slop}` });
          tokensForConveyor.push({ label: top, status: "high" });
        } else if (!TOP_PYPI.has(mapped)) {
          findings.push({ rule: "uninstalled-package", severity: "medium", line: lineno, symbol: top, message: `Package \`${top}\` is not in stdlib or local manifest.` });
          tokensForConveyor.push({ label: top, status: "med" });
        } else {
          tokensForConveyor.push({ label: top, status: "ok" });
        }
      }
    }

    // JS/TS imports
    const jsRe = /(?:import\s+(?:[\w*\s{},]+\s+from\s+)?|require\s*\(\s*)["']([^"'\n]+)["']/g;
    let jm;
    while ((jm = jsRe.exec(line)) !== null) {
      const spec = jm[1];
      if (spec.startsWith(".") || spec.startsWith("/") || spec.startsWith("node:")) continue;
      const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
      if (NODE_BUILTINS.has(pkg)) {
        tokensForConveyor.push({ label: pkg, status: "ok" });
        continue;
      }
      const slop = detectSlopsquat(pkg, TOP_NPM);
      if (slop) {
        findings.push({ rule: "slopsquat-risk", severity: "high", line: lineno, symbol: pkg, message: `npm \`${pkg}\`: ${slop}` });
        tokensForConveyor.push({ label: pkg, status: "high" });
      } else if (!TOP_NPM.has(pkg)) {
        findings.push({ rule: "uninstalled-package", severity: "medium", line: lineno, symbol: pkg, message: `npm package \`${pkg}\` not declared in package.json.` });
        tokensForConveyor.push({ label: pkg, status: "med" });
      } else {
        tokensForConveyor.push({ label: pkg, status: "ok" });
      }
    }

    // Hallucinated CLI flags
    const cliRe = /\b(git|pytest|pip|pip3|npm|curl|docker)\b([^\n;&|]+)/g;
    let cm;
    while ((cm = cliRe.exec(line)) !== null) {
      const tool = cm[1] === "pip3" ? "pip" : cm[1];
      const badMap = HALLUCINATED_CLI_FLAGS[tool] || {};
      const argsPart = cm[2];
      for (const [flag, suggestion] of Object.entries(badMap)) {
        const flagEsc = flag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp(`(?:^|\\s)${flagEsc}(?=\\s|=|$)`).test(argsPart)) {
          findings.push({ rule: "hallucinated-cli-flag", severity: "medium", line: lineno, symbol: `${tool} ${flag}`, message: suggestion });
          tokensForConveyor.push({ label: `${tool} ${flag}`, status: "med" });
        }
      }
    }
  });

  return { findings, tokensForConveyor };
}

const PRESETS = {
  attack: `import json
import reqeusts
from python_fastapi import FastAPI
# Shell snippets suggested by an AI assistant:
# pip install reqeusts --save
# pytest --no-warnings -q
# curl --follow-redirects https://example.com`,
  js: `import fs from "node:fs";
import axois from "axois";
import z from "zod-ai";
// npm install axois --no-cache-dir
// git commit --amend-message "fix"`,
  clean: `import json
import pathlib
import requests
# python -m pytest -q
# git commit --amend --no-edit`
};

let conveyorItems = [];
const mqDark = window.matchMedia("(prefers-color-scheme: dark)");
const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const cssVar = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;

function getLang() { return document.documentElement.lang === "fa" ? "fa" : "en"; }

function applyTheme(mode) {
  const valid = mode === "dark" || mode === "light" || mode === "system" ? mode : "system";
  try { localStorage.setItem("mrz-theme", valid); } catch {}
  const resolved = valid === "system" ? (mqDark.matches ? "dark" : "light") : valid;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = valid;
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === valid));
  });
}

function applyLang(lang) {
  const next = lang === "fa" ? "fa" : "en";
  try { localStorage.setItem("mrz-lang", next); } catch {}
  document.documentElement.lang = next;
  document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
  const dict = I18N[next];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.dataset.i18n;
    if (dict[k]) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.textContent = dict.themeLabels[btn.dataset.themeChoice];
  });
  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.langChoice === next));
  });
  document.querySelectorAll("a[data-eco]").forEach((a) => {
    const base = a.dataset.ecoBase || a.getAttribute("href").split("?")[0];
    a.dataset.ecoBase = base;
    a.setAttribute("href", `${base}?lang=${next}`);
  });
  try {
    const u = new URL(location.href);
    u.searchParams.set("lang", next);
    history.replaceState(null, "", u.toString());
  } catch {}
}

function initConveyorCanvas() {
  const canvas = document.getElementById("conveyorCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, t = 0, raf = 0, visible = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = 270;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    const accent = cssVar("--accent", "#34d399");
    const rose = cssVar("--rose", "#f43f5e");
    const gold = cssVar("--gold", "#eab308");
    const muted = cssVar("--muted", "#93b5a9");
    const border = cssVar("--border-strong", "#376859");
    const surface2 = cssVar("--surface-2", "#152b24");

    ctx.clearRect(0, 0, w, h);

    // Optical gate line in center
    const gateX = w * 0.48;
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(gateX, 20);
    ctx.lineTo(gateX, h - 20);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.fillStyle = muted;
    ctx.font = '500 10px "DM Mono", monospace';
    ctx.fillText("AST + CORPUS GATE", gateX - 54, 16);
    ctx.fillStyle = accent;
    ctx.fillText("VERIFIED MANIFEST", w - 128, 66);
    ctx.fillStyle = rose;
    ctx.fillText("QUARANTINE BAY", w - 122, 206);

    // Conveyor tracks
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, 130);
    ctx.lineTo(gateX, 130);
    ctx.lineTo(w - 20, 86);
    ctx.moveTo(gateX, 130);
    ctx.lineTo(w - 20, 184);
    ctx.stroke();

    const items = conveyorItems.length ? conveyorItems : [{ label: "requests", status: "ok" }];
    items.slice(0, 5).forEach((item, idx) => {
      const phase = mqReduced.matches ? (0.3 + idx * 0.16) % 0.95 : ((t * 0.0045 + idx * 0.21) % 1);
      const x = 20 + phase * (w - 130);
      let y = 130;
      if (x > gateX) {
        const k = (x - gateX) / Math.max(1, (w - 110 - gateX));
        y = item.status === "ok" ? 130 - k * 44 : 130 + k * 54;
      }
      const col = item.status === "high" ? rose : (item.status === "med" ? gold : accent);
      const bw = Math.min(130, Math.max(66, item.label.length * 7.2 + 18));

      ctx.fillStyle = surface2;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x - bw / 2, y - 14, bw, 28, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = '500 10.5px "DM Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(item.label.slice(0, 16), x, y + 4);
      ctx.textAlign = "start";
    });
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || mqReduced.matches) return;
    t++;
    draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(canvas);
  document.addEventListener("visibilitychange", start);
  mqReduced.addEventListener("change", () => { draw(); start(); });
  mqDark.addEventListener("change", () => { if (document.documentElement.dataset.themeMode === "system") applyTheme("system"); draw(); });
  resize();
  start();
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function runLabScan() {
  const txt = document.getElementById("codeIn").value;
  const { findings, tokensForConveyor } = scanSnippet(txt);
  conveyorItems = tokensForConveyor;
  const high = findings.filter((f) => f.severity === "high").length;
  const med = findings.filter((f) => f.severity === "medium").length;

  document.getElementById("summaryBar").innerHTML =
    `<span class="stat-pill ${high ? "high" : (med ? "med" : "ok")}">exit ${high ? 1 : 0} (--strict: ${findings.length ? 1 : 0})</span>` +
    `<span class="stat-pill high">${high} high (slopsquat)</span>` +
    `<span class="stat-pill med">${med} medium (flag/uninstalled)</span>`;

  document.getElementById("findingsOut").innerHTML = findings.length
    ? findings.map((f) => `
      <div class="finding-card ${f.severity}">
        <div class="finding-head">[${f.severity.toUpperCase()}] line ${f.line} · ${esc(f.rule)} · ${esc(f.symbol)}</div>
        <div>${esc(f.message)}</div>
      </div>
    `).join("")
    : `<div class="finding-card ok"><div class="finding-head">CLEAN · 0 findings</div><div>All detected imports and CLI flags match stdlib / corpus rules.</div></div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("codeIn").value = PRESETS.attack;
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice));
  });
  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.dataset.langChoice));
  });
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("codeIn").value = PRESETS[btn.dataset.preset];
      runLabScan();
    });
  });
  document.getElementById("scanBtn").addEventListener("click", runLabScan);

  applyTheme(document.documentElement.dataset.themeMode || "system");
  applyLang(getLang());
  runLabScan();
  initConveyorCanvas();
});
