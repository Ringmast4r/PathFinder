"""Makes the README's tiles and the strip at its foot: docs/media/tile-*.webp, docs/media/foot.webp.

  py -3.13 -B capture_tiles.py            run record_run.py first: the tiles show pieces of its recordings

Every tile in tiles.html is photographed at 2x on a transparent page, so the rounded corners stay rounded on GitHub's light theme.
The windows in the tiles are pieces of PathFinder's own screen, painted from the recordings (term.js). The page says what does
not fit or does not show what it should, and this script stops then. Every piece of screen is also read again as text: the
script stops if one of this computer's addresses or names is in it.
The little scene at the foot is one moment of the moving picture (hero.js), drawn in software.
It prints the numbers it read from the recordings; the README's text uses the same ones.
"""
import base64
import io
import json
import sys

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

from record_run import private_words
from render_hero import HERE, MEDIA, ORIGIN, quiet, serve_from

FONTS = ['700 35px "Cinzel Decorative"', '400 11px "DM Mono"', '500 13px "DM Mono"']
NEEDS = ["run-film.cast.gz", "run-film-report.txt", "run-catchall.cast.gz", "run-deeper.cast.gz", "run-deeper-words.txt"]


def scene(browser, phase):
    """Hat, maze and gold route at one moment, cut out and cropped to what is there."""
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.set_default_timeout(300_000)
    serve_from(page)
    page.goto(f"{ORIGIN}/hero.html?w=1200&h=630")
    page.wait_for_function("document.body.dataset.ready === '1' || !!document.body.dataset.error")
    layers = []
    for name in ("solid", "fx"):                                  # what comes back is already weighted with its alpha
        url = page.evaluate(f"renderFrame({phase}, '{name}')")
        layers.append(np.asarray(Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA"), np.float32) / 255)
    page.close()
    solid, fx = layers
    rgb = solid[..., :3] * (1 - fx[..., 3:]) + fx[..., :3]
    alpha = solid[..., 3:] + fx[..., 3:] * (1 - solid[..., 3:])
    straight = np.where(alpha > 1e-4, rgb / np.maximum(alpha, 1e-4), 0)
    cut = Image.fromarray((np.concatenate([straight, alpha], -1).clip(0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    cut = cut.crop(cut.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    out = io.BytesIO()
    cut.save(out, "PNG")
    return "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()


def main():
    quiet()
    missing = [n for n in NEEDS if not (HERE / n).exists()]
    if missing:
        sys.exit("run record_run.py first: missing " + ", ".join(missing))
    private = [w.lower() for w in private_words()]
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1240, "height": 900}, device_scale_factor=2)
        page.set_default_timeout(300_000)
        page.on("pageerror", lambda e: print("the page says:", e, flush=True))
        serve_from(page)
        page.goto(f"{ORIGIN}/tiles.html")
        page.add_style_tag(content="body { background: transparent !important }")
        page.wait_for_function("document.body.dataset.ready === '1'")
        page.evaluate("b => { document.getElementById('cut').src = b; }", scene(browser, 0.04))
        page.wait_for_function("[...document.images].every(i => i.complete && i.naturalWidth)")
        page.evaluate("document.fonts.ready")
        if not page.evaluate("fonts => fonts.every(f => document.fonts.check(f))", FONTS):
            sys.exit("a font is missing")
        if problems := page.evaluate("window.problems"):
            sys.exit("not right: " + "; ".join(problems))
        shown = "\n".join(page.evaluate("window.shown")).lower()
        if any(w in shown for w in private):
            sys.exit("stopped: a window shows one of this computer's addresses or names")
        print(json.dumps({k: v for k, v in page.evaluate("window.facts").items() if k.endswith(".raw")}, indent=1), flush=True)
        MEDIA.mkdir(parents=True, exist_ok=True)
        for name in page.evaluate("[...document.querySelectorAll('.tile, .foot')].map(t => t.id)"):
            png = page.locator("#" + name).screenshot(omit_background=True)
            file = MEDIA / f"{name}.webp"
            Image.open(io.BytesIO(png)).save(file, quality=84, method=6)
            print(f"{file.name}: {file.stat().st_size // 1024} KB", flush=True)
        browser.close()


if __name__ == "__main__":
    main()
