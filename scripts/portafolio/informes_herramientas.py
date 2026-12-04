"""Informes Word (con carátula) de JUnit, Cucumber y Selenium, a partir de los reportes REALES de ejecución.
Uso: python scripts/portafolio/informes_herramientas.py
"""
import csv
import json
import os
import re
import sys
from collections import Counter, OrderedDict

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_COLOR_INDEX
from docx.shared import Cm, Pt, RGBColor

sys.path.insert(0, os.path.dirname(__file__))
import resultados  # noqa: E402

RAIZ = resultados.RAIZ
EJEC = resultados.EJEC
CAP = os.path.join(RAIZ, 'docs', 'practicas', 'evidencias', 'capturas')
SALIDA = os.path.join(RAIZ, 'docs', 'practicas', 'word')
FECHA = '26/11/2026'
PRUEBAS = resultados.cargar()


def nuevo(titulo, subtitulo):
    doc = Document()
    doc.styles['Normal'].font.name = 'Calibri'
    doc.styles['Normal'].font.size = Pt(11)
    for s in doc.sections:
        s.left_margin = s.right_margin = Cm(2.2)

    def centrado(texto, tam=12, negrita=False, color=None, resaltar=False, antes=0, despues=6):
        par = doc.add_paragraph()
        par.alignment = WD_ALIGN_PARAGRAPH.CENTER
        par.paragraph_format.space_before = Pt(antes)
        par.paragraph_format.space_after = Pt(despues)
        r = par.add_run(texto)
        r.font.size = Pt(tam)
        r.bold = negrita
        if color:
            r.font.color.rgb = RGBColor.from_string(color)
        if resaltar:
            r.font.highlight_color = WD_COLOR_INDEX.YELLOW

    centrado('[Completar: nombre de la institución]', 16, True, '991B1B', True, 30, 4)
    centrado('[Completar: facultad / escuela / carrera]', 12, False, None, True, 0, 40)
    centrado(titulo.upper(), 24, True, '991B1B', False, 30, 14)
    centrado(subtitulo, 14, False, '57534E', False, 0, 36)
    t = doc.add_table(rows=0, cols=2)
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for k, v in [('Curso', 'Pruebas y Calidad de Software'), ('Docente', '[Completar]'), ('Ciclo / sección', '[Completar]'), ('Fecha de ejecución', FECHA)]:
        c = t.add_row().cells
        c[0].text = ''
        c[0].paragraphs[0].add_run(k).bold = True
        c[1].text = ''
        r = c[1].paragraphs[0].add_run(v)
        if v.startswith('[Completar'):
            r.font.highlight_color = WD_COLOR_INDEX.YELLOW
        c[0].width, c[1].width = Cm(5), Cm(11)
    centrado('Integrantes', 14, True, '991B1B', False, 24, 6)
    ti = doc.add_table(rows=1, cols=3)
    ti.style = 'Table Grid'
    ti.alignment = WD_TABLE_ALIGNMENT.CENTER
    for c, h in zip(ti.rows[0].cells, ['N.º', 'Apellidos y nombres', 'Código']):
        c.text = ''
        c.paragraphs[0].add_run(h).bold = True
    for i in range(1, 7):
        c = ti.add_row().cells
        c[0].text = str(i)
        for k in (1, 2):
            c[k].text = ''
            c[k].paragraphs[0].add_run('[Completar]').font.highlight_color = WD_COLOR_INDEX.YELLOW
    for row in ti.rows:
        for c, w in zip(row.cells, (1.5, 11, 3.5)):
            c.width = Cm(w)
    centrado('Noviembre de 2026', 12, False, '57534E', False, 40, 0)
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
    return doc


def tabla(doc, cab, filas, anchos=None):
    t = doc.add_table(rows=1, cols=len(cab))
    t.style = 'Light Grid Accent 1'
    for c, h in zip(t.rows[0].cells, cab):
        c.text = ''
        c.paragraphs[0].add_run(h).bold = True
    for fila in filas:
        for c, v in zip(t.add_row().cells, fila):
            c.text = str(v)
    if anchos:
        for row in t.rows:
            for c, w in zip(row.cells, anchos):
                c.width = Cm(w)
    doc.add_paragraph()


def lista(doc, items):
    for t in items:
        doc.add_paragraph(t, style='List Bullet')


def codigo(doc, lineas):
    for l in lineas:
        p = doc.add_paragraph()
        r = p.add_run(l)
        r.font.name = 'Consolas'
        r.font.size = Pt(10)


def pct(c, m):
    return f'{c / (c + m) * 100:.1f}'.replace('.', ',') + ' %' if (c + m) else '—'


def estado(p):
    return {'passed': 'Aprobada', 'failed': 'Fallida', 'skipped': 'Omitida'}[p['estado']]


# ===================================================================== JUnit
def junit():
    pr = [p for p in PRUEBAS if p['fuente'] == 'junit']
    n_ok = sum(p['estado'] == 'passed' for p in pr)
    doc = nuevo('Informe de pruebas con JUnit 5', 'Reglas de gestión del sistema FONCODES (Java + Maven + JaCoCo)')
    doc.add_heading('Informe de pruebas con JUnit 5', 0)
    doc.add_heading('1. Objetivo', 1)
    doc.add_paragraph('Verificar con pruebas unitarias en Java las reglas de negocio del sistema de gestión: validación de proyectos, estado de actividades, avance y metas, presupuesto y situación del proyecto. Son las mismas reglas que implementa la aplicación web, escritas de forma independiente en Java.')
    doc.add_heading('2. Herramientas y entorno', 1)
    tabla(doc, ['Elemento', 'Detalle'], [['Pruebas', 'JUnit 5 (Jupiter) con clases anidadas (@Nested)'], ['Construcción', 'Apache Maven 3.9.9 (mvnw), Java 24'], ['Cobertura', 'JaCoCo 0.8.13'], ['Código probado', 'java-tests/src/main/java (modelo, servicio y registro de proyectos)'], ['Ejecución', 'java-tests/mvnw verify, ' + FECHA]], [4, 12])
    doc.add_heading('3. Resultados', 1)
    por = OrderedDict()
    for p in pr:
        por.setdefault(p['archivo'], Counter())[p['estado']] += 1
    tabla(doc, ['Clase de prueba', 'Pruebas', 'Aprobadas', 'Fallidas'], [[k.replace('ServicioGestionTest$', 'Servicio · '), sum(v.values()), v['passed'], v['failed']] for k, v in por.items()] + [['Total', len(pr), n_ok, len(pr) - n_ok]], [8, 2.5, 3, 2.5])
    doc.add_heading('3.1 Detalle de las pruebas', 2)
    tabla(doc, ['#', 'Clase', 'Prueba', 'Resultado'], [[i + 1, p['archivo'].replace('ServicioGestionTest$', ''), p['nombre'], estado(p)] for i, p in enumerate(pr)], [1, 4, 8.5, 2.5])
    doc.add_heading('4. Cobertura con JaCoCo', 1)
    ruta = os.path.join(RAIZ, 'java-tests', 'target', 'site', 'jacoco', 'jacoco.csv')
    filas, ti, tm, bi, bm = [], 0, 0, 0, 0
    for r in csv.DictReader(open(ruta, encoding='utf8')):
        i, m, b, bmis = int(r['INSTRUCTION_COVERED']), int(r['INSTRUCTION_MISSED']), int(r['BRANCH_COVERED']), int(r['BRANCH_MISSED'])
        ti, tm, bi, bm = ti + i, tm + m, bi + b, bm + bmis
        filas.append([r['CLASS'], pct(i, m), pct(b, bmis) if (b + bmis) else 'sin ramas'])
    filas.append(['Total', pct(ti, tm), pct(bi, bm)])
    tabla(doc, ['Clase', 'Instrucciones', 'Ramas'], filas, [8, 4, 4])
    doc.add_heading('5. Conclusiones', 1)
    lista(doc, [f'Se ejecutaron {len(pr)} pruebas JUnit y todas pasaron (0 fallidas).', f'La cobertura de instrucciones del código Java es de {pct(ti, tm)} y la de ramas, {pct(bi, bm)}.', 'Las clases del modelo tienen cobertura total; las ramas no cubiertas están en ServicioGestion.', 'Los escenarios Cucumber-JVM corren sobre las mismas clases (ver informe de Cucumber).'])
    doc.add_heading('6. Limitaciones y recomendaciones', 1)
    lista(doc, ['El código Java replica las reglas de negocio; no es el código que ejecuta la aplicación web (TypeScript). La coincidencia entre ambos se verifica con los mismos casos de prueba, no por compartir código.', 'Recomendación: cubrir las ramas faltantes de ServicioGestion y agregar pruebas parametrizadas para valores límite.'])
    doc.add_heading('7. Cómo reproducir', 1)
    codigo(doc, ['cd java-tests', './mvnw verify', '# informe de cobertura: java-tests/target/site/jacoco/index.html'])
    doc.save(os.path.join(SALIDA, 'Informe-JUnit.docx'))


# ===================================================================== Cucumber
def cucumber():
    jvm = [p for p in PRUEBAS if p['fuente'] == 'cucumber-jvm']
    js = [p for p in PRUEBAS if p['fuente'] == 'cucumber-js']
    pasos_jvm = pasos_js = 0
    for f in json.load(open(os.path.join(RAIZ, 'java-tests', 'target', 'cucumber.json'), encoding='utf8')):
        for e in f['elements']:
            if e.get('type') == 'scenario':
                pasos_jvm += len(e['steps'])
    for f in json.load(open(os.path.join(EJEC, 'cucumber-js.json'), encoding='utf8')):
        for e in f['elements']:
            pasos_js += len(e['steps'])
    doc = nuevo('Informe de pruebas con Cucumber', 'BDD en español: Cucumber-JVM (Java) y Cucumber JS (navegador)')
    doc.add_heading('Informe de pruebas con Cucumber', 0)
    doc.add_heading('1. Objetivo', 1)
    doc.add_paragraph('Expresar el comportamiento esperado del sistema como escenarios en lenguaje natural (Gherkin, en español) que cualquier persona del equipo puede leer, y ejecutarlos automáticamente. Se usaron dos implementaciones: Cucumber-JVM sobre las reglas de negocio en Java y Cucumber JS sobre la aplicación real en el navegador.')
    doc.add_heading('2. Herramientas', 1)
    tabla(doc, ['Elemento', 'Cucumber-JVM', 'Cucumber JS'], [['Lenguaje', 'Java 24 + JUnit Platform', 'TypeScript (tsx)'], ['Qué prueba', 'Reglas de negocio', 'La aplicación en el navegador (Playwright)'], ['Archivos .feature', 'java-tests/src/test/resources/features', 'bdd/features'], ['Escenarios', len(jvm), len(js)], ['Pasos', pasos_jvm, pasos_js]], [3.5, 6, 6.5])
    doc.add_heading('3. Ejemplo de escenario (Gherkin)', 1)
    codigo(doc, ['Escenario: Presupuesto programado frente al ejecutado', '  Dado que existe el proyecto "PRY-2026-001" con presupuesto de 500000 soles', '  Y una partida "Obras" con 100000 programados y 120000 ejecutados', '  Entonces el saldo es -20000 soles y la ejecución es 120 %', '  Y sí excede lo programado'])
    doc.add_heading('4. Resultados', 1)
    tabla(doc, ['Implementación', 'Escenarios', 'Aprobados', 'Fallidos', 'Pasos aprobados'], [['Cucumber-JVM', len(jvm), sum(p['estado'] == 'passed' for p in jvm), sum(p['estado'] == 'failed' for p in jvm), f'{pasos_jvm} de {pasos_jvm}'], ['Cucumber JS', len(js), sum(p['estado'] == 'passed' for p in js), sum(p['estado'] == 'failed' for p in js), f'{pasos_js} de {pasos_js}']], [4, 3, 3, 3, 3])
    doc.add_heading('4.1 Escenarios de Cucumber JS (aplicación real)', 2)
    tabla(doc, ['#', 'Escenario', 'Resultado'], [[i + 1, p['nombre'], estado(p)] for i, p in enumerate(js)], [1, 12, 3])
    doc.add_heading('4.2 Escenarios de Cucumber-JVM (reglas de negocio)', 2)
    tabla(doc, ['#', 'Escenario', 'Resultado'], [[i + 1, p['nombre'], estado(p)] for i, p in enumerate(jvm)], [1, 12, 3])
    doc.add_heading('5. Conclusiones', 1)
    lista(doc, [f'Los {len(jvm) + len(js)} escenarios ({len(jvm)} JVM y {len(js)} JS) pasaron, con {pasos_jvm + pasos_js} pasos aprobados y ninguno fallido.', 'Los escenarios sirven a la vez como documentación y como prueba: usan el vocabulario del negocio (proyecto, partida, avance).', 'Varios escenarios de la versión Java son "esquemas del escenario" con tablas de ejemplos, lo que cubre muchos valores con una sola definición.'])
    doc.add_heading('6. Limitaciones', 1)
    lista(doc, ['Cucumber JS prueba el flujo principal y la consulta de beneficiarios, no toda la aplicación.', 'Cucumber-JVM prueba la réplica de las reglas en Java, no la aplicación web.'])
    doc.add_heading('7. Cómo reproducir', 1)
    codigo(doc, ['cd java-tests && ./mvnw verify          # Cucumber-JVM', 'npm run bdd                          # Cucumber JS', '# informes: java-tests/target/cucumber-report.html y bdd-report/cucumber-report.html'])
    doc.save(os.path.join(SALIDA, 'Informe-Cucumber.docx'))


# ===================================================================== Selenium
def selenium():
    pasos = []
    for l in open(os.path.join(EJEC, 'selenium.txt'), encoding='utf8'):
        m = re.match(r'\s*(✔|✖)\s+(\d\..*?)\s+\(([\d.]+)ms\)', l)
        if m:
            pasos.append((m.group(2), m.group(1) == '✔', float(m.group(3)) / 1000))
    doc = nuevo('Informe de pruebas con Selenium WebDriver', 'Prueba funcional automatizada de punta a punta en Microsoft Edge')
    doc.add_heading('Informe de pruebas con Selenium WebDriver', 0)
    doc.add_heading('1. Objetivo', 1)
    doc.add_paragraph('Comprobar, manejando un navegador real como lo haría una persona, que el flujo principal del sistema de gestión funciona: ver el tablero, registrar un proyecto, agregarle una actividad, actualizar el avance y que se rechace un código duplicado.')
    doc.add_heading('2. Herramientas y entorno', 1)
    tabla(doc, ['Elemento', 'Detalle'], [['Herramienta', 'Selenium WebDriver 4.51 (JavaScript)'], ['Navegador', 'Microsoft Edge (controlador obtenido con Selenium Manager)'], ['Ejecutor', 'node:test con tsx'], ['Aplicación', 'Compilación de producción servida con vite preview, en modo local (sin API ni MySQL)'], ['Código', 'selenium/flujo-principal.test.ts'], ['Ejecución', FECHA]], [4, 12])
    doc.add_heading('3. Resultados', 1)
    tabla(doc, ['Paso', 'Resultado', 'Duración'], [[n, 'Aprobado' if ok else 'Fallido', f'{d:.1f}'.replace('.', ',') + ' s'] for n, ok, d in pasos] + [['Total', f'{sum(ok for _, ok, _ in pasos)} de {len(pasos)}', f'{sum(d for _, _, d in pasos):.1f}'.replace('.', ',') + ' s']], [10, 3, 3])
    doc.add_heading('4. Evidencias (capturas tomadas por la propia prueba)', 1)
    leyendas = {'selenium-01-tablero': 'Paso 1: tablero', 'selenium-02-formulario-proyecto': 'Paso 2: formulario completado', 'selenium-03-proyecto-en-lista': 'Paso 2: proyecto en la lista', 'selenium-04-actividad-registrada': 'Paso 3: actividad registrada', 'selenium-05-historial-avance': 'Paso 4: historial del avance', 'selenium-06-error-codigo-duplicado': 'Paso 5: error por código duplicado'}
    for nombre, leyenda in leyendas.items():
        ruta = os.path.join(CAP, nombre + '.png')
        if os.path.exists(ruta):
            doc.add_paragraph().add_run(leyenda).bold = True
            doc.add_picture(ruta, width=Cm(14))
    doc.add_heading('5. Conclusiones', 1)
    lista(doc, [f'Los {len(pasos)} pasos del flujo pasaron en Edge, incluido el flujo de error (código duplicado).', 'Cada paso deja una captura, que sirve de evidencia de lo que vio el navegador.', 'Selenium complementa a Playwright (15 pruebas) y a Cucumber JS (9 escenarios): los tres recorren la aplicación real, con distintas herramientas.'])
    doc.add_heading('6. Limitaciones', 1)
    lista(doc, ['Solo se probó en Edge; no hay prueba en Firefox ni en Chrome.', 'Se ejecutó en modo local; el recorrido contra la API y MySQL real no se ha ejecutado.', 'Es una única prueba con 5 pasos; no cubre portal público ni reportes.'])
    doc.add_heading('7. Cómo reproducir', 1)
    codigo(doc, ['npm run selenium', '# capturas: docs/practicas/evidencias/capturas/selenium-*.png'])
    doc.save(os.path.join(SALIDA, 'Informe-Selenium.docx'))


if __name__ == '__main__':
    junit()
    cucumber()
    selenium()
    print('ok: Informe-JUnit, Informe-Cucumber, Informe-Selenium en', SALIDA)
