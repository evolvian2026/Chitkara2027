# Hitbullseye × Chitkara University: technical training, January–May 2027

Plans, guides and the **Training Hub** web app for the CSE 4th, CSE AIML 4th and CSE 6th semester technical training program.

**Training Hub:** https://evolvian2026.github.io/Chitkara2027/

## Training Hub

A single place for trainers, operations managers and Training and Placement Officers (TPOs):

| Area | What it holds |
|---|---|
| Home | This week across programs, announcements, role views for trainers, operations and TPOs |
| Semester schedule | 16 weeks by program with dates, checks and capstone milestones; calendar (.ics) export |
| Programs and courses | Weekly plans, every daily lecture with coverage, practice and stretch tasks |
| Capstones and certifications | 175 capstone projects; AWS Solutions Architect – Associate and RHCSA tracks |
| Coordination desk | Schedule changes, substitutions, lab issues, placement drives, content changes and escalations as GitHub issues, with a live board |
| Delivery tracker | Trainers tick off lectures and submit a prefilled weekly report |
| Team and processes | Contacts, RACI, service levels and meeting rhythm |
| Documents | All PDFs and workbooks |

### How it works

- `docs/` is the site, published by GitHub Pages through `.github/workflows/pages.yml`.
- `docs/data/plan.js` is generated from the plan data in `src/` by `node src/build-site.js`, so the site matches the PDFs and workbooks. The workflow regenerates it on every publish.
- `docs/data/hub.json` holds announcements, the semester start date, holidays and events, contacts, RACI, service levels and meeting rhythm. Operations edits it on GitHub; the site updates after the workflow runs (about a minute).
- Requests and weekly reports are GitHub issues created from the forms in `.github/ISSUE_TEMPLATE/`. The workflow saves a snapshot of the issues to the site every 15 minutes and whenever an issue changes, so visitors do not hit GitHub's API limits.
- The delivery tracker stores ticks in each trainer's browser; trainers can export and import a backup.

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
| `build-cert-guide.js` | AWS Solutions Architect – Associate guide PDF |
| `build-rhcsa-guide.js` | RHCSA guide PDF |
| `build-capstone-catalogue.js` | Capstone project catalogue PDF |
| `build_capstone_tracker_xlsx.py` | Capstone allocation tracker workbook |
| `build-site.js` | Training Hub plan data |
| `snapshot-issues.js` | Issue snapshot for the Training Hub (run by the workflow) |
