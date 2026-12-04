"""Genera el INFORME FINAL (estructura de la rúbrica: caps. I a VIII, referencias y anexos A a P) con datos REALES.
Lo que solo puede aportar el equipo (nombres, docente, video, URL de GitHub, TestLink ejecutado) queda como [Completar] resaltado.
Uso: python scripts/portafolio/informe_final.py
"""
import csv
import json
import os
import sys

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import datos as D  # noqa: E402
import resultados  # noqa: E402

RAIZ = resultados.RAIZ
PR = os.path.join(RAIZ, 'docs', 'practicas')
DIA = os.path.join(PR, 'diagramas')
CAP = os.path.join(PR, 'evidencias', 'capturas')
JM = os.path.join(PR, 'evidencias', 'jmeter')
GRA = os.path.join(PR, 'evidencias', 'graficos')
os.makedirs(GRA, exist_ok=True)
R = json.load(open(os.path.join(PR, 'datos', 'resumen.json'), encoding='utf8'))
PRUEBAS = resultados.cargar()
T, P, COB = R['totales'], R['pruebas'], R['cobertura_total']
N_RQ_OK = sum(1 for r in R['rq'] if r['verificado'])
ROJO = RGBColor(0x99, 0x1B, 0x1B)
GRIS = RGBColor(0x57, 0x53, 0x4E)


def c(v):  # coma decimal
    return str(v).replace('.', ',')


# ============================================================ gráficos propios
def graficos():
    plt.rcParams.update({'font.family': 'DejaVu Sans', 'axes.spines.top': False, 'axes.spines.right': False})
    fig, ax = plt.subplots(figsize=(8, 4))
    s = R['por_suite']
    ax.barh([x['nombre'] for x in s][::-1], [x['aprobados'] for x in s][::-1], color='#15803D', label='Aprobados')
    ax.barh([x['nombre'] for x in s][::-1], [x['no_ejecutados'] for x in s][::-1], left=[x['aprobados'] for x in s][::-1], color='#D97706', label='No ejecutados')
    ax.set_title('Casos de prueba por suite')
    ax.legend(frameon=False)
    fig.tight_layout()
    fig.savefig(os.path.join(GRA, 'casos-por-suite.png'), dpi=160)
    plt.close(fig)

    fig, ax = plt.subplots(1, 2, figsize=(9, 3.6))
    sev = R['severidad']
    ax[0].bar(sev.keys(), sev.values(), color=['#7F1D1D', '#991B1B', '#D97706', '#78716C'])
    ax[0].set_title('Defectos por severidad')
    for i, v in enumerate(sev.values()):
        ax[0].text(i, v + 0.1, v, ha='center')
    ax[1].barh([x['nombre'] for x in R['defectos_por_tipo']][::-1], [x['cantidad'] for x in R['defectos_por_tipo']][::-1], color='#991B1B')
    ax[1].set_title('Defectos por tipo')
    fig.tight_layout()
    fig.savefig(os.path.join(GRA, 'defectos.png'), dpi=160)
    plt.close(fig)

    fig, ax = plt.subplots(figsize=(7, 3.4))
    etq = ['Sentencias', 'Ramas', 'Funciones', 'Líneas']
    val = [COB['statements'], COB['branches'], COB['functions'], COB['lines']]
    ax.bar(etq, val, color='#991B1B')
    ax.set_ylim(0, 100)
    ax.set_title('Cobertura de código (Vitest, %)')
    for i, v in enumerate(val):
        ax.text(i, v + 1.5, c(f'{v:.1f}'), ha='center')
    fig.tight_layout()
    fig.savefig(os.path.join(GRA, 'cobertura.png'), dpi=160)
    plt.close(fig)

    fig, ax = plt.subplots(figsize=(7.5, 3.4))
    a, z = R['metricas_codigo']['antes']['advertencias'], R['metricas_codigo']['despues']['advertencias']
    claves = [('complexity', 'Funciones complejas'), ('max-lines-per-function', 'Funciones largas'), ('max-lines', 'Archivos largos')]
    x = range(3)
    ax.bar([i - 0.2 for i in x], [a[k] for k, _ in claves], 0.4, color='#78716C', label='Antes')
    ax.bar([i + 0.2 for i in x], [z[k] for k, _ in claves], 0.4, color='#991B1B', label='Después')
    ax.set_xticks(list(x))
    ax.set_xticklabels([n for _, n in claves])
    ax.set_title('Mantenibilidad: antes y después de refactorizar')
    ax.legend(frameon=False)
    fig.tight_layout()
    fig.savefig(os.path.join(GRA, 'refactorizacion.png'), dpi=160)
    plt.close(fig)


graficos()

# ============================================================ documento
doc = Document()
doc.styles['Normal'].font.name = 'Calibri'
doc.styles['Normal'].font.size = Pt(11)
doc.styles['Normal'].paragraph_format.space_after = Pt(6)
for nombre, tam, antes in (('Heading 1', 18, 0), ('Heading 2', 14, 14), ('Heading 3', 12, 10)):
    e = doc.styles[nombre]
    e.font.name = 'Cambria'
    e.font.size = Pt(tam)
    e.font.bold = True
    e.font.color.rgb = ROJO
    e.paragraph_format.space_before = Pt(antes)
    e.paragraph_format.space_after = Pt(6)
    e.paragraph_format.keep_with_next = True
doc.styles['Heading 1'].paragraph_format.page_break_before = True
for s in doc.sections:
    s.left_margin = s.right_margin = Cm(2.3)
    s.top_margin = s.bottom_margin = Cm(2.2)

_fig = [0]


def h1(t):
    return doc.add_heading(t, 1)


def h2(t):
    return doc.add_heading(t, 2)


def h3(t):
    return doc.add_heading(t, 3)


def para(t, negrita=False, cursiva=False):
    p = doc.add_paragraph()
    r = p.add_run(t)
    r.bold, r.italic = negrita, cursiva
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return p


def bullets(items):
    for t in items:
        doc.add_paragraph(t, style='List Bullet')


def numerada(items):
    for t in items:
        doc.add_paragraph(t, style='List Number')


def pend(t):
    p = doc.add_paragraph()
    r = p.add_run(f'[Completar: {t}]')
    r.font.highlight_color = WD_COLOR_INDEX.YELLOW
    return p


def nota(t):
    p = doc.add_paragraph()
    r = p.add_run('Nota: ' + t)
    r.italic = True
    r.font.size = Pt(10)
    r.font.color.rgb = GRIS


def tabla(cab, filas, anchos=None, tam=9.5):
    t = doc.add_table(rows=1, cols=len(cab))
    t.style = 'Light Grid Accent 1'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for ce, h in zip(t.rows[0].cells, cab):
        ce.text = ''
        r = ce.paragraphs[0].add_run(str(h))
        r.bold = True
        r.font.size = Pt(tam)
    for f in filas:
        for ce, v in zip(t.add_row().cells, f):
            ce.text = ''
            r = ce.paragraphs[0].add_run(str(v))
            r.font.size = Pt(tam)
            if str(v).startswith('[Completar'):
                r.font.highlight_color = WD_COLOR_INDEX.YELLOW
    if anchos:
        for row in t.rows:
            for ce, w in zip(row.cells, anchos):
                ce.width = Cm(w)
    if len(t.rows) <= 14:  # las tablas cortas no se parten entre páginas
        for row in t.rows[:-1]:
            for ce in row.cells:
                for pp in ce.paragraphs:
                    pp.paragraph_format.keep_with_next = True
    doc.add_paragraph()


def figura(ruta, leyenda, ancho=15.5, alto_max=19.0):
    if not os.path.exists(ruta):
        pend(f'falta la imagen {os.path.basename(ruta)}')
        return
    w, h = Image.open(ruta).size
    ancho = min(ancho, alto_max * w / h)
    doc.add_picture(ruta, width=Cm(ancho))
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.paragraphs[-1].paragraph_format.keep_with_next = True
    _fig[0] += 1
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(f'Figura {_fig[0]}. {leyenda}')
    r.italic = True
    r.font.size = Pt(9.5)
    r.font.color.rgb = GRIS


def codigo(lineas):
    for l in lineas:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(l)
        r.font.name = 'Consolas'
        r.font.size = Pt(9)
    doc.add_paragraph()


def campo(par, instr):
    run = par.add_run()
    for tipo, txt in (('begin', None), (None, instr), ('separate', None), (None, 'text'), ('end', None)):
        if tipo:
            e = OxmlElement('w:fldChar')
            e.set(qn('w:fldCharType'), tipo)
        elif txt == 'text':
            e = OxmlElement('w:t')
            e.text = 'Haga clic derecho y elija "Actualizar campos".'
        else:
            e = OxmlElement('w:instrText')
            e.set(qn('xml:space'), 'preserve')
            e.text = txt
        run._r.append(e)


def centrado(t, tam=12, neg=False, color=None, resaltar=False, antes=0, despues=6):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(antes), Pt(despues)
    r = p.add_run(t)
    r.font.size, r.bold = Pt(tam), neg
    if color:
        r.font.color.rgb = color
    if resaltar:
        r.font.highlight_color = WD_COLOR_INDEX.YELLOW


# ---------------- encabezado y pie ----------------
sec = doc.sections[0]
sec.different_first_page_header_footer = True
sec.header.paragraphs[0].text = 'Informe final · Sistema de gestión y seguimiento de proyectos sociales de FONCODES'
sec.header.paragraphs[0].runs[0].font.size = Pt(9)
sec.header.paragraphs[0].runs[0].font.color.rgb = GRIS
pie = sec.footer.paragraphs[0]
pie.alignment = WD_ALIGN_PARAGRAPH.RIGHT
pie.add_run('Calidad y Pruebas de Software · Página ').font.size = Pt(9)
rr = pie.add_run()
for tipo in ('begin', None, 'end'):
    if tipo:
        e = OxmlElement('w:fldChar')
        e.set(qn('w:fldCharType'), tipo)
    else:
        e = OxmlElement('w:instrText')
        e.set(qn('xml:space'), 'preserve')
        e.text = 'PAGE'
    rr._r.append(e)

# ============================================================ CARÁTULA
centrado('[Completar: nombre de la institución]', 16, True, ROJO, True, 20, 4)
centrado('Carrera: Ingeniería de Sistemas Computacionales', 12, False, GRIS, False, 0, 36)
centrado('INFORME FINAL DEL PROYECTO INTEGRADOR', 24, True, ROJO, False, 20, 8)
centrado('Sistema web de gestión y seguimiento de proyectos sociales de FONCODES', 15, False, GRIS, False, 0, 8)
centrado('Calidad y pruebas de software aplicadas al proyecto', 12, False, GRIS, False, 0, 30)
tc = doc.add_table(rows=0, cols=2)
tc.style = 'Table Grid'
tc.alignment = WD_TABLE_ALIGNMENT.CENTER
for k, v in [('Curso', 'Calidad y Pruebas de Software'), ('Código', 'ISOF1401A'), ('Periodo', '2026-2'), ('Docente', '[Completar]'), ('Fecha de presentación', '[Completar]')]:
    f = tc.add_row().cells
    f[0].text = ''
    f[0].paragraphs[0].add_run(k).bold = True
    f[1].text = ''
    r = f[1].paragraphs[0].add_run(v)
    if v.startswith('[Completar'):
        r.font.highlight_color = WD_COLOR_INDEX.YELLOW
    f[0].width, f[1].width = Cm(5), Cm(10)
centrado('Integrantes', 14, True, ROJO, False, 22, 6)
ti = doc.add_table(rows=1, cols=3)
ti.style = 'Table Grid'
ti.alignment = WD_TABLE_ALIGNMENT.CENTER
for ce, h in zip(ti.rows[0].cells, ['N.º', 'Apellidos y nombres', 'Código']):
    ce.text = ''
    ce.paragraphs[0].add_run(h).bold = True
for i in range(1, 7):
    f = ti.add_row().cells
    f[0].text = str(i)
    for k in (1, 2):
        f[k].text = ''
        f[k].paragraphs[0].add_run('[Completar]').font.highlight_color = WD_COLOR_INDEX.YELLOW
for row in ti.rows:
    for ce, w in zip(row.cells, (1.5, 10.5, 3.5)):
        ce.width = Cm(w)

# ============================================================ ÍNDICE
h1('ÍNDICE GENERAL')
campo(doc.add_paragraph(), 'TOC \\o "1-2" \\h \\z \\u')

# ============================================================ PRESENTACIÓN
h1('PRESENTACIÓN')
para('El presente proyecto tiene como finalidad desarrollar y evaluar un Sistema web de gestión y seguimiento de proyectos sociales de FONCODES (Fondo de Cooperación para el Desarrollo Social, Perú), aplicando fundamentos, modelos, técnicas y herramientas de calidad de software. El sistema permite registrar proyectos, sus actividades y metas, el presupuesto programado y ejecutado, los responsables y las evidencias, y emite indicadores y reportes. Se complementa con un portal público mejorado (mapa de intervenciones, consulta de beneficiarios y mesa de partes).')
para('Durante el desarrollo se aplicaron prácticas ágiles, diseño de casos de prueba, pruebas unitarias, pruebas funcionales automatizadas, pruebas de rendimiento y evaluación de accesibilidad. Se emplearon JUnit, Cucumber, Selenium y JMeter, además de Vitest y Playwright, y se prepararon los casos para TestLink.')
para(f'Este informe presenta resultados reales: {P["total"]} pruebas automatizadas ejecutadas, {T["total"]} casos de prueba diseñados ({T["aprobado"]} aprobados y {T["no_ejecutado"]} no ejecutado{"s" if T["no_ejecutado"] != 1 else ""}), {R["defectos_total"]} defectos registrados y corregidos, cobertura de código de {c(COB["lines"])} % en líneas y una prueba de carga de 30.000 peticiones sin errores. Todo lo que no pudo ejecutarse se declara como pendiente y no se presenta como logrado.')

# ============================================================ CAPÍTULO I
h1('CAPÍTULO I. GENERALIDADES DEL PROYECTO')
h2('1.1. Título del proyecto')
para('Sistema web de gestión y seguimiento de proyectos sociales de FONCODES, con portal público de consulta, y su evaluación de calidad.')
h2('1.2. Descripción del proyecto')
para('Aplicación web que centraliza el seguimiento de proyectos sociales: registro de proyectos y actividades con metas y plazos, control del presupuesto programado frente al ejecutado, asignación de responsables, registro de evidencias, historial de cambios, tablero de indicadores y seis reportes exportables a CSV. Incluye una API REST (Express) y una base de datos MySQL con restricciones de integridad; sin la API funciona en modo local (localStorage).')
h2('1.3. Planteamiento del problema')
para('El seguimiento de proyectos sociales suele quedar repartido en hojas de cálculo, documentos y registros manuales. Esto ocasiona:')
bullets(['Errores y duplicidad en el registro de proyectos y actividades.', 'Retrasos que se detectan tarde, cuando ya afectaron al proyecto.', 'Gastos que superan lo programado sin una alerta oportuna.', 'Evidencias dispersas y sin trazabilidad.', 'Demoras para emitir reportes y poca información para decidir.'])
para('Se propone un sistema web que automatice estos procesos y cuya calidad se verifique con pruebas reproducibles.')
h2('1.4. Objetivos del proyecto')
h3('1.4.1. Objetivo general')
para('Desarrollar un sistema web de gestión y seguimiento de proyectos sociales, aplicando técnicas y herramientas de calidad de software para evaluar su funcionamiento, rendimiento y accesibilidad.')
h3('1.4.2. Objetivos específicos')
numerada(['Identificar y documentar los requerimientos funcionales y no funcionales.', 'Diseñar e implementar la solución de software.', 'Elaborar y ejecutar casos de prueba.', 'Automatizar pruebas unitarias y funcionales.', 'Evaluar el rendimiento del sistema.', 'Analizar métricas de calidad y proponer mejoras.'])
h2('1.5. Justificación del proyecto')
para('Un sistema de seguimiento solo aporta valor si sus datos son confiables. Por eso el proyecto no se limita a construir funciones: cada requisito se enlaza con historias, criterios y casos de prueba, y los resultados provienen de ejecuciones reales. Así se puede afirmar con evidencia qué funciona, qué falla y qué aún no se ha verificado, lo que reduce el riesgo de que decisiones sobre inversión social se tomen con información errónea.')
h2('1.6. Alcance y limitaciones')
h3('Alcance')
bullets(['Módulos: proyectos, actividades y metas, presupuesto, responsables, evidencias e historial, reportes e indicadores, persistencia (API y MySQL), portal público y accesibilidad.', 'Pruebas: unitarias, de integración, de API, de interfaz, BDD, funcionales de punta a punta, de rendimiento y de accesibilidad.'])
h3('Limitaciones')
bullets(['MySQL se probó en un contenedor Docker local con datos de demostración; falta repetirlo en un servidor de producción.', 'La API no tiene autenticación ni autorización.', 'Las pruebas de navegador se ejecutaron solo en Microsoft Edge.', 'Los datos del portal y del sistema son de demostración.', 'TestLink no se ejecutó: se generó el archivo de importación.', 'La prueba manual con lector de pantalla (CP-054) no se realizó.'])
h2('1.7. Usuarios del sistema')
tabla(['Usuario', 'Necesidad principal', 'Historias'], [
    ['Jefe de proyecto', 'Registrar proyectos y actividades; ver retrasos e historial', 'HU-01, HU-03, HU-05, HU-09'],
    ['Administrador', 'Evitar duplicados; gestionar presupuesto y responsables', 'HU-02, HU-06, HU-07'],
    ['Monitor', 'Actualizar el avance y registrar evidencias', 'HU-04, HU-08'],
    ['Gerente', 'Ver indicadores y exportar reportes', 'HU-10'],
    ['Ciudadano', 'Consultar si es beneficiario y presentar un trámite', 'HU-13, HU-14'],
    ['Persona con discapacidad / teclado / lector de pantalla', 'Usar el sistema sin ratón y con etiquetas claras', 'HU-12'],
], [4.5, 8, 4])
h2('1.8. Tecnologías y herramientas utilizadas')
tabla(['Categoría', 'Tecnologías'], [
    ['Interfaz', 'React 19, TypeScript 5.9, Vite 8, Tailwind CSS 4'],
    ['Servidor y datos', 'Node 24, Express 5, mysql2, MySQL 8.4 (InnoDB, utf8mb4)'],
    ['Pruebas unitarias e integración', 'Vitest 5, Testing Library, Supertest; JUnit 5 (Java 24, Maven 3.9.9, JaCoCo)'],
    ['BDD', 'Cucumber JS y Cucumber-JVM (Gherkin en español)'],
    ['Pruebas de interfaz', 'Playwright (Edge), Selenium WebDriver 4.51 (Edge)'],
    ['Rendimiento y accesibilidad', 'Apache JMeter 5.6.3, Lighthouse 13, ESLint con jsx-a11y'],
    ['Gestión de pruebas', 'Libro Excel de casos; XML de importación para TestLink'],
    ['Calidad del código', 'ESLint (complejidad y tamaño), jscpd (duplicación), TypeScript'],
    ['Control de versiones e integración', 'Git; GitHub Actions (flujo definido)'],
    ['Despliegue', 'Docker Compose: Nginx 1.27, Node 24 y MySQL 8.4'],
], [5, 11.5])
h2('1.9. Organización del equipo de trabajo')
para('Roles y responsabilidades del equipo (completar con los datos reales de los integrantes):')
tabla(['Integrante', 'Rol', 'Responsabilidades'], [['[Completar]', 'Líder de proyecto', '[Completar]'], ['[Completar]', 'Analista y diseño', '[Completar]'], ['[Completar]', 'Desarrollo', '[Completar]'], ['[Completar]', 'Pruebas automatizadas', '[Completar]'], ['[Completar]', 'Pruebas de rendimiento y accesibilidad', '[Completar]'], ['[Completar]', 'Documentación y evidencias', '[Completar]']], [4.5, 5, 7])

# ============================================================ CAPÍTULO II
h1('CAPÍTULO II. ANÁLISIS Y REQUERIMIENTOS DEL SOFTWARE')
h2('2.1. Descripción de la solución propuesta')
para('Un sistema web de tres componentes: presentación (React), aplicación (API Express con reglas de negocio) y datos (MySQL). La interfaz puede funcionar sin servidor en modo local. Las reglas de negocio (validaciones, estados de actividad, avance, presupuesto) están centralizadas en módulos puros para poder probarlas sin interfaz.')
h2('2.2. Requerimientos funcionales')
tabla(['Código', 'Módulo', 'Requerimiento'], [[r[0], D.MODULOS[r[1]], r[2]] for r in D.REQUISITOS], [1.8, 4, 10.7])
h2('2.3. Requerimientos no funcionales')
tabla(['Código', 'Requerimiento', 'Criterio de evaluación', 'Resultado medido'], [
    ['RNF-01', 'Tiempos de respuesta aceptables', 'API con p95 menor a 200 ms con 200 usuarios', 'p95 = 40 ms (JMeter)'],
    ['RNF-02', 'Interfaz comprensible y accesible', 'Lighthouse de accesibilidad ≥ 90', '100 en las 4 mediciones'],
    ['RNF-03', 'Validación de los datos ingresados', 'Rechazo de datos inválidos con mensaje por campo', 'Verificado (valores límite y API)'],
    ['RNF-04', 'Información consistente', 'Restricciones de integridad en la base de datos', 'Comprobadas en MySQL 8.4 (Docker): 6 restricciones y cascada'],
    ['RNF-05', 'Acceso mediante autenticación', 'Inicio de sesión y roles', 'No implementado (riesgo R-02)'],
    ['RNF-06', 'Mantenibilidad', 'Reducir complejidad y archivos largos', f'Complejidad de {R["metricas_codigo"]["antes"]["advertencias"]["complexity"]} a {R["metricas_codigo"]["despues"]["advertencias"]["complexity"]} funciones'],
], [1.6, 4.6, 5.3, 5])
h2('2.4. Historias de usuario')
tabla(['ID', 'Como…', 'Quiero…', 'Prioridad'], [[h[0], h[2], h[3], h[5]] for h in D.HISTORIAS], [1.5, 3.2, 10, 1.8], 9)
h2('2.5. Criterios de aceptación')
para(f'Las {R["historias"]} historias tienen {R["criterios"]} criterios de aceptación, escritos en formato Dado-Cuando-Entonces (la lista completa está en el Anexo A). Ejemplo:')
ca = D.CRITERIOS[0]
tabla(['Criterio', 'Escenario', 'Precondición', 'Dado / Cuando / Entonces'], [[ca[0], ca[2], ca[3], ca[4].replace('\n', ' · ')]], [1.8, 3, 3.5, 8.2], 9)
h2('2.6. Modelo de casos de uso')
para('Cada historia de usuario se asocia a un caso de uso. El diagrama muestra los cinco actores del sistema y sus casos de uso; los identificadores HU indican la historia que origina cada caso.')
figura(os.path.join(DIA, 'casos-de-uso.png'), 'Diagrama de casos de uso del sistema', 12, 17)
h3('Especificación del caso de uso principal: CU-01 Registrar actividad')
tabla(['Elemento', 'Descripción'], [
    ['Actor', 'Jefe de proyecto'], ['Precondición', 'Existe el proyecto y el responsable'],
    ['Flujo principal', '1) Abrir el proyecto. 2) Elegir "Nueva actividad". 3) Completar nombre, responsable, fechas, meta y unidad. 4) El sistema valida. 5) Guardar. 6) El sistema registra el cambio en el historial. 7) El avance del proyecto se recalcula.'],
    ['Flujos alternativos', 'Fechas fuera del periodo del proyecto, avance fuera de 0 a 100, meta no numérica o actividad sin nombre: el sistema rechaza el registro y muestra el mensaje junto al campo.'],
    ['Postcondición', 'La actividad aparece en la lista del proyecto y en el historial'],
], [3.5, 13])
h2('2.7. Diagrama de clases de diseño')
figura(os.path.join(DIA, 'clases-diseno.png'), 'Diagrama de clases de diseño', 16)
h2('2.8. Diagrama de paquetes')
figura(os.path.join(DIA, 'paquetes.png'), 'Diagrama de paquetes: navegador, servidor y base de datos', 11, 20)
h2('2.9. Diseño de base de datos')
e = R['esquema']
para(f'El esquema tiene {e["N_TABLAS"]} tablas, {e["N_PK"]} claves primarias, {e["N_FK"]} claves foráneas, {e["N_UQ"]} restricciones únicas, {e["N_CK"]} restricciones CHECK y {e["N_IX"]} índices, además de la vista v_resumen_presupuesto. El motor es MySQL 8.4 con InnoDB y utf8mb4. Los archivos están en la carpeta database/.')
figura(os.path.join(DIA, 'er.png'), 'Modelo entidad-relación', 10.5, 20)
nota('El esquema se ejecutó en MySQL 8.4 dentro de Docker: las 6 restricciones rechazaron lo inválido con el código de error esperado, la cascada borró lo asociado y los conteos y avances coinciden con lo calculado (docs/practicas/datos/mysql-ejecucion.json). Falta repetirlo en un servidor de producción.')
h2('2.10. Trazabilidad entre requisitos y pruebas')
para(f'Cadena completa: {R["requisitos"]} requisitos → {R["historias"]} historias → {R["criterios"]} criterios → {T["total"]} casos de prueba → {R["defectos_total"]} defectos. El estado de cada caso se calcula leyendo los reportes reales de ejecución.')
tabla(['Requisito', 'Módulo', 'Casos', 'Aprobados', 'Sin ejecutar', 'Verificado'], [[r['rq'], r['modulo'], r['casos'], r['aprobados'], r['sin_ejecutar'], 'Sí' if r['verificado'] else 'No'] for r in R['rq']], [2.5, 5.5, 2, 2.5, 2.5, 2.5])

# ============================================================ CAPÍTULO III
h1('CAPÍTULO III. FUNDAMENTOS Y ESTRATEGIA DE CALIDAD')
h2('3.1. Fundamentos de calidad de software')
para('La calidad de software es el grado en que un producto satisface las necesidades declaradas e implícitas de sus usuarios (ISO/IEC 25010). Se distingue entre verificación (¿construimos el producto correctamente?, mediante revisiones y pruebas contra los requisitos) y validación (¿construimos el producto correcto?, mediante criterios de aceptación y uso). El aseguramiento de calidad abarca todo el proceso; las pruebas son una de sus actividades y solo demuestran la presencia de defectos, no su ausencia.')
h2('3.2. Modelo de calidad ISO/IEC 25010')
para('Se evaluaron las ocho características del modelo de calidad del producto:')
tabla(['Característica', 'Cómo se evaluó', 'Evidencia'], [
    ['Adecuación funcional', 'Casos de prueba por requisito', f'{T["aprobado"]} de {T["total"]} casos aprobados; {N_RQ_OK} de {len(R["rq"])} requisitos verificados'],
    ['Eficiencia de desempeño', 'JMeter y Lighthouse', 'p95 de 40 ms con 200 usuarios; rendimiento Lighthouse de 95 a 99'],
    ['Compatibilidad', 'Pruebas en navegador', 'Solo Edge (limitación); la API devuelve JSON estándar'],
    ['Usabilidad', 'Validación con mensajes, accesibilidad', 'Mensajes por campo; accesibilidad Lighthouse 100'],
    ['Fiabilidad', 'Manejo de errores y pruebas repetibles', '0 pruebas fallidas; errores controlados sin detalles internos'],
    ['Seguridad', 'Casos de seguridad y revisión', '3 casos aprobados; falta autenticación (R-02)'],
    ['Mantenibilidad', 'ESLint, jscpd y refactorización', f'Duplicación {c(round(R["metricas_codigo"]["despues"]["dup"]["porcentaje"], 2))} %; complejidad reducida'],
    ['Portabilidad', 'Ejecución en otro entorno', 'Modo local sin servidor; CI definido (Windows y Linux por ejecutarse)'],
], [3.8, 5, 7.7])
h2('3.3. Aplicación de atributos de calidad')
para('Se priorizaron la adecuación funcional, la fiabilidad y la usabilidad (accesibilidad), porque el sistema administra información que sustenta decisiones de inversión social. La eficiencia se verificó con carga controlada. La seguridad quedó como riesgo abierto: se probaron las defensas básicas, pero no existe autenticación.')
h2('3.4. Calidad interna, externa y en uso')
tabla(['Tipo', 'Qué mide', 'Indicadores usados'], [
    ['Calidad interna', 'El código y su diseño', 'Complejidad, tamaño de funciones y archivos, duplicación, cobertura de código, SOLID'],
    ['Calidad externa', 'El comportamiento al ejecutarse', 'Casos aprobados y fallidos, defectos, tiempos de respuesta, errores'],
    ['Calidad en uso', 'La experiencia de la persona usuaria', 'Accesibilidad, mensajes de error claros, flujo completo en Selenium'],
], [3.5, 5, 8])
h2('3.5. Metodología ágil utilizada: Scrum o XP')
para('El desarrollo siguió prácticas de Programación Extrema (XP) que se pueden comprobar en el repositorio:')
bullets(['Historias de usuario con criterios de aceptación como unidad de trabajo.', 'Pruebas automatizadas escritas junto al código y ejecutadas continuamente.', 'Refactorización continua con la suite en verde antes y después (12 refactorizaciones).', 'Integración continua definida (GitHub Actions) y versiones registradas en el CHANGELOG.', 'Entregas pequeñas: versiones 0.5.0, 0.9.0 y 1.0.0.'])
pend('si el equipo aplicó Scrum (sprints, reuniones diarias, revisión y retrospectiva), indicar fechas, duración de los sprints y evidencias; si no, dejar solo las prácticas XP de arriba')
h2('3.6. Estrategia de aseguramiento de calidad')
bullets(['Prevenir: criterios de aceptación y validaciones centralizadas.', 'Detectar: pruebas automatizadas en varios niveles, ejecutadas en cada cambio.', 'Corregir: registro de defectos con causa y regresión (cada defecto genera una prueba).', 'Medir: cobertura, métricas de código, rendimiento y accesibilidad.', 'Mejorar: refactorización con métricas antes y después.'])
h2('3.7. Plan de pruebas de software')
tabla(['Elemento', 'Definición'], [
    ['Alcance', 'Los 9 módulos del sistema y el portal público'],
    ['Enfoque', 'Pirámide: muchas pruebas unitarias, menos de API e interfaz, pocas de punta a punta'],
    ['Entorno', 'Windows 11, Node 24, Java 24, Edge; Docker con Nginx, API y MySQL 8.4 (la prueba de carga usó la API con datos en memoria)'],
    ['Criterios de entrada', 'Código compilado sin errores de TypeScript ni de ESLint'],
    ['Criterios de salida', '0 casos fallidos; cobertura sobre los umbrales (85 / 75 / 80 / 85 %); defectos críticos corregidos'],
    ['Datos de prueba', 'Datos de demostración con fecha fija (22/10/2026) para que las pruebas no dependan del día'],
    ['Responsables y cronograma', '[Completar]'],
], [4, 12.5])
h2('3.8. Tipos de pruebas consideradas')
tabla(['Tipo', 'Casos', 'Aprobados', 'No ejecutados'], [[x['nombre'], x['casos'], x['aprobados'], x['no_ejecutados']] for x in R['por_tipo']], [6, 3, 3.5, 4])
h2('3.9. Herramientas seleccionadas para las pruebas')
tabla(['Tipo de prueba', 'Objetivo', 'Herramienta'], [
    ['Unitarias', 'Verificar funciones individuales', 'JUnit 5 (Java), Vitest (TypeScript)'],
    ['Funcionales', 'Validar los requerimientos en el navegador', 'Selenium WebDriver, Playwright'],
    ['BDD', 'Describir escenarios de aceptación', 'Cucumber con Gherkin en español'],
    ['Gestión', 'Administrar casos y resultados', 'Libro Excel; XML para TestLink'],
    ['Rendimiento', 'Evaluar carga y estrés', 'Apache JMeter'],
    ['Accesibilidad', 'Identificar barreras de acceso', 'Lighthouse, ESLint jsx-a11y'],
], [3.5, 7, 6])
h2('3.10. Consideraciones de accesibilidad e inclusión')
para('Se consideró desde el diseño: etiquetas en todos los campos, mensajes de error asociados al campo, navegación por teclado con enlace para saltar al contenido, estructura de encabezados, contraste suficiente y diseño adaptable a móviles. La historia HU-12 y la suite de accesibilidad verifican estos puntos (ver 6.7 y 8.2).')

# ============================================================ CAPÍTULO IV
h1('CAPÍTULO IV. DESARROLLO E IMPLEMENTACIÓN DEL SOFTWARE')
h2('4.1. Arquitectura de la solución')
tabla(['Capa', 'Componentes', 'Ubicación'], [
    ['Presentación', 'Portal público y sistema de gestión (React)', 'src/components, src/gestion/pages'],
    ['Aplicación', 'Estado, cliente HTTP y pasarela de datos (modo API o local)', 'src/gestion/store, src/gestion/api'],
    ['Lógica de negocio', 'Validaciones, estados, avance y presupuesto (módulos puros)', 'src/gestion/logic'],
    ['API', 'Rutas REST, servicio y repositorios', 'server/app, service, repo'],
    ['Datos', 'MySQL (MysqlRepo) o memoria (MemoryRepo)', 'database/, server/mysqlRepo'],
], [3.2, 8, 5.3])
para('Principios aplicados: SOLID (responsabilidad única en las pestañas de proyecto, abierto/cerrado en el registro de reportes, sustitución entre MemoryRepo y MysqlRepo con un contrato común, interfaces segregadas por agregado e inversión de dependencias mediante GestionGateway).')
h2('4.2. Diseño de la interfaz de usuario')
figura(os.path.join(CAP, 'gestion-01-tablero.png'), 'Tablero del sistema de gestión', 14)
figura(os.path.join(CAP, 'portal-01-inicio.png'), 'Portal público', 14)
h2('4.3. Implementación de los módulos')
tabla(['Módulo', 'Qué hace', 'Archivos principales'], [
    ['M1 Proyectos', 'Registro, edición, validación de duplicados', 'pages/Projects, logic.validateProject'],
    ['M2 Actividades y metas', 'Actividades, avance y cumplimiento de metas', 'pages/proyecto/ActivitiesTab'],
    ['M3 Presupuesto', 'Partidas programadas y ejecutadas', 'pages/proyecto/BudgetTab'],
    ['M4 Responsables', 'Alta y baja de responsables', 'pages/People'],
    ['M5 Evidencias e historial', 'Evidencias y registro de cambios', 'pages/proyecto/EvidenceTab, HistoryTab'],
    ['M6 Reportes e indicadores', 'Tablero y seis reportes con CSV', 'pages/Dashboard, reportes'],
    ['M7 Persistencia', 'API REST y MySQL', 'server/, database/'],
    ['M8 Portal público', 'Mapa, consulta de DNI y mesa de partes', 'src/components'],
    ['M9 Accesibilidad y calidad', 'Panel de pruebas QA y mejoras de accesibilidad', 'src/components/qa'],
], [4, 6.5, 6])
h2('4.4. Implementación de la base de datos')
para(f'Seis tablas con integridad referencial (borrado en cascada de actividades, partidas y evidencias al eliminar un proyecto; RESTRICT sobre responsables en uso), {e["N_CK"]} restricciones CHECK (por ejemplo montos no negativos y avance de 0 a 100) y una vista de resumen del presupuesto. El script database/ crea el esquema y los datos de demostración, y database/consultas_validacion.sql permite comprobar los conteos esperados.')
para('El despliegue con Docker (docker-compose.yml) levanta tres contenedores: Nginx con la interfaz, la API y MySQL 8.4. Al iniciar, MySQL carga el esquema y los datos de demostración en UTF-8 y crea el usuario de la aplicación con permisos mínimos (solo SELECT, INSERT, UPDATE y DELETE).')
figura(os.path.join(CAP, 'docker-01-tablero-mysql.png'), 'Tablero servido por Docker y conectado a la base de datos MySQL', 13)
h2('4.5. Repositorio y control de versiones')
tabla(['Elemento', 'Estado'], [['Control de versiones', f'Git, {R["commits"]} commits'], ['Historial de versiones', 'CHANGELOG.md (0.5.0, 0.9.0 y 1.0.0)'], ['Integración continua', 'GitHub Actions definido con trabajos de web, Java y MySQL; aún no ejecutado en GitHub'], ['URL del repositorio', '[Completar]']], [4.5, 12])
h2('4.6. Evidencias del funcionamiento del sistema')
for a, b in [('gestion-02-proyectos', 'Lista de proyectos'), ('gestion-03-validacion-formulario', 'Validación del formulario'), ('gestion-04-detalle-actividades', 'Detalle del proyecto: actividades'), ('gestion-05-presupuesto', 'Presupuesto programado y ejecutado'), ('gestion-07-reporte-retrasos', 'Reporte de actividades retrasadas'), ('portal-02-mapa-cusco', 'Mapa de intervenciones (Cusco)'), ('portal-03-consulta-dni', 'Consulta de beneficiario por DNI')]:
    figura(os.path.join(CAP, a + '.png'), b, 13)
h2('4.7. Estado de implementación de los requerimientos')
tabla(['Requisito', 'Implementado', 'Verificado con pruebas'], [[r['rq'], 'Sí', 'Sí' if r['verificado'] else f'Parcial ({r["sin_ejecutar"]} caso sin ejecutar)'] for r in R['rq']], [3, 4, 8])
nota('RNF-05 (autenticación) no está implementado. El caso sin ejecutar es la prueba manual con lector de pantalla.')

# ============================================================ CAPÍTULO V
h1('CAPÍTULO V. DISEÑO Y EJECUCIÓN DE PRUEBAS')
h2('5.1. Preparación del ambiente de pruebas')
tabla(['Componente', 'Versión / configuración'], [
    ['Sistema operativo', 'Windows 11'], ['Node.js / npm', 'Node 24 / npm 11'], ['Java / Maven', 'JDK 24 / Maven 3.9.9 (mvnw)'],
    ['Navegador', 'Microsoft Edge 158'], ['Vitest / Playwright / Selenium', 'Vitest 5 / Playwright 1.64 / Selenium 4.51'],
    ['JMeter', 'Apache JMeter 5.6.3'], ['Datos', 'MySQL 8.4 en Docker para las pruebas de base de datos; la vista previa no reenvía /api para no tocar la base real (DEF-14)'],
], [5, 11.5])
h2('5.2. Diseño de casos de prueba')
para(f'Se diseñaron {T["total"]} casos, cada uno con precondición, datos, pasos, resultado esperado, historia y criterio asociados. Están en docs/practicas/casos-de-prueba.xlsx y en el Anexo E. Ejemplo:')
c1 = D.CASOS[0]
tabla(['Campo', 'Descripción'], [['Identificador', c1['id']], ['Nombre', c1['nombre']], ['Historia / criterio', f'{c1["hu"]} / {c1["ca"]}'], ['Precondición', c1['pre']], ['Datos', c1['datos']], ['Pasos', c1['pasos'].replace('\n', ' ')], ['Resultado esperado', c1['esperado']], ['Estado', 'Aprobado']], [4, 12.5])
h2('5.3. Pruebas de caja negra')
para('Se aplicaron técnicas de caja negra, que verifican el comportamiento sin mirar el código: partición de equivalencia (entradas válidas e inválidas por campo), análisis de valores límite y pruebas de aceptación. Casos de valores límite:')
tabla(['Caso', 'Descripción'], [[x['id'], x['nombre']] for x in R['casos'] if x['tipo'] == 'Valores límite'], [2.5, 14])
para('Ejemplo de partición: el DNI se prueba con 7, 8 y 9 dígitos, con letras y vacío (CP-061); el avance se limita entre 0 y 100 (CP-012).')
h2('5.4. Pruebas de caja blanca')
para('Se aplicaron técnicas de caja blanca, que usan la estructura del código: cobertura de sentencias, ramas, funciones y líneas (Vitest con v8 y JaCoCo en Java) y análisis de complejidad ciclomática con ESLint.')
tabla(['Medición', 'Resultado', 'Umbral'], [['Sentencias (Vitest)', c(COB['statements']) + ' %', '85 %'], ['Ramas (Vitest)', c(COB['branches']) + ' %', '75 %'], ['Funciones (Vitest)', c(COB['functions']) + ' %', '80 %'], ['Líneas (Vitest)', c(COB['lines']) + ' %', '85 %']], [6, 4, 4])
figura(os.path.join(GRA, 'cobertura.png'), 'Cobertura de código', 11)
h2('5.5. Pruebas unitarias con JUnit')
para('Las reglas de negocio se replicaron en Java (paquete pe.foncodes.gestion) y se probaron con JUnit 5. Ejemplo real de prueba:')
codigo(['@Test', '@DisplayName("un proyecto válido se guarda y queda en el historial")', 'void registraProyecto() {', '    assertTrue(registro.registrar(proyecto).isEmpty());', '    assertEquals(1, registro.proyectos().size());', '    assertEquals("Proyecto creado: Biohuertos en Ccatcca", registro.historial().get(0));', '}'])
jun = [p for p in PRUEBAS if p['fuente'] == 'junit']
tabla(['Resultado', 'Valor'], [['Pruebas ejecutadas', len(jun)], ['Aprobadas', sum(p['estado'] == 'passed' for p in jun)], ['Fallidas', sum(p['estado'] == 'failed' for p in jun)]], [6, 4])
para('El detalle de cobertura con JaCoCo y la lista de pruebas están en el Anexo F.')
h2('5.6. Diseño de escenarios BDD con Gherkin')
para('Los escenarios se escriben en español con el vocabulario del negocio. Ejemplo real:')
codigo(['Escenario: No se permite registrar un código duplicado', '  Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" ...', '  Cuando registro el proyecto "pry-2026-001" llamado "Otro proyecto distinto" ...', '  Entonces el sistema rechaza el registro con el mensaje "Ya existe un proyecto', '           con ese código (registro duplicado)."', '  Y solo hay 1 proyecto registrado'])
h2('5.7. Automatización con Cucumber')
jvm = [p for p in PRUEBAS if p['fuente'] == 'cucumber-jvm']
js = [p for p in PRUEBAS if p['fuente'] == 'cucumber-js']
tabla(['Implementación', 'Qué prueba', 'Escenarios', 'Aprobados'], [['Cucumber-JVM', 'Reglas de negocio (Java)', len(jvm), sum(p['estado'] == 'passed' for p in jvm)], ['Cucumber JS', 'La aplicación en el navegador', len(js), sum(p['estado'] == 'passed' for p in js)]], [4, 6, 3, 3])
h2('5.8. Automatización funcional con Selenium')
sel = [p for p in PRUEBAS if p['fuente'] == 'selenium']
para('Recorrido automatizado en Microsoft Edge con una captura en cada paso:')
tabla(['Paso', 'Resultado'], [[p['nombre'], 'Aprobado' if p['estado'] == 'passed' else 'Fallido'] for p in sel], [12, 4])
figura(os.path.join(CAP, 'selenium-04-actividad-registrada.png'), 'Selenium: actividad registrada (paso 3)', 13)
figura(os.path.join(CAP, 'selenium-06-error-codigo-duplicado.png'), 'Selenium: rechazo de un código duplicado (paso 5)', 13)
h2('5.9. Gestión de casos de prueba con TestLink')
para('Los 47 casos se gestionaron en un libro de Excel (docs/practicas/casos-de-prueba.xlsx), cuyo estado se calcula con los reportes reales de ejecución. Para TestLink se generó el archivo de importación docs/practicas/testlink/foncodes-casos-testlink.xml, con los 47 casos en 10 suites (pasos, resultado esperado, importancia y palabras clave).')
nota('TestLink no está instalado en el equipo de desarrollo, por lo que la importación y la ejecución dentro de la herramienta no se realizaron.')
pend('al instalar TestLink (o usar el del laboratorio): importar el XML, crear el plan de pruebas y la compilación, ejecutar los casos y adjuntar las capturas y el reporte generado (Anexo I)')
h2('5.10. Pruebas de rendimiento con JMeter')
para('Se ejecutaron tres escenarios con Apache JMeter 5.6.3 en modo sin interfaz, con datos en memoria. Cada usuario de la API repite seis operaciones (consulta de salud, lectura del estado, creación de proyecto y de actividad, actualización de avance y borrado), validando el código de cada respuesta.')
filas = []
for n, ruta, desc in [('API · normal', 'informe', '50 usuarios'), ('API · estrés', 'estres/informe', '200 usuarios'), ('Página web', 'pagina/informe', '100 visitantes')]:
    t = json.load(open(os.path.join(JM, ruta, 'statistics.json'), encoding='utf8'))['Total']
    filas.append([n, desc, f'{t["sampleCount"]:,}'.replace(',', '.'), c(f'{t["errorPct"]:.1f}') + ' %', c(f'{t["meanResTime"]:.1f}') + ' ms', f'{t["pct2ResTime"]:.0f} ms', f'{t["maxResTime"]:.0f} ms', c(f'{t["throughput"]:.1f}')])
tabla(['Escenario', 'Carga', 'Peticiones', 'Errores', 'Promedio', 'p95', 'Máximo', 'Peticiones/s'], filas, [2.4, 2.4, 2.1, 1.7, 2.1, 1.5, 1.8, 2.5], 9)
figura(os.path.join(JM, 'graficos', 'api-estres', 'OverTime-02-response-times-over-time.png'), 'JMeter (API, estrés): tiempo de respuesta en el tiempo', 15)
figura(os.path.join(JM, 'graficos', 'api-estres', 'ResponseTimes-02-response-time-percentiles.png'), 'JMeter (API, estrés): percentiles del tiempo de respuesta', 15)
nota('Resultados obtenidos con ejecuciones reales de JMeter. La API se probó sin MySQL; JMeter y el sistema compartieron la computadora. No se buscó el punto de ruptura.')
h2('5.11. Pruebas de seguridad básica')
tabla(['Caso', 'Descripción', 'Resultado'], [[x['id'], x['nombre'], x['estado']] for x in R['casos'] if x['tipo'] == 'Seguridad'], [2.3, 11, 3])
bullets(['Las consultas a MySQL usan parámetros y las respuestas de error no revelan SQL ni detalles internos.', 'El texto con HTML se muestra como texto (no se ejecuta).', 'El tamaño del cuerpo de las peticiones está limitado (100 kb) y los JSON inválidos devuelven 400.', 'Despliegue con Docker: la base de datos vive en una red interna sin internet, las contraseñas son archivos secretos, el usuario de la aplicación tiene permisos mínimos, los contenedores no tienen privilegios y son de solo lectura, y Nginx agrega cabeceras de seguridad (CSP, X-Frame-Options, HSTS) y un límite de peticiones (de 300 simultáneas, 252 recibieron el código 429).', 'Hallazgo abierto: la API no tiene autenticación ni límite de peticiones (R-02); debe agregarse antes de publicarla.'])
h2('5.12. Registro y seguimiento de defectos')
tabla(['Código', 'Defecto', 'Severidad', 'Estado'], [[x['id'], x['titulo'], x['severidad'], x['estado']] for x in R['defectos']], [1.8, 10.2, 2.2, 2.3], 9)
para('La descripción completa de cada defecto está en el Anexo L.')
h2('5.13. Resultados y evidencias de ejecución')
tabla(['Herramienta', 'Resultado de la ejecución'], [
    ['Vitest (unitarias, API, interfaz)', f'{P["vitest"]} aprobadas, 0 fallidas, {P["vitest_omitidas"]} omitidas; incluye 34 pruebas de integración y de contrato contra MySQL 8.4 (Docker)'],
    ['Playwright (E2E)', f'{P["playwright"]} de 15 aprobadas'],
    ['Cucumber JS', f'{P["cucumber_js"]} escenarios aprobados'],
    ['Selenium', f'{P["selenium"]} de 5 pasos aprobados'],
    ['JUnit 5', f'{P["junit"]} aprobadas'],
    ['Cucumber-JVM', f'{P["cucumber_jvm"]} escenarios aprobados'],
    ['JMeter', '30.000 peticiones, 0 % de errores'],
    ['Docker y MySQL 8.4', 'Web, API y base de datos en contenedores; esquema ejecutado, 6 restricciones y cascada comprobadas (docs/practicas/evidencias/ejecucion/docker.txt)'],
    ['Total de pruebas automatizadas', f'{P["total"]} aprobadas, 0 fallidas'],
    ['Casos de prueba (libro)', f'{T["aprobado"]} aprobados, {T["no_ejecutado"]} no ejecutados de {T["total"]}'],
], [6, 10.5])

# ============================================================ CAPÍTULO VI
h1('CAPÍTULO VI. EVALUACIÓN DE LA CALIDAD DEL SOFTWARE')
h2('6.1. Evaluación de la calidad del producto')
tabla(['Característica ISO/IEC 25010', 'Valoración', 'Fundamento'], [
    ['Adecuación funcional', 'Alta', f'{T["aprobado"]} de {T["total"]} casos aprobados; ninguno fallido'],
    ['Eficiencia de desempeño', 'Alta', '0 % de errores con 200 usuarios; p95 de 40 ms'],
    ['Compatibilidad', 'Media', 'Solo se probó en Edge'],
    ['Usabilidad', 'Alta', 'Accesibilidad 100; falta la prueba con lector de pantalla'],
    ['Fiabilidad', 'Alta', 'Errores controlados; persistencia comprobada en MySQL 8.4 (Docker)'],
    ['Seguridad', 'Media', 'Defensas básicas probadas; sin autenticación'],
    ['Mantenibilidad', 'Alta', 'Complejidad reducida, duplicación 0,14 %, más de 200 pruebas de regresión'],
    ['Portabilidad', 'Media', 'Modo local y CI definido; sin ejecutar en otro sistema'],
], [4.5, 2.5, 9.5])
h2('6.2. Métricas de calidad')
ej = T['ejecutados']
tabla(['Indicador', 'Fórmula', 'Resultado'], [
    ['Casos ejecutados', '—', f'{ej} de {T["total"]} ({c(T["pct_ejec"])} %)'],
    ['Porcentaje de aprobación', 'Aprobados / ejecutados × 100', f'{T["aprobado"]} / {ej} = {c(round(T["aprobado"] / ej * 100, 1))} %'],
    ['Porcentaje de defectos', 'Defectos / casos ejecutados × 100', f'{R["defectos_total"]} / {ej} = {c(round(R["defectos_total"] / ej * 100, 1))} %'],
    ['Cobertura de líneas', 'Líneas cubiertas / totales × 100', c(COB['lines']) + ' %'],
    ['Densidad de duplicación', 'Líneas duplicadas / totales × 100', c(round(R['metricas_codigo']['despues']['dup']['porcentaje'], 2)) + ' %'],
], [4.5, 6, 6])
nota('Los defectos se detectaron durante el desarrollo y la revisión, por eso el porcentaje se calcula sobre los casos ejecutados como pide la fórmula, no sobre un único ciclo de pruebas.')
h2('6.3. Análisis de cobertura de pruebas')
para(f'La cobertura global de Vitest es de {c(COB["statements"])} % en sentencias y {c(COB["lines"])} % en líneas, por encima de los umbrales. En Java, JaCoCo mide la cobertura del código de reglas de negocio (Anexo F). La cobertura por área:')
tabla(['Área', 'Cobertura de sentencias'], [[a['area'], c(a['pct']) + ' %'] for a in R['cobertura_areas']], [10, 5])
para('server/mysqlRepo.ts solo se puede cubrir con un MySQL real: al ejecutar sus pruebas contra MySQL 8.4 en Docker su cobertura de sentencias es de 87 %. Esa ejecución halló dos defectos (DEF-18 y DEF-20) que el repositorio en memoria no podía mostrar.')
h2('6.4. Análisis de casos aprobados y fallidos')
figura(os.path.join(GRA, 'casos-por-suite.png'), 'Casos aprobados y no ejecutados por suite', 13)
para(f'Ningún caso falló. El único caso no ejecutado es la prueba manual de accesibilidad con lector de pantalla (S09, CP-054).')
h2('6.5. Análisis de defectos y severidad')
figura(os.path.join(GRA, 'defectos.png'), 'Defectos por severidad y tipo', 15)
para(f'Se registraron {R["defectos_total"]} defectos: {R["severidad"]["Crítica"]} crítico, {R["severidad"]["Alta"]} altos, {R["severidad"]["Media"]} medios y {R["severidad"]["Baja"]} bajos; todos están corregidos. Los módulos más afectados fueron {R["defectos_por_modulo"][0]["nombre"].lower()} ({R["defectos_por_modulo"][0]["cantidad"]}) y {R["defectos_por_modulo"][1]["nombre"].lower()} ({R["defectos_por_modulo"][1]["cantidad"]}). Cuatro defectos se hallaron al revisar la propia evidencia o al ejecutar sobre MySQL real (DEF-14: la vista previa reenviaba /api a la API real; DEF-15: contadores animados con números negativos; DEF-18: resetDemo cambiaba de base de datos; DEF-19: tildes corruptas al cargar los datos en Docker), lo que muestra el valor de revisar los resultados además de ejecutarlos.')
h2('6.6. Evaluación de rendimiento y estrés')
para('Con 50 usuarios la API respondió en 9,4 ms de promedio; con 200 usuarios, en 14,1 ms (p95 de 14 a 40 ms) y 464 peticiones por segundo, siempre con 0 % de errores. Los tiempos crecen de forma gradual, sin picos ni caídas. La página web soportó 100 visitantes simultáneos con 165 ms de promedio por visita completa. No se alcanzó el límite del sistema, por lo que la capacidad máxima sigue sin conocerse.')
h2('6.7. Evaluación de accesibilidad con WAVE, axe o Lighthouse')
tabla(['Página', 'Rendimiento', 'Accesibilidad', 'Buenas prácticas', 'SEO'], [[l['pagina'], l['rendimiento'], l['accesibilidad'], l['buenas_practicas'], l['seo']] for l in R['lighthouse']], [4.5, 2.7, 2.9, 3.3, 2.2])
bullets(['Herramientas usadas: Lighthouse 13 y axe-core (WCAG 2.0/2.1 A y AA, en 6 pantallas, incluido el modo oscuro). WAVE no se ejecutó.', 'ESLint con jsx-a11y revisa etiquetas, roles y textos alternativos en cada cambio.', 'Verificado con pruebas: enlace para saltar al contenido, navegación por teclado y sin desborde horizontal en móvil.', 'Pendiente: prueba manual con lector de pantalla (CP-054); las herramientas automáticas detectan solo una parte de las barreras.'])
import json as _json
_ax = {}
for _et in ('sin-correccion', 'con-correccion'):
    _r_ = os.path.join(PR, 'evidencias', 'ejecucion', f'axe-{_et}.json')
    if os.path.exists(_r_):
        _ax[_et] = {x['pantalla']: x['violaciones'] for x in _json.load(open(_r_, encoding='utf8'))['pantallas']}
if len(_ax) == 2:
    para('Auditoría real con axe-core antes y después de las correcciones de DEF-16 y DEF-17 (violaciones por pantalla):')
    _f = lambda v: 'ninguna' if not v else '; '.join(f"{x['regla']} × {x['elementos']}" for x in v)
    tabla(['Pantalla', 'Antes de corregir', 'Después'], [[n, _f(_ax['sin-correccion'][n]), _f(_ax['con-correccion'][n])] for n in _ax['con-correccion']], [5.5, 6.5, 4.5])
    nota('Lighthouse solo se había medido en modo claro; axe en modo oscuro halló los 17 elementos con contraste insuficiente.')
h2('6.8. Análisis de resultados')
para('El producto cumple sus requisitos funcionales con evidencia reproducible, responde con rapidez bajo la carga probada y tiene accesibilidad alta según Lighthouse. Las debilidades son de verificación y no de funcionamiento: la persistencia se probó solo en un MySQL de Docker (falta el servidor de producción), la API carece de autenticación y la compatibilidad se verificó en un solo navegador. Estos puntos están registrados como riesgos y no se presentan como resueltos.')
h2('6.9. Propuestas de mejora continua')
tabla(['Riesgo', 'Nivel', 'Acción propuesta'], [[r['id'] + ' ' + r['tipo'], r['nivel'], r['accion']] for r in R['riesgos']], [3.5, 2, 11], 9)
figura(os.path.join(GRA, 'refactorizacion.png'), 'Mantenibilidad antes y después de las 12 refactorizaciones', 11)

# ============================================================ CAPÍTULO VII
h1('CAPÍTULO VII. RESULTADOS Y CONCLUSIONES')
h2('7.1. Resultados obtenidos')
tabla(['Indicador', 'Resultado'], [['Requisitos / historias / criterios', f'{R["requisitos"]} / {R["historias"]} / {R["criterios"]}'], ['Casos de prueba', f'{T["total"]} ({T["aprobado"]} aprobados, {T["no_ejecutado"]} no ejecutados, 0 fallidos)'], ['Pruebas automatizadas', f'{P["total"]} aprobadas, 0 fallidas'], ['Cobertura de líneas', c(COB['lines']) + ' %'], ['Defectos', f'{R["defectos_total"]} registrados, {R["defectos_total"]} corregidos'], ['Prueba de carga', '30.000 peticiones, 0 % de errores'], ['Accesibilidad (Lighthouse)', '100 en las cuatro mediciones']], [6, 10.5])
h2('7.2. Cumplimiento de los objetivos')
tabla(['Objetivo específico', 'Evidencia', 'Cumplimiento'], [
    ['Documentar requerimientos', f'{R["requisitos"]} RQ, {R["historias"]} HU, {R["criterios"]} CA, RNF', 'Cumplido'],
    ['Diseñar e implementar la solución', 'Sistema funcionando, diagramas y base de datos', 'Cumplido (MySQL probado en Docker)'],
    ['Elaborar y ejecutar casos de prueba', f'{T["total"]} casos, {T["ejecutados"]} ejecutados', f'Cumplido ({T["no_ejecutado"]} sin ejecutar)'],
    ['Automatizar pruebas', f'{P["total"]} pruebas con 6 herramientas', 'Cumplido'],
    ['Evaluar el rendimiento', 'JMeter con tres escenarios', 'Cumplido (sin MySQL ni límite máximo)'],
    ['Analizar métricas y proponer mejoras', 'Capítulo VI y riesgos', 'Cumplido'],
    ['Gestionar casos con TestLink (rúbrica)', 'XML de importación generado', 'Parcial (sin ejecutar en TestLink)'],
], [5.5, 6.5, 4.5])
h2('7.3. Conclusiones')
numerada([
    f'Se implementó un sistema web que gestiona proyectos, actividades, presupuesto, responsables y evidencias, con reportes y portal público.',
    f'La verificación fue sistemática: {T["total"]} casos trazados a requisitos y {P["total"]} pruebas automatizadas, sin fallos en la última ejecución.',
    f'La automatización y la revisión permitieron encontrar {R["defectos_total"]} defectos, incluidos dos que solo aparecieron al revisar la evidencia, y evitar regresiones al refactorizar.',
    'La prueba de carga mostró un comportamiento estable hasta 200 usuarios simultáneos en la API y 100 en la página, sin errores.',
    'Las métricas permiten identificar con claridad lo que falta: autenticación, la verificación en un servidor de producción y pruebas en más navegadores.',
    'Las conclusiones se sustentan en resultados reales; lo no ejecutado se declara como pendiente.'])
h2('7.4. Recomendaciones')
bullets(['Repetir las pruebas de MySQL y de carga (JMeter) en el servidor de producción y programar copias de seguridad.', 'Agregar autenticación, roles y límite de peticiones a la API antes de publicarla.', 'Ejecutar la prueba manual con lector de pantalla y ampliar las pruebas a Firefox y Chrome.', 'Instalar TestLink, importar el XML y registrar las ejecuciones.', 'Subir la carga de JMeter hasta encontrar el punto de ruptura e incorporarla a la integración continua.', 'Cubrir con pruebas finas los componentes que no se refactorizaron (PeruMapVector y otros).'])

# ============================================================ CAPÍTULO VIII
h1('CAPÍTULO VIII. RESPONSABILIDAD SOCIAL, INCLUSIÓN Y USO DE IA')
h2('8.1. Relación del proyecto con el ODS 10')
para('El Objetivo de Desarrollo Sostenible 10 busca reducir la desigualdad dentro de los países y entre ellos. FONCODES financia proyectos de inclusión social en zonas rurales y de pobreza; un sistema que permite seguir con transparencia dónde están los proyectos, cuánto se ejecuta y qué se retrasa contribuye a que la inversión llegue a quienes menos tienen. El portal público permite a cualquier ciudadano consultar si es beneficiario y conocer las obras de su departamento, y el sistema se diseñó para que personas con distintas necesidades puedan usarlo.')
h2('8.2. Consideraciones de accesibilidad e inclusión')
bullets(['Etiquetas en todos los campos y mensajes de error asociados al campo, anunciados a lectores de pantalla.', 'Navegación completa por teclado, con enlace para saltar al contenido.', 'Estructura de encabezados, idioma de la página declarado y contraste revisado.', 'Diseño adaptable: sin desplazamiento horizontal en móviles (corregido en DEF-12).', 'Modo oscuro en el portal.', 'Lenguaje claro en los mensajes de validación.'])
h2('8.3. Aplicación de buenas prácticas de desarrollo inclusivo')
bullets(['Accesibilidad verificada en cada cambio con ESLint (jsx-a11y) y con Lighthouse.', 'Historia de usuario específica (HU-12) y suite de accesibilidad de 8 casos.', 'Pruebas que fallan si se pierde el enlace para saltar al contenido o aparece desborde en móvil.', 'Pendiente: prueba con personas usuarias reales y con lector de pantalla.'])
h2('8.4. Uso responsable de inteligencia artificial')
para('La inteligencia artificial se usó como apoyo y no como autoridad. Toda propuesta se revisó, se ejecutó y se contrastó con una herramienta antes de aceptarla.')
tabla(['Uso de la IA', 'Verificación realizada'], [
    ['Proponer casos de prueba y valores límite', 'Cada caso se ejecutó; los resultados son los de las herramientas, no los descritos por la IA'],
    ['Identificar duplicidad, funciones largas y violaciones de SOLID', 'Contraste con ESLint y jscpd (métricas antes y después)'],
    ['Proponer refactorizaciones y escribir código', 'Después de cada cambio se ejecutaron tsc, ESLint y la suite de pruebas'],
    ['Sugerir escenarios de contrato y reportes', 'Se ejecutaron todos; el contrato de los repositorios se prueba con las mismas pruebas'],
    ['Detectar omisiones en la suite', 'Se agregaron pruebas donde la cobertura era baja'],
], [6, 10.5])
para('Un ejemplo de por qué se verifica: al revisar las capturas de evidencia se halló que los contadores del portal mostraban números negativos (DEF-15); la suite en verde no lo había detectado y se corrigió con una prueba de regresión.')
h2('8.5. Evidencias del aporte del proyecto')
bullets(['Sistema funcionando con datos de demostración (capturas en 4.6).', 'Portafolio de las 12 prácticas de campo con resultados reales (docs/practicas).', f'Registro de {R["defectos_total"]} defectos con su corrección y su prueba de regresión.', 'Libro de casos, archivo de importación de TestLink y reportes de cada herramienta.'])

# ============================================================ REFERENCIAS
h1('REFERENCIAS BIBLIOGRÁFICAS')
for r_ in [
    'ISO/IEC 25010:2011. Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models.',
    'ISTQB. Certified Tester Foundation Level Syllabus. International Software Testing Qualifications Board.',
    'Beck, K. (2004). Extreme Programming Explained: Embrace Change (2.ª ed.). Addison-Wesley.',
    'Martin, R. C. (2017). Clean Architecture: A Craftsman’s Guide to Software Structure and Design. Prentice Hall.',
    'Wynne, M. y Hellesøy, A. (2012). The Cucumber Book: Behaviour-Driven Development for Testers and Developers. Pragmatic Bookshelf.',
    'JUnit 5. User Guide. https://junit.org/junit5/docs/current/user-guide/',
    'Cucumber. Documentation (Gherkin reference). https://cucumber.io/docs/',
    'Selenium. WebDriver documentation. https://www.selenium.dev/documentation/',
    'Apache JMeter. User’s Manual. https://jmeter.apache.org/usermanual/index.html',
    'TestLink. Documentación del proyecto TestLink (importación de casos de prueba en XML).',
    'W3C. Web Content Accessibility Guidelines (WCAG) 2.2. https://www.w3.org/TR/WCAG22/',
    'Google. Lighthouse. https://developer.chrome.com/docs/lighthouse',
    'Naciones Unidas. Objetivo de Desarrollo Sostenible 10: Reducir la desigualdad en y entre los países. https://sdgs.un.org/goals/goal10',
    'FONCODES. Fondo de Cooperación para el Desarrollo Social. Gobierno del Perú. https://www.gob.pe/foncodes',
]:
    doc.add_paragraph(r_, style='List Number')
pend('agregar las fuentes adicionales que el equipo haya consultado y la bibliografía del curso, con el formato que exija el docente (APA u otro)')

# ============================================================ ANEXOS
h1('ANEXOS')
para('Se adjuntan las evidencias técnicas y documentales del proyecto.')
tabla(['Anexo', 'Contenido'], [[a, b] for a, b in [('A', 'Historias de usuario y criterios'), ('B', 'Diagramas UML'), ('C', 'Modelo de base de datos'), ('D', 'Código fuente del proyecto'), ('E', 'Casos de prueba'), ('F', 'Evidencias de JUnit'), ('G', 'Evidencias de Cucumber y Gherkin'), ('H', 'Evidencias de Selenium'), ('I', 'Reportes de TestLink'), ('J', 'Reportes de JMeter'), ('K', 'Evidencias de accesibilidad'), ('L', 'Registro de defectos'), ('M', 'Métricas de calidad'), ('N', 'Evidencias de repositorio GitHub'), ('O', 'Enlace del video tutorial de las tareas de campo'), ('P', 'Evidencias del uso responsable de IA')]], [2, 14])

h1('Anexo A. Historias de usuario')
for h in D.HISTORIAS:
    h2(f'{h[0]} (requisito {h[1]})')
    para(f'Como {h[2]}, quiero {h[3]}, para {h[4]}. Prioridad: {h[5]}.')
    tabla(['Criterio', 'Escenario', 'Dado / Cuando / Entonces'], [[x[0], x[2], x[4].replace('\n', ' · ')] for x in D.CRITERIOS if x[1] == h[0]], [1.8, 4, 10.7], 8.5)

h1('Anexo B. Diagramas UML')
figura(os.path.join(DIA, 'casos-de-uso.png'), 'Diagrama de casos de uso', 11, 17)
figura(os.path.join(DIA, 'clases-diseno.png'), 'Diagrama de clases de diseño', 16)
figura(os.path.join(DIA, 'clases-solid.png'), 'Diagrama de clases con las abstracciones de SOLID', 16)
figura(os.path.join(DIA, 'paquetes.png'), 'Diagrama de paquetes', 11, 20)

h1('Anexo C. Modelo de base de datos')
figura(os.path.join(DIA, 'er.png'), 'Modelo entidad-relación', 11, 20)
para('Scripts: database/ (esquema, datos de demostración, consultas de validación). Resumen: 6 tablas, 8 claves foráneas, 6 CHECK, 2 únicos, 10 índices y la vista v_resumen_presupuesto.')

h1('Anexo D. Código fuente del proyecto')
tabla(['Carpeta', 'Contenido'], [['src/', 'Interfaz React: portal, sistema de gestión, panel de pruebas QA'], ['server/', 'API Express, servicio, repositorios (MySQL y memoria)'], ['database/', 'Esquema SQL, datos de demostración y consultas de validación'], ['java-tests/', 'Reglas de negocio en Java, JUnit 5 y Cucumber-JVM'], ['bdd/', 'Escenarios Gherkin y pasos de Cucumber JS'], ['e2e/', 'Pruebas de Playwright'], ['selenium/', 'Prueba funcional con Selenium WebDriver'], ['jmeter/', 'Planes de JMeter y API en memoria'], ['docs/practicas/', 'Portafolio de las 12 prácticas, casos, evidencias y diagramas'], ['docker/ y docker-compose.yml', 'Imágenes y despliegue con Docker (web, API y MySQL)'], ['.github/workflows/', 'Integración continua']], [4.5, 12])
pend('URL del repositorio en GitHub')

h1('Anexo E. Casos de prueba')
tabla(['ID', 'Caso', 'HU', 'Tipo', 'Prioridad', 'Estado'], [[x['id'], x['nombre'], x['hu'], x['tipo'], x['prioridad'], x['estado']] for x in R['casos']], [1.7, 7, 1.4, 2.3, 1.7, 2.4], 8)

h1('Anexo F. Evidencias de JUnit')
tabla(['Clase', 'Prueba', 'Resultado'], [[p['archivo'].replace('ServicioGestionTest$', ''), p['nombre'], 'Aprobada' if p['estado'] == 'passed' else 'Fallida'] for p in jun], [3.5, 10.5, 2.5], 8.5)
h3('Cobertura con JaCoCo')
ruta_j = os.path.join(RAIZ, 'java-tests', 'target', 'site', 'jacoco', 'jacoco.csv')
if os.path.exists(ruta_j):
    fil, ti_, tm_ = [], 0, 0
    for r_ in csv.DictReader(open(ruta_j, encoding='utf8')):
        i_, m_ = int(r_['INSTRUCTION_COVERED']), int(r_['INSTRUCTION_MISSED'])
        ti_, tm_ = ti_ + i_, tm_ + m_
        fil.append([r_['CLASS'], f'{i_ / (i_ + m_) * 100:.1f} %'.replace('.', ',')])
    fil.append(['Total', f'{ti_ / (ti_ + tm_) * 100:.1f} %'.replace('.', ',')])
    tabla(['Clase', 'Instrucciones cubiertas'], fil, [8, 5])

h1('Anexo G. Evidencias de Cucumber y Gherkin')
h3('Cucumber JS (aplicación en el navegador)')
tabla(['Escenario', 'Resultado'], [[p['nombre'], 'Aprobado'] for p in js], [13, 3])
h3('Cucumber-JVM (reglas de negocio)')
vistos = {}
for p in jvm:
    vistos[p['nombre']] = vistos.get(p['nombre'], 0) + 1
tabla(['Escenario', 'Ejecuciones', 'Resultado'], [[k, v, 'Aprobado'] for k, v in vistos.items()], [11, 2.5, 3])

h1('Anexo H. Evidencias de Selenium')
for a, b in [('selenium-01-tablero', 'Paso 1: tablero'), ('selenium-02-formulario-proyecto', 'Paso 2: formulario completado'), ('selenium-03-proyecto-en-lista', 'Paso 2: proyecto en la lista'), ('selenium-04-actividad-registrada', 'Paso 3: actividad registrada'), ('selenium-05-historial-avance', 'Paso 4: historial del avance'), ('selenium-06-error-codigo-duplicado', 'Paso 5: error por código duplicado')]:
    figura(os.path.join(CAP, a + '.png'), b, 13)

h1('Anexo I. Reportes de TestLink')
para('Archivo de importación: docs/practicas/testlink/foncodes-casos-testlink.xml (47 casos en 10 suites). Instrucciones: docs/practicas/testlink/LEEME.md.')
pend('reporte de ejecución generado por TestLink y capturas de la herramienta (proyecto, plan de pruebas, casos ejecutados y reporte de resultados)')

h1('Anexo J. Reportes de JMeter')
for esc, nombre in [('api-normal', 'API, escenario normal (50 usuarios)'), ('api-estres', 'API, escenario de estrés (200 usuarios)'), ('pagina', 'Página web (100 visitantes)')]:
    h3(nombre)
    for arch, leyenda in [('index-03-requests-summary', 'Resumen de peticiones'), ('OverTime-02-response-times-over-time', 'Tiempo de respuesta en el tiempo'), ('Throughput-02-hits-per-second', 'Peticiones por segundo'), ('ResponseTimes-02-response-time-percentiles', 'Percentiles')]:
        figura(os.path.join(JM, 'graficos', esc, arch + '.png'), f'{nombre}: {leyenda}', 12 if 'summary' not in arch else 8)
para('Informes HTML completos: docs/practicas/evidencias/jmeter/ (carpetas informe, estres/informe y pagina/informe).')

h1('Anexo K. Evidencias de accesibilidad')
tabla(['Página', 'Rendimiento', 'Accesibilidad', 'Buenas prácticas', 'SEO'], [[l['pagina'], l['rendimiento'], l['accesibilidad'], l['buenas_practicas'], l['seo']] for l in R['lighthouse']], [4.5, 2.7, 2.9, 3.3, 2.2])
para('Informes JSON de Lighthouse: docs/lighthouse/. Casos de la suite de accesibilidad:')
tabla(['Caso', 'Descripción', 'Estado'], [[x['id'], x['nombre'], x['estado']] for x in R['casos'] if x['tipo'] == 'Accesibilidad'], [2.3, 11, 3.2])
figura(os.path.join(CAP, 'portal-04-dni-invalido.png'), 'Mensaje de error asociado al campo (DNI inválido)', 13)

h1('Anexo L. Registro de defectos')
for dfc in D.DEFECTOS:
    h3(f'{dfc["id"]} · {dfc["titulo"]}')
    tabla(['Campo', 'Detalle'], [['Severidad / prioridad', f'{dfc["severidad"]} / {dfc["prioridad"]}'], ['Módulo', D.MODULOS[dfc['modulo']]], ['Tipo', dfc['tipo']], ['Detectado por', dfc['detectado_por']], ['Descripción', dfc['descripcion']], ['Resultado esperado', dfc['esperado']], ['Resultado obtenido', dfc['obtenido']], ['Estado', dfc['estado']]], [3.5, 13], 9)

h1('Anexo M. Métricas de calidad')
a_, z_ = R['metricas_codigo']['antes'], R['metricas_codigo']['despues']
tabla(['Métrica', 'Antes de refactorizar', 'Después'], [
    ['Funciones con complejidad alta', a_['advertencias']['complexity'], z_['advertencias']['complexity']],
    ['Funciones demasiado largas', a_['advertencias']['max-lines-per-function'], z_['advertencias']['max-lines-per-function']],
    ['Archivos demasiado largos', a_['advertencias']['max-lines'], z_['advertencias']['max-lines']],
    ['Líneas de código', a_['lineas'], z_['lineas']],
    ['Duplicación (jscpd)', c(round(a_['dup']['porcentaje'], 2)) + ' %', c(round(z_['dup']['porcentaje'], 2)) + ' %'],
], [6.5, 5, 5])
tabla(['Métrica de pruebas', 'Resultado'], [['Casos ejecutados / total', f'{T["ejecutados"]} / {T["total"]}'], ['Aprobados', T['aprobado']], ['Fallidos', T['fallido']], ['Pruebas automatizadas', P['total']], ['Cobertura de sentencias / ramas / funciones / líneas', f'{c(COB["statements"])} / {c(COB["branches"])} / {c(COB["functions"])} / {c(COB["lines"])} %']], [8, 8.5])

h1('Anexo N. Evidencias de repositorio GitHub')
tabla(['Elemento', 'Dato'], [['URL del repositorio', '[Completar]'], ['Captura de la lista de commits', '[Completar]'], ['Captura de GitHub Actions (CI en verde)', '[Completar]'], ['Commits locales actuales', R['commits']]], [6, 10])

h1('Anexo O. Enlace del video tutorial de las tareas de campo')
pend('enlace del video tutorial (YouTube, Drive u otro) donde se muestre la ejecución de las tareas de campo')

h1('Anexo P. Evidencias del uso responsable de IA')
tabla(['Propuesta de la IA', 'Revisión y validación del equipo', 'Resultado'], [
    ['Casos de prueba y valores límite', 'Ejecución real con las herramientas', 'Aprobados; resultados tomados de los reportes'],
    ['Prueba que dependía de la fecha (DEF-13)', 'Detectada al ejecutar; se fijó la fecha de las pruebas', 'Corregido'],
    ['Refactorizaciones R1 a R12', 'tsc, ESLint y suite completa tras cada cambio', 'Sin cambios de comportamiento'],
    ['Contadores con números negativos (DEF-15)', 'Hallado al revisar capturas; no lo detectaba la suite', 'Corregido con prueba de regresión'],
    ['Resultados de pruebas', 'Se leen de reportes reales; nunca se escriben a mano', 'Los casos sin ejecutar figuran como "No ejecutado"'],
], [5, 7, 4.5])
pend('capturas de las conversaciones o prompts usados con IA, según lo exija el docente')

salida = os.path.join(PR, 'word', 'Informe-Final-Calidad-y-Pruebas-v3.docx')
doc.save(salida)
print('ok', salida, '| figuras:', _fig[0])
