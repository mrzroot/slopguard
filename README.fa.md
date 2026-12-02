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
