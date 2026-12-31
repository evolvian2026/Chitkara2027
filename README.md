# Hitbullseye × Chitkara University: technical training, January–May 2027

Plans, guides and the **Training Hub** web app for the CSE 4th, CSE AIML 4th and CSE 6th semester technical training program.

There are three plan tiers on the same 16-week calendar. Tiers 1 and 2 share the same courses and hours:

- **Tier 1** (the original plan) suits students aiming at offers of ₹10 lakh CTC or more.
- **Tier 2** is an easier plan for mass-recruiter and service-company hiring (roughly ₹3.5–8 lakh CTC): easy-to-medium coding, pseudo-code and output questions, SQL and CS fundamentals, and guided projects. Every Tier 2 document has "(Tier 2)" in its file name, and Tier 2 uses LPI Linux Essentials 2.0 (010-200) in place of RHCSA.
- **Tier 3** is built from Chitkara's own course handouts: Data Structures Modules 1 and 2, Linux Administration and Machine Learning (CSE AIML) in the 4th semester; Advanced Data Structures, Full Stack Engineering and Advanced System Design in the 6th. It keeps each handout's topics, labs, contact hours and sessional-test windows; topics are reordered only where one came before something it depends on (inside one test window), and thin topics are expanded. Every 2-hour session carries its handout lecture and lab reference. Tier 3 has no AI Literacy module or Backend course. Every Tier 3 document has "(Tier 3)" in its file name, and the handout alignment report lists every change.

**Training Hub:** https://evolvian2026.github.io/Chitkara2027/

## Training Hub

A single place for trainers, operations managers and Training and Placement Officers (TPOs):

| Area | What it holds |
|---|---|
| Tier toggle | Tier 1 / Tier 2 / Tier 3 switch in the top bar; the choice is remembered, and `?tier=1`, `?tier=2` or `?tier=3` in a link opens a tier directly |
| Home | This week across programs, announcements, role views for trainers, operations and TPOs |
| Semester schedule | 16 weeks by program with dates, checks and capstone milestones; calendar (.ics) export |
| Programs and courses | Weekly plans, every daily lecture with coverage, practice and stretch tasks |
| Capstones and certifications | 175 capstone projects in Tiers 1 and 2, 120 in Tier 3; RHCSA track (Tier 1), Linux Essentials track (Tier 2) or the Machine Learning handout's Power BI (PL-300) exam (Tier 3) |
| Coordination desk | Schedule changes, substitutions, lab issues, placement drives, content changes and escalations as GitHub issues, with a live board |
| Delivery tracker | Trainers tick off lectures and submit a prefilled weekly report |
| Team and processes | Contacts, RACI, service levels and meeting rhythm |
| Documents | All PDFs and workbooks; in Tier 3 also the weekly slide decks (PowerPoint) |
| Weekly slides (Tier 3) | Each Tier 3 week with a deck shows a download button on the course's weekly plan and on its daily sessions filtered to that week |

### How it works

- `docs/` is the site, published by GitHub Pages through `.github/workflows/pages.yml`.
- `docs/data/plan.js` (Tier 1), `docs/data/plan-tier2.js` (Tier 2) and `docs/data/plan-tier3.js` (Tier 3) are generated from the plan data in `src/`, `src/tier2/` and `src/tier3/` by `node src/build-site.js`, so the site matches the PDFs and workbooks. The page loads only the chosen tier. The workflow regenerates all three on every publish.
- `docs/data/hub.json` holds announcements, the semester start date, holidays and events, contacts, RACI, service levels and meeting rhythm. Operations edits it on GitHub (an announcement with `"tier": 1`, `2` or `3`, or a list such as `[1, 2]`, shows only in those tiers); the site updates after the workflow runs (about a minute).
- Requests and weekly reports are GitHub issues created from the forms in `.github/ISSUE_TEMPLATE/`. The workflow saves a snapshot of the issues to the site every 15 minutes and whenever an issue changes, so visitors do not hit GitHub's API limits.
- The delivery tracker stores ticks in each trainer's browser, separately for each tier; trainers can export and import a backup.

The repository and the site are public. Do not put student personal data in issues or in `hub.json`.

### One-time setup

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Actions → Publish Training Hub → Run workflow** (or push any change).
3. Give operations managers and TPOs at least *Triage* access (Settings → Collaborators) so they can label, assign and close requests. Their announcements then show on the home page.
4. Everyone involved: **Watch → All activity** on the repository to get email for new requests and replies.

### Local preview

```bash
node src/build-site.js
```

```bash
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000/. Add `?today=2027-02-10` to the URL to preview the site on a given date.

## Other builders in `src/`

| Script | Output |
|---|---|
| `build-weekly-plan.js` | Weekly execution plan PDF |
| `build-daily-plan.js` | Daily lecture plan PDF |
| `build_daily_plan_xlsx.py` | Detailed daily lecture plan workbook |
| `build-rhcsa-guide.js` | RHCSA guide PDF |
| `build-capstone-catalogue.js` | Capstone project catalogue PDF |
| `build_capstone_tracker_xlsx.py` | Capstone allocation tracker workbook |
| `build-tier-comparison.js` | Tier 1 vs Tier 2 comparison PDF (reads both tiers' data) |
| `build-site.js` | Training Hub plan data |
| `snapshot-issues.js` | Issue snapshot for the Training Hub (run by the workflow) |

### Tier 2 builders in `src/tier2/`

Tier 2 data lives in `src/tier2/` (`weekly-plan-data.js`, `daily-plan-data.js`, `capstone-data.js`), with the same structure and course ids as Tier 1. Each script writes its output to the repository root with "(Tier 2)" in the name.

| Script | Output |
|---|---|
| `build-weekly-plan.js` | Weekly execution plan PDF (Tier 2) |
| `build-daily-plan.js` | Daily lecture plan PDF (Tier 2) |
| `build_daily_plan_xlsx.py` | Detailed daily lecture plan workbook (Tier 2) |
| `build-capstone-catalogue.js` | Capstone project catalogue PDF (Tier 2) |
| `build_capstone_tracker_xlsx.py` | Capstone allocation tracker workbook (Tier 2) |
| `build-linux-essentials-guide.js` | Linux Essentials certification guide PDF (Tier 2) |
| `build-placement-review.js` | Placement alignment review PDF (Tier 2) |

### Tier 3 builders in `src/tier3/`

Tier 3 starts from one file per course in `src/tier3/courses/` (`dsa4.js`, `linux4.js`, `ml4.js`, `advdsa6.js`, `mern6.js`, `asd6.js`). Each holds the handout facts, every 2-hour session as `[topic, coverage, practice, handout ref]`, sessions per week, weekly checkpoints and the list of changes made to the handout. `plan-data.js` checks the course files and derives the weekly and daily views; `capstone-data.js` holds 20 projects per course. Each script writes its output to the repository root with "(Tier 3)" in the name.

| Script | Output |
|---|---|
| `build-weekly-plan.js` | Weekly execution plan PDF (Tier 3) |
| `build-daily-plan.js` | Daily session plan PDF (Tier 3) |
| `build_daily_plan_xlsx.py` | Detailed session plan workbook (Tier 3) |
| `build-alignment-report.js` | Handout alignment report PDF (Tier 3) |
| `build-capstone-catalogue.js` | Capstone project catalogue PDF (Tier 3) |
| `build_capstone_tracker_xlsx.py` | Capstone allocation tracker workbook (Tier 3) |

### Tier 3 weekly slides in `src/tier3/slides/`

One PowerPoint deck per course per week, each of at least 30 slides, written for the Tier 3 sessions of that week. Weeks 1 and 2 are done for all six courses. Each deck's text lives in `content/<course>-w<week>.js` (for example `content/dsa4-w2.js`); `engine.js` lays out the slides, and `illustrations.js` draws the original illustrations. Every slide is checked as it is built: text that would not fit at its minimum size, overlapping shapes, anything outside the safe area and decks under 30 slides stop the build with an error.

```bash
export NODE_PATH=<folder with pptxgenjs, react-icons, react, react-dom, sharp and jszip>/node_modules
export PPTX_SKILL=<folder holding the pptx skill's scripts>
node src/tier3/slides/build-slides.js dsa4-w2 mern6-w2   # or no arguments for every deck
node src/build-site.js                                   # puts the new decks in the Training Hub
```

Decks are written to `Tier 3 slides/` and copied to `docs/files/slides/t3-<course>-w<week>.pptx`; `manifest.json` lists them for the web app.

