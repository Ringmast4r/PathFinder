"""Records PathFinder at work, for the README's pictures: tools/readme/run-*.cast.gz (asciinema's format, version 2, gzipped).

  py -3.13 -B record_run.py                 every recording
  py -3.13 -B record_run.py film            only that one: film, catchall or deeper

Nothing in the recordings is typed here by hand. The script builds PathFinder and the made-up website it scans
(tools/readme/standin) into the system's temporary folder, starts both, presses the keys a person would press, and writes
down what the program put on its screen, with the time of every piece. capture_demo.py and capture_tiles.py play that back.

  film       the whole wordlist against the stand-in, started with -fc 404 (the list shows what was found) and
             -rate 2500 (without a limit the scan is over in a second, too fast to watch), then the themes, the
             settings menu, the help, the report (F5) and the summary PathFinder prints when it is closed
  catchall   the same scan against a stand-in that answers 200 with one page for every unknown path
  deeper     a short wordlist with -r: the scan goes into the folders it finds

Everything stays on this machine: the stand-in listens on 127.0.0.1 only, and PathFinder is given no other address.
Before PathFinder draws its dashboard the script presses F2, which hides the box with this computer's network addresses;
it stops if one of those addresses, the computer's name or the user's name turns up in a recording anyway.
After a key the script waits until the words it expects have come out of the program, and it knows that a scan has begun
or ended from the stand-in, which counts the paths it is asked for. capture_tiles.py then checks, on the playback, that
every moment it uses shows what it should.
Windows only (the screen is read through a pseudo console). Needs pywinpty, and reads the console itself, without a
pause: PathFinder writes about 200,000 characters a second, and a reader that falls behind makes it slow to answer keys.
"""
import gzip
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
WORK = Path(tempfile.gettempdir()) / "pathfinder-readme" / "run"
ADDR = "127.0.0.1:18080"
URL = "http://" + ADDR
COLS, ROWS = 124, 42                                       # 42 rows is the least the dashboard needs with the network box hidden
KEYS = {"F1": "\x1bOP", "F2": "\x1bOQ", "F3": "\x1bOR", "F4": "\x1bOS", "F5": "\x1b[15~", "F6": "\x1b[17~", "ENTER": "\r", "ESC": "\x1b",
        "UP": "\x1b[A", "DOWN": "\x1b[B", "RIGHT": "\x1b[C", "LEFT": "\x1b[D", "SPACE": " "}
ANSI = re.compile(r"\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b[@-_]")


def private_words():
    """What must never be in a picture: this computer's addresses and names. Found out here, never written down."""
    words = {os.environ.get("USERNAME", ""), os.environ.get("COMPUTERNAME", ""), str(Path.home())}
    out = subprocess.run(["ipconfig", "/all"], capture_output=True, text=True, errors="replace").stdout
    words.update(m.group(0) for m in re.finditer(r"\b\d{1,3}(?:\.\d{1,3}){3}\b", out))
    words.update(m.group(0) for m in re.finditer(r"\b(?:[0-9A-Fa-f]{2}-){5}[0-9A-Fa-f]{2}\b", out))
    words.update(m.group(1) for m in re.finditer(r"IPv6[^:]*:\s*([0-9A-Fa-f:]{8,})", out))
    words |= {w.replace("-", ":").lower() for w in words if re.fullmatch(r"(?:[0-9A-Fa-f]{2}-){5}[0-9A-Fa-f]{2}", w)}
    harmless = {"", "127.0.0.1", "0.0.0.0", "255.255.255.0", "255.255.0.0", "255.0.0.0", "255.255.255.255"}
    return {w for w in words if w not in harmless and len(w) >= 4}


def build():
    WORK.mkdir(parents=True, exist_ok=True)
    for out, what in (("pathfinder.exe", "."), ("standin.exe", "./tools/readme/standin")):
        subprocess.run(["go", "build", "-o", str(WORK / out), what], cwd=REPO, check=True)


def no_titles(events):
    """Takes out what the console says about its window (ESC ] ... BEL): the title names the folder the program ran in.
    One pass over the pieces, because such a message can begin in one piece and end in a later one."""
    inside = False
    for e in events:
        if e[1] != "o":
            continue
        data, keep, i = e[2], [], 0
        while i < len(data):
            if inside:
                ends = [j + n for j, n in ((data.find("\x07", i), 1), (data.find("\x1b\\", i), 2)) if j >= n - 2 and j >= 0]
                if not ends:
                    break
                i, inside = min(ends), False
            else:
                j = data.find("\x1b]", i)
                if j < 0:
                    keep.append(data[i:])
                    break
                keep.append(data[i:j])
                i, inside = j + 2, True
        e[2] = "".join(keep)


class Standin:
    def __init__(self, *flags):
        self.proc = subprocess.Popen([str(WORK / "standin.exe"), "-addr", ADDR, *flags], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(100):
            try:
                urllib.request.urlopen(URL + "/", timeout=1).read()
                return
            except OSError:
                time.sleep(0.05)
        self.stop()
        sys.exit("the stand-in did not start")

    def asked(self):
        """How many paths the stand-in has been asked for."""
        return int(urllib.request.urlopen(URL + "/__standin/asked", timeout=2).read())

    def wait_scan(self, base, quiet=1.0, timeout=600):
        """Until a scan has begun and then nothing has been asked for `quiet` seconds. Returns when the scan began.
        base: what asked() said before the key that starts the scan was pressed (a short scan is over in a moment)."""
        end = time.time() + timeout
        while self.asked() == base:
            if time.time() > end:
                raise SystemExit("no scan began")
            time.sleep(0.02)
        began, last, still = time.perf_counter(), self.asked(), time.time()
        while time.time() - still < quiet:
            if time.time() > end:
                raise SystemExit("the scan did not end")
            time.sleep(0.05)
            now = self.asked()
            if now != last:
                last, still = now, time.time()
        return began

    def stop(self):
        self.proc.terminate()
        self.proc.wait()


class Recording:
    """One run of PathFinder in a pseudo console of COLS x ROWS. It keeps every piece the program writes, with its time."""

    def __init__(self, folder, *args):
        import winpty                                          # here, so that the other scripts can use this file without it
        self.events, self.lock, self.pressed = [], threading.Lock(), 0
        self.command = "pathfinder " + " ".join(args) if args else "pathfinder"
        self.pty = winpty.PTY(COLS, ROWS, backend=winpty.Backend.ConPTY)
        env = "\0".join(f"{k}={v}" for k, v in os.environ.items()) + "\0"
        if not self.pty.spawn(str(WORK / "pathfinder.exe"), cmdline=" " + subprocess.list2cmdline(args) if args else None, cwd=str(folder), env=env):
            sys.exit("PathFinder did not start")
        self.t0 = time.perf_counter()
        threading.Thread(target=self._read, daemon=True).start()

    def now(self):
        return round(time.perf_counter() - self.t0, 3)

    def _read(self):
        while True:
            try:
                data = self.pty.read(blocking=True)
            except Exception:                                  # the console is gone
                return
            if data:
                with self.lock:
                    self.events.append([self.now(), "o", data])
            elif self.pty.iseof():
                return

    def mark(self, label, at=None):
        with self.lock:
            self.events.append([self.now() if at is None else round(at - self.t0, 3), "m", label])
        print(f"  {self.events[-1][0]:7.2f} s  {label}", flush=True)

    def press(self, *keys, gap=0.08):
        for k in keys:
            if not self.pty.isalive():
                raise SystemExit(f"PathFinder has closed (before the key {k!r})")
            with self.lock:
                self.pressed = len(self.events)
            self.pty.write(KEYS.get(k, k))
            time.sleep(gap)

    def wait(self, seconds):
        time.sleep(seconds)

    def expect(self, pattern, timeout=20, must=True):
        """Until the program has written this since the last key was pressed."""
        end = time.time() + timeout
        while time.time() < end:
            with self.lock:
                text = ANSI.sub("", "".join(e[2] for e in self.events[self.pressed:] if e[1] == "o"))
            if re.search(pattern, text):
                return True
            time.sleep(0.01)
        if must:
            raise SystemExit(f"waited {timeout} s for {pattern!r} after a key and it did not come")
        return False

    def finish(self, name, title):
        end = time.time() + 15
        while self.pty.isalive() and time.time() < end:
            time.sleep(0.05)
        time.sleep(0.5)
        if self.pty.isalive():
            subprocess.run(["taskkill", "/F", "/PID", str(self.pty.pid)], capture_output=True)
        with self.lock:
            events = sorted(self.events, key=lambda e: e[0])
        no_titles(events)
        events = [e for e in events if e[2] != ""]
        whole = ANSI.sub("", "".join(e[2] for e in events if e[1] == "o")).lower()
        found = [w for w in private_words() if w.lower() in whole]
        if found:
            raise SystemExit(f"{name} is NOT written: it would show {len(found)} of this computer's addresses or names")
        file = HERE / f"{name}.cast.gz"
        head = {"version": 2, "width": COLS, "height": ROWS, "title": title, "command": self.command}
        lines = [json.dumps(head)] + [json.dumps(e, ensure_ascii=False) for e in events]
        with open(file, "wb") as f, gzip.GzipFile(fileobj=f, mode="wb", mtime=0, compresslevel=9) as z:
            z.write(("\n".join(lines) + "\n").encode("utf-8"))
        print(f"{file.name}: {events[-1][0]:.1f} seconds, {len(events)} pieces, {file.stat().st_size // 1024} KB", flush=True)


def folder(name, words=None):
    """A folder to run in. PathFinder reads wordlist.txt from the folder it is started in."""
    f = WORK / name
    shutil.rmtree(f, ignore_errors=True)
    f.mkdir(parents=True)
    if words is None:
        shutil.copy(REPO / "wordlist.txt", f / "wordlist.txt")
    else:
        (f / "wordlist.txt").write_text("\n".join(words) + "\n", encoding="utf-8", newline="\n")
    return f


def open_and_scan(r, site, quiet=1.0):
    """What a person does: watch the name appear, skip the rest of the start screen, type the address, press Enter.
    Returns when the scan is over."""
    r.mark("start")
    r.wait(0.5)
    r.press("F2")                                          # hide the network box before the dashboard is ever drawn
    r.expect(r"Web Path Discovery")                        # the line under the name: the start screen is complete
    r.wait(1.2)
    r.press("SPACE")
    r.expect(r"SCAN CONFIG")
    r.mark("dashboard")
    r.wait(1.5)
    r.press("ENTER")
    r.expect(r"ACTIVE")
    r.wait(0.4)
    for ch in URL:                                         # every letter has to show before the next: the address must be this one
        r.press(ch, gap=0.07)
        r.expect(re.escape(ch) + "_")
    r.wait(0.9)
    r.mark("typed")
    base = site.asked()
    r.press("ENTER")
    r.mark("scan", at=site.wait_scan(base, quiet))
    r.mark("done")


def film():
    site, run = Standin(), folder("film")
    try:
        r = Recording(run, "-fc", "404", "-rate", "2500")
        open_and_scan(r, site)
        r.wait(2.6)
        for key, name in (("2", "blood"), ("8", "amber"), ("4", "cyber"), ("3", "matrix")):
            r.press(key)
            r.expect(name.upper())
            r.mark("theme-" + name)
            r.wait(1.25)
        r.mark("film-end")
        for key, name in (("1", "skittles"), ("5", "white"), ("6", "dark"), ("7", "purple"), ("9", "neon"), ("0", "rainbow"), ("3", "matrix")):
            r.press(key)
            r.expect(name.upper())
            r.wait(0.3)
            r.mark("theme2-" + name)
            r.wait(0.5)
        r.press("F4")
        r.expect("CONFIG MENU")
        r.wait(0.5)
        r.press("DOWN", "DOWN", "DOWN", "DOWN", gap=0.35)
        r.wait(0.5)
        r.mark("menu")
        r.wait(0.9)
        r.press("F4")
        r.expect(r"\[200\]")                                # what the menu had covered is drawn again
        r.wait(0.4)
        r.press("F1")
        r.expect("HELP GUIDE")
        r.wait(0.5)
        r.mark("help")
        r.wait(0.9)
        r.press("F1")
        r.expect("INPUT URL")
        r.wait(0.4)
        r.press("F5")
        end = time.time() + 10
        while not list(run.glob("PathFinder_Report_*.txt")) and time.time() < end:
            time.sleep(0.1)
        r.wait(0.5)
        r.mark("report")
        r.press("q")
        r.mark("summary")
        r.finish("run-film", "PathFinder scans the stand-in with its whole wordlist")
        reports = sorted(run.glob("PathFinder_Report_*.txt"))
        if not reports:
            sys.exit("F5 wrote no report")
        (HERE / "run-film-report.txt").write_text(reports[-1].read_text(encoding="utf-8"), encoding="utf-8", newline="\n")
        print("run-film-report.txt: the report F5 wrote", flush=True)
    finally:
        site.stop()


def catchall():
    site, run = Standin("-catchall"), folder("catchall")
    try:
        r = Recording(run)
        open_and_scan(r, site)
        r.wait(2.5)
        r.press("q")
        r.mark("summary")
        r.finish("run-catchall", "PathFinder scans a stand-in that answers 200 to everything")
    finally:
        site.stop()


def short_list():
    """The first 300 different words of the real wordlist that have no slash and no dot in them, and the stand-in's own names."""
    words = []
    for line in (REPO / "wordlist.txt").read_text(encoding="utf-8", errors="replace").split("\n"):
        w = line.strip()
        if w and not w.startswith("#") and "/" not in w and "." not in w and w.isascii() and w not in words:
            words.append(w)
        if len(words) == 300:
            break
    for w in "api docs backup uploads files blog downloads users status health login dashboard config logs db old help changelog news reports private".split():
        if w not in words:
            words.append(w)
    return words


def deeper():
    words = short_list()
    site, run = Standin(), folder("deeper", words)
    try:
        r = Recording(run, "-r", "-depth", "3", "-fc", "404")
        open_and_scan(r, site, quiet=2.0)                  # folders found late still add paths; wait until it is quiet
        r.wait(2.0)
        r.press("q")
        r.mark("summary")
        r.finish("run-deeper", "PathFinder with -r goes into the folders it finds")
        (HERE / "run-deeper-words.txt").write_text("\n".join(words) + "\n", encoding="utf-8", newline="\n")
    finally:
        site.stop()


RUNS = {"film": film, "catchall": catchall, "deeper": deeper}

if __name__ == "__main__":
    build()
    for name in sys.argv[1:] or RUNS:
        print(name, flush=True)
        RUNS[name]()
