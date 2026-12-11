<p align="center">
  <img src="docs/media/hero.webp" width="100%" alt="PathFinder: the Ringmast4r top hat turns above the middle of a ring maze while a search spreads through its corridors and the one route to the middle is lit in gold">
</p>

<p align="center"><b>RINGMAST4R</b>&nbsp;&nbsp;·&nbsp;&nbsp;WEB PATH DISCOVERY IN THE TERMINAL&nbsp;&nbsp;·&nbsp;&nbsp;23,318 PATHS IN ITS LIST&nbsp;&nbsp;·&nbsp;&nbsp;FOR SITES YOU ARE ALLOWED TO TEST</p>

<p align="center">
<a href="#-good_to_know"><img src="https://img.shields.io/badge/Version-1.1.0-596B23?style=for-the-badge&labelColor=000000" alt="Version 1.1.0"></a>
<a href="#-tech_stack---full"><img src="https://img.shields.io/badge/Built_with-Go_and_tcell-596B23?style=for-the-badge&labelColor=000000" alt="Built with Go and tcell"></a>
<a href="wordlist.txt"><img src="https://img.shields.io/badge/Wordlist-23%2C318_paths-000000?style=for-the-badge&labelColor=000000" alt="The wordlist has 23,318 paths"></a>
<a href="#-install"><img src="https://img.shields.io/badge/Builds_for-Windows%2C_Linux%2C_macOS-000000?style=for-the-badge&labelColor=000000" alt="Builds for Windows, Linux and macOS"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/Code-MIT-000000?style=for-the-badge&labelColor=000000" alt="The code is under the MIT licence"></a>
</p>

<br>

## `> what_is_this`

```text
you@box:~$ cat pathfinder.txt

  NAME:      PathFinder
  ASKS:      a web server for every path in a wordlist. 23,318 come with it
  SHOWS:     what answered, where each redirect ends and which doors are shut, as it happens
  WRITES:    a report as text on F5, and JSON or CSV when you close it
  FOR:       sites you own, or have written permission to test
  STATUS:    [ 1.1.0 ] one Go file, one program
```

PathFinder is a web path scanner for the terminal. You type an address, and it asks that server for every line of a wordlist, fifty at a time. It follows each redirect to where it ends, sorts the answers into found, moved, closed and broken, and shows all of it on one screen while it works. The maze in the corner of that screen is solved at the pace of the scan, and that is where the name comes from.

It does the job of gobuster, ffuf and feroxbuster, and it was written to see more while doing it: where a redirect really leads, and a written report at the end without a second tool.

`Cross-platform` [`Go`](https://go.dev/) [`tcell`](https://github.com/gdamore/tcell) `CLI` `TUI` `Security` `Web path discovery` - a path scanner with a live dashboard in the terminal, for the sites you are allowed to test.

<br>

## `> screens`

<p align="center"><img src="docs/media/demo.webp" width="100%" alt="PathFinder in a terminal: the start screen with its name gives way to the dashboard, the address of the stand-in site is typed, 23,318 paths are asked for while the counts, the finds and the maze fill in, and then the colours change to the Blood, Amber and Cyber themes"></p>

One scan, as it ran on December 11, 2026, played back at the speed it ran: the start screen gives way to the dashboard, the address is typed, 23,318 paths go out in 14 seconds, and three of the ten themes follow.

The site is a stand-in on the same PC ([`tools/readme/standin`](tools/readme/standin/main.go)): made up, and answering on `127.0.0.1` only. PathFinder was started with `-fc 404 -rate 2500`. The first makes the list on the right show what was found and not the misses. The second slows it down so that there is something to watch: with no limit the same scan was over in about a second. Its box with the computer's own network addresses is switched off for the film (that is what F2 is for).

<br>

## `> what_it_does`

<p align="center"><img src="docs/media/tile-dashboard.webp" width="100%" alt="The whole scan on one screen: the settings and the counts after 23,318 paths, 155 hits, 97 redirects, 44 closed doors and 0 errors"></p>
<p align="center"><img src="docs/media/tile-redirects.webp" width="100%" alt="Redirects followed, hop by hop: the list of finds, each redirect with the address it ends at"></p>
<p align="center"><img src="docs/media/tile-maze.webp" width="100%" alt="A maze, solved in step with the scan: the PathFinder box partway through, with dots where the search has been and stars along the way through"></p>
<p align="center"><img src="docs/media/tile-themes.webp" width="100%" alt="Ten themes, one key each: the same dashboard in the Blood, Amber and Cyber themes"></p>
<p align="center"><img src="docs/media/tile-report.webp" width="100%" alt="F5 writes the report: the first lines of the text file, with the scan's settings and counts"></p>
<p align="center"><img src="docs/media/tile-settings.webp" width="100%" alt="F4 opens the settings: a menu over the dashboard with the number of requests at once, the method and the folder options"></p>
<p align="center"><img src="docs/media/tile-noise.webp" width="100%" alt="A page that answers to everything: against a stand-in that says 200 to any path it does not have, PathFinder still counts 155 hits out of 23,318 paths"></p>
<p align="center"><img src="docs/media/tile-deeper.webp" width="100%" alt="-r goes into what it finds: a list of 311 words became 13,684 paths, with finds one folder down"></p>

<br>

## `> install`

There is nothing to download: you build the one file. It needs [Go](https://go.dev/dl/) 1.25.1 or newer.

```bash
git clone https://github.com/Ringmast4r/PathFinder.git
cd PathFinder
go build -ldflags="-s -w" -o pathfinder.exe main.go     # Windows
go build -ldflags="-s -w" -o pathfinder main.go         # Linux and macOS
```

On Windows, `build.bat` does this for all three systems in one go. On December 11, 2026 the file built for Windows, Linux and macOS (Intel and Apple chips) with Go 1.27.3. It was run on Windows 10 only, and that is where every picture on this page comes from.

<br>

## `> first_scan`

```bash
pathfinder.exe -fc 404
```

1. **Start it in the folder that holds `wordlist.txt`.** That is the list it reads.
2. **Press Enter, type the address, press Enter again.** The scan starts. If you leave out `https://`, PathFinder puts it in front.
3. **Watch.** F5 writes the report. Q closes PathFinder and prints a summary of what answered.

`-fc 404` hides the answers that say "not found". Without it, every path that was asked for is listed, and nearly all of them are misses.

<br>

## `> keys`

| Key | What it does |
|:--|:--|
| `Enter` | Opens the address box. With an address in it, starts the scan |
| `Ctrl+V` | Pastes into the address box |
| `Ctrl+A`, `Ctrl+U` | Empty the address box |
| `Delete` | Stops the scan that is running |
| `Up`, `Down` | Scroll the finds |
| `1` to `0` | The ten themes: Skittles, Blood, Matrix, Cyber, White, Dark, Purple, Amber, Neon, Rainbow |
| `` ` `` | The next theme |
| `F1` or `?` | Help, on top of the dashboard |
| `F2` | Hides the box with this computer's network addresses, or shows it again |
| `F3` | The Skittles theme, with new colours every time |
| `F4` | The settings menu |
| `F5` | Writes the report |
| `F6` | A new maze |
| `Space` | Skips the start screen |
| `Q` | Closes PathFinder, unless you are typing in the address box. `Esc` and `Ctrl+C` close it too, or close the help or the menu if one is open |

<br>

## `> options`

All of them go on the command line when you start it.

| Option | Without it | What it does |
|:--|:--|:--|
| `-fc 404,500` | nothing hidden | Hides answers with these status codes |
| `-mc 200,301,403` | everything kept | Keeps only answers with these status codes |
| `-fs 1532` | nothing hidden | Hides answers of exactly this many bytes |
| `-x php,html` | the list as it is | Asks for every path once more with each of these endings |
| `-r` | off | Goes into the folders it finds |
| `-depth 3` | 3 | How far down `-r` goes |
| `-concurrency 50` | 50 | How many requests are out at once |
| `-rate 100` | no limit | At most this many requests a second. A high limit is not kept exactly: `-rate 2500` gave about 1,700 a second here |
| `-delay 200` | none | Waits this many milliseconds before each request |
| `-timeout 10` | 10 | Seconds before a request is given up |
| `-X HEAD` | `GET` | The HTTP method |
| `-H "Name:Value"` | none | One header to send along |
| `-cookie "a=1; b=2"` | none | A cookie to send along |
| `-o found.json -of json` | nothing written | When you close PathFinder, writes what answered to this file. `-of csv` for CSV |
| `-theme blood` | `matrix` | The theme to start in: `matrix`, `rainbow`, `cyber`, `blood`, `skittles`, `dark`, `purple` or `amber` |
| `-target https://example.com` | none | Puts this address on the dashboard. The scan still starts from the address box |

Three examples, each started in the folder with the list:

```bash
# a careful look at a site that is in use: ten at a time, fifty a second
pathfinder.exe -fc 404 -concurrency 10 -rate 50

# only what is there or closed, with the usual file endings, into a file
pathfinder.exe -mc 200,301,302,401,403 -x php,html,txt -o found.json -of json

# with a sign-in, two folders down
pathfinder.exe -fc 404 -cookie "session=abc123" -r -depth 2
```

<br>

## `> what_counts_as_what`

| On the screen | When |
|:--|:--|
| `HIT` | The path answered 200, at once or at the end of its redirects |
| `REDIRECT` | It was sent on, and the last answer was not 200 |
| `PROTECTED` | 401 or 403: something is there, and it wants a sign-in |
| `ERROR` | 500 or above |
| `FAIL` | Any other answer. With no filter that is mostly 404, which is why `-fc 404` is worth typing |

- **Redirects.** PathFinder does not let the HTTP client follow them. It follows each one itself, up to ten in a row, and keeps every step. The list shows the path and the address it ended at. The report gives the number of hops, and the whole chain where a path did not end in a hit.
- **Catch-all pages.** Before a scan it asks for three paths that cannot exist. If all three come back 200 with the same page, every later 200 with that page is left out. In the picture above, the stand-in answered 200 with one page to every path it does not have, which is nearly all of the 23,318, and PathFinder counted the same 155 hits as on the honest one.
- **The same page twice.** It keeps an MD5 of every answer's body. The catch-all check works on it, and the report prints it, so two paths that return one page are easy to spot.
- **Going deeper.** With `-r`, a path with no file ending that answers 200, 301, 302 or 403 is taken for a folder, and the whole list is asked again below it. In the picture above a list of 311 words became 13,684 paths that way.
- **The counts.** "HITS" is every 200, also the ones behind a redirect. "Redirects" is every path that was sent on, also those that ended in a hit. "Errors" is requests that got no answer at all.

<br>

## `> the_wordlist`

`wordlist.txt` has 23,318 paths, one a line: admin panels, APIs, sign-in pages, databases, backups, settings files, version control, cloud and CMS paths, a large block of government and public-data paths in Spanish and other languages, and, by the list's own headings, paths from [SecLists](https://github.com/danielmiessler/SecLists)' `common.txt` and `raft-large-directories`. 21,552 of the paths are different ones; the rest are in the list more than once, and PathFinder asks for those again.

To use another list, save it as `wordlist.txt` in the folder you start PathFinder in. Lines that start with `#` and empty lines are skipped, so the SecLists files work as they are.

<br>

## `> the_report`

F5 writes `PathFinder_Report_<date>_<time>.txt` into the folder PathFinder was started in. After the scan in the film it had 1,791 lines:

| Part | What is in it |
|:--|:--|
| Scan metadata | The address, when the scan began, method, requests at once, timeout, rate limit |
| Executive summary | Requests made, average speed, and the counts: hits, hits behind a redirect, redirects, closed doors, errors |
| Direct 200s | Every path that answered 200 at once: address, size, the start of its hash, how long it took, when it was found |
| Hits via redirect | Every path that answered 200 after being sent on: where it ended and in how many hops |
| Redirects | Every path that was sent on and did not end in 200, with each step of the chain |
| Protected and error responses | Every 401, 403 and 500 |
| Recommendations | The same four paragraphs every time: what to look at next |

The report of that scan is in the repository as it was written: [`tools/readme/run-film-report.txt`](tools/readme/run-film-report.txt). Its 155 hits are 51 different paths, because the list asks for some names several times.

With `-o` and `-of json` or `-of csv`, closing PathFinder also writes every hit, redirect, 401, 403 and 500 to a file. The JSON carries all the fields: the path, the address asked for and the one it ended at, the status, the redirect chain, the size, the hash, the time taken and the time found. The CSV has nine columns: `Path`, `URL`, `Status`, `Final URL`, `Redirects`, `Length`, `Hash`, `Direct200`, `Time(ms)`.

<br>

## `> architecture`

```mermaid
%%{init: {"theme": "dark", "themeVariables": {"primaryColor": "#10160a", "primaryBorderColor": "#89a638", "lineColor": "#89a638", "clusterBkg": "#0b0f07", "clusterBorder": "#3d4a1f"}}}%%
flowchart LR
    W["wordlist.txt<br/>one path a line"] --> S
    K["keyboard<br/>the address, the keys"] --> T
    subgraph P["pathfinder: one Go program"]
        T["the screen (tcell)<br/>drawn every 50 ms"]
        S["the scanner<br/>50 requests at once"]
        T -- "address, start, stop" --> S
        S -- "counts and the last 100 finds" --> T
    end
    S == "GET /path, then each redirect in turn" ==> X["the site you are allowed to test"]
    X -- "status and body" --> S
    T -- "F5" --> R["PathFinder_Report_*.txt"]
    S -- "on closing, with -o" --> J["JSON or CSV"]
```

1. `main()` reads the options, makes one scanner and one screen, and waits. Nothing is sent until an address is entered.
2. On Enter the screen hands the address to the scanner, which reads `wordlist.txt` and first asks for three made-up paths, to learn what this site says to a path that does not exist.
3. Every path of the list gets its own goroutine. A channel with 50 places lets 50 of them work at a time. All share one HTTP client that keeps its connections open.
4. A worker asks for its path. A 3xx answer with a `Location` is followed by hand, up to ten times, and each step is noted. The body is read and hashed. The answer is then dropped (catch-all page, or filtered out by `-mc`, `-fc`, `-fs`) or counted and put on the list of finds.
5. With `-r`, a find that looks like a folder is put in a queue, and a second goroutine adds the whole list below it to the work.
6. The screen is drawn again every 50 milliseconds from the counters, which are changed atomically, and from the last 100 finds. The maze takes a step with every draw, at the pace of the scan.
7. Nothing is stored unless you ask: F5 writes the report, `-o` writes JSON or CSV on closing. There is no database, no account and no server of its own.

<br>

## `> tech_stack --full`

| Layer | What | Version here | What it does |
|:--|:--|:--|:--|
| Language | [Go](https://go.dev/) | `go.mod` asks for 1.25.1; built here with 1.27.3 | The whole program is [`main.go`](main.go), 3,710 lines, one package |
| Screen and keys | [tcell](https://github.com/gdamore/tcell) | 2.9.0 | Draws the cells of the terminal and reads the keyboard. The boxes, the maze, the menu and the help are drawn on it by hand |
| Brought in by tcell | go-colorful, go-runewidth, uniseg, gdamore/encoding, golang.org/x/sys, x/term, x/text | 1.2.0, 0.0.16, 0.4.3, 1.0.1, 0.35.0, 0.34.0, 0.28.0 | Colours, character widths and terminal handling. PathFinder does not call them itself |
| HTTP | `net/http`, `crypto/tls` | Go's standard library | One client for all workers, with as many idle connections kept as there are workers. Redirects are not followed by the client. Certificates are not checked |
| Fingerprints | `crypto/md5` | standard library | One hash for the body of each answer |
| Working at once | goroutines, a channel as a counter, `sync/atomic` | standard library | One goroutine for each path, 50 at work, counters the screen can read at any time |
| Clipboard | `powershell Get-Clipboard`, `pbpaste`, `xclip` | what the system has | Ctrl+V asks the system for the clipboard |
| Storage | none | | It reads `wordlist.txt` and writes the report and the export into the folder it was started in |
| Backend, database, sign-in, hosting | none | | It is a program you run. It talks to nothing but the address you type |
| Pictures | [three.js](https://threejs.org/) r180, [xterm.js](https://xtermjs.org/) 6.0.0, [Playwright](https://playwright.dev/python/) 1.60, Pillow 13, NumPy 2.4, pywinpty 3.1 | Python 3.13 | [`tools/readme/`](tools/readme): the moving picture, the tiles and the film, drawn offline from files in this repository |

**Where things are in `main.go`**

| Lines | What |
|:--|:--|
| [59](main.go#L59) | The ten themes |
| [317](main.go#L317) | The turning globe of the view that the help does not mention |
| [599](main.go#L599) | The screen: boxes, text, the maze and its search |
| [1059](main.go#L1059) | The start screen, in several sizes for narrow and wide terminals |
| [1358](main.go#L1358) | The dashboard |
| [1742](main.go#L1742) | The report |
| [1982](main.go#L1982) | The settings menu and the help |
| [2276](main.go#L2276) | The keys |
| [2746](main.go#L2746) | The scanner: redirects, the catch-all check, filters, folders |
| [3588](main.go#L3588) | The options, and what happens on closing |

**Other files**

| File | What is in it |
|:--|:--|
| [`wordlist.txt`](wordlist.txt) | The list of paths |
| [`build.bat`](build.bat) | Builds the Windows, Linux and macOS programs on Windows |
| [`SCAN.bat`](SCAN.bat), [`START_PATHFINDER.bat`](START_PATHFINDER.bat) | Start PathFinder on Windows with a target and options filled in. The keys they print are from an earlier version: the table above is the one to go by |
| [`tools/readme/standin/main.go`](tools/readme/standin/main.go) | The made-up site of the pictures: 98 paths with pages, redirects, closed doors and errors |
| [`tools/readme/record_run.py`](tools/readme/record_run.py) | Runs PathFinder against the stand-in, presses the keys and writes down what was on the screen |

**How it is built and checked.** `go build` makes one program with nothing beside it. `go.mod` and `go.sum` name the modules. There are no automated tests in the repository. What this page says PathFinder does was checked on December 11, 2026 by running it against the stand-in: the three scans in the pictures, and one short scan each for `-rate`, `-x`, `-wordlist`, `-o` with JSON, with CSV and with neither, `-target`, and a rate limit set in the menu. The pictures are made with `record_run.py`, then `capture_demo.py`, `capture_tiles.py` and `render_hero.py` in [`tools/readme/`](tools/readme).

<br>

## `> good_to_know`

- **Only where you may.** Asking a server for thousands of paths it never offered is, without permission, against the law in many places and against most terms of use. Scan what you own, or what you have written leave to test, and stop when you are asked to.
- **It is not quiet.** Fifty requests at once with no limit is the default, and every request says `User-Agent: PathFinder/1.0 (Security Research)`. On a site that people are using, start with `-concurrency 10 -rate 50`.
- **It does not check certificates,** so it also scans sites with a certificate of their own making. Do not take a finding as proof of who answered.
- **It follows a redirect wherever it leads,** also to another site. The list and the report show the address each path ended at.
- **The speeds on this page are not the internet's.** With no limit, PathFinder asked the stand-in for all 23,318 paths in one to four seconds, between 6,800 and 21,800 requests a second by its own count, depending on how busy the PC was. That is two programs talking inside one computer. A real site answers more slowly, and a careful scan is slower on purpose.
- **Where we did not look.** It was run on Windows 10 only. The Linux and macOS programs build, and were not run for this page. Nothing was scanned over the internet for this page. Of the options, `-fc`, `-rate`, `-x`, `-r`, `-depth`, `-o` and `-target` were tried; what the others do was read in the code.
- **Rough edges, as of December 11, 2026.**
  - The title bar and the report say v1.0.1. The number inside the program was not raised with the 1.1.0 commit.
  - `-wordlist` is accepted and not read: the list is always `wordlist.txt` in the folder you start in. `-verbose` is accepted and changes nothing.
  - `-o` writes a file only together with `-of json` or `-of csv`.
  - The settings menu also shows a rate limit and a time limit. A rate limit of 100 set there did not slow a scan when we tried it, and the time limit is wired the same way. Set both when you start, with `-rate` and `-timeout`.
  - "Scan Duration" in the report runs to the moment F5 is pressed, not to the end of the scan.
  - The White and Neon themes have a key and no name for `-theme`.
- **One view is not in the help.** Finding it is left to you.
- **Licences.** The code is under the [MIT licence](LICENSE). The pictures are not: see [`docs/media/LICENSE.txt`](docs/media/LICENSE.txt). Part of the wordlist comes from SecLists, which is under the MIT licence as well.

<br>

## `> not_yet`

What the author has planned, most wanted first: sending the requests through a proxy such as Burp Suite or ZAP, filtering on what is in a page, stopping a scan and going on with it later, more ways to sign in. After that: following the links in the pages it finds, several targets in one run, naming the software a site runs on, a different `User-Agent` for each request.

<br>

## `> credits`

By [Ringmast4r](https://github.com/Ringmast4r). It learned from [gobuster](https://github.com/OJ/gobuster) (OJ Reeves), [ffuf](https://github.com/ffuf/ffuf) (Joona Hoikkala) and [feroxbuster](https://github.com/epi052/feroxbuster) (epi052). The globe view was inspired by [SecKC-MHN-Globe](https://github.com/n0xa/SecKC-MHN-Globe). The lists of [SecLists](https://github.com/danielmiessler/SecLists) (Daniel Miessler) work with it as they are.

<br>

## `> related_projects`

| | |
|:--|:--|
| [**FRANKENSTEIN**](https://github.com/Ringmast4r/FRANKENSTEIN) | Checks whether sites are up at all: DNS and HTTP in one pass, with a look at each certificate. The step before a path scan |

<p align="center"><img src="docs/media/foot.webp" width="100%" alt="PathFinder · Ringmast4r · scan only what you may, read the report"></p>
