"""Static AST & regex scanner for hallucinated packages, slopsquatting, fake APIs, and CLI flags."""

from __future__ import annotations

import ast
import importlib.machinery
import importlib.metadata
import importlib.util
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Set, Tuple

from .corpus import (
    HALLUCINATED_CLI_FLAGS,
    HALLUCINATION_AFFIXES,
    NODE_BUILTINS,
    PYPI_IMPORT_MAP,
    PYTHON_STDLIB,
    TOP_NPM_PACKAGES,
    TOP_PYPI_PACKAGES,
)

_JS_IMPORT_RE = re.compile(
    r"""(?:import\s+(?:[\w*\s{},]+\s+from\s+)?|require\s*\(\s*)["']([^"'\n]+)["']"""
)
_CLI_LINE_RE = re.compile(r"\b(git|pytest|pip|pip3|npm|curl|docker)\b([^\n;&|]+)")
_REQ_NAME_RE = re.compile(r"^\s*([A-Za-z0-9_.\-]+)")


def _levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if len(a) < len(b):
        a, b = b, a
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, start=1):
        curr = [i]
        for j, cb in enumerate(b, start=1):
            cost = 0 if ca == cb else 1
            curr.append(min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


def _normalize_pkg(name: str) -> str:
    return name.lower().replace("_", "-")


def _discover_python_declared(root: Path) -> Set[str]:
    declared: Set[str] = set()
    # Installed distributions in current interpreter
    try:
        for dist in importlib.metadata.distributions():
            name = dist.metadata.get("Name")
            if name:
                declared.add(_normalize_pkg(name))
            top_txt = dist.read_text("top_level.txt")
            if top_txt:
                for line in top_txt.splitlines():
                    if line.strip():
                        declared.add(_normalize_pkg(line.strip()))
    except Exception:
        pass

    # Local pyproject.toml
    pyproj = root / "pyproject.toml"
    if pyproj.exists():
        txt = pyproj.read_text(encoding="utf-8", errors="ignore")
        for m in re.finditer(r"""["']([A-Za-z0-9_.\-]+)\s*(?:[><=!~\[;]|["'])""", txt):
            declared.add(_normalize_pkg(m.group(1)))

    # requirements*.txt
    for req_file in root.glob("requirements*.txt"):
        for line in req_file.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.split("#", 1)[0].strip()
            if not line or line.startswith("-"):
                continue
            m = _REQ_NAME_RE.match(line)
            if m:
                declared.add(_normalize_pkg(m.group(1)))

    # Local first-party packages/modules in repo
    for child in root.iterdir():
        if child.is_dir() and (child / "__init__.py").exists():
            declared.add(_normalize_pkg(child.name))
        elif child.is_file() and child.suffix == ".py":
            declared.add(_normalize_pkg(child.stem))
    return declared


def _discover_js_declared(root: Path) -> Set[str]:
    declared: Set[str] = set()
    pkg_json = root / "package.json"
    if pkg_json.exists():
        try:
            data = json.loads(pkg_json.read_text(encoding="utf-8"))
            for sec in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
                if isinstance(data.get(sec), dict):
                    declared.update(data[sec].keys())
        except ValueError:
            pass
    nm = root / "node_modules"
    if nm.is_dir():
        for entry in nm.iterdir():
            if entry.name.startswith("."):
                continue
            if entry.name.startswith("@") and entry.is_dir():
                for sub in entry.iterdir():
                    declared.add(f"{entry.name}/{sub.name}")
            else:
                declared.add(entry.name)
    return declared


def _detect_slopsquat_candidate(pkg: str, corpus: Set[str]) -> Optional[str]:
    norm = _normalize_pkg(pkg)
    if norm in corpus:
        return None
    # 1-2 edit typosquat check
    for target in corpus:
        if abs(len(norm) - len(target)) <= 2 and _levenshtein(norm, target) in (1, 2):
            return f"Close to popular package `{target}` (possible typosquat/slopsquat)."
    # Common AI affix hallucination check (e.g. `requests-py`, `python-fastapi`, `ai-httpx`)
    for affix in HALLUCINATION_AFFIXES:
        stripped = ""
        if norm.startswith(affix):
            stripped = norm[len(affix) :]
        elif norm.endswith(affix):
            stripped = norm[: -len(affix)]
        if stripped and stripped in corpus:
            return f"Suspicious AI-style affix around known package `{stripped}`."
    return None


def _check_registry(pkg: str, ecosystem: str) -> Optional[Dict[str, Any]]:
    url = (
        f"https://pypi.org/pypi/{pkg}/json"
        if ecosystem == "pypi"
        else f"https://registry.npmjs.org/{pkg}"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "slopguard/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=3.0) as resp:
            if resp.status == 200:
                return {"exists": True}
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            return {"exists": False}
    except Exception:
        return None
    return None


def _find_spec_without_import(module_name: str) -> Optional[Any]:
    """Like importlib.util.find_spec, but never imports (executes) parent packages."""
    parent = module_name.rpartition(".")[0]
    if not parent or parent in sys.modules:
        return importlib.util.find_spec(module_name)  # nothing left to import
    parent_spec = _find_spec_without_import(parent)
    if parent_spec is None or not parent_spec.submodule_search_locations:
        return None
    return importlib.machinery.PathFinder.find_spec(module_name, parent_spec.submodule_search_locations)


def _inspect_module_exports(module_name: str) -> Optional[Set[str]]:
    """Safely inspect module top-level definitions via AST without importing user code."""
    try:
        spec = _find_spec_without_import(module_name)
    except Exception:
        return None
    if spec is None or not spec.origin or not spec.origin.endswith(".py"):
        return None
    origin = Path(spec.origin)
    if not origin.exists():
        return None
    try:
        tree = ast.parse(origin.read_text(encoding="utf-8", errors="ignore"))
    except SyntaxError:
        return None

    exports: Set[str] = set()
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            exports.add(node.name)
        elif isinstance(node, ast.Assign):
            for tgt in node.targets:
                if isinstance(tgt, ast.Name):
                    exports.add(tgt.id)
                    if tgt.id == "__all__" and isinstance(node.value, (ast.List, ast.Tuple, ast.Set)):
                        for elt in node.value.elts:
                            if isinstance(elt, ast.Constant) and isinstance(elt.value, str):
                                exports.add(elt.value)
        elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
            exports.add(node.target.id)
        elif isinstance(node, ast.ImportFrom):
            for alias in node.names:
                exports.add(alias.asname or alias.name)
        elif isinstance(node, ast.Import):
            for alias in node.names:
                exports.add((alias.asname or alias.name).split(".")[0])
    # Submodules inside a package directory
    if origin.name == "__init__.py":
        pkg_dir = origin.parent
        for sub in pkg_dir.iterdir():
            if sub.is_file() and sub.suffix == ".py":
                exports.add(sub.stem)
            elif sub.is_dir() and (sub / "__init__.py").exists():
                exports.add(sub.name)
    return exports


def _scan_cli_flags_in_text(text: str, rel_file: str, line_filter: Optional[Set[int]] = None) -> List[Dict[str, Any]]:
    findings: List[Dict[str, Any]] = []
    for lineno, line in enumerate(text.splitlines(), start=1):
        if line_filter is not None and lineno not in line_filter:
            continue
        for match in _CLI_LINE_RE.finditer(line):
            tool = "pip" if match.group(1) == "pip3" else match.group(1)
            bad_map = HALLUCINATED_CLI_FLAGS.get(tool, {})
            args_part = match.group(2)
            for bad_flag, suggestion in bad_map.items():
                if re.search(rf"(?<!\S){re.escape(bad_flag)}(?=\s|=|$)", args_part):
                    findings.append(
                        {
                            "rule": "hallucinated-cli-flag",
                            "severity": "medium",
                            "file": rel_file,
                            "line": lineno,
                            "symbol": f"{tool} {bad_flag}",
                            "message": suggestion,
                        }
                    )
    return findings


def _scan_python_file(
    file_path: Path,
    rel_file: str,
    py_declared: Set[str],
    check_registry: bool,
    line_filter: Optional[Set[int]] = None,
) -> List[Dict[str, Any]]:
    text = file_path.read_text(encoding="utf-8", errors="ignore")
    findings = _scan_cli_flags_in_text(text, rel_file, line_filter=line_filter)
    try:
        tree = ast.parse(text, filename=rel_file)
    except SyntaxError:
        return findings

    imported_aliases: Dict[str, str] = {}
    export_cache: Dict[str, Optional[Set[str]]] = {}

    def get_exports(mod: str) -> Optional[Set[str]]:
        if mod not in export_cache:
            export_cache[mod] = _inspect_module_exports(mod)
        return export_cache[mod]

    for node in ast.walk(tree):
        lineno = getattr(node, "lineno", 1)
        if line_filter is not None and lineno not in line_filter:
            continue

        if isinstance(node, ast.Import):
            for alias in node.names:
                top = alias.name.split(".")[0]
                local_name = alias.asname or top
                imported_aliases[local_name] = alias.name
                _check_python_pkg(
                    top, rel_file, lineno, py_declared, check_registry, findings
                )

        elif isinstance(node, ast.ImportFrom):
            if node.level and node.level > 0:
                continue  # relative import inside repo
            mod = node.module or ""
            top = mod.split(".")[0]
            if not top:
                continue
            missing_pkg = _check_python_pkg(
                top, rel_file, lineno, py_declared, check_registry, findings
            )
            if not missing_pkg:
                exports = get_exports(mod)
                if exports is not None:
                    for alias in node.names:
                        if alias.name != "*" and alias.name not in exports:
                            findings.append(
                                {
                                    "rule": "hallucinated-symbol",
                                    "severity": "high",
                                    "file": rel_file,
                                    "line": lineno,
                                    "symbol": f"{mod}.{alias.name}",
                                    "message": f"Symbol `{alias.name}` was not found in module `{mod}`.",
                                }
                            )
            for alias in node.names:
                imported_aliases[alias.asname or alias.name] = f"{mod}.{alias.name}"

        elif isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name):
            base = node.value.id
            target_mod = imported_aliases.get(base)
            if target_mod and "." not in target_mod:
                exports = get_exports(target_mod)
                if exports is not None and node.attr not in exports and not node.attr.startswith("__"):
                    findings.append(
                        {
                            "rule": "hallucinated-attribute",
                            "severity": "medium",
                            "file": rel_file,
                            "line": lineno,
                            "symbol": f"{target_mod}.{node.attr}",
                            "message": f"Attribute `{node.attr}` was not found on module `{target_mod}`.",
                        }
                    )

    return findings


def _check_python_pkg(
    top: str,
    rel_file: str,
    lineno: int,
    py_declared: Set[str],
    check_registry: bool,
    findings: List[Dict[str, Any]],
) -> bool:
    if top in PYTHON_STDLIB:
        return False
    norm = _normalize_pkg(top)
    mapped = PYPI_IMPORT_MAP.get(top.lower(), norm)
    if norm in py_declared or mapped in py_declared:
        return False

    slop_reason = _detect_slopsquat_candidate(mapped, TOP_PYPI_PACKAGES)
    if slop_reason:
        findings.append(
            {
                "rule": "slopsquat-risk",
                "severity": "high",
                "file": rel_file,
                "line": lineno,
                "symbol": top,
                "message": f"Uninstalled Python package `{top}`: {slop_reason}",
            }
        )
    else:
        msg = f"Package `{top}` is not in stdlib, current environment, or pyproject/requirements."
        if check_registry:
            reg = _check_registry(mapped, "pypi")
            if reg and not reg["exists"]:
                msg = f"Package `{top}` does NOT exist on PyPI (404) and is not installed locally."
        findings.append(
            {
                "rule": "uninstalled-package",
                "severity": "medium",
                "file": rel_file,
                "line": lineno,
                "symbol": top,
                "message": msg,
            }
        )
    return True


def _scan_js_file(
    file_path: Path,
    rel_file: str,
    js_declared: Set[str],
    check_registry: bool,
    line_filter: Optional[Set[int]] = None,
) -> List[Dict[str, Any]]:
    text = file_path.read_text(encoding="utf-8", errors="ignore")
    findings = _scan_cli_flags_in_text(text, rel_file, line_filter=line_filter)

    for lineno, line in enumerate(text.splitlines(), start=1):
        if line_filter is not None and lineno not in line_filter:
            continue
        for match in _JS_IMPORT_RE.finditer(line):
            spec = match.group(1)
            if spec.startswith(".") or spec.startswith("/") or spec.startswith("node:"):
                continue
            pkg = "/".join(spec.split("/")[:2]) if spec.startswith("@") else spec.split("/")[0]
            if pkg in NODE_BUILTINS or pkg in js_declared:
                continue
            slop_reason = _detect_slopsquat_candidate(pkg, TOP_NPM_PACKAGES)
            if slop_reason:
                findings.append(
                    {
                        "rule": "slopsquat-risk",
                        "severity": "high",
                        "file": rel_file,
                        "line": lineno,
                        "symbol": pkg,
                        "message": f"Uninstalled npm package `{pkg}`: {slop_reason}",
                    }
                )
            else:
                msg = f"npm package `{pkg}` is not declared in package.json or installed in node_modules."
                if check_registry:
                    reg = _check_registry(pkg, "npm")
                    if reg and not reg["exists"]:
                        msg = f"npm package `{pkg}` does NOT exist on npm registry (404)."
                findings.append(
                    {
                        "rule": "uninstalled-package",
                        "severity": "medium",
                        "file": rel_file,
                        "line": lineno,
                        "symbol": pkg,
                        "message": msg,
                    }
                )
    return findings


def _git_added_lines(root: Path, staged: bool = False, diff_ref: Optional[str] = None) -> Dict[Path, Set[int]]:
    cmd = ["git", "-C", str(root), "diff", "-U0"]
    if staged:
        cmd.append("--cached")
    elif diff_ref:
        cmd.append(diff_ref)
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        return {}

    added: Dict[Path, Set[int]] = {}
    current_file: Optional[Path] = None
    for line in res.stdout.splitlines():
        if line.startswith("+++ b/"):
            current_file = (root / line[6:]).resolve()
            added.setdefault(current_file, set())
        elif line.startswith("@@") and current_file is not None:
            m = re.search(r"\+(\d+)(?:,(\d+))?", line)
            if m:
                start = int(m.group(1))
                count = int(m.group(2)) if m.group(2) else 1
                for n in range(start, start + max(0, count)):
                    added[current_file].add(n)
    return added


def _iter_source_files(paths: Iterable[Path]) -> List[Path]:
    exts = {".py", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".sh", ".md"}
    skip = {".git", "node_modules", ".venv", "venv", "__pycache__", "dist", "build"}
    out: List[Path] = []
    for p in paths:
        if p.is_file():
            out.append(p)
        elif p.is_dir():
            for child in p.rglob("*"):
                if any(part in skip for part in child.parts):
                    continue
                if child.is_file() and child.suffix in exts:
                    out.append(child)
    return sorted(set(out))


def scan_paths(
    paths: List[str],
    root: Optional[str] = None,
    staged: bool = False,
    diff_ref: Optional[str] = None,
    check_registry: bool = False,
) -> Dict[str, Any]:
    root_path = Path(root or ".").resolve()
    py_declared = _discover_python_declared(root_path)
    js_declared = _discover_js_declared(root_path)

    line_filters: Optional[Dict[Path, Set[int]]] = None
    if staged or diff_ref:
        line_filters = _git_added_lines(root_path, staged=staged, diff_ref=diff_ref)
        files = sorted(p for p in line_filters.keys() if p.exists())
    else:
        targets = [Path(p).resolve() for p in (paths or ["."])]
        files = _iter_source_files(targets)

    findings: List[Dict[str, Any]] = []
    for f in files:
        try:
            rel = str(f.relative_to(root_path)).replace("\\", "/")
        except ValueError:
            rel = str(f)
        lfilter = line_filters.get(f) if line_filters is not None else None
        if f.suffix == ".py":
            findings.extend(_scan_python_file(f, rel, py_declared, check_registry, lfilter))
        elif f.suffix in {".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx"}:
            findings.extend(_scan_js_file(f, rel, js_declared, check_registry, lfilter))
        else:
            text = f.read_text(encoding="utf-8", errors="ignore")
            findings.extend(_scan_cli_flags_in_text(text, rel, lfilter))

    high_count = sum(1 for item in findings if item["severity"] == "high")
    return {
        "files_scanned": len(files),
        "finding_count": len(findings),
        "high_severity_count": high_count,
        "findings": findings,
    }
