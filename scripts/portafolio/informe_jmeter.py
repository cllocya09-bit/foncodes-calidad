"""Genera el informe Word de la prueba de carga con JMeter a partir de los reportes reales (statistics.json)."""
import json
import os

from docx import Document
from docx.enum.text import WD_COLOR_INDEX
from docx.shared import Cm, Pt, RGBColor

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
EV = os.path.join(RAIZ, 'docs', 'practicas', 'evidencias', 'jmeter')
ESC = [
    ('API · normal', os.path.join(EV, 'informe'), '50 usuarios, rampa 10 s, 20 ciclos'),
    ('API · estrés', os.path.join(EV, 'estres', 'informe'), '200 usuarios, rampa 20 s, 15 ciclos'),
    ('Página web', os.path.join(EV, 'pagina', 'informe'), '100 visitantes, rampa 15 s, 10 visitas'),
]


def stats(ruta):
    return json.load(open(os.path.join(ruta, 'statistics.json'), encoding='utf8'))


def f1(v):
    return f'{v:.1f}'.replace('.', ',')


def f0(v):
    return f'{v:,.0f}'.replace(',', '.')


doc = Document()
st = doc.styles['Normal']
st.font.name = 'Calibri'
st.font.size = Pt(11)
for s in doc.sections:
    s.left_margin = s.right_margin = Cm(2.2)

# Títulos en el rojo institucional
for nombre, tam in (('Title', 24), ('Heading 1', 16), ('Heading 2', 13)):
    est = doc.styles[nombre]
    est.font.name = 'Cambria'
    est.font.size = Pt(tam)
    est.font.bold = True
    est.font.color.rgb = RGBColor(0x99, 0x1B, 0x1B)

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


def campo_pagina(par):
    run = par.add_run()
    for tipo, texto in (('begin', None), (None, 'PAGE'), ('end', None)):
        if tipo:
            el = OxmlElement('w:fldChar')
            el.set(qn('w:fldCharType'), tipo)
        else:
            el = OxmlElement('w:instrText')
            el.set(qn('xml:space'), 'preserve')
            el.text = texto
        run._r.append(el)


sec = doc.sections[0]
sec.different_first_page_header_footer = True  # la carátula no lleva encabezado ni pie
sec.header.paragraphs[0].text = 'FONCODES · Informe de la prueba de carga con Apache JMeter'
sec.header.paragraphs[0].runs[0].font.size = Pt(9)
sec.header.paragraphs[0].runs[0].font.color.rgb = RGBColor(0x78, 0x71, 0x6C)
pie = sec.footer.paragraphs[0]
pie.alignment = WD_ALIGN_PARAGRAPH.RIGHT
pie.add_run('Pruebas y Calidad de Software · Página ').font.size = Pt(9)
campo_pagina(pie)

from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK


def centrado(texto, tam=12, negrita=False, color=None, resaltar=False, antes=0, despues=6):
    par = doc.add_paragraph()
    par.alignment = WD_ALIGN_PARAGRAPH.CENTER
    par.paragraph_format.space_before = Pt(antes)
    par.paragraph_format.space_after = Pt(despues)
    run = par.add_run(texto)
    run.font.size = Pt(tam)
    run.bold = negrita
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    if resaltar:
        run.font.highlight_color = WD_COLOR_INDEX.YELLOW
    return par


# ---------------- Carátula ----------------
centrado('[Completar: nombre de la institución]', 16, True, '991B1B', True, 30, 4)
centrado('[Completar: facultad / escuela / carrera]', 12, False, None, True, 0, 40)
centrado('INFORME DE LA PRUEBA DE CARGA', 26, True, '991B1B', False, 30, 0)
centrado('CON APACHE JMETER', 26, True, '991B1B', False, 0, 14)
centrado('Sistema de gestión y seguimiento de proyectos sociales de FONCODES', 14, False, '57534E', False, 0, 40)

datos_car = doc.add_table(rows=0, cols=2)
datos_car.style = 'Table Grid'
datos_car.alignment = WD_TABLE_ALIGNMENT.CENTER
for k, v in [('Curso', 'Pruebas y Calidad de Software'), ('Docente', '[Completar]'), ('Ciclo / sección', '[Completar]'), ('Fecha de ejecución', '26/11/2026')]:
    c = datos_car.add_row().cells
    c[0].text = ''
    c[0].paragraphs[0].add_run(k).bold = True
    c[1].text = ''
    run = c[1].paragraphs[0].add_run(v)
    if v.startswith('[Completar'):
        run.font.highlight_color = WD_COLOR_INDEX.YELLOW
    c[0].width, c[1].width = Cm(5), Cm(11)

centrado('Integrantes', 14, True, '991B1B', False, 24, 6)
integ = doc.add_table(rows=1, cols=3)
integ.style = 'Table Grid'
integ.alignment = WD_TABLE_ALIGNMENT.CENTER
for c, h in zip(integ.rows[0].cells, ['N.º', 'Apellidos y nombres', 'Código']):
    c.text = ''
    c.paragraphs[0].add_run(h).bold = True
for i in range(1, 7):
    c = integ.add_row().cells
    c[0].text = str(i)
    for k in (1, 2):
        c[k].text = ''
        c[k].paragraphs[0].add_run('[Completar]').font.highlight_color = WD_COLOR_INDEX.YELLOW
for row in integ.rows:
    for c, w in zip(row.cells, (1.5, 11, 3.5)):
        c.width = Cm(w)

centrado('Noviembre de 2026', 12, False, '57534E', False, 40, 0)
doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

doc.add_heading('Informe de la prueba de carga con Apache JMeter', 0)


def tabla(cab, filas, anchos=None):
    t = doc.add_table(rows=1, cols=len(cab))
    t.style = 'Light Grid Accent 1'
    for c, h in zip(t.rows[0].cells, cab):
        c.text = ''
        c.paragraphs[0].add_run(h).bold = True
    for fila in filas:
        celdas = t.add_row().cells
        for c, v in zip(celdas, fila):
            c.text = str(v)
    if anchos:
        for row in t.rows:
            for c, w in zip(row.cells, anchos):
                c.width = Cm(w)
    for row in t.rows[:-1]:  # la tabla no se corta entre páginas
        for c in row.cells:
            for pp in c.paragraphs:
                pp.paragraph_format.keep_with_next = True
    doc.add_paragraph()


doc.add_heading('Resumen ejecutivo', 1)
_tot = [stats(r)['Total'] for _, r, _ in ESC]
_n = sum(t['sampleCount'] for t in _tot)
_err = sum(t['sampleCount'] * t['errorPct'] / 100 for t in _tot)
resumen = doc.add_table(rows=1, cols=4)
resumen.style = 'Table Grid'
for c, (valor, etiqueta) in zip(resumen.rows[0].cells, [(f0(_n), 'peticiones ejecutadas'), (f'{f1(_err / _n * 100)} %', 'de errores'), (f'{f1(_tot[1]["meanResTime"])} ms', 'promedio con 200 usuarios'), (f'{f0(_tot[1]["throughput"])}/s', 'peticiones por segundo (estrés)')]):
    c.text = ''
    p1 = c.paragraphs[0]
    p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r1 = p1.add_run(valor + '\n')
    r1.bold = True
    r1.font.size = Pt(20)
    r1.font.color.rgb = RGBColor(0x99, 0x1B, 0x1B)
    r2 = p1.add_run(etiqueta)
    r2.font.size = Pt(9)
    r2.font.color.rgb = RGBColor(0x57, 0x53, 0x4E)
doc.add_paragraph()
doc.add_paragraph('Se sometió la API y la página web del sistema a pruebas de carga con Apache JMeter: hasta 200 usuarios simultáneos en la API y 100 visitantes en la página. No se registró ningún error y los tiempos de respuesta se mantuvieron bajos. La API se probó con datos en memoria, de modo que el comportamiento con MySQL real queda pendiente de medir.')

doc.add_heading('1. Objetivo', 1)
doc.add_paragraph('Medir cómo responde el sistema cuando muchas personas lo usan al mismo tiempo: cuánto tarda en contestar, cuántas peticiones por segundo atiende y si aparecen errores. Se probaron dos partes: la API (el servidor que guarda y entrega los datos) y la página web (el portal y el sistema de gestión).')

doc.add_heading('2. Herramienta y entorno', 1)
tabla(['Elemento', 'Detalle'], [
    ['Herramienta', 'Apache JMeter 5.6.3 en modo sin interfaz (-n), con informe HTML'],
    ['Plan de la API', 'jmeter/plan-carga.jmx'],
    ['Plan de la página', 'jmeter/plan-pagina.jmx'],
    ['Datos de la API', 'En memoria (jmeter/api-memoria.ts); no se usó MySQL'],
    ['Página', 'Compilación de producción servida con vite preview'],
    ['Ubicación', 'JMeter y el sistema en la misma computadora (Windows 11, Java 24)'],
], [4.5, 11.5])

doc.add_heading('3. Escenarios ejecutados', 1)
doc.add_paragraph('En la API cada usuario repite, con una pausa de 200 ms, seis operaciones reales: consultar la salud, leer el estado completo, crear un proyecto, crear una actividad, actualizar su avance y borrar el proyecto. Cada respuesta se valida por su código (200, 201 o 204). En la página cada visitante pide el HTML con sus archivos (CSS, JavaScript e imágenes) y espera 500 ms antes de la siguiente visita.')
tabla(['Escenario', 'Carga'], [[n, d] for n, _, d in ESC], [4.5, 11.5])

doc.add_heading('4. Resultados', 1)
filas, datos = [], []
for n, ruta, _ in ESC:
    t = stats(ruta)['Total']
    datos.append((n, t))
    filas.append([n, f0(t['sampleCount']), f"{f1(t['errorPct'])} %", f1(t['meanResTime']) + ' ms', f0(t['pct2ResTime']) + ' ms', f0(t['pct3ResTime']) + ' ms', f0(t['maxResTime']) + ' ms', f1(t['throughput'])])
tabla(['Escenario', 'Peticiones', 'Errores', 'Promedio', 'p95', 'p99', 'Máximo', 'Peticiones/s'], filas)

try:
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    fig, ax = plt.subplots(1, 2, figsize=(9, 3.2))
    nombres = [n for n, _ in datos]
    ax[0].bar(nombres, [t['meanResTime'] for _, t in datos], color='#991B1B')
    ax[0].set_title('Tiempo promedio (ms)')
    ax[1].bar(nombres, [t['pct2ResTime'] for _, t in datos], color='#D97706')
    ax[1].set_title('p95 (ms)')
    for a in ax:
        a.tick_params(axis='x', labelsize=8)
        a.spines[['top', 'right']].set_visible(False)
    fig.tight_layout()
    png = os.path.join(EV, 'grafico-resumen.png')
    fig.savefig(png, dpi=160)
    doc.add_picture(png, width=Cm(15.5))
except Exception as e:  # el informe sigue siendo válido sin el gráfico
    doc.add_paragraph(f'(Gráfico no generado: {e})')

doc.add_heading('4.1 Detalle por operación (API, escenario de estrés)', 2)
est = stats(ESC[1][1])
tabla(['Operación', 'Peticiones', 'Errores', 'Promedio', 'p95', 'Máximo'],
      [[k, f0(v['sampleCount']), f"{f1(v['errorPct'])} %", f1(v['meanResTime']) + ' ms', f0(v['pct2ResTime']) + ' ms', f0(v['maxResTime']) + ' ms'] for k, v in sorted(est.items()) if k != 'Total'],
      [6.2, 2, 1.8, 2.2, 1.8, 2])

doc.add_heading('5. Gráficas del informe de JMeter', 1)
doc.add_paragraph('Las siguientes gráficas son capturas de los informes HTML que genera JMeter (carpeta docs/practicas/evidencias/jmeter/graficos). Para cada escenario se muestran cinco: el resumen de peticiones, los usuarios activos, los tiempos de respuesta en el tiempo, las peticiones por segundo y los percentiles.')
GRAF = [
    ('index-03-requests-summary', 'Resumen de peticiones', 'Porcentaje de peticiones correctas (PASS) frente a fallidas (FAIL). Todo el círculo debe ser verde.', 11),
    ('OverTime-04-active-threads-over-time', 'Usuarios activos en el tiempo', 'Promedio de usuarios activos. JMeter agrupa los datos por minuto y la prueba dura menos de un minuto, por eso se ve como una línea corta.', 16),
    ('OverTime-02-response-times-over-time', 'Tiempo de respuesta promedio en el tiempo', 'Cada línea es una operación. Si las líneas se mantienen bajas y estables, el sistema no se degrada al avanzar la prueba.', 16),
    ('Throughput-02-hits-per-second', 'Peticiones por segundo', 'Cuánto trabajo atiende el servidor en cada instante.', 16),
    ('ResponseTimes-02-response-time-percentiles', 'Percentiles del tiempo de respuesta', 'La curva plana indica que casi todas las peticiones son rápidas; solo el último tramo (más del 95 %) sube.', 16),
]
for i, (nombre, (esc, _, desc)) in enumerate(zip(['api-normal', 'api-estres', 'pagina'], ESC)):
    doc.add_heading(f'5.{i + 1} {esc} ({desc})', 2)
    for j, (archivo, titulo, lectura, ancho) in enumerate(GRAF):
        ruta = os.path.join(EV, 'graficos', nombre, archivo + '.png')
        if not os.path.exists(ruta):
            continue
        par = doc.add_paragraph()
        par.paragraph_format.keep_with_next = True
        rr = par.add_run(f'Figura {i + 1}.{j + 1}. {titulo}. ')
        rr.bold = True
        par.add_run(lectura).italic = True
        doc.add_picture(ruta, width=Cm(ancho))
        doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
        doc.add_paragraph()

doc.add_heading('6. Cómo interpretar los números', 1)
tabla(['Término', 'Significado'], [
    ['Promedio', 'Tiempo medio de respuesta. Puede esconder los casos lentos.'],
    ['p95 / p99', 'El 95 % (o 99 %) de las peticiones fue más rápido que ese valor. Es la medida más honesta.'],
    ['Máximo', 'La petición más lenta de toda la prueba.'],
    ['Peticiones/s', 'Cuánto trabajo atiende el sistema cada segundo (throughput).'],
    ['Errores', 'Porcentaje de respuestas con un código distinto del esperado.'],
], [3.5, 12.5])

doc.add_heading('7. Conclusiones', 1)
for t in [
    'No hubo errores en ninguna de las pruebas: las 30.000 peticiones devolvieron el código esperado.',
    'Los tiempos son bajos: la API respondió en promedio entre 9 y 14 ms, y una visita completa a la página tardó 165 ms en promedio y 391 ms en el 95 % de los casos.',
    'Al cuadruplicar los usuarios de la API (de 50 a 200) el p95 subió de 14 a 40 ms: crece de forma gradual y sin picos ni fallos.',
    'No se llegó al punto de ruptura, de modo que no se puede indicar la capacidad máxima; solo que 200 usuarios simultáneos no la afectan.',
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('8. Limitaciones', 1)
for t in [
    'La API se probó con datos en memoria. Con MySQL real los tiempos serán distintos y no se han medido; queda pendiente.',
    'JMeter y el sistema compartieron la misma computadora, por lo que compiten por procesador; en un servidor separado y con red los resultados cambiarían.',
    'En la página JMeter mide la entrega de los archivos, no el dibujado en el navegador (no ejecuta JavaScript); eso se midió con Lighthouse (rendimiento entre 95 y 99).',
    'La API no tiene autenticación ni límite de peticiones; esta prueba no evalúa seguridad.',
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('9. Recomendaciones', 1)
for t in [
    'Repetir las pruebas contra MySQL real, con la base en un servidor aparte, cuando se tenga la contraseña de administración.',
    'Subir la carga (por ejemplo 500 o 1.000 usuarios) hasta encontrar el punto en que aparecen errores o los tiempos se disparan.',
    'Agregar autenticación y límite de peticiones a la API antes de publicarla, y repetir la prueba con ellas activas.',
    'Incluir esta prueba en la integración continua con un umbral (por ejemplo, 0 % de errores y p95 menor que 200 ms).',
]:
    doc.add_paragraph(t, style='List Bullet')

doc.add_heading('10. Cómo reproducir', 1)
for linea in ['npx tsx jmeter/api-memoria.ts',
              'jmeter -n -t jmeter/plan-carga.jmx -Jusuarios=50 -Jrampa=10 -Jciclos=20 -l resultados.jtl -e -o informe',
              'npx vite preview --port 4177   (para la página)',
              'jmeter -n -t jmeter/plan-pagina.jmx -Jport=4177 -l resultados.jtl -e -o informe']:
    par = doc.add_paragraph()
    r = par.add_run(linea)
    r.font.name = 'Consolas'
    r.font.size = Pt(10)
    r.font.color.rgb = RGBColor(0x1C, 0x19, 0x17)

doc.add_heading('11. Evidencias', 1)
tabla(['Evidencia', 'Dónde está'], [
    ['Informe HTML de JMeter (API normal)', 'docs/practicas/evidencias/jmeter/informe/index.html'],
    ['Informe HTML de JMeter (API estrés)', 'docs/practicas/evidencias/jmeter/estres/informe/index.html'],
    ['Informe HTML de JMeter (página)', 'docs/practicas/evidencias/jmeter/pagina/informe/index.html'],
    ['Resultados crudos', 'resultados.jtl dentro de cada carpeta'],
    ['Resumen y limitaciones', 'docs/practicas/evidencias/jmeter/RESULTADOS.md'],
], [6, 10])

salida = os.path.join(RAIZ, 'docs', 'practicas', 'word', 'Informe-JMeter-completo.docx')
doc.save(salida)
print('ok', salida)
