"""Builds the detailed daily lecture plan workbook (one sheet per course per program).

Reads the same lecture data as the PDF plans (daily-plan-data.js, weekly-plan-data.js) through Node,
so the PDF and the workbook never drift apart.
Usage: python3 src/build_daily_plan_xlsx.py [output.xlsx]
"""
import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.properties import PageSetupProperties

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "Chitkara detailed daily lecture plan Jan-May 2027.xlsx"

data = json.loads(subprocess.check_output(
    ["node", "-e", "const d=require('./src/daily-plan-data');const w=require('./src/weekly-plan-data');"
     "console.log(JSON.stringify({lectures:d.lectures,ai:d.aiLitSessions,stretch:d.stretch,"
     "weekly:[...w.courses4,...w.courses6]}))"],
    cwd=ROOT))
LECT = data["lectures"]
AI = data["ai"]
STRETCH = data["stretch"]
SHARED = {"dsa4", "backend4", "linux4"}
WEEKLY = {c["id"]: c for c in data["weekly"]}

FONT = "Arial"
NAVY = "0F5E8A"
f_title = Font(name=FONT, size=15, bold=True, color="1C2430")
f_sub = Font(name=FONT, size=10, color="5B6675")
f_head = Font(name=FONT, size=9.5, bold=True, color="FFFFFF")
f_body = Font(name=FONT, size=9.5, color="1C2430")
f_bold = Font(name=FONT, size=9.5, bold=True, color="1C2430")
f_lnum = Font(name=FONT, size=9.5, bold=True, color=NAVY)
f_assess = Font(name=FONT, size=9.5, bold=True, color="8A4B00")
f_input = Font(name=FONT, size=9.5, color="0000FF")
f_link = Font(name=FONT, size=9.5, color="0563C1", underline="single")
fill_head = PatternFill("solid", fgColor=NAVY)
fill_band = PatternFill("solid", fgColor="F3F6F9")
fill_input = PatternFill("solid", fgColor="FFF9DB")
fill_assess = PatternFill("solid", fgColor="FFF1E0")
thin = Side(style="thin", color="D5DBE3")
border = Border(bottom=thin)
wrap = Alignment(wrap_text=True, vertical="top")
center = Alignment(horizontal="center", vertical="top", wrap_text=True)

PHASES = {0: "Diagnose and set up", 1: "Core build", 2: "Consolidate"}
PHASES6 = {0: "Diagnose and set up", 1: "Core build", 2: "Interview sprint"}
phase_of = lambda w: 0 if w <= 2 else (1 if w <= 12 else 2)

COURSE_NAMES = {
    "dsa4": "Data Structures and Algorithms", "backend4": "Backend Engineering (Node.js and Express)",
    "linux4": "Linux", "ml4": "Machine Learning", "advdsa6": "Advanced DSA",
    "mern6": "Advanced Full Stack (MERN)", "cloud6": "Cloud Computing (AWS)",
}
PROGRAMS = [
    # program key, label, minutes per lecture, courses
    ("CSE4", "CSE 4th semester", 120, ["dsa4", "backend4", "linux4"]),
    ("AIML4", "CSE AIML 4th semester", 120, ["dsa4", "backend4", "linux4", "ml4"]),
    ("CSE6", "CSE 6th semester", 120, ["advdsa6", "mern6", "cloud6"]),
]
SHORT = {"dsa4": "DSA", "backend4": "Backend", "linux4": "Linux", "ml4": "ML", "advdsa6": "Adv DSA",
         "mern6": "MERN", "cloud6": "Cloud"}
DSA_IDS = {"dsa4", "advdsa6"}

# ---------- lecture classification and minute-by-minute session flow ----------
ASSESS_RE = re.compile(r"^(Diagnostic test|Diagnostic OA|Mid-semester|End-term|Mock OA \d$|Full mock OA|Services mock OA|"
                       r"Product mock OA|Full practice exam|Practice test|Mock practical|Amazon-style OA|Microsoft and Adobe-style OA)")
REVIEW_RE = re.compile(r"(Milestone|Integration session|Bug bash|Feature freeze|Peer code review|Architecture review|"
                       r"Review follow-up|Demo day|Demos and viva|Project demos|Demo rehearsal|Viva preparation|Demo prep)")


def classify(cid, topic):
    if topic.startswith("Contest"):
        return "Contest"
    if ASSESS_RE.match(topic):
        return "Test"
    if topic.startswith("Diagnostic;"):
        return "Diagnostic + teaching"
    if topic.startswith("Mock interviews"):
        return "Mock interviews"
    if topic.startswith("RHCSA mock practical"):
        return "Practical mock (RHCSA)"
    if topic.startswith("SAA mock exam"):
        return "Certification mock"
    if re.match(r"^Domain \d sprint", topic):
        return "Exam sprint"
    if topic in ("Mock OA 1 review", "Mock review", "Feedback review", "Score review and study plan", "Mock review and exam booking",
                 "Mock review and revision"):
        return "Test review"
    if REVIEW_RE.search(topic):
        return "Project review or demo"
    if topic.startswith(("Revision", "Weak-topic revision")):
        return "Revision"
    if cid == "cloud6":
        return "Concept + lab + exam drill"
    return "Teach + practice" if cid in DSA_IDS else "Concept + lab"


FLOWS = {
    "Teach + practice": {120: [("Recap and warm-up problem", 10), ("Concept and worked examples", 35), ("Guided problem solving", 40),
                               ("Independent practice", 25), ("Wrap-up and practice set", 10)]},
    "Concept + lab": {120: [("Recap", 10), ("Concept and live demo", 35), ("Hands-on lab", 60), ("Q&A and wrap-up", 15)]},
    "Concept + lab + exam drill": {120: [("Recap", 10), ("Concept and live demo", 35), ("Hands-on lab", 50),
                                         ("Exam-style scenario questions", 15), ("Wrap-up", 10)]},
    "Exam sprint": {120: [("Domain recap and traps", 30), ("Timed question set", 45), ("Answer review", 35), ("Error log", 10)]},
    "Practical mock (RHCSA)": {120: [("Briefing", 5), ("Timed tasks on a fresh VM", 100), ("Reboot check and scoring", 15)]},
    "Certification mock": {120: [("Briefing", 5), ("Timed mock: 50 questions at exam pace", 100), ("Scores by domain", 15)]},
    "Contest": {120: [("Briefing", 5), ("Timed contest (AI-free)", 60), ("Editorial", 45), ("Upsolve plan", 10)]},
    "Test": {120: [("Instructions", 10), ("Test (AI-free)", 90), ("Discussion", 20)]},
    "Diagnostic + teaching": {120: [("Diagnostic test (AI-free)", 60), ("Introductory topic", 50), ("Wrap-up", 10)]},
    "Test review": {120: [("Score walkthrough", 20), ("Error analysis", 60), ("Re-attempt", 30), ("Action plan", 10)]},
    "Project review or demo": {120: [("Set-up", 10), ("Team reviews or demos", 90), ("Feedback and next steps", 20)]},
    "Mock interviews": {120: [("Briefing", 10), ("Interviews in rotation", 95), ("Feedback", 15)]},
    "Revision": {120: [("Pattern recap", 30), ("Mixed drill", 75), ("Wrap-up", 15)]},
    "AI Literacy session": {120: [("Concept", 30), ("Live demo", 30), ("Hands-on with own project", 45), ("Debrief", 15)]},
    "AI Literacy assessed task": {120: [("Brief", 10), ("Build with AI help", 80), ("Viva", 30)]},
}
ASSESSMENT_TYPES = {"Practical mock (RHCSA)", "Certification mock", "Contest", "Test", "Diagnostic + teaching", "Mock interviews", "Project review or demo", "AI Literacy assessed task"}
for t, by_len in FLOWS.items():
    for mins, steps in by_len.items():
        assert sum(m for _, m in steps) == mins, (t, mins)


def flow_text(ltype, mins):
    """Session flow, one line per step with start and end minute."""
    steps = FLOWS[ltype][mins]
    out, t = [], 0
    for name, m in steps:
        out.append(f"{t}–{t + m}: {name}")
        t += m
    return "\n".join(out)


def joint_with(text):
    m = re.search(r"\(with (Linux|Backend|Cloud)\)", text)
    return m.group(1) if m else ""


# ---------- workbook ----------
wb = Workbook()
ov = wb.active
ov.title = "Overview"

COLS = [  # header, width, input?
    ("Lecture", 8, False), ("Week", 6, False), ("Slot", 7, False), ("Week starting", 11, False), ("Phase", 13, False),
    ("Week focus", 20, False), ("Lecture topic", 26, False), ("What is covered", 46, False), ("Lecture type", 15, False),
    ("Minutes", 8, False), ("Session flow (minutes)", 40, False), ("Practice or output", 26, False),
    ("Week checkpoint", 24, False), ("Assessment", 10, False), ("Joint with", 9, False), ("Notes", 22, False),
    ("Status", 12, True), ("Delivered on", 12, True), ("Trainer", 14, True), ("Remarks", 28, True),
]
EXTRA_COL = ("Stretch task (optional, both programs)", 30, False)


def cols_for(prog, cid):
    if cid in SHARED:
        i = [h for h, _, _ in COLS].index("Practice or output") + 1
        return COLS[:i] + [EXTRA_COL] + COLS[i:]
    return COLS


def ci(cols, name):
    """1-based column index of a header."""
    return [h for h, _, _ in cols].index(name) + 1


def cl(cols, name):
    return get_column_letter(ci(cols, name))


HDR_ROW, FIRST = 4, 5
START_CELL = "Overview!$C$6"


def setup_sheet(ws, title, subtitle, cols=COLS):
    ws["A1"] = title
    ws["A1"].font = f_title
    ws["A2"] = subtitle
    ws["A2"].font = f_sub
    for i, (h, w, is_in) in enumerate(cols, start=1):
        c = ws.cell(row=HDR_ROW, column=i, value=h)
        c.font = f_head
        c.fill = fill_head if not is_in else PatternFill("solid", fgColor="B8860B")
        if h == EXTRA_COL[0]:
            c.fill = PatternFill("solid", fgColor="6B3FA0")
        c.alignment = Alignment(wrap_text=True, vertical="center")
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[HDR_ROW].height = 30
    ws.freeze_panes = ws.cell(row=FIRST, column=8)
    ws.sheet_view.zoomScale = 90


def add_status_validation(ws, last_row, cols=COLS):
    dv = DataValidation(type="list", formula1='"Planned,Delivered,Rescheduled,Cancelled"', allow_blank=True)
    dv.error = "Choose Planned, Delivered, Rescheduled or Cancelled"
    ws.add_data_validation(dv)
    dv.add(f"{cl(cols, 'Status')}{FIRST}:{cl(cols, 'Status')}{last_row}")
    dvd = DataValidation(type="date", operator="greaterThan", formula1="DATE(2026,12,1)", allow_blank=True)
    dvd.error = "Enter a date"
    ws.add_data_validation(dvd)
    dvd.add(f"{cl(cols, 'Delivered on')}{FIRST}:{cl(cols, 'Delivered on')}{last_row}")


def write_row(ws, r, values, week, ltype, cols=COLS):
    is_assess = values[ci(cols, "Assessment") - 1] == "Yes"
    for i, v in enumerate(values, start=1):
        c = ws.cell(row=r, column=i, value=v)
        c.font = f_body
        c.alignment = wrap
        c.border = border
        if week % 2 == 0:
            c.fill = fill_band
        if cols[i - 1][2]:
            c.fill = fill_input
            c.font = f_input
    ws.cell(row=r, column=1).font = f_lnum
    for name in ("Lecture", "Week", "Slot", "Minutes", "Assessment", "Joint with"):
        ws.cell(row=r, column=ci(cols, name)).alignment = center
    ws.cell(row=r, column=ci(cols, "Lecture topic")).font = f_assess if is_assess else f_bold
    if is_assess:
        ws.cell(row=r, column=ci(cols, "Assessment")).fill = fill_assess
    if EXTRA_COL in cols:
        ws.cell(row=r, column=ci(cols, EXTRA_COL[0])).font = Font(name=FONT, size=9.5, color="6B3FA0")
    ws.cell(row=r, column=ci(cols, "Week starting")).number_format = "dd-mmm-yy"
    ws.cell(row=r, column=ci(cols, "Delivered on")).number_format = "dd-mmm-yy"


sheet_index = []  # (sheet name, program label, course name, lectures, minutes)


def week_pattern(cid):
    sizes = [len(w) for w in LECT[cid]]
    base = min(sizes)
    extra = [i + 1 for i, n in enumerate(sizes) if n != base]
    if not extra:
        return f"{base} lectures a week"
    runs = []
    for w in extra:
        if runs and w == runs[-1][1] + 1:
            runs[-1][1] = w
        else:
            runs.append([w, w])
    parts = [f"{a}" if a == b else f"{a}, {b}" if b == a + 1 else f"{a}–{b}" for a, b in runs]
    return f"{base} lectures a week ({sizes[extra[0] - 1]} in weeks {', '.join(parts)})"


def course_sheet(prog, plabel, mins, cid):
    name = f"{prog} - {SHORT[cid]}"
    ws = wb.create_sheet(name)
    wk = WEEKLY[cid]
    n_lect = sum(len(w) for w in LECT[cid])
    cols = cols_for(prog, cid)
    shared_note = ""
    if cid in SHARED:
        other = "CSE AIML 4th" if prog == "CSE4" else "CSE 4th"
        shared_note = f" · identical lectures to {other}; the purple column is an optional stretch task for fast finishers"
    setup_sheet(ws, f"{COURSE_NAMES[cid]} — {plabel}",
                f"Daily lecture plan, Jan–May 2027 · {n_lect} lectures of {mins} min · "
                f"{week_pattern(cid)} for 16 weeks{shared_note} · yellow columns are for trainers to fill in", cols)
    phases = PHASES6 if prog == "CSE6" else PHASES
    r, n = FIRST, 0
    for wi, lecs in enumerate(LECT[cid]):
        w = wi + 1
        for si, (topic, cov, prac) in enumerate(lecs):
            n += 1
            ltype = classify(cid, topic)
            note = ""
            if "(Product)" in topic:
                note = "Tracks split: Product track and Mass-recruiter track take different content in this slot."
            flow = flow_text(ltype, mins)
            values = [
                f"L{n}", w, f"W{w}·{si + 1}", f"={START_CELL}+(B{r}-1)*7", phases[phase_of(w)],
                wk["weeks"][wi]["t"], topic, cov, ltype, mins, flow, "" if prac == "-" else prac,
            ]
            if cid in SHARED:
                values.append(STRETCH[cid][wi][si])
            values += [wk["weeks"][wi]["check"], "Yes" if ltype in ASSESSMENT_TYPES else "No",
                       joint_with(topic + " " + cov), note, "Planned", None, None, None]
            write_row(ws, r, values, w, ltype, cols)
            r += 1
    last = r - 1
    ws.auto_filter.ref = f"A{HDR_ROW}:{get_column_letter(len(cols))}{last}"
    add_status_validation(ws, last, cols)
    sheet_index.append((name, plabel, COURSE_NAMES[cid], last, cols))
    return name


def ai_sheet(prog, plabel, mins):
    name = f"{prog} - AI Literacy"
    ws = wb.create_sheet(name)
    sessions = []  # weeks 3 and 4 each list two topics; they form one 2-hour session
    for w in sorted({s["w"] for s in AI}):
        group = [s for s in AI if s["w"] == w]
        if len(group) == 1:
            sessions.append(dict(group[0], label=group[0]["s2h"]))
        else:
            sessions.append({"w": w, "label": group[0]["s2h"], "topic": "; ".join(g["topic"] for g in group),
                             "cov": " ".join(g["cov"] for g in group), "prac": "; ".join(g["prac"] for g in group)})
    setup_sheet(ws, f"AI Literacy: AI-assisted coding and prompt engineering — {plabel}",
                f"{len(sessions)} sessions of {mins} min = 20 h · weeks 3–12 · yellow columns are for trainers to fill in")
    prog_app = {"CSE4": "Express routes and shell scripts built and reviewed with AI help.",
                "AIML4": "Data cleaning and ML notebooks built and reviewed with AI help.",
                "CSE6": "MERN components and AWS configuration built and reviewed with AI help."}
    r = FIRST
    for i, s in enumerate(sessions):
        w = s["w"]
        ltype = "AI Literacy assessed task" if s["topic"] == "Assessed task" else "AI Literacy session"
        cov = prog_app[prog] if s["topic"] == "Program application" else s["cov"]
        slot = sum(1 for x in sessions[:i] if x["w"] == w) + 1
        values = [s["label"], w, f"W{w}·{slot}", f"={START_CELL}+(B{r}-1)*7", PHASES6[1] if prog == "CSE6" else PHASES[1],
                  "AI Literacy", s["topic"], cov, ltype, mins, flow_text(ltype, mins), s["prac"], "",
                  "Yes" if ltype in ASSESSMENT_TYPES else "No", "", "AI tools stay out of DSA contests, mock OAs and the diagnostic.",
                  "Planned", None, None, None]
        write_row(ws, r, values, w, ltype)
        r += 1
    last = r - 1
    ws.auto_filter.ref = f"A{HDR_ROW}:{get_column_letter(len(COLS))}{last}"
    add_status_validation(ws, last)
    sheet_index.append((name, plabel, "AI Literacy", last, COLS))
    return name


for prog, plabel, mins, cids in PROGRAMS:
    for cid in cids:
        course_sheet(prog, plabel, mins, cid)
    ai_sheet(prog, plabel, mins)

# ---------- Progress sheet (formulas) ----------
pg = wb.create_sheet("Progress", 1)
pg["A1"] = "Delivery progress by course"
pg["A1"].font = f_title
pg["A2"] = "Updates automatically from the Status column on each course sheet."
pg["A2"].font = f_sub
heads = ["Program", "Course", "Sheet", "Lectures planned", "Delivered", "Rescheduled", "Cancelled", "% delivered",
         "Assessments", "Teaching hours"]
widths = [22, 38, 20, 11, 11, 12, 11, 11, 12, 11]
for i, (h, w) in enumerate(zip(heads, widths), start=1):
    c = pg.cell(row=4, column=i, value=h)
    c.font = f_head
    c.fill = fill_head
    c.alignment = Alignment(wrap_text=True, vertical="center")
    pg.column_dimensions[get_column_letter(i)].width = w
pg.row_dimensions[4].height = 30
r = 5
for name, plabel, cname, last, cols in sheet_index:
    q = f"'{name}'"
    S, A, M = cl(cols, "Status"), cl(cols, "Assessment"), cl(cols, "Minutes")
    vals = [plabel, cname, name, f"=COUNTA({q}!A{FIRST}:A{last})", f'=COUNTIF({q}!{S}{FIRST}:{S}{last},"Delivered")',
            f'=COUNTIF({q}!{S}{FIRST}:{S}{last},"Rescheduled")', f'=COUNTIF({q}!{S}{FIRST}:{S}{last},"Cancelled")',
            f"=IFERROR(E{r}/D{r},0)", f'=COUNTIF({q}!{A}{FIRST}:{A}{last},"Yes")', f"=SUM({q}!{M}{FIRST}:{M}{last})/60"]
    for i, v in enumerate(vals, start=1):
        c = pg.cell(row=r, column=i, value=v)
        c.font = f_body
        c.border = border
        c.alignment = Alignment(vertical="top")
    link = pg.cell(row=r, column=3)
    link.hyperlink = f"#{q}!A1"
    link.font = f_link
    pg.cell(row=r, column=8).number_format = "0%"
    pg.cell(row=r, column=10).number_format = "0.0"
    r += 1
last_pg = r - 1
pg.cell(row=r, column=1, value="Total").font = f_bold
for col, fmt in ((4, "0"), (5, "0"), (6, "0"), (7, "0"), (9, "0"), (10, "0.0")):
    L = get_column_letter(col)
    c = pg.cell(row=r, column=col, value=f"=SUM({L}5:{L}{last_pg})")
    c.font = f_bold
    c.number_format = fmt
c = pg.cell(row=r, column=8, value=f"=IFERROR(E{r}/D{r},0)")
c.font = f_bold
c.number_format = "0%"
for col in range(1, 11):
    pg.cell(row=r, column=col).border = Border(top=Side(style="thin", color="1C2430"))
pg.freeze_panes = "A5"

# ---------- Overview sheet ----------
ov.column_dimensions["A"].width = 3
ov.column_dimensions["B"].width = 30
ov.column_dimensions["C"].width = 22
ov.column_dimensions["D"].width = 92
ov.column_dimensions["E"].width = 16
ov.column_dimensions["F"].width = 16
ov["B1"] = "Detailed daily lecture plan — Hitbullseye × Chitkara University"
ov["B1"].font = f_title
ov["B2"] = "Even semester, January–May 2027 · 16 teaching weeks · CSE 4th, CSE AIML 4th, CSE 6th · prepared 16 Dec 2026"
ov["B2"].font = f_sub

ov["B4"] = "Inputs"
ov["B4"].font = f_bold
ov["B6"] = "Semester start (Monday of week 1)"
ov["B6"].font = f_body
ov["C6"] = datetime.date(2027, 1, 18)
ov["C6"].number_format = "dd-mmm-yyyy"
ov["C6"].font = f_input
ov["C6"].fill = fill_input
ov["C6"].comment = Comment("Assumed start date: the schedule says mid-January. Change it to the real first Monday; "
                           "every 'Week starting' date on the course sheets updates.", "Plan")
ov["D6"] = "Assumption (schedule says mid-January). Change this and every 'Week starting' date updates."
ov["D6"].font = f_sub
ov["D6"].alignment = wrap

row = 8
ov.cell(row=row, column=2, value="Programs").font = f_bold
row += 1
for i, h in enumerate(["Program", "Lecture length", "Courses and lectures per week", "Lectures per week", "Hours per week"], start=2):
    c = ov.cell(row=row, column=i, value=h)
    c.font = f_head
    c.fill = fill_head
prog_rows = [
    ("CSE 4th semester", "2 h", "DSA 5 · Backend Engineering 3 (4 in weeks 13–16) · Linux 3 · AI Literacy (weeks 3–12)", "11 (12 in weeks 13–16)", "22 (24 in weeks 13–16)"),
    ("CSE AIML 4th semester", "2 h", "DSA 5 · Backend Engineering 3 (4 in weeks 13–16) · Linux 3 · Machine Learning 3 · AI Literacy", "14 (15 in weeks 13–16)", "28 (30 in weeks 13–16)"),
    ("CSE 6th semester", "2 h", "Advanced DSA 5 · Advanced Full Stack (MERN) 3 (4 in weeks 6–14) · Cloud Computing (AWS) 3 · AI Literacy", "11 (12 in weeks 6–14)", "22 (24 in weeks 6–14)"),
]
for p in prog_rows:
    row += 1
    ov.cell(row=row, column=2, value=p[0]).font = f_bold
    ov.cell(row=row, column=3, value=p[1]).font = f_body
    ov.cell(row=row, column=4, value=p[2]).font = f_body
    ov.cell(row=row, column=5, value=p[3]).font = f_body
    ov.cell(row=row, column=5).alignment = Alignment(horizontal="center")
    c = ov.cell(row=row, column=6, value=p[4])
    c.font = f_body
    c.alignment = Alignment(horizontal="center")
row += 1
ov.cell(row=row, column=2, value="Source: course schedule provided by Chitkara (lectures per week, lecture length, 16 working weeks).").font = f_sub

row += 2
ov.cell(row=row, column=2, value="Sheets").font = f_bold
row += 1
for i, h in enumerate(["Sheet", "Program", "Course"], start=2):
    c = ov.cell(row=row, column=i, value=h)
    c.font = f_head
    c.fill = fill_head
row += 1
c = ov.cell(row=row, column=2, value="Progress")
c.hyperlink = "#'Progress'!A1"
c.font = f_link
ov.cell(row=row, column=3, value="All").font = f_body
ov.cell(row=row, column=4, value="Delivery tracker: delivered, rescheduled and cancelled lectures by course").font = f_body
for name, plabel, cname, *_ in sheet_index:
    row += 1
    c = ov.cell(row=row, column=2, value=name)
    c.hyperlink = f"#'{name}'!A1"
    c.font = f_link
    ov.cell(row=row, column=3, value=plabel).font = f_body
    ov.cell(row=row, column=4, value=cname).font = f_body

row += 2
ov.cell(row=row, column=2, value="Lecture types and their session flow").font = f_bold
row += 1
for i, h in enumerate(["Lecture type", "Counts as assessment", "How the lecture runs"], start=2):
    c = ov.cell(row=row, column=i, value=h)
    c.font = f_head
    c.fill = fill_head
type_desc = {
    "Teach + practice": "DSA lectures: recap, concept with worked examples, guided then independent problem solving.",
    "Concept + lab": "Technical courses: concept and live demo, then a hands-on lab on the semester project.",
    "Concept + lab + exam drill": "Cloud Computing: concept and demo, hands-on AWS lab, then 15 minutes of SAA-C03-style scenario questions.",
    "Exam sprint": "Cloud Computing weeks 13–14: one SAA-C03 domain per lecture; traps, a timed question set and answer review.",
    "Practical mock (RHCSA)": "Linux weeks 14 and 16: timed RHCSA-style tasks on a fresh VM; work must survive a reboot.",
    "Certification mock": "Cloud Computing: timed SAA-C03 mock, 50 questions in 100 minutes (exam pace), scored by domain.",
    "Contest": "Weekly 60-minute DSA contest in class, then editorial. Identical in CSE 4th and CSE AIML 4th.",
    "Test": "Diagnostic, mid-semester, end-term, mock OAs and practice exams. AI-free.",
    "Diagnostic + teaching": "Week 1 diagnostic test followed by the course's introductory topic.",
    "Test review": "Walkthrough of a test or mock: error analysis, re-attempt, action plan.",
    "Project review or demo": "Milestones, integration sessions, code reviews, demo days and vivas.",
    "Mock interviews": "One-to-one live interviews in rotation, with rubric feedback (CSE 6th).",
    "Revision": "Pattern recap and mixed drill in test conditions.",
    "AI Literacy session": "Concept, live demo, hands-on with the student's own project, debrief.",
    "AI Literacy assessed task": "Build one project feature with AI help, submit the prompt log, short viva.",
}
for t, desc in type_desc.items():
    row += 1
    ov.cell(row=row, column=2, value=t).font = f_bold
    ov.cell(row=row, column=3, value="Yes" if t in ASSESSMENT_TYPES else "No").font = f_body
    c = ov.cell(row=row, column=4, value=desc)
    c.font = f_body
    c.alignment = wrap

row += 2
ov.cell(row=row, column=2, value="How to use the course sheets").font = f_bold
notes = [
    "One row per lecture, in teaching order. Slot W3·2 means week 3, second lecture of that week.",
    "Yellow columns (Status, Delivered on, Trainer, Remarks) are for trainers. Every other column is the plan.",
    "Status choices: Planned, Delivered, Rescheduled, Cancelled. The Progress sheet counts them automatically.",
    "Example of a filled row: Status = Delivered · Delivered on = 19-Jan-27 · Trainer = DSA trainer, Section A · "
    "Remarks = Finished worked examples; independent practice moved to homework.",
    "Week starting dates come from the semester start date above.",
    "Joint with: the lecture builds the same project as another course that week; the two trainers plan it together.",
    "DSA, Backend and Linux are identical in CSE 4th and CSE AIML 4th: same 2-hour lectures, same daily topics, same tests. "
    "The purple column is an optional stretch task for students who finish the core practice early, the same in both programs.",
]
for t in notes:
    row += 1
    c = ov.cell(row=row, column=2, value="• " + t)
    c.font = f_body
    ov.merge_cells(start_row=row, start_column=2, end_row=row, end_column=6)
    c.alignment = Alignment(wrap_text=True, vertical="top")
    ov.row_dimensions[row].height = 26 if len(t) > 110 else 15
ov.sheet_view.showGridLines = False
pg.sheet_view.showGridLines = False

for ws in wb.worksheets:
    ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.print_options.gridLines = False

wb.save(OUT)
print("Wrote", OUT, "sheets:", len(wb.sheetnames))
