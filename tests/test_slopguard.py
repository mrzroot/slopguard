import json
from pathlib import Path

from slopguard.cli import main
from slopguard.scanner import scan_paths


def test_detects_python_slopsquat_hallucinated_symbol_and_cli_flags(tmp_path: Path):
    (tmp_path / "pyproject.toml").write_text('[project]\ndependencies = ["requests>=2.31"]\n', encoding="utf-8")
    bad_py = tmp_path / "agent_output.py"
    bad_py.write_text(
        "\n".join(
            [
                "import reqeusts",  # typosquat of requests
                "import python_fastapi",  # AI affix slopsquat around fastapi
                "from json import load_magic_payload",  # hallucinated stdlib symbol
                "import json",
                "x = json.nonexistent_helper()",  # hallucinated stdlib attribute
                "CMD = 'pytest --no-warnings -q'",  # hallucinated CLI flag
            ]
        ),
        encoding="utf-8",
    )

    report = scan_paths([str(bad_py)], root=str(tmp_path))
    rules = {f["rule"] for f in report["findings"]}
    assert "slopsquat-risk" in rules
    assert "hallucinated-symbol" in rules
    assert "hallucinated-attribute" in rules
    assert "hallucinated-cli-flag" in rules
    assert report["high_severity_count"] >= 2


def test_detects_js_uninstalled_and_passes_valid_code(tmp_path: Path, capsys):
    (tmp_path / "package.json").write_text('{"dependencies":{"zod":"^3.23.0"}}', encoding="utf-8")
    good_js = tmp_path / "ok.js"
    good_js.write_text('import fs from "node:fs";\nimport { z } from "zod";\n', encoding="utf-8")
    clean = scan_paths([str(good_js)], root=str(tmp_path))
    assert clean["finding_count"] == 0

    bad_js = tmp_path / "bad.ts"
    bad_js.write_text('import { foo } from "axois";\n', encoding="utf-8")
    assert main(["scan", str(bad_js), "--root", str(tmp_path), "--json"]) == 1
    out = json.loads(capsys.readouterr().out)
    assert out["findings"][0]["rule"] == "slopsquat-risk"


def test_dotted_import_lookup_does_not_execute_parent_package(tmp_path: Path, monkeypatch):
    pkg = tmp_path / "sg_sideeffect_pkg"
    pkg.mkdir()
    # importing the package would drop a marker file next to it
    (pkg / "__init__.py").write_text(
        "import pathlib\npathlib.Path(__file__).with_name('IMPORTED').touch()\n", encoding="utf-8"
    )
    (pkg / "sub.py").write_text("def real_helper():\n    pass\n", encoding="utf-8")
    monkeypatch.syspath_prepend(str(tmp_path))
    src = tmp_path / "agent_output.py"
    src.write_text("from sg_sideeffect_pkg.sub import real_helper, fake_helper\n", encoding="utf-8")

    report = scan_paths([str(src)], root=str(tmp_path))
    assert not (pkg / "IMPORTED").exists(), "scanner imported (executed) the parent package"
    symbols = {f["symbol"] for f in report["findings"] if f["rule"] == "hallucinated-symbol"}
    assert symbols == {"sg_sideeffect_pkg.sub.fake_helper"}
