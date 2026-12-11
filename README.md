# loading-sim

**English** | [繁體中文](README.zh-TW.md)

Full-screen fake loading screens that never finish. 28 scenes, from Windows Update and a blue screen to `npm install`, model training, Terraform, CI/CD pipelines, mail sync and Disk Cleanup. Progress moves the way real progress does: bursts, stalls, a remaining time that grows, a long wait at 99%. Then the next stage starts.

Plain HTML, CSS and JavaScript. No install, no build, no network access.

![Scene menu](docs/menu-en.png)

## Quick start

| How | What to do | Notes |
|---|---|---|
| Any browser | Open `index.html` and click a card | Goes full screen when a scene starts. The browser shows its "Press Esc to exit full screen" hint for about 3 seconds |
| Edge kiosk (Windows) | Run `start.bat`, or `start.bat <scene> [speed] [en\|zh]` | No address bar and no Esc hint. Alt+F4 closes it |

```
start.bat                  scene menu
start.bat winupdate        Windows Update straight away
start.bat npm slow en      npm install, slow, in English
```

`start.bat` opens a separate Edge window with its own profile folder (`%LOCALAPPDATA%\loading-sim-edge`), so it works even when Edge is already open. To put it on the desktop, right-click `start.bat`, create a shortcut and add a scene ID after the target.

On macOS or Linux, open `index.html` directly, or start Chrome with `--kiosk "file:///path/to/index.html#winupdate"`.

## Language

English and Traditional Chinese. The language follows the browser; change it in the scene menu, or add `lang=en` / `lang=zh` to the address (`index.html#bsod&lang=en`, `index.html?lang=zh`). The scenes switch too: the fake Windows screens show the real English or Chinese wording.

## Keyboard shortcuts

| Key | Action |
|---|---|
| F | Toggle full screen |
| Esc | Exit full screen; in kiosk mode, back to the scene menu |
| Q | Back to the scene menu |
| N, → | Next scene |
| P, ← | Previous scene |
| R | Random scene |
| Space | Pause or resume (the screen freezes, like a hang) |
| B | Boss key: jump to a chosen scene in full screen (Windows Update by default, configurable in the menu) |
| ? | Show the shortcuts for 3 seconds |
| Alt+F4 | Close the kiosk window |

Nothing else is ever shown on screen, and the mouse pointer hides after 2 seconds without movement.

## Scenes

<!-- scenes:start -->
| Category | ID | Scene |
|---|---|---|
| Operating system | `winupdate` | Windows Update: Blue spinner, "Working on updates" and "Don't turn off your PC"; restarts at 100% and starts over |
| | `winprep` | Getting Windows ready: Black spinner "Getting Windows ready", then slowly shifting colors as messages fade in and out |
| | `bios` | BIOS POST: Gray-on-black power-on self-test: memory count, drive detection, a network boot that never answers, then reboot |
| | `chkdsk` | Disk check: Boot-time disk check through stages 1 to 3 with file record counts, then on to the next drive |
| | `linuxboot` | Linux boot: Kernel messages and systemd [  OK  ] lines scroll by, now and then stuck on A start job is running |
| | `bsod` | Blue screen: Sad face collecting error info, stuck at 0% for ages; then Automatic Repair, a disk scan, and another crash |
| | `gpo` | Sign-in policies: Work PC sign-in: Welcome, wait for the Group Policy Client, policies one by one, then sign out and repeat |
| | `sfc` | System File Checker: sfc and DISM in an admin Command Prompt: verification creeps up, DISM sticks at 62.3%, then it scans again |
| Developer tools | `npm` | npm install: Installs packages in a terminal: progress bar, deprecated warnings, postinstall, then the next project |
| | `pip` | pip install: Python packages download one by one with colored bars, speed and eta; big wheels crawl |
| | `docker` | docker pull: Image layers download and extract in parallel; when one image is done, the next pull starts |
| | `ide` | IDE build: Dark IDE: code, Solution Explorer, build log scrolling in the Output pane, build progress in the status bar |
| | `dbmigrate` | DB migration: Database migrations run version by version: index builds and batched backfills with row counts and timings |
| | `train` | Model training: tmux split: tqdm bars and slowly falling loss on the left, utilization of 4 GPUs on the right; then the next config |
| | `git` | git clone: Clones large repositories: Receiving objects, Resolving deltas, LFS and submodules, one after another |
| | `terraform` | Terraform apply: Infrastructure rollout: refresh state, show the plan, type yes, then endless Still creating..., next environment |
| Business systems & web | `dashboard` | Admin dashboard: Shimmering skeletons under a thin top progress bar; panels load, refresh, and sometimes retry |
| | `erp` | ERP data load: Gray legacy ERP with a "Loading data, please wait..." dialog; query, export, repeat |
| | `bi` | BI report: Every chart spins while a big row counter climbs; timed-out queries retry automatically |
| | `sso` | SSO sign-in redirect: Single sign-on page: verify identity, check the device, redirect; then the session expires and it starts over |
| | `mail` | Mail sync: Mail client syncing folders: status bar counts item by item, new mail trickles in, reading pane keeps downloading |
| | `cicd` | CI/CD pipeline: Dark pipeline page: build, test, scan and deploy stages run in turn, the job log scrolls live, failed e2e jobs retry |
| Desktop apps | `filecopy` | File copy: Copy dialog: speed graph, jumpy time remaining, items left, then the next batch |
| | `installer` | Setup wizard: Classic installer: grayed-out buttons, components one by one, bar resets for each |
| | `antivirus` | Antivirus full scan: Full security scan: progress ring, file paths racing by, files scanned, 0 threats |
| | `office` | Office-style startup: Spreadsheet splash, then a big download from a shared site, formulas, data refresh |
| | `render` | Video export: Video export: slow playhead, preview flipping slides, frame count and time left jumping |
| | `cleanmgr` | Disk Cleanup: Classic Disk Cleanup: stuck on Windows Update Cleanup, then cleans and rescans system files |
<!-- scenes:end -->

![Some of the scenes](docs/scenes-en.png)

## Speed

Pick it in the top-right corner of the scene menu, pass it to `start.bat`, or add `speed=` to the address (`index.html#npm&speed=slow`).

| Speed | One round takes about |
|---|---|
| `slow` | 60 to 90 minutes |
| `mid` | 20 to 30 minutes (default) |
| `fast` | 5 minutes |

Progress is never linear. It jumps, stalls at random, makes the remaining time longer, hangs at 99% for a while, then moves on to the next stage. If the tab goes to the background or the screen locks, progress picks up from the real elapsed time when you come back.

## What it doesn't do

- It doesn't keep the screen awake or block the lock screen. Your screen lock policy still applies.
- It doesn't touch the network, load web fonts or images, or change anything on your computer. It only draws a web page.

## Adding a scene

Add a file to `js/scenes/` and a `<script>` line to `index.html` (load order = menu order and N/P order):

```js
LS.scene({
  id: 'myscene', cat: 'app',          // cat: os, dev, ent or app
  name: LS.t('中文名稱', 'My scene'),
  title: LS.t('視窗標題', 'Window title'),
  desc: LS.t('卡片上的一句說明', 'One line for the menu card'),
  mount(el, eng) {
    const p = eng.track([600, 900]);  // fake progress over 600 to 900 seconds
    eng.run(function* () {
      while (!p.done) { el.textContent = `${Math.floor(p.v * 100)}%`; yield 500; }
    });
  },
});
```

Write every visible text as `LS.t(zh, en)`. Prefix CSS class names with the scene ID: styles from `LS.css()` are global and stay loaded after you switch scenes.

| File | Contents |
|---|---|
| `index.html` | Scene menu and stage |
| `start.bat` | Edge kiosk launcher |
| `css/base.css` | Shared styles, scene menu, terminal and spinner styles |
| `js/engine.js` | Language, fake progress engine, seeded random, log view, typing effect, fake desktop |
| `js/fakedata.js` | Fake data: file paths, package names, tables, host names |
| `js/app.js` | Routing, shortcuts, full screen, pointer hiding, auto rotate |
| `js/scenes/*.js` | One file per scene |

## Similar projects

- [genact](https://github.com/svenstaro/genact): a nonsense activity generator for the terminal, with a web version. Terminal output only.
- [rust-stakeholder](https://github.com/giacomo-b/rust-stakeholder): impressive-looking terminal output for when someone walks by.
- [fake-screen](https://github.com/ShizukuIchi/fake-screen): fake update and crash screens in the browser.
- [Fake-Windows-Update-Screen](https://github.com/Z2r-YT/Fake-Windows-Update-Screen): a single fake Windows Update screen.

loading-sim mixes desktop UI (dialogs, web apps, IDE, mail, video editor) with terminals, keeps every scene running forever with uneven pacing, and adds a boss key, a kiosk launcher without the Esc hint, and a menu of live thumbnails.

## Disclaimer

Made for fun. The screens are look-alikes drawn with CSS: no logos, no product code, no real data. Product names such as Windows, Office, Edge, Outlook and Terraform belong to their owners; this project isn't affiliated with or endorsed by them. Don't use it to mislead people into thinking their computer is broken.

## License

[MIT](LICENSE)
