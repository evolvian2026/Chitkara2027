"""Builds the Tier 3 detailed session plan workbook: one sheet per course, every 2-hour session with its handout
reference, a status dropdown for trainers, a dashboard that counts progress, and a sheet listing every change made
to the university handouts. Reads src/tier3/plan-data.js through Node, so the PDFs and the workbook never drift apart.
Usage: python3 src/tier3/build_daily_plan_xlsx.py [output.xlsx]
"""
import datetime
import json
import subprocess
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.properties import PageSetupProperties

ROOT = Path(__file__).resolve().parent.parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "Chitkara detailed daily lecture plan Jan-May 2027 (Tier 3).xlsx"

DATA = json.loads(subprocess.check_output(
    ["node", "-e", "const d=require('./src/tier3/plan-data');console.log(JSON.stringify({courses:d.ALL.map(c=>({"
     "id:c.id,name:c.name,short:c.short,programs:c.programs,handouts:c.handouts,perWeek:c.perWeek,weekTitles:c.weekTitles,"
     "checks:c.checks,sessions:c.sessions,changes:c.changes})),programs:d.programs.map(p=>({name:p.name,hours:p.hours,"
     "courses:p.courses.map(c=>c.id)}))}))"],
    cwd=ROOT))
COURSES = DATA["courses"]

FONT = "Arial"
ACCENT = "B45309"
f_title = Font(name=FONT, size=15, bold=True, color="1C2430")
f_sub = Font(name=FONT, size=10, color="5B6675")
f_head = Font(name=FONT, size=9.5, bold=True, color="FFFFFF")
f_body = Font(name=FONT, size=9.5, color="1C2430")
f_bold = Font(name=FONT, size=9.5, bold=True, color="1C2430")
f_num = Font(name=FONT, size=9.5, bold=True, color=ACCENT)
f_ref = Font(name=FONT, size=9, color="7A5A1E")
f_input = Font(name=FONT, size=9.5, color="0000FF")
fill_head = PatternFill("solid", fgColor=ACCENT)
fill_week = PatternFill("solid", fgColor="FBF4E8")
fill_input = PatternFill("solid", fgColor="FFF9DB")
thin = Side(style="thin", color="D5DBE3")
border = Border(bottom=thin)
wrap = Alignment(wrap_text=True, vertical="top")
center = Alignment(horizontal="center", vertical="top", wrap_text=True)

START = datetime.date(2027, 1, 18)
STATUSES = ["Not started", "Done", "Partly done", "Rescheduled"]


def week_dates(w):
    a = START + datetime.timedelta(days=7 * (w - 1))
    b = a + datetime.timedelta(days=5)
    return f"{a.day} {a:%b}–{b.day} {b:%b}"


def header(ws, row, cols):
    for i, (name, width) in enumerate(cols, 1):
        c = ws.cell(row=row, column=i, value=name)
        c.font, c.fill, c.alignment = f_head, fill_head, center
        ws.column_dimensions[get_column_letter(i)].width = width


def setup_print(ws, landscape=True):
    ws.page_setup.orientation = "landscape" if landscape else "portrait"
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.print_options.horizontalCentered = True
    ws.page_margins.left = ws.page_margins.right = 0.4


wb = Workbook()

# ---------------- Read me ----------------
rm = wb.active
rm.title = "Read me"
rm["A1"] = "Detailed session plan (Tier 3), January–May 2027"
rm["A1"].font = f_title
rm["A2"] = "Hitbullseye × Chitkara University · built from the university’s course handouts · every session is 2 hours"
rm["A2"].font = f_sub
lines = [
    ("What this is", "One sheet per course with every 2-hour session in order: topic, coverage, lab practice, the handout lecture and lab it comes from, and the week’s checkpoint."),
    ("What to fill in", "Only the yellow cells, in blue text: Status (dropdown), Date delivered, Trainer and Notes. Everything else comes from the plan."),
    ("Example", "Status: Done · Date delivered: 19-Jan-2027 · Trainer: (trainer’s name) · Notes: Lab 1 extended by 20 minutes; Ubuntu VM issues fixed."),
    ("Dashboard", "Counts sessions by status for each course and works out the share delivered. It updates as Status cells change."),
    ("Handout refs", "“T12” is theory lecture 12 of the handout; “Lab 11–12” is the handout’s lab block. M1/M2 mark Data Structures Modules 1 and 2."),
    ("Changes", "The Changes sheet lists every reorder and expansion made to the handouts, and why. Reorders stay inside one sessional-test window."),
    ("Programs", "; ".join(f"{p['name']}: {', '.join(next(c['name'] for c in COURSES if c['id'] == i) for i in p['courses'])} ({p['hours']} h)" for p in DATA["programs"])),
]
for i, (k, v) in enumerate(lines, 4):
    rm.cell(row=i, column=1, value=k).font = f_bold
    c = rm.cell(row=i, column=2, value=v)
    c.font, c.alignment = f_body, wrap
    rm.row_dimensions[i].height = 30
rm.column_dimensions["A"].width = 16
rm.column_dimensions["B"].width = 120
for r in range(4, 4 + len(lines)):
    rm.cell(row=r, column=1).alignment = wrap

# ---------------- Course sheets ----------------
COLS = [("S#", 6), ("Week", 6), ("Dates", 13), ("Slot", 7), ("Topic", 30), ("Coverage", 58), ("Lab practice", 44),
        ("Handout ref", 18), ("Week checkpoint", 24), ("Status", 13), ("Date delivered", 13), ("Trainer", 16), ("Notes", 30)]
STATUS_COL = get_column_letter(10)
ranges = {}

for c in COURSES:
    ws = wb.create_sheet(c["short"].replace("/", "-")[:28])
    ws["A1"] = c["name"]
    ws["A1"].font = f_title
    ws["A2"] = f"{c['programs']} · {len(c['sessions'])} sessions · {2 * len(c['sessions'])} h · " + " | ".join(
        f"{h['title']}: {h['assess']}" for h in c["handouts"])
    ws["A2"].font = f_sub
    header(ws, 4, COLS)
    dv = DataValidation(type="list", formula1='"' + ",".join(STATUSES) + '"', allow_blank=True)
    ws.add_data_validation(dv)
    row, n = 5, 0
    for wi, count in enumerate(c["perWeek"]):
        w = wi + 1
        for j in range(count):
            t, cov, prac, ref = c["sessions"][n]
            n += 1
            check = c["checks"].get(str(w), "") if j == count - 1 else ""
            vals = [n, w, week_dates(w), f"W{w}·{j + 1}", t, cov, prac, ref, check, "Not started", None, None, None]
            for k, v in enumerate(vals, 1):
                cell = ws.cell(row=row, column=k, value=v)
                cell.font, cell.alignment, cell.border = f_body, wrap, border
                if w % 2 == 0 and k <= 9:
                    cell.fill = fill_week
            ws.cell(row=row, column=1).font = f_num
            ws.cell(row=row, column=5).font = f_bold
            ws.cell(row=row, column=8).font = f_ref
            for k in (1, 2, 4):
                ws.cell(row=row, column=k).alignment = center
            if check:
                ws.cell(row=row, column=9).font = Font(name=FONT, size=9.5, bold=True, color=ACCENT)
            for k in range(10, 14):
                cell = ws.cell(row=row, column=k)
                cell.font, cell.fill = f_input, fill_input
            ws.cell(row=row, column=11).number_format = "dd-mmm-yyyy"
            dv.add(f"{STATUS_COL}{row}")
            row += 1
    ranges[c["id"]] = (ws.title, 5, row - 1)
    ws.freeze_panes = "F5"
    ws.auto_filter.ref = f"A4:{get_column_letter(len(COLS))}{row - 1}"
    ws.print_title_rows = "4:4"
    setup_print(ws)

# ---------------- Dashboard ----------------
db = wb.create_sheet("Dashboard", 1)
db["A1"] = "Delivery dashboard (Tier 3)"
db["A1"].font = f_title
db["A2"] = "Counts update from the Status column of each course sheet."
db["A2"].font = f_sub
DCOLS = [("Course", 34), ("Sessions", 10), ("Hours", 9), ("Done", 9), ("Partly done", 11), ("Rescheduled", 12),
         ("Not started", 11), ("Delivered", 11)]
header(db, 4, DCOLS)
r = 5
for c in COURSES:
    title, a, b = ranges[c["id"]]
    rng = f"'{title}'!${STATUS_COL}${a}:${STATUS_COL}${b}"
    db.cell(row=r, column=1, value=c["name"]).font = f_bold
    db.cell(row=r, column=2, value=f"=COUNTA('{title}'!$A${a}:$A${b})")
    db.cell(row=r, column=3, value=f"=B{r}*2")
    for k, s in zip(range(4, 8), ["Done", "Partly done", "Rescheduled", "Not started"]):
        db.cell(row=r, column=k, value=f'=COUNTIF({rng},"{s}")')
    db.cell(row=r, column=8, value=f"=IFERROR((D{r}+0.5*E{r})/B{r},0)").number_format = "0%"
    for k in range(2, 9):
        db.cell(row=r, column=k).font = f_body
        db.cell(row=r, column=k).alignment = center
    r += 1
db.cell(row=r, column=1, value="All courses").font = f_bold
for k in range(2, 8):
    col = get_column_letter(k)
    db.cell(row=r, column=k, value=f"=SUM({col}5:{col}{r - 1})").font = f_bold
    db.cell(row=r, column=k).alignment = center
db.cell(row=r, column=8, value=f"=IFERROR((D{r}+0.5*E{r})/B{r},0)").number_format = "0%"
db.cell(row=r, column=8).font = f_bold
db.cell(row=r, column=8).alignment = center
db.cell(row=r + 2, column=1, value="Delivered counts a partly done session as half. Data Structures is one course shared by CSE 4th and CSE AIML 4th.").font = f_sub
setup_print(db)

# ---------------- Changes ----------------
ch = wb.create_sheet("Changes")
ch["A1"] = "Changes made to the university handouts"
ch["A1"].font = f_title
ch["A2"] = "The only changes are reordering topics that were out of order (inside one sessional-test window) and expanding subtopics."
ch["A2"].font = f_sub
header(ch, 4, [("Course", 30), ("Kind", 12), ("What changed and why", 120)])
r = 5
for c in COURSES:
    for x in c["changes"]:
        for k, v in enumerate([c["name"], x["kind"], x["text"]], 1):
            cell = ch.cell(row=r, column=k, value=v)
            cell.font, cell.alignment, cell.border = f_body, wrap, border
        ch.cell(row=r, column=2).font = Font(name=FONT, size=9.5, bold=True, color=ACCENT)
        r += 1
ch.freeze_panes = "A5"
setup_print(ch)

wb.save(OUT)
print("Wrote", OUT)
