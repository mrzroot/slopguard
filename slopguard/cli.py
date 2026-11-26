"""CLI entrypoint for slopguard."""

from __future__ import annotations

import argparse
import json
import sys
from typing import List, Optional

from . import __version__
from .scanner import scan_paths


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="slopguard",
        description="Guard against slopsquatting, hallucinated packages, fake APIs, and invented CLI flags.",
    )
    parser.add_argument("-v", "--version", action="version", version=f"%(prog)s {__version__}")
    sub = parser.add_subparsers(dest="command", required=True)

    p_scan = sub.add_parser("scan", help="Scan files, directories, or git diffs.")
    p_scan.add_argument("paths", nargs="*", default=["."], help="Files or directories to scan")
    p_scan.add_argument("--root", default=".", help="Repository root for dependency discovery")
    p_scan.add_argument("--staged", action="store_true", help="Scan only staged git diff additions")
    p_scan.add_argument("--diff", dest="diff_ref", help="Scan only additions vs git ref (e.g. HEAD~1)")
    p_scan.add_argument("--check-registry", action="store_true", help="Verify unknown packages online against PyPI/npm")
    p_scan.add_argument("--strict", action="store_true", help="Fail on any finding (default fails only on high severity)")
    p_scan.add_argument("--json", action="store_true", help="Emit JSON output")
    return parser


def main(argv: Optional[List[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    if args.command == "scan":
        report = scan_paths(
            paths=args.paths,
            root=args.root,
            staged=args.staged,
            diff_ref=args.diff_ref,
            check_registry=args.check_registry,
        )
        if args.json:
            sys.stdout.write(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        else:
            sys.stdout.write(
                f"slopguard v{__version__} · scanned {report['files_scanned']} file(s) · {report['finding_count']} finding(s)\n"
            )
            for item in report["findings"]:
                sys.stdout.write(
                    f"  [{item['severity'].upper()}] {item['file']}:{item['line']} ({item['rule']}) {item['message']}\n"
                )
        if args.strict and report["finding_count"] > 0:
            return 1
        if report["high_severity_count"] > 0:
            return 1
        return 0

    return 2


if __name__ == "__main__":
    raise SystemExit(main())
