"""Write the words of content.md into index.html.

content.md holds every word of the page, as "## section" headings and "key: value" lines.
index.html marks where each one goes:
  data-c="section.key"                        the element's text becomes the value
  data-c="section.key" data-c-attr="name"     the attribute "name" becomes the value instead (and the text
                                              inside too, when the element holds only text, as a canvas does)
  data-c-mailto="section.key"                 the element's href becomes mailto:<value>
Only marked elements change; everything else in the page is left byte for byte.

  Mac/Linux: python3 tools/apply_content.py           (writes index.html)
             python3 tools/apply_content.py --check   (changes nothing; exit 1 if the page and content.md differ)
  Windows:   py tools\\apply_content.py [--check]

Standard library only. Paths come from this file's own location.
"""
from __future__ import annotations

import html
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
CONTENT = SITE / "content.md"
PAGE = SITE / "index.html"


def read_content(text: str) -> dict[str, str]:
    out: dict[str, str] = {}
    section = None
    for n, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if line.startswith("## "):
            section = line[3:].strip()
            continue
        if section is None or not line or line.startswith("#"):
            continue
        key, sep, value = line.partition(":")
        if not sep or not re.fullmatch(r"[a-z0-9-]+", key.strip()):
            raise SystemExit(f"content.md line {n}: expected 'key: value', got: {raw}")
        name = f"{section}.{key.strip()}"
        if name in out:
            raise SystemExit(f"content.md line {n}: {name} is given twice")
        out[name] = value.strip()
    return out


# one opening tag with its attributes (no ">" inside attribute values on this page)
TAG = re.compile(r"<([a-zA-Z][a-zA-Z0-9]*)(\s[^<>]*?)?(/?)>")
ATTR = lambda name: re.compile(r'\s' + re.escape(name) + r'="([^"]*)"')  # noqa: E731


def apply(page: str, words: dict[str, str]) -> tuple[str, set[str]]:
    used: set[str] = set()
    out: list[str] = []
    pos = 0
    for m in TAG.finditer(page):
        if m.start() < pos:
            continue
        tag, attrs = m.group(1), m.group(2) or ""
        mailto = ATTR("data-c-mailto").search(attrs)
        key = ATTR("data-c").search(attrs)
        if not mailto and not key:
            continue
        new_attrs = attrs
        if mailto:
            name = mailto.group(1)
            if name not in words:
                raise SystemExit(f"index.html asks for {name}, which content.md does not have")
            used.add(name)
            href = ' href="mailto:' + html.escape(words[name], quote=True) + '"'
            new_attrs, n = re.subn(r'\shref="[^"]*"', lambda _m: href, new_attrs)
            if n != 1:
                raise SystemExit(f'index.html: the link for {name} needs exactly one href="..." (double quotes)')
        target = ATTR("data-c-attr").search(attrs)
        if key:
            name = key.group(1)
            if name not in words:
                raise SystemExit(f"index.html asks for {name}, which content.md does not have")
            used.add(name)
            if target:
                attr = target.group(1)
                new_attrs, n = re.subn(r'(\s' + re.escape(attr) + r'=")[^"]*(")', lambda a: a.group(1) + html.escape(words[name], quote=True) + a.group(2), new_attrs)
                if n != 1:
                    raise SystemExit(f'index.html: the element for {name} needs exactly one {attr}="..." (double quotes)')
        out.append(page[pos:m.start()])
        out.append(f"<{tag}{new_attrs}{m.group(3)}>")
        pos = m.end()
        # an attribute entry on an element that also holds text (a canvas's fallback words) rewrites both
        if key and target and not m.group(3):
            close = page.find(f"</{tag}>", pos)
            inner = page[pos:close] if close >= 0 else ""
            if close >= 0 and inner.strip() and "<" not in inner:
                out.append(html.escape(words[key.group(1)], quote=False))
                pos = close
        if key and not target:
            close = page.find(f"</{tag}>", pos)
            inner = page[pos:close]
            if close < 0 or "<" in inner:
                raise SystemExit(f"index.html: the element for {key.group(1)} must hold text only")
            out.append(html.escape(words[key.group(1)], quote=False))
            pos = close
    out.append(page[pos:])
    return "".join(out), used


def main() -> int:
    check = "--check" in sys.argv[1:]
    words = read_content(CONTENT.read_text(encoding="utf-8"))
    page = PAGE.read_text(encoding="utf-8")
    new, used = apply(page, words)
    unused = sorted(set(words) - used)
    if unused:
        print("not on the page (yet): " + ", ".join(unused))
    if new == page:
        print("index.html already matches content.md")
        return 0
    if check:
        print("index.html differs from content.md: run python3 tools/apply_content.py")
        return 1
    with open(PAGE, "w", encoding="utf-8", newline="\n") as f:
        f.write(new)
    print(f"index.html updated from content.md ({len(used)} entries)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
