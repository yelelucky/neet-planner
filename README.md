# 📅 NEET 2027 Planner

Installable study planner (PWA) for NEET 2027: daily lectures, weekly and monthly targets, tests, revisions, mistake log, focus timer and doubts.
Works offline. Data is kept on the device and, when signed in, synced to your own account.

<p align="center"><img src="docs/screenshot-phone.jpg" width="300" alt="NEET Planner Today screen on a phone"></p>

🌐 **[Open the planner](https://yelelucky.github.io/neet-planner/)**

## 🚀 How to use it

1. 🌐 Open the link above in Chrome on your phone or computer.
2. 📲 Install it: tap **⋮ → Add to Home screen** (phone) or the **Install** icon in the address bar (computer). It then opens like an app and works with no internet.
3. 📆 Open **Plan** to set your lectures and targets, then use **Today** each day and tick off what you finish.
4. ⏱️ Use **Focus** for timed study and **Tests** to record and analyse test results.

## 🛠️ For developers

Data is kept on the device (IndexedDB) and, when signed in, synced to Supabase (table `planner_docs`, row-level security). `config.js` holds only Supabase's public publishable key.

## Files
- `index.html`, `app.css` — page frame and the dark-glass design system
- `app.js` — planner logic and planner screens
- `features.js` — side menu / bottom bar, focus timer + study log, spaced revision, test analysis, doubts, weekly review, milestones, long-list drawing
- `icons.js` — the custom icon set · `sound.js` — sounds made in the browser
- `storage.js` — device storage (IndexedDB) and cloud sync
- `shared-data.js` — Yakeen NEET 2027 test list + NCERT chapter list (load offline)
- `config.js` — Supabase project URL + publishable key
- `sw.js`, `manifest.webmanifest`, `icons/` — install + offline support
- `_orig/` — style sources; `node tests/build-css.js` rebuilds `app.css`

## Tests (run from this folder with `python -m http.server 5173` running)
- `node tests/week-rule.test.js` — month-plan week rule (4+ days)
- `node tests/run-perf-headless.js 4` — speed test with 50,000+ fake records (in its own empty browser profile) at phone-like speed
- `node tests/make-icons.js` — redraw PNG icons from the SVGs

When you change any app file, bump `VERSION` in `sw.js` so installed copies update.

Built with AI assistance by [Jitendra Yele](https://github.com/yelelucky).

## 📜 Licence

[MIT](LICENSE)
