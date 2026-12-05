<p align="center"><a href="https://mrzroot.github.io/showcase/slopguard/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="slopguard (اسلاپ‌گارد): Anti-slopsquatting guard" width="100%"></picture></a></p>

<p align="center">
  <a href="https://github.com/mrzroot/slopguard/releases"><img alt="آخرین نسخه" src="https://img.shields.io/github/v/release/mrzroot/slopguard?style=flat-square"></a>
  <a href="LICENSE"><img alt="مجوز MIT" src="https://img.shields.io/github/license/mrzroot/slopguard?style=flat-square"></a>
  <img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-3776ab?style=flat-square">
  <img alt="بدون وابستگی" src="https://img.shields.io/badge/dependencies-none-brightgreen?style=flat-square">
  <a href="https://github.com/mrzroot/slopguard/commits"><img alt="آخرین کمیت" src="https://img.shields.io/github/last-commit/mrzroot/slopguard?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/slopguard/?lang=fa">سایت معرفی</a> · <a href="README.md">English README</a> · <a href="CHANGELOG.md">تغییرات</a> · <a href="LICENSE">مجوز</a></p>

# slopguard (اسلاپ‌گارد)

> **نگهبان آفلاین در برابر Slopsquatting، پکیج‌های جعلی، متدهای خیالی و فلگ‌های CLI اشتباه در کدهای تولیدشده با AI**

[English](README.md) · [اسکنر تعاملی و مستندات](https://mrzroot.github.io/slopguard/?lang=fa)

مدل‌های هوش مصنوعی گاهی نام پکیج‌هایی را می‌سازند که وجود ندارند (**Slopsquatting**)، متدهای تخیلی روی کتابخانه‌های واقعی صدا می‌زنند یا فلگ‌های اشتباهی مثل `pytest --no-warnings` یا `pip install --save` تولید می‌کنند.

`slopguard` کدهای Python و JS/TS و دستورات CLI را به‌صورت آفلاین با محیط نصب‌شده، فایل‌های `pyproject.toml` / `package.json` و فهرست پکیج‌های محبوب مقایسه می‌کند و می‌تواند فقط خطوط جدید `git diff --staged` را پیش از کامیت بررسی کند.

## شروع سریع

```bash
slopguard scan src/ --json
slopguard scan --staged --strict
```

## مجوز

[MIT](LICENSE)
