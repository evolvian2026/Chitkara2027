"""Builds the Tier 3 capstone allocation tracker workbook from src/tier3/capstone-data.js.

Sheets: Guide, Catalogue (all 120 projects), Allocation (teams pick projects), Summary (formulas).
Usage: python3 src/tier3/build_capstone_tracker_xlsx.py [output.xlsx]
"""
import json
import os
import subprocess
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'Chitkara capstone project tracker 2027 (Tier 3).xlsx')

data = json.loads(subprocess.check_output(
    ['node', '-e', "process.stdout.write(JSON.stringify(require('./src/tier3/capstone-data.js')))"], cwd=ROOT))
courses = data['courses']
LV = {'F': 'Foundation', 'I': 'Intermediate', 'A': 'Advanced'}

F = 'Arial'
HDR = PatternFill('solid', start_color='B45309')
INPUT = PatternFill('solid', start_color='FFF2CC')
BAND = PatternFill('solid', start_color='FBF7F0')
thin = Side(style='thin', color='D5DBE3')
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical='top')


def header(ws, row, names, widths):
    for i, (n, w) in enumerate(zip(names, widths), start=1):
        c = ws.cell(row=row, column=i, value=n)
        c.font = Font(name=F, bold=True, color='FFFFFF', size=10)
        c.fill = HDR
        c.alignment = Alignment(wrap_text=True, vertical='center')
        c.border = BOX
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[row].height = 30


wb = Workbook()

# ---------- Guide ----------
g = wb.active
g.title = 'Guide'
g.column_dimensions['A'].width = 24
g.column_dimensions['B'].width = 100
g['A1'] = 'Capstone project tracker (Tier 3): Hitbullseye × Chitkara University, January–May 2027'
g['A1'].font = Font(name=F, bold=True, size=14)
rows = [
    ('Purpose', 'Allocate capstone projects to teams and track milestones and scores. The PDF "Chitkara capstone project catalogue 2027 (Tier 3)" has the full project descriptions. Tier 3 projects meet the project component of each university course handout, at foundation, intermediate and advanced level.'),
    ('Catalogue', '120 projects: 20 for each of the six handout courses. Data Structures and Linux Administration projects are shared by CSE 4th and CSE AIML 4th. "Times allocated" counts teams on each project.'),
    ('Allocation', 'One row per team. Fill only the yellow cells. Pick a Project ID from the drop-down list; title, course, level and coverage fill in automatically.'),
    ('Milestones', 'Follow each handout: DSA M1 mini-project wk 8 and M2 wk 16 · Linux lab assessment 15 (wk 16) · ML lab 18 mini project (wk 15–16) · ADS lab 15 (wk 15) · Full Stack end-term project demo (wk 16, 50%) · System Design capstone defence (wk 16).'),
    ('Scoring', 'Suggested score out of 100, scaled to the handout’s weight: problem and value 15, concept coverage and correctness 30, engineering quality 20, testing and results 15, demo and documentation 10, viva 10.'),
    ('Duplicate check', 'The "Duplicate?" column flags a project given to more than one team in the same program and section.'),
    ('Summary', 'Counts by course and status, and the average final score. All figures are formulas.'),
    ('Yellow cells', 'Input cells. Every other cell is a label or a formula. Row 2 of Allocation is an example: replace or delete it.'),
]
for i, (a, b) in enumerate(rows, start=3):
    g.cell(row=i, column=1, value=a).font = Font(name=F, bold=True, size=10)
    c = g.cell(row=i, column=2, value=b)
    c.font = Font(name=F, size=10)
    c.alignment = WRAP
    g.row_dimensions[i].height = 30
g.cell(row=12, column=1, value='Input cell').font = Font(name=F, size=10)
g.cell(row=12, column=2).fill = INPUT

# ---------- Catalogue ----------
cat = wb.create_sheet('Catalogue')
names = ['Project ID', 'Course', 'Program', 'Title', 'Domain', 'Level', 'Business problem', 'What students build',
         'Key features', 'Business value', 'Concept groups covered', 'Groups covered', 'Groups in course',
         'Coverage', 'Times allocated']
header(cat, 1, names, [11, 26, 20, 34, 16, 13, 44, 44, 60, 36, 60, 9, 9, 10, 10])
r = 2
for c in courses:
    gname = dict((k, n) for k, n in c['groups'])
    for i, p in enumerate(c['projects']):
        codes = p['c'].split(' ')
        vals = [f"{c['code']}-{i + 1:02d}", c['name'], c['program'], p['t'], p['d'], LV[p['lv']], p['p'], p['s'],
                '\n'.join('• ' + f for f in p['f']), p['v'], '; '.join(gname[k] for k in codes), len(codes),
                len(c['groups'])]
        for j, v in enumerate(vals, start=1):
            cell = cat.cell(row=r, column=j, value=v)
            cell.font = Font(name=F, size=9, bold=(j == 1))
            cell.alignment = WRAP
            cell.border = BOX
        cat.cell(row=r, column=14, value=f'=L{r}/M{r}').number_format = '0%'
        cat.cell(row=r, column=15, value=f'=COUNTIF(Allocation!$E$2:$E$500,A{r})')
        for j in (14, 15):
            cat.cell(row=r, column=j).font = Font(name=F, size=9)
            cat.cell(row=r, column=j).border = BOX
            cat.cell(row=r, column=j).alignment = Alignment(vertical='top')
        cat.row_dimensions[r].height = 62
        r += 1
last_cat = r - 1
cat.freeze_panes = 'E2'
cat.auto_filter.ref = f'A1:O{last_cat}'

# ---------- Allocation ----------
al = wb.create_sheet('Allocation', 2)
an = ['Team ID', 'Program', 'Section', 'Team members', 'Project ID', 'Project title', 'Course', 'Level', 'Coverage',
      'Mentor', 'Wk 6 proposal', 'Wk 9 first version', 'Wk 12 feature complete', 'Wk 14 measurement',
      'Wk 16 final demo', 'Final score (/100)', 'Status', 'Duplicate?', 'Notes']
header(al, 1, an, [10, 14, 9, 34, 11, 34, 26, 13, 10, 16, 12, 12, 12, 12, 12, 11, 13, 11, 30])
N = 300
dv_prog = DataValidation(type='list', formula1='"CSE 4th,CSE AIML 4th,CSE 6th"', allow_blank=True)
dv_pid = DataValidation(type='list', formula1=f'=Catalogue!$A$2:$A${last_cat}', allow_blank=True)
dv_ms = DataValidation(type='list', formula1='"Not started,In progress,Done,Late"', allow_blank=True)
dv_st = DataValidation(type='list', formula1='"Proposed,Approved,In progress,Completed,Dropped"', allow_blank=True)
dv_sc = DataValidation(type='decimal', operator='between', formula1='0', formula2='100', allow_blank=True)
for dv in (dv_prog, dv_pid, dv_ms, dv_st, dv_sc):
    al.add_data_validation(dv)
for row in range(2, N + 2):
    look = lambda col: (f'=IF($E{row}="","",IFERROR(INDEX(Catalogue!${col}$2:${col}${last_cat},'
                        f'MATCH($E{row},Catalogue!$A$2:$A${last_cat},0)),"Unknown ID"))')
    al.cell(row=row, column=6, value=look('D'))
    al.cell(row=row, column=7, value=look('B'))
    al.cell(row=row, column=8, value=look('F'))
    al.cell(row=row, column=9, value=look('N')).number_format = '0%'
    al.cell(row=row, column=18, value=f'=IF($E{row}="","",IF(COUNTIFS($B$2:$B${N + 1},$B{row},$C$2:$C${N + 1},$C{row},'
                                      f'$E$2:$E${N + 1},$E{row})>1,"Yes","No"))')
    for col in range(1, 20):
        cell = al.cell(row=row, column=col)
        cell.font = Font(name=F, size=9)
        cell.border = BOX
        if col in (1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15, 16, 17, 19):
            cell.fill = INPUT
    dv_prog.add(f'B{row}')
    dv_pid.add(f'E{row}')
    for col in 'KLMNO':
        dv_ms.add(f'{col}{row}')
    dv_sc.add(f'P{row}')
    dv_st.add(f'Q{row}')
example = {1: 'T01', 2: 'CSE 6th', 3: 'G1', 4: 'Student A, Student B, Student C', 5: 'FS-03', 10: 'Trainer name',
           11: 'Done', 12: 'In progress', 13: 'Not started', 14: 'Not started', 15: 'Not started', 17: 'In progress',
           19: 'Example row: replace or delete'}
for col, v in example.items():
    al.cell(row=2, column=col, value=v)
al.freeze_panes = 'F2'
al.auto_filter.ref = f'A1:S{N + 1}'

# ---------- Summary ----------
sm = wb.create_sheet('Summary', 1)
sn = ['Course', 'Program', 'Projects in catalogue', 'Foundation', 'Intermediate', 'Advanced', 'Average coverage',
      'Teams allocated', 'Completed', 'In progress', 'Dropped', 'Projects used', 'Average final score']
header(sm, 1, sn, [32, 24, 12, 11, 12, 10, 12, 12, 11, 11, 10, 11, 12])
rng = lambda col: f'Catalogue!${col}$2:${col}${last_cat}'
arng = lambda col: f'Allocation!${col}$2:${col}${N + 1}'
for i, c in enumerate(courses, start=2):
    sm.cell(row=i, column=1, value=c['name'])
    sm.cell(row=i, column=2, value=c['program'])
    sm.cell(row=i, column=3, value=f'=COUNTIF({rng("B")},A{i})')
    for k, lv in zip((4, 5, 6), ('Foundation', 'Intermediate', 'Advanced')):
        sm.cell(row=i, column=k, value=f'=COUNTIFS({rng("B")},A{i},{rng("F")},"{lv}")')
    sm.cell(row=i, column=7, value=f'=IFERROR(AVERAGEIF({rng("B")},A{i},{rng("N")}),0)').number_format = '0%'
    sm.cell(row=i, column=8, value=f'=COUNTIF({arng("G")},A{i})')
    sm.cell(row=i, column=9, value=f'=COUNTIFS({arng("G")},A{i},{arng("Q")},"Completed")')
    sm.cell(row=i, column=10, value=f'=COUNTIFS({arng("G")},A{i},{arng("Q")},"In progress")')
    sm.cell(row=i, column=11, value=f'=COUNTIFS({arng("G")},A{i},{arng("Q")},"Dropped")')
    sm.cell(row=i, column=12, value=f'=COUNTIFS({rng("B")},A{i},{rng("O")},">0")')
    sm.cell(row=i, column=13, value=f'=IFERROR(AVERAGEIFS({arng("P")},{arng("G")},A{i}),"-")').number_format = '0.0'
tr = len(courses) + 2
sm.cell(row=tr, column=1, value='Total')
for col in range(3, 13):
    L = get_column_letter(col)
    if col == 7:
        sm.cell(row=tr, column=col, value=f'=IFERROR(AVERAGE({rng("N")}),0)').number_format = '0%'
    else:
        sm.cell(row=tr, column=col, value=f'=SUM({L}2:{L}{tr - 1})')
sm.cell(row=tr, column=13, value=f'=IFERROR(AVERAGE({arng("P")}),"-")').number_format = '0.0'
for row in sm.iter_rows(min_row=2, max_row=tr, max_col=13):
    for cell in row:
        cell.font = Font(name=F, size=10, bold=(cell.row == tr))
        cell.border = BOX
        if cell.row == tr:
            cell.fill = BAND
sm.cell(row=tr + 2, column=1, value='All figures are formulas over the Catalogue and Allocation sheets.').font = Font(name=F, size=9, italic=True)

wb.save(OUT)
print('Wrote', OUT, last_cat - 1, 'projects')
