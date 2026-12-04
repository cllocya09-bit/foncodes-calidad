"""Convierte los documentos de docs/practicas/PCxx-*.md a Word (.docx), uno por práctica y un portafolio completo.

Uso:  python scripts/portafolio/a_word.py
Salida: docs/practicas/word/*.docx

Soporta: títulos, párrafos, listas, tablas (con imágenes en celdas), bloques de código, citas, imágenes, negrita, cursiva,
código en línea y enlaces. Los bloques ```mermaid se omiten porque el diagrama ya está como imagen justo encima.
Los campos "[Completar: ...]" se resaltan en amarillo para que el equipo los vea.
"""
import math
import os
import re
import sys
from datetime import date

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PRACT = os.path.join(RAIZ, 'docs', 'practicas')
SALIDA = os.path.join(PRACT, 'word')

ROJO = '991B1B'
TEXTO = RGBColor(0x1C, 0x19, 0x17)
GRIS_TEXTO = RGBColor(0x57, 0x53, 0x4E)
ROJO_RGB = RGBColor(0x99, 0x1B, 0x1B)
FUENTE = 'Calibri'
FUENTE_CODIGO = 'Consolas'
PROYECTO = 'Sistema web de gestión y seguimiento de proyectos sociales de FONCODES'
CURSO = 'Pruebas y Calidad de Software'

NOMBRES = {
    'PC01': 'Practica-01-Formato-de-proyecto',
    'PC02': 'Practica-02-Clases-historias-y-criterios',
    'PC03': 'Practica-03-Trazabilidad-SOLID-y-base-de-datos',
    'PC04': 'Practica-04-Paquetes-y-estrategia-de-pruebas',
    'PC05': 'Practica-05-Caso-de-uso-principal-50',
    'PC06': 'Practica-06-Caso-de-uso-100-y-ambiente',
    'PC07': 'Practica-07-Pruebas-unitarias',
    'PC08': 'Practica-08-Selenium',
    'PC09': 'Practica-09-Registro-de-casos-de-prueba',
    'PC10': 'Practica-10-Ejecucion-y-defectos',
    'PC11': 'Practica-11-Inspeccion-y-calidad',
    'PC12': 'Practica-12-Refactorizacion',
}

# ------------------------------------------------------------------------------------------ utilidades XML
def sombrear(elemento_pr, color):
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), color)
    elemento_pr.append(shd)


def bordes_celda(celda, color='D6D3D1'):
    tcPr = celda._tc.get_or_add_tcPr()
    b = OxmlElement('w:tcBorders')
    for lado in ('top', 'left', 'bottom', 'right'):
        e = OxmlElement(f'w:{lado}')
        e.set(qn('w:val'), 'single')
        e.set(qn('w:sz'), '4')
        e.set(qn('w:space'), '0')
        e.set(qn('w:color'), color)
        b.append(e)
    tcPr.append(b)


def margenes_celda(celda, arriba=40, abajo=40, lado=70):
    tcPr = celda._tc.get_or_add_tcPr()
    m = OxmlElement('w:tcMar')
    for nombre, v in (('top', arriba), ('left', lado), ('bottom', abajo), ('right', lado)):
        e = OxmlElement(f'w:{nombre}')
        e.set(qn('w:w'), str(v))
        e.set(qn('w:type'), 'dxa')
        m.append(e)
    tcPr.append(m)


def campo(parrafo, instruccion):
    """Inserta un campo de Word (PAGE, NUMPAGES...)."""
    r = parrafo.add_run()
    for tipo, texto in (('begin', None), (None, instruccion), ('separate', None), (None, '1'), ('end', None)):
        if tipo:
            e = OxmlElement('w:fldChar')
            e.set(qn('w:fldCharType'), tipo)
        elif texto == instruccion:
            e = OxmlElement('w:instrText')
            e.set(qn('xml:space'), 'preserve')
            e.text = f' {instruccion} '
        else:
            e = OxmlElement('w:t')
            e.text = texto
        r._r.append(e)
    return r


def hipervinculo(parrafo, url, texto, tam=None):
    part = parrafo.part
    r_id = part.relate_to(url, 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink', is_external=True)
    h = OxmlElement('w:hyperlink')
    h.set(qn('r:id'), r_id)
    r = OxmlElement('w:r')
    rPr = OxmlElement('w:rPr')
    c = OxmlElement('w:color')
    c.set(qn('w:val'), '1D4ED8')
    u = OxmlElement('w:u')
    u.set(qn('w:val'), 'single')
    rPr.append(c)
    rPr.append(u)
    if tam:
        sz = OxmlElement('w:sz')
        sz.set(qn('w:val'), str(int(tam * 2)))
        rPr.append(sz)
    r.append(rPr)
    t = OxmlElement('w:t')
    t.text = texto
    t.set(qn('xml:space'), 'preserve')
    r.append(t)
    h.append(r)
    parrafo._p.append(h)


# ------------------------------------------------------------------------------------------ documento base
def estilo_fuente(estilo, nombre=FUENTE, tam=None, negrita=None, color=None):
    estilo.font.name = nombre
    rpr = estilo.element.get_or_add_rPr()
    fonts = rpr.find(qn('w:rFonts'))
    if fonts is None:
        fonts = OxmlElement('w:rFonts')
        rpr.append(fonts)
    for a in ('w:ascii', 'w:hAnsi', 'w:eastAsia', 'w:cs'):
        fonts.set(qn(a), nombre)
    if tam:
        estilo.font.size = Pt(tam)
    if negrita is not None:
        estilo.font.bold = negrita
    if color is not None:
        estilo.font.color.rgb = color


def nuevo_documento(titulo, encabezado):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.left_margin = sec.right_margin = Cm(2)
    sec.top_margin, sec.bottom_margin = Cm(2.2), Cm(2)
    st = doc.styles
    estilo_fuente(st['Normal'], tam=10.5, color=TEXTO)
    st['Normal'].paragraph_format.space_after = Pt(5)
    st['Normal'].paragraph_format.line_spacing = 1.12
    estilo_fuente(st['Title'], tam=24, negrita=True, color=ROJO_RGB)
    st['Title'].paragraph_format.space_after = Pt(6)
    for nombre, tam, antes, despues in (('Heading 1', 16, 16, 6), ('Heading 2', 13, 12, 4), ('Heading 3', 11.5, 10, 3), ('Heading 4', 10.5, 8, 2)):
        estilo_fuente(st[nombre], tam=tam, negrita=True, color=ROJO_RGB if nombre == 'Heading 1' else TEXTO)
        pf = st[nombre].paragraph_format
        pf.space_before, pf.space_after, pf.keep_with_next = Pt(antes), Pt(despues), True
    for nombre in ('List Bullet', 'List Bullet 2'):
        estilo_fuente(st[nombre], tam=10.5, color=TEXTO)
        st[nombre].paragraph_format.space_after = Pt(2)

    # encabezado y pie de página
    h = sec.header.paragraphs[0]
    h.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = h.add_run(encabezado)
    r.font.size, r.font.color.rgb = Pt(8), GRIS_TEXTO
    pie = sec.footer.paragraphs[0]
    pie.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for txt, instr in (('Página ', 'PAGE'), (' de ', 'NUMPAGES')):
        r = pie.add_run(txt)
        r.font.size, r.font.color.rgb = Pt(8), GRIS_TEXTO
        c = campo(pie, instr)
        c.font.size, c.font.color.rgb = Pt(8), GRIS_TEXTO
    doc.core_properties.title = titulo
    doc.core_properties.author = 'Equipo del proyecto'
    doc.core_properties.subject = CURSO
    return doc


# ------------------------------------------------------------------------------------------ texto en línea
TOKEN = re.compile(
    r'(\*\*(?P<neg>.+?)\*\*)'
    r'|(`(?P<cod>[^`]+)`)'
    r'|(!\[(?P<ialt>[^\]]*)\]\((?P<iruta>[^)]+)\))'
    r'|(\[(?P<ltxt>[^\]]+)\]\((?P<lurl>[^)]+)\))'
    r'|(?P<ph>\[Completar[^\]]*\])'
    r'|(?<![\w*])\*(?P<cur>[^*\s][^*]*?)\*(?![\w*])'
)


def run_base(p, texto, tam=None, negrita=False, cursiva=False, color=None, codigo=False, resaltar=False):
    r = p.add_run(texto)
    if codigo:
        r.font.name = FUENTE_CODIGO
        r._r.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), FUENTE_CODIGO)
        r.font.size = Pt((tam or 10.5) - 1)
        rpr = r._r.get_or_add_rPr()
        sombrear(rpr, 'F5F5F4')
    elif tam:
        r.font.size = Pt(tam)
    r.font.bold = negrita or None
    r.font.italic = cursiva or None
    if color is not None:
        r.font.color.rgb = color
    if resaltar:
        r.font.highlight_color = WD_COLOR_INDEX.YELLOW
    return r


def poner_texto(p, texto, base_dir, tam=None, negrita=False, color=None, ancho_img=None):
    """Agrega texto con formato en línea a un párrafo. Los saltos de línea ('\\n') se vuelven saltos de línea de Word."""
    lineas = texto.split('\n')
    for i, linea in enumerate(lineas):
        if i:
            p.add_run().add_break()
        pos = 0
        for m in TOKEN.finditer(linea):
            if m.start() > pos:
                run_base(p, linea[pos:m.start()], tam, negrita, color=color)
            if m.group('neg') is not None:
                poner_texto_negrita(p, m.group('neg'), tam, color)
            elif m.group('cod') is not None:
                run_base(p, m.group('cod'), tam, negrita, color=color, codigo=True)
            elif m.group('iruta') is not None:
                agregar_imagen(p, m.group('iruta'), base_dir, ancho_img or Cm(7.5), m.group('ialt'))
            elif m.group('lurl') is not None:
                url, txt = m.group('lurl'), m.group('ltxt')
                if url.startswith('http'):
                    hipervinculo(p, url, txt, tam)
                else:
                    nombre = txt.strip('`')
                    run_base(p, nombre, tam, negrita, color=color, codigo=txt.startswith('`'))
                    if os.path.basename(url) != nombre and not nombre.endswith(('.md', '.xlsx')) and '/' not in nombre:
                        run_base(p, f' ({url})', tam, cursiva=True, color=GRIS_TEXTO)
            elif m.group('ph') is not None:
                run_base(p, m.group('ph'), tam, negrita, color=color, resaltar=True)
            elif m.group('cur') is not None:
                run_base(p, m.group('cur'), tam, negrita, cursiva=True, color=color)
            pos = m.end()
        if pos < len(linea):
            run_base(p, linea[pos:], tam, negrita, color=color)


def poner_texto_negrita(p, texto, tam, color):
    """Dentro de **negrita** puede haber código en línea y campos por completar."""
    pos = 0
    for m in re.finditer(r'`([^`]+)`|(\[Completar[^\]]*\])', texto):
        if m.start() > pos:
            run_base(p, texto[pos:m.start()], tam, True, color=color)
        if m.group(1) is not None:
            run_base(p, m.group(1), tam, True, color=color, codigo=True)
        else:
            run_base(p, m.group(2), tam, True, color=color, resaltar=True)
        pos = m.end()
    if pos < len(texto):
        run_base(p, texto[pos:], tam, True, color=color)


def agregar_imagen(p, ruta, base_dir, ancho_max, alt=''):
    archivo = os.path.normpath(os.path.join(base_dir, ruta))
    if not os.path.exists(archivo):
        run_base(p, f'[imagen no encontrada: {ruta}]', cursiva=True, color=GRIS_TEXTO)
        return
    with Image.open(archivo) as im:
        w, h = im.size
    ancho = min(ancho_max, Cm(17))
    alto_max = Cm(21) if ancho_max >= Cm(10) else Cm(7)
    alto = ancho * h / w
    if alto > alto_max:
        ancho = int(alto_max * w / h)
    p.add_run().add_picture(archivo, width=ancho)


# ------------------------------------------------------------------------------------------ lectura de Markdown
def dividir_fila(linea):
    celdas = re.split(r'(?<!\\)\|', linea.strip())
    celdas = celdas[1:-1] if linea.strip().startswith('|') else celdas
    return [c.strip().replace('\\|', '|').replace('<br>', '\n') for c in celdas]


def leer_bloques(texto):
    lineas = texto.replace('\r\n', '\n').split('\n')
    bloques, i = [], 0
    while i < len(lineas):
        l = lineas[i]
        if not l.strip():
            i += 1
            continue
        if l.startswith('```'):
            lang = l[3:].strip()
            i += 1
            cuerpo = []
            while i < len(lineas) and not lineas[i].startswith('```'):
                cuerpo.append(lineas[i])
                i += 1
            i += 1
            bloques.append(('code', lang, cuerpo))
        elif re.match(r'^#{1,6}\s', l):
            n = len(l) - len(l.lstrip('#'))
            bloques.append(('h', n, l[n:].strip()))
            i += 1
        elif l.strip() in ('---', '***', '___'):
            bloques.append(('hr',))
            i += 1
        elif l.startswith('|'):
            filas = []
            while i < len(lineas) and lineas[i].startswith('|'):
                filas.append(lineas[i])
                i += 1
            datos = [dividir_fila(f) for f in filas if not re.match(r'^\|[\s:|-]+\|?\s*$', f)]
            bloques.append(('table', datos))
        elif l.startswith('>'):
            cita = []
            while i < len(lineas) and lineas[i].startswith('>'):
                cita.append(lineas[i].lstrip('>').strip())
                i += 1
            bloques.append(('quote', '\n'.join(c for c in cita)))
        elif re.match(r'^\s*([-*])\s+', l):
            m = re.match(r'^(\s*)([-*])\s+(.*)', l)
            bloques.append(('bullet', len(m.group(1)) // 2, m.group(3)))
            i += 1
        elif re.match(r'^\s*\d+\.\s+', l):
            m = re.match(r'^(\s*)(\d+)\.\s+(.*)', l)
            bloques.append(('num', len(m.group(1)) // 3, m.group(2), m.group(3)))
            i += 1
        elif re.match(r'^!\[[^\]]*\]\([^)]+\)\s*$', l.strip()):
            m = re.match(r'^!\[([^\]]*)\]\(([^)]+)\)', l.strip())
            bloques.append(('img', m.group(1), m.group(2)))
            i += 1
        else:
            par = [l]
            i += 1
            while i < len(lineas) and lineas[i].strip() and not re.match(r'^(#{1,6}\s|```|\||>|\s*([-*]|\d+\.)\s|!\[)', lineas[i]) and lineas[i].strip() not in ('---',):
                par.append(lineas[i])
                i += 1
            bloques.append(('p', '\n'.join(x.rstrip() for x in par)))
    return bloques


# ------------------------------------------------------------------------------------------ tablas
def tamano_tabla(columnas):
    return 9.5 if columnas <= 3 else 9 if columnas <= 5 else 8 if columnas <= 7 else 7


def pesos_columnas(datos, columnas):
    """Ancho relativo de cada columna según el texto más largo de una línea (acotado para que ninguna domine)."""
    pesos = []
    for c in range(columnas):
        mayor, palabra = 8, 4
        for fila in datos[:80]:
            if c < len(fila):
                celda = re.sub(r'!\[[^\]]*\]\([^)]+\)', 'X' * 24, fila[c])
                mayor = max(mayor, max(len(x) for x in celda.splitlines() or ['']))
                palabra = max(palabra, max((len(w) for w in celda.split()), default=0))
        # el ancho crece con el texto, pero nunca menos de lo que necesita la palabra más larga sin partirse
        pesos.append(max(min(mayor, 70) ** 0.62, min(palabra, 30) * 0.95))
    return pesos


def agregar_tabla(doc, datos, base_dir):
    if not datos:
        return
    columnas = max(len(f) for f in datos)
    tam = tamano_tabla(columnas)
    t = doc.add_table(rows=0, cols=columnas)
    t.autofit = False
    t.alignment = 0
    ancho_total = Cm(17)
    pesos = pesos_columnas(datos, columnas)
    suma = sum(pesos)
    anchos = [int(ancho_total * p / suma) for p in pesos]
    tiene_img = any('![' in c for f in datos for c in f)
    img_cols = [j for j in range(columnas) if any(j < len(f) and '![' in f[j] for f in datos)]
    if img_cols:
        # columnas de texto estrechas y el resto del ancho para las capturas, que no deben salirse de la página
        texto_cols = [j for j in range(columnas) if j not in img_cols]
        ancho_texto = int(ancho_total * 0.40)
        w_t = sum(pesos[j] for j in texto_cols) or 1
        for j in texto_cols:
            anchos[j] = int(ancho_texto * pesos[j] / w_t)
        for j in img_cols:
            anchos[j] = int((ancho_total - ancho_texto) / len(img_cols))
    margen_img = Cm(0.35)
    for n, fila in enumerate(datos):
        r = t.add_row()
        trPr = r._tr.get_or_add_trPr()
        sp = OxmlElement('w:cantSplit')
        trPr.append(sp)
        if n == 0:
            th = OxmlElement('w:tblHeader')
            trPr.append(th)
        for j in range(columnas):
            celda = r.cells[j]
            celda.width = anchos[j]
            texto = fila[j] if j < len(fila) else ''
            p = celda.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.0
            bordes_celda(celda)
            margenes_celda(celda)
            tcPr = celda._tc.get_or_add_tcPr()
            if n == 0:
                sombrear(tcPr, ROJO)
                poner_texto(p, texto, base_dir, tam=tam, negrita=True, color=RGBColor(0xFF, 0xFF, 0xFF))
            else:
                if n % 2 == 0:
                    sombrear(tcPr, 'FAFAF9')
                poner_texto(p, texto, base_dir, tam=tam, ancho_img=(anchos[j] - margen_img) if tiene_img else None)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


# ------------------------------------------------------------------------------------------ bloques
def limpiar_xml(t):
    """Quita los códigos de color ANSI y los caracteres de control que Word (XML) no admite."""
    sin_ansi = re.sub(r'\x1b\[[0-9;?]*[A-Za-z]', '', t)
    return re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', sin_ansi)


def agregar_codigo(doc, lineas):
    for l in lineas or ['']:
        p = doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_after, pf.space_before, pf.line_spacing = Pt(0), Pt(0), 1.0
        pf.left_indent = Cm(0.3)
        sombrear(p._p.get_or_add_pPr(), 'F5F5F4')
        r = p.add_run(limpiar_xml(l) if l else ' ')
        r.font.name = FUENTE_CODIGO
        r._r.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), FUENTE_CODIGO)
        r.font.size = Pt(8)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def agregar_cita(doc, texto, base_dir):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.left_indent, pf.space_after = Cm(0.4), Pt(6)
    pPr = p._p.get_or_add_pPr()
    sombrear(pPr, 'FEF3C7')
    borde = OxmlElement('w:pBdr')
    izq = OxmlElement('w:left')
    for k, v in (('val', 'single'), ('sz', '18'), ('space', '6'), ('color', 'D97706')):
        izq.set(qn(f'w:{k}'), v)
    borde.append(izq)
    pPr.append(borde)
    poner_texto(p, texto, base_dir, tam=10)


def agregar_regla(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    pPr = p._p.get_or_add_pPr()
    b = OxmlElement('w:pBdr')
    e = OxmlElement('w:bottom')
    for k, v in (('val', 'single'), ('sz', '6'), ('space', '1'), ('color', 'D6D3D1')):
        e.set(qn(f'w:{k}'), v)
    b.append(e)
    pPr.append(b)


def volcar(doc, bloques, base_dir, desplazar, portada=None):
    """Escribe los bloques en el documento. `desplazar`: 0 = `#` es el título; 1 = `#` es Heading 1."""
    primero = True
    for b in bloques:
        tipo = b[0]
        if tipo == 'h':
            nivel, texto = b[1], b[2]
            if nivel == 1 and not desplazar:
                p = doc.add_paragraph(style='Title')
                poner_texto(p, texto, base_dir)
                if portada:
                    portada(doc)
                primero = False
                continue
            n = max(1, min(nivel if desplazar else nivel - 1, 4))
            p = doc.add_paragraph(style=f'Heading {n}')
            if desplazar and nivel == 1:
                p.paragraph_format.page_break_before = True
            poner_texto(p, texto, base_dir)
        elif tipo == 'p':
            p = doc.add_paragraph()
            poner_texto(p, b[1], base_dir)
        elif tipo == 'quote':
            agregar_cita(doc, b[1], base_dir)
        elif tipo == 'bullet':
            p = doc.add_paragraph(style='List Bullet' if b[1] == 0 else 'List Bullet 2')
            poner_texto(p, b[2], base_dir)
        elif tipo == 'num':
            p = doc.add_paragraph()
            pf = p.paragraph_format
            pf.left_indent, pf.first_line_indent, pf.space_after = Cm(0.9 + 0.7 * b[1]), Cm(-0.6), Pt(2)
            run_base(p, f'{b[2]}.  ')
            poner_texto(p, b[3], base_dir)
        elif tipo == 'table':
            agregar_tabla(doc, b[1], base_dir)
        elif tipo == 'code':
            if b[1] == 'mermaid':
                continue
            agregar_codigo(doc, b[2])
        elif tipo == 'img':
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            agregar_imagen(p, b[2], base_dir, Cm(16), b[1])
            if b[1]:
                c = doc.add_paragraph()
                c.alignment = WD_ALIGN_PARAGRAPH.CENTER
                run_base(c, b[1], 9, cursiva=True, color=GRIS_TEXTO)
        elif tipo == 'hr':
            agregar_regla(doc)


# ------------------------------------------------------------------------------------------ portadas
def linea_meta(doc, etiqueta, valor, resaltar=False):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(1)
    run_base(p, f'{etiqueta}: ', 10, True, color=GRIS_TEXTO)
    run_base(p, valor, 10, color=GRIS_TEXTO, resaltar=resaltar)


def portada_individual(numero):
    def f(doc):
        linea_meta(doc, 'Proyecto', PROYECTO)
        linea_meta(doc, 'Curso', CURSO)
        linea_meta(doc, 'Integrantes, docente e institución', '[Completar: ver Práctica 1]', resaltar=True)
        linea_meta(doc, 'Fecha', date.today().strftime('%d/%m/%Y'))
        agregar_regla(doc)
    return f


def portada_completa(doc, indice):
    for _ in range(5):
        doc.add_paragraph()
    p = doc.add_paragraph(style='Title')
    p.add_run('Portafolio de Prácticas de Campo')
    p = doc.add_paragraph()
    run_base(p, CURSO, 16, True, color=GRIS_TEXTO)
    p = doc.add_paragraph()
    run_base(p, PROYECTO, 12, color=GRIS_TEXTO)
    agregar_regla(doc)
    linea_meta(doc, 'Integrantes', '[Completar: apellidos y nombres de cada integrante]', resaltar=True)
    linea_meta(doc, 'Institución', '[Completar: nombre de la universidad o instituto]', resaltar=True)
    linea_meta(doc, 'Docente', '[Completar: nombre del docente]', resaltar=True)
    linea_meta(doc, 'Periodo académico', '[Completar: ciclo o semestre]', resaltar=True)
    linea_meta(doc, 'Fecha', date.today().strftime('%d/%m/%Y'))
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
    p = doc.add_paragraph(style='Heading 1')
    p.add_run('Contenido')
    for n, titulo in indice:
        pp = doc.add_paragraph()
        pp.paragraph_format.space_after = Pt(3)
        run_base(pp, f'Práctica {n}.  ', 11, True, color=ROJO_RGB)
        run_base(pp, titulo, 11)
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    run_base(p, 'Use el panel de navegación de Word (Vista > Panel de navegación) para ir directamente a cada práctica y a cada sección.', 9, cursiva=True, color=GRIS_TEXTO)


# ------------------------------------------------------------------------------------------ programa principal
def leer(archivo):
    return open(os.path.join(PRACT, archivo), encoding='utf8').read()


def titulo_de(texto):
    m = re.search(r'^#\s+(.*)$', texto, re.M)
    return m.group(1).strip() if m else ''


def main():
    os.makedirs(SALIDA, exist_ok=True)
    archivos = sorted(f for f in os.listdir(PRACT) if re.match(r'PC\d\d-.*\.md$', f))
    encabezado = f'{PROYECTO} · {CURSO}'
    resumen = []
    for f in archivos:
        clave = f[:4]
        numero = int(clave[2:])
        texto = leer(f)
        titulo = titulo_de(texto)
        doc = nuevo_documento(titulo, encabezado)
        volcar(doc, leer_bloques(texto), PRACT, 0, portada_individual(numero))
        ruta = os.path.join(SALIDA, NOMBRES[clave] + '.docx')
        doc.save(ruta)
        resumen.append((numero, re.sub(r'^Práctica de Campo \d+ — ', '', titulo)))
        print('listo', os.path.basename(ruta), f'{os.path.getsize(ruta) / 1e6:.1f} MB')

    # portafolio completo
    doc = nuevo_documento('Portafolio de Prácticas de Campo', encabezado)
    portada_completa(doc, resumen)
    for f in archivos:
        texto = leer(f)
        bloques = leer_bloques(texto)
        volcar(doc, bloques, PRACT, 1)
    ruta = os.path.join(SALIDA, 'Portafolio-completo.docx')
    doc.save(ruta)
    print('listo', os.path.basename(ruta), f'{os.path.getsize(ruta) / 1e6:.1f} MB')


if __name__ == '__main__':
    sys.exit(main())
