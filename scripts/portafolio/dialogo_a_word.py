"""Convierte el guion de exposición (markdown simple) a Word."""
import os
import re
from docx import Document
from docx.shared import Pt

base = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'practicas', 'ppt')
src = os.path.join(base, 'Dialogo-exposicion-6-personas.md')
lineas = open(src, encoding='utf8').read().split('\n')
doc = Document()
doc.styles['Normal'].font.name = 'Calibri'
doc.styles['Normal'].font.size = Pt(12)
doc.add_heading('Guion de exposición — 12 prácticas de campo (6 personas)', 0)


def con_negritas(par, texto):
    for i, trozo in enumerate(re.split(r'\*\*', texto)):
        r = par.add_run(trozo.replace('`', ''))
        r.bold = i % 2 == 1


tabla = None
for l in lineas[4:]:
    if l.startswith('## '):
        doc.add_heading(l[3:], 1)
    elif l.startswith('|'):
        celdas = [c.strip() for c in l.strip('|').split('|')]
        if set(''.join(celdas)) <= set('-'):
            continue
        if tabla is None:
            tabla = doc.add_table(rows=0, cols=len(celdas))
            tabla.style = 'Light Grid Accent 1'
        fila = tabla.add_row().cells
        for c, t in zip(fila, celdas):
            c.text = t
    elif l.strip():
        tabla = None
        con_negritas(doc.add_paragraph(), l)
doc.save(os.path.join(base, 'Dialogo-exposicion-6-personas-extenso.docx'))
print('ok')
