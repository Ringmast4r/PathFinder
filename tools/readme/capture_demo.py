"""Films one scan for the README: docs/media/demo.webp, 1200 x 824, 8 pictures a second.

  py -3.13 -B capture_demo.py            run record_run.py first: this plays its recording (run-film.cast.gz)

demo.html paints PathFinder's screen as it was t seconds into the run. This script asks for t = 0, 0.125, 0.25 ... to the
end of the film, photographs each moment, and holds the last picture for two seconds. So the film runs at the speed the
program ran, and shows nothing the program did not put on its screen.

Every picture is read again as text before it is kept: the script stops if one of this computer's addresses or names is in it.
"""
import io
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

from record_run import private_words
from render_hero import HERE, MEDIA, ORIGIN, quiet, serve_from

STEP, HOLD = 0.125, 2.0
LARGEST = 5_000_000


def main():
    quiet()
    if not (HERE / "run-film.cast.gz").exists():
        sys.exit("run record_run.py first: this plays its recording")
    private = [w.lower() for w in private_words()]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1200, "height": 824})
        page.set_default_timeout(120_000)
        serve_from(page)
        page.goto(f"{ORIGIN}/demo.html")
        page.wait_for_function("document.body.dataset.ready === '1'")
        length = page.evaluate("window.length")
        frames, t = [], 0.0
        while t <= length + HOLD:
            text = "\n".join(page.evaluate(f"show({t:.3f})")).lower()
            if any(w in text for w in private):
                sys.exit(f"stopped at {t:.1f} s: the screen shows one of this computer's addresses or names")
            frames.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB"))
            t += STEP
        browser.close()
    MEDIA.mkdir(parents=True, exist_ok=True)
    file, quality = MEDIA / "demo.webp", 75
    while True:
        frames[0].save(file, save_all=True, append_images=frames[1:], duration=round(STEP * 1000), loop=0, quality=quality, method=4, minimize_size=True)
        print(f"{file.name}: {len(frames)} pictures, {len(frames) * STEP:.0f} seconds, {file.stat().st_size // 1024} KB at quality {quality}", flush=True)
        if file.stat().st_size <= LARGEST or quality <= 40:
            break
        quality -= 5


if __name__ == "__main__":
    main()
