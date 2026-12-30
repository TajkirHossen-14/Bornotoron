#!/usr/bin/env python3
"""Run from the Bornotoron repo root:  pip install pillow && python build_extension.py"""
import json, re, shutil
from pathlib import Path
from PIL import Image

VERSION = "1.0.0"
out = Path("extension")
shutil.rmtree(out, ignore_errors=True)
out.mkdir()

# Copy only what the app needs (no sw.js, tests or banner).
shutil.copy("style.css", out)
shutil.copy("LICENSE", out)
shutil.copytree("js", out / "js", ignore=shutil.ignore_patterns("tests.js"))
shutil.copytree("Assets/Icons", out / "Assets/Icons", ignore=shutil.ignore_patterns("site.webmanifest"))
shutil.copytree("Assets/Logos", out / "Assets/Logos")

# Popup source lives in extension-src/; the built copy goes in the extension root.
for source in sorted(Path("extension-src").iterdir()):
    if source.is_file():
        shutil.copy(source, out / source.name)

# Manifest V3 blocks inline scripts, so move the theme script into its own file.
html = Path("index.html").read_text(encoding="utf-8")
match = re.search(r"<script>(.*?)</script>", html, re.S)
if not match:
    raise SystemExit("Inline theme script not found - check index.html")
(out / "js/theme.js").write_text(match.group(1).strip() + "\n", encoding="utf-8")
html = html.replace(match.group(0), '<script src="js/theme.js"></script>')
html = re.sub(r'[ \t]*<link rel="manifest"[^>]*>\r?\n', "", html)   # website-only PWA manifest
html = html.replace('<a class="brand" href="./"', '<a class="brand" href="index.html"')  # no directory index in an extension tab
(out / "index.html").write_text(html, encoding="utf-8")

# Toolbar and store icons.
logo = Image.open("Assets/Icons/Web_App_Manifest-512x512.png").convert("RGBA")
for size in (16, 32, 48, 128):
    logo.resize((size, size), Image.LANCZOS).save(out / f"icon-{size}.png")
icons = {str(s): f"icon-{s}.png" for s in (16, 32, 48, 128)}

# Clicking the toolbar icon opens the popup; no background script is needed.
manifest = {
    "manifest_version": 3,
    "name": "Bornotoron - Banglish to Bangla",
    "version": VERSION,
    "description": "Type in Banglish, get Bangla instantly. Your text stays in your browser.",
    "icons": icons,
    "action": {"default_title": "Open Bornotoron", "default_popup": "popup.html", "default_icon": icons},
}

def package(name, data):
    (out / "manifest.json").write_text(json.dumps(data, indent=2), encoding="utf-8")
    shutil.make_archive(f"bornotoron-{name}-{VERSION}", "zip", out)

firefox = dict(manifest,
    browser_specific_settings={
        "gecko": {"id": "bornotoron@tajkirhossen", "strict_min_version": "140.0",
                  "data_collection_permissions": {"required": ["none"]}},
        "gecko_android": {"strict_min_version": "142.0"}})
package("firefox", firefox)
package("chromium", manifest)   # built last, so extension/ stays ready for "Load unpacked"
print("Done: extension/ folder, chromium zip, firefox zip")
