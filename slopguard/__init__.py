"""slopguard — Slopsquatting & AI-hallucinated API/package/flag guard."""

__version__ = "1.0.0"

from .scanner import scan_paths

__all__ = ["__version__", "scan_paths"]
