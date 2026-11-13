"""Genera el portafolio de prácticas a partir de datos.py y de los reportes REALES de ejecución.

Uso:  python scripts/portafolio/generar.py
Salidas:
  docs/practicas/PCxx-*.md        (desde docs/practicas/_plantillas/, reemplazando {{MARCADORES}})
  docs/practicas/casos-de-prueba.xlsx
  docs/practicas/datos/*.json     (resultados calculados)
"""
import json
import os
import re
import sys
from collections import Counter, OrderedDict
from datetime import date

sys.path.insert(0, os.path.dirname(__file__))
import datos as D  # noqa: E402
import resultados  # noqa: E402
import extras  # noqa: E402

RAIZ = resultados.RAIZ
PRACT = os.path.join(RAIZ, 'docs', 'practicas')
FECHA = date.today().strftime('%d/%m/%Y')

FUENTES = OrderedDict([
    ('vitest', 'Vitest (unitarias, componentes, API)'),
    ('playwright', 'Playwright (E2E)'),
    ('cucumber-js', 'Cucumber JS + Playwright (BDD)'),
    ('selenium', 'Selenium WebDriver'),
    ('junit', 'JUnit 5 (Java)'),
    ('cucumber-jvm', 'Cucumber-JVM (Java)'),
])


def md_tabla(cabecera, filas):
    esc = lambda x: str(x).replace('|', '\\|').replace('\n', '<br>')
    out = ['| ' + ' | '.join(cabecera) + ' |', '|' + '|'.join(['---'] * len(cabecera)) + '|']
    out += ['| ' + ' | '.join(esc(c) for c in f) + ' |' for f in filas]
    return '\n'.join(out)


# ------------------------------------------------------------------------------------------ resultados por caso
def lighthouse_estado():
    nombres = ['mobile', 'desktop', 'gestion-mobile', 'gestion-desktop']
    filas, ok = [], True
    for n in nombres:
        ruta = os.path.join(RAIZ, 'docs', 'lighthouse', f'{n}.report.json')
        if not os.path.exists(ruta):
            return None
        j = json.load(open(ruta, encoding='utf8'))
        pts = {k: round(v['score'] * 100) for k, v in j['categories'].items() if k != 'agentic-browsing'}
        filas.append((n, j['fetchTime'][:10], pts))
        ok = ok and pts['accessibility'] == 100
    return ok, filas


def evaluar(pruebas):
    res = []
    avisos = []
    for c in D.CASOS:
        coinciden = []
        for (fuente, archivo, patron) in c.get('auto', []):
            rx = re.compile(patron, re.I) if patron else None
            m = [p for p in pruebas if p['fuente'] == fuente and archivo.lower() in p['archivo'].lower() and (rx is None or rx.search(p['nombre']))]
            if not m:
                avisos.append(f"{c['id']}: el patrón ({fuente}, {archivo!r}, {patron!r}) no coincide con ninguna prueba")
            coinciden += m
        # sin duplicados
        vistos, unicos = set(), []
        for p in coinciden:
            k = (p['fuente'], p['archivo'], p['nombre'])
            if k not in vistos:
                vistos.add(k)
                unicos.append(p)
        n_ok = sum(1 for p in unicos if p['estado'] == 'passed')
        n_fail = sum(1 for p in unicos if p['estado'] == 'failed')
        n_skip = sum(1 for p in unicos if p['estado'] == 'skipped')
        nota = ''
        if c.get('manual'):
            estado, nota = 'No ejecutado', 'Prueba manual pendiente de ejecutar.'
        elif c.get('lighthouse'):
            lh = lighthouse_estado()
            if lh is None:
                estado, nota = 'No ejecutado', 'No hay informes de Lighthouse.'
            else:
                estado = 'Aprobado' if lh[0] else 'Fallido'
                nota = 'Lighthouse: ' + '; '.join(f"{n} ({f}) accesibilidad {p['accessibility']}" for n, f, p in lh[1])
        elif n_fail:
            estado = 'Fallido'
        elif n_ok:
            estado = 'Aprobado'
            if n_skip:
                nota = f'{n_skip} prueba(s) omitida(s) (requieren MySQL real).'
        else:
            estado = 'No ejecutado'
            nota = 'Pruebas omitidas: requieren MySQL real y TEST_DB_PASSWORD.' if n_skip else 'Sin prueba automatizada ejecutada.'
        res.append(dict(id=c['id'], estado=estado, ok=n_ok, fail=n_fail, skip=n_skip, nota=nota, pruebas=unicos))
    return res, avisos


# ------------------------------------------------------------------------------------------ fragmentos
def tabla_requisitos():
    return md_tabla(['ID', 'Módulo', 'Requisito'], [(r[0], f'{r[1]} {D.MODULOS[r[1]]}', r[2]) for r in D.REQUISITOS])


def tabla_historias():
    return md_tabla(['ID', 'Requisito', 'Historia de usuario', 'Prioridad'],
                    [(h[0], h[1], f'Como {h[2]}, quiero {h[3]}, para {h[4]}.', h[5]) for h in D.HISTORIAS])


def criterios_gherkin():
    out = []
    for h in D.HISTORIAS:
        out.append(f'### {h[0]} — Como {h[2]}, quiero {h[3]}, para {h[4]}.\n')
        for c in [x for x in D.CRITERIOS if x[1] == h[0]]:
            out.append(f'**{c[0]} — {c[2]}**\n')
            out.append(f'- *Condiciones previas:* {c[3]}')
            out.append(f'- *Resultado esperado:* {c[5]}')
            out.append(f'- *Regla de negocio:* {c[6]}\n')
            out.append('```gherkin\n' + c[4] + '\n```\n')
    return '\n'.join(out)


def tabla_casos():
    return md_tabla(['ID', 'Suite', 'Nombre', 'HU', 'CA', 'Tipo', 'Prioridad'],
                    [(c['id'], c['suite'], c['nombre'], c['hu'], c['ca'], c['tipo'], c['prioridad']) for c in D.CASOS])


def detalle_casos():
    out = []
    suites = OrderedDict()
    for c in D.CASOS:
        suites.setdefault(c['suite'], []).append(c)
    for s, casos in suites.items():
        out.append(f'### Suite {s}\n')
        for c in casos:
            out.append(f"**{c['id']} — {c['nombre']}**\n")
            out.append(md_tabla(['Campo', 'Valor'], [
                ('Módulo', f"{c['modulo']} {D.MODULOS[c['modulo']]}"), ('Historia de usuario', c['hu']), ('Criterio de aceptación', c['ca']),
                ('Tipo de prueba', c['tipo']), ('Prioridad', c['prioridad']), ('Precondiciones', c['pre']), ('Datos de prueba', c['datos']),
                ('Pasos de ejecución', c['pasos']), ('Resultado esperado', c['esperado']),
            ]))
            out.append('')
    return '\n'.join(out)


def tabla_resultados(res):
    por_id = {r['id']: r for r in res}
    return md_tabla(['ID', 'Nombre', 'Estado', 'Pruebas automatizadas (aprobadas / fallidas / omitidas)', 'Observación'],
                    [(c['id'], c['nombre'], por_id[c['id']]['estado'], f"{por_id[c['id']]['ok']} / {por_id[c['id']]['fail']} / {por_id[c['id']]['skip']}", por_id[c['id']]['nota']) for c in D.CASOS])


def tabla_defectos():
    return md_tabla(['ID', 'Título', 'Módulo', 'Severidad', 'Prioridad', 'Estado'],
                    [(d['id'], d['titulo'], d['modulo'], d['severidad'], d['prioridad'], d['estado']) for d in D.DEFECTOS])


def detalle_defectos(res):
    estado_cp = {r['id']: r['estado'] for r in res}
    out = []
    for d in D.DEFECTOS:
        out.append(f"### {d['id']} — {d['titulo']}\n")
        out.append(md_tabla(['Campo', 'Valor'], [
            ('Módulo afectado', f"{d['modulo']} {D.MODULOS[d['modulo']]}"), ('Tipo', d['tipo']), ('Severidad', d['severidad']), ('Prioridad', d['prioridad']), ('Estado', d['estado']),
            ('Descripción', d['descripcion']), ('Pasos para reproducirlo', d['pasos']), ('Resultado esperado', d['esperado']), ('Resultado obtenido', d['obtenido']),
            ('Cómo se detectó', d['detectado_por']), ('Evidencia', d['evidencia']),
            ('Casos de prueba que lo cubren hoy', ', '.join(f"{c} ({estado_cp.get(c, '?')})" for c in d['cp'])),
        ]))
        out.append('')
    return '\n'.join(out)


def trazabilidad(res):
    estado_cp = {r['id']: r['estado'] for r in res}
    filas = []
    for rq in D.REQUISITOS:
        hus = [h for h in D.HISTORIAS if h[1] == rq[0]]
        for h in hus:
            cas = [c for c in D.CRITERIOS if c[1] == h[0]]
            for c in cas:
                cps = [x for x in D.CASOS if x['ca'] == c[0]]
                cp_txt = ', '.join(f"{x['id']} ({estado_cp[x['id']]})" for x in cps) or '—'
                defs = sorted({d['id'] for d in D.DEFECTOS for x in cps if x['id'] in d['cp']})
                filas.append((rq[0], h[0], c[0], cp_txt, ', '.join(defs) or '—'))
    return filas


def tabla_trazabilidad(res):
    return md_tabla(['RQ', 'HU', 'CA', 'CP (estado)', 'Def'], trazabilidad(res))


def tabla_riesgos():
    return md_tabla(['ID', 'Tipo', 'Riesgo', 'Nivel', 'Acción recomendada'], D.RIESGOS)


def totales(res):
    t = Counter(r['estado'] for r in res)
    total = len(res)
    ejec = t['Aprobado'] + t['Fallido']
    return dict(total=total, aprobado=t['Aprobado'], fallido=t['Fallido'], bloqueado=0, no_ejecutado=t['No ejecutado'], ejecutados=ejec,
                pct_ejec=round(ejec / total * 100, 1) if total else 0, pct_aprob=round(t['Aprobado'] / ejec * 100, 1) if ejec else 0)


def metricas(res, pruebas):
    t = totales(res)
    out = ['**Casos de prueba registrados**\n', md_tabla(['Métrica', 'Valor'], [
        ('Total de casos', t['total']), ('Ejecutados', t['ejecutados']), ('Aprobados', t['aprobado']), ('Fallidos', t['fallido']),
        ('Bloqueados', t['bloqueado']), ('No ejecutados', t['no_ejecutado']), ('Porcentaje de ejecución', f"{t['pct_ejec']} %"),
        ('Porcentaje de aprobación (sobre los ejecutados)', f"{t['pct_aprob']} %")]), '']
    por_suite = OrderedDict()
    for c, r in zip(D.CASOS, res):
        por_suite.setdefault(c['suite'], Counter())[r['estado']] += 1
    out += ['**Por suite**\n', md_tabla(['Suite', 'Casos', 'Aprobados', 'Fallidos', 'No ejecutados'],
            [(s, sum(v.values()), v['Aprobado'], v['Fallido'], v['No ejecutado']) for s, v in por_suite.items()]), '']
    por_tipo = OrderedDict()
    for c, r in zip(D.CASOS, res):
        por_tipo.setdefault(c['tipo'], Counter())[r['estado']] += 1
    out += ['**Por tipo de prueba**\n', md_tabla(['Tipo', 'Casos', 'Aprobados', 'Fallidos', 'No ejecutados'],
            [(s, sum(v.values()), v['Aprobado'], v['Fallido'], v['No ejecutado']) for s, v in por_tipo.items()]), '']
    cont = Counter((p['fuente'], p['estado']) for p in pruebas)
    out += ['**Pruebas automatizadas ejecutadas (reportes reales)**\n', md_tabla(['Herramienta', 'Aprobadas', 'Fallidas', 'Omitidas', 'Total'],
            [(FUENTES[f], cont[(f, 'passed')], cont[(f, 'failed')], cont[(f, 'skipped')], cont[(f, 'passed')] + cont[(f, 'failed')] + cont[(f, 'skipped')]) for f in FUENTES]
            + [('**Total**', sum(v for (f, e), v in cont.items() if e == 'passed'), sum(v for (f, e), v in cont.items() if e == 'failed'), sum(v for (f, e), v in cont.items() if e == 'skipped'), sum(cont.values()))]), '']
    sev = Counter(d['severidad'] for d in D.DEFECTOS)
    out += ['**Defectos por severidad**\n', md_tabla(['Severidad', 'Cantidad'], [(s, sev[s]) for s in ['Crítica', 'Alta', 'Media', 'Baja']] + [('**Total**', len(D.DEFECTOS))]), '']
    est = Counter(d['estado'] for d in D.DEFECTOS)
    out += ['**Defectos por estado**\n', md_tabla(['Estado', 'Cantidad'], [(k, v) for k, v in est.items()]), '']
    return '\n'.join(out)


def metricas_defectos():
    def tabla(clave, etiqueta):
        c = Counter(d[clave] for d in D.DEFECTOS)
        return f'**Por {etiqueta}**\n\n' + md_tabla([etiqueta.capitalize(), 'Cantidad'], sorted(c.items(), key=lambda kv: -kv[1])) + '\n'
    return '\n'.join([tabla('severidad', 'severidad'), tabla('prioridad', 'prioridad'), tabla('modulo', 'módulo'), tabla('estado', 'estado'), tabla('tipo', 'tipo de problema')])


def cobertura_md():
    ruta = os.path.join(RAIZ, 'coverage', 'coverage-summary.json')
    if not os.path.exists(ruta):
        return '_No hay reporte de cobertura (ejecute `npm run coverage`)._'
    j = json.load(open(ruta, encoding='utf8'))
    filas = []
    for k, v in sorted(j.items()):
        if k == 'total':
            continue
        nombre = k.replace('\\', '/').split('foncodes-pro/')[-1]
        filas.append((nombre, f"{v['statements']['pct']}", f"{v['branches']['pct']}", f"{v['functions']['pct']}", f"{v['lines']['pct']}"))
    t = j['total']
    filas.append(('**TOTAL**', f"**{t['statements']['pct']}**", f"**{t['branches']['pct']}**", f"**{t['functions']['pct']}**", f"**{t['lines']['pct']}**"))
    return md_tabla(['Archivo', '% Sentencias', '% Ramas', '% Funciones', '% Líneas'], filas)


def cobertura_total():
    ruta = os.path.join(RAIZ, 'coverage', 'coverage-summary.json')
    if not os.path.exists(ruta):
        return {}
    t = json.load(open(ruta, encoding='utf8'))['total']
    return {k: t[k]['pct'] for k in ('statements', 'branches', 'functions', 'lines')}


def lighthouse_md():
    lh = lighthouse_estado()
    if not lh:
        return '_No hay informes de Lighthouse._'
    etiquetas = {'mobile': 'Portal — móvil', 'desktop': 'Portal — escritorio', 'gestion-mobile': 'Sistema de gestión — móvil', 'gestion-desktop': 'Sistema de gestión — escritorio'}
    return md_tabla(['Página', 'Fecha', 'Rendimiento', 'Accesibilidad', 'Buenas prácticas', 'SEO'],
                    [(etiquetas[n], f, p['performance'], p['accessibility'], p['best-practices'], p['seo']) for n, f, p in lh[1]])


def conteo_suites():
    out = {}
    for f in ('vitest', 'playwright', 'cucumber-js', 'selenium', 'junit', 'cucumber-jvm'):
        out[f] = 0
    return out



# ------------------------------------------------------------------------------------------ Excel
def escribir_excel(res, pruebas):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
    from openpyxl.utils import get_column_letter

    wb = Workbook()
    fino = Side(style='thin', color='BBBBBB')
    borde = Border(left=fino, right=fino, top=fino, bottom=fino)
    rojo = PatternFill('solid', fgColor='991B1B')
    colores = {'Aprobado': 'D1FAE5', 'Fallido': 'FEE2E2', 'No ejecutado': 'FEF3C7', 'Bloqueado': 'E0E7FF', 'Corregido': 'D1FAE5'}

    def hoja(titulo, cabecera, filas, anchos, col_estado=None, primera=False):
        ws = wb.active if primera else wb.create_sheet()
        ws.title = titulo
        ws.append(cabecera)
        for c in ws[1]:
            c.font = Font(bold=True, color='FFFFFF')
            c.fill = rojo
            c.alignment = Alignment(wrap_text=True, vertical='center')
            c.border = borde
        for f in filas:
            ws.append(list(f))
        for i, a in enumerate(anchos, 1):
            ws.column_dimensions[get_column_letter(i)].width = a
        for fila in ws.iter_rows(min_row=2):
            for c in fila:
                c.alignment = Alignment(wrap_text=True, vertical='top')
                c.border = borde
            if col_estado is not None:
                celda = fila[col_estado]
                if celda.value in colores:
                    celda.fill = PatternFill('solid', fgColor=colores[celda.value])
                    celda.font = Font(bold=True)
        ws.freeze_panes = 'A2'
        ws.auto_filter.ref = ws.dimensions
        return ws

    t = totales(res)
    ws = hoja('Resumen', ['Métrica', 'Valor'], [
        ('Proyecto', 'Sistema web de gestión y seguimiento de proyectos sociales de FONCODES (más portal público)'),
        ('Herramienta de gestión de pruebas', 'Plantilla estructurada equivalente a TestLink (este libro de Excel)'),
        ('Fecha de generación', FECHA), ('Total de casos', t['total']), ('Ejecutados', t['ejecutados']), ('Aprobados', t['aprobado']), ('Fallidos', t['fallido']),
        ('Bloqueados', t['bloqueado']), ('No ejecutados', t['no_ejecutado']), ('Porcentaje de ejecución', f"{t['pct_ejec']} %"),
        ('Defectos registrados', len(D.DEFECTOS)), ('Nota', 'Los estados se calculan leyendo los reportes reales de Vitest, Playwright, Cucumber, JUnit y Selenium. "No ejecutado" significa que no hay una ejecución comprobada.'),
    ], [38, 100], primera=True)

    por_id = {r['id']: r for r in res}
    hoja('Casos de prueba', ['ID', 'Suite', 'Módulo', 'Nombre del caso', 'Descripción / Objetivo', 'Historia de usuario', 'Criterio de aceptación', 'Tipo', 'Prioridad', 'Precondiciones',
                             'Datos de prueba', 'Pasos de ejecución', 'Resultado esperado', 'Resultado obtenido', 'Estado', 'Pruebas automatizadas (OK/Fallo/Omitidas)'],
         [(c['id'], c['suite'], f"{c['modulo']} {D.MODULOS[c['modulo']]}", c['nombre'], c['nombre'], c['hu'], c['ca'], c['tipo'], c['prioridad'], c['pre'], c['datos'], c['pasos'], c['esperado'],
           (por_id[c['id']]['nota'] or ('Coincide con lo esperado' if por_id[c['id']]['estado'] == 'Aprobado' else ('No coincide' if por_id[c['id']]['estado'] == 'Fallido' else '—'))),
           por_id[c['id']]['estado'], f"{por_id[c['id']]['ok']}/{por_id[c['id']]['fail']}/{por_id[c['id']]['skip']}") for c in D.CASOS],
         [9, 22, 22, 42, 42, 10, 11, 14, 10, 30, 38, 46, 42, 36, 14, 16], col_estado=14)

    hoja('Pruebas automatizadas', ['Caso', 'Herramienta', 'Archivo', 'Prueba', 'Estado'],
         [(c['id'], FUENTES[p['fuente']], p['archivo'], p['nombre'], {'passed': 'Aprobado', 'failed': 'Fallido', 'skipped': 'Omitida'}[p['estado']]) for c, r in zip(D.CASOS, res) for p in r['pruebas']],
         [9, 34, 40, 90, 12], col_estado=4)

    hoja('Trazabilidad', ['RQ', 'HU', 'CA', 'CP (estado)', 'Defectos'], trazabilidad(res), [9, 9, 10, 70, 30])
    hoja('Historias y criterios', ['HU', 'Historia de usuario', 'CA', 'Criterio', 'Condiciones previas', 'Gherkin', 'Resultado esperado', 'Regla de negocio'],
         [(h[0], f'Como {h[2]}, quiero {h[3]}, para {h[4]}.', c[0], c[2], c[3], c[4], c[5], c[6]) for h in D.HISTORIAS for c in D.CRITERIOS if c[1] == h[0]],
         [8, 50, 9, 28, 32, 60, 34, 36])
    estado_cp = {r['id']: r['estado'] for r in res}
    hoja('Defectos', ['ID', 'Título', 'Descripción', 'Módulo afectado', 'Pasos para reproducirlo', 'Resultado esperado', 'Resultado obtenido', 'Severidad', 'Prioridad', 'Evidencia',
                      'Cómo se detectó', 'Casos de prueba', 'Estado'],
         [(d['id'], d['titulo'], d['descripcion'], f"{d['modulo']} {D.MODULOS[d['modulo']]}", d['pasos'], d['esperado'], d['obtenido'], d['severidad'], d['prioridad'], d['evidencia'],
           d['detectado_por'], ', '.join(f"{c} ({estado_cp.get(c)})" for c in d['cp']), d['estado']) for d in D.DEFECTOS],
         [9, 44, 50, 22, 40, 30, 30, 11, 10, 46, 30, 30, 12], col_estado=12)
    hoja('Riesgos pendientes', ['ID', 'Tipo', 'Riesgo', 'Nivel', 'Acción recomendada'], D.RIESGOS, [8, 16, 80, 9, 60])
    os.makedirs(PRACT, exist_ok=True)
    wb.save(os.path.join(PRACT, 'casos-de-prueba.xlsx'))


# ------------------------------------------------------------------------------------------ plantillas
def main():
    pruebas = resultados.cargar()
    res, avisos = evaluar(pruebas)
    for a in avisos:
        print('AVISO', a)
    t = totales(res)
    os.makedirs(os.path.join(PRACT, 'datos'), exist_ok=True)
    json.dump(dict(totales=t, casos=[{k: v for k, v in r.items() if k != 'pruebas'} for r in res], cobertura=cobertura_total()),
              open(os.path.join(PRACT, 'datos', 'resultados.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    escribir_excel(res, pruebas)

    cont = Counter((p['fuente'], p['estado']) for p in pruebas)
    cob = cobertura_total()
    marcadores = {
        'FECHA': FECHA,
        'DIAGRAMA_CLASES': open(os.path.join(PRACT, 'diagramas', 'clases-diseno.mmd'), encoding='utf8').read().strip(),
        'DIAGRAMA_CLASES_SOLID': open(os.path.join(PRACT, 'diagramas', 'clases-solid.mmd'), encoding='utf8').read().strip() if os.path.exists(os.path.join(PRACT, 'diagramas', 'clases-solid.mmd')) else '',
        'DIAGRAMA_PAQUETES': open(os.path.join(PRACT, 'diagramas', 'paquetes.mmd'), encoding='utf8').read().strip(),
        'DIAGRAMA_ER': open(os.path.join(PRACT, 'diagramas', 'er.mmd'), encoding='utf8').read().strip() if os.path.exists(os.path.join(PRACT, 'diagramas', 'er.mmd')) else '',
        'TABLA_REQUISITOS': tabla_requisitos(), 'TABLA_HISTORIAS': tabla_historias(), 'CRITERIOS_GHERKIN': criterios_gherkin(),
        'TABLA_CASOS': tabla_casos(), 'DETALLE_CASOS': detalle_casos(), 'TABLA_RESULTADOS': tabla_resultados(res),
        'TABLA_DEFECTOS': tabla_defectos(), 'DETALLE_DEFECTOS': detalle_defectos(res), 'TABLA_TRAZABILIDAD': tabla_trazabilidad(res),
        'TABLA_RIESGOS': tabla_riesgos(), 'METRICAS': metricas(res, pruebas), 'METRICAS_DEFECTOS': metricas_defectos(),
        'COBERTURA': cobertura_md(), 'LIGHTHOUSE': lighthouse_md(),
        'N_CASOS': t['total'], 'N_EJECUTADOS': t['ejecutados'], 'N_APROBADOS': t['aprobado'], 'N_FALLIDOS': t['fallido'], 'N_NO_EJECUTADOS': t['no_ejecutado'],
        'PCT_EJECUCION': t['pct_ejec'], 'N_DEFECTOS': len(D.DEFECTOS), 'N_REQ': len(D.REQUISITOS), 'N_HU': len(D.HISTORIAS), 'N_CA': len(D.CRITERIOS),
        'N_PRUEBAS_AUTO': sum(v for (f, e), v in cont.items() if e != 'skipped'), 'N_PRUEBAS_OMITIDAS': sum(v for (f, e), v in cont.items() if e == 'skipped'),
        'N_VITEST': cont[('vitest', 'passed')], 'N_PW': cont[('playwright', 'passed')], 'N_CUC_JS': cont[('cucumber-js', 'passed')], 'N_SEL': cont[('selenium', 'passed')],
        'N_JUNIT': cont[('junit', 'passed')], 'N_CUC_JVM': cont[('cucumber-jvm', 'passed')],
        'TABLA_HISTORIAS_CU01': extras.cu01_historias(), 'CRITERIOS_CU01': extras.cu01_criterios(), 'TABLA_CASOS_CU01': extras.cu01_casos(),
        'TABLA_ARCHIVOS_PRUEBA': extras.archivos_prueba(pruebas), 'JACOCO': extras.jacoco_md(), 'COBERTURA_BAJA': extras.cobertura_baja(70),
        **extras.selenium_marcadores(pruebas),
        'METRICAS_CASOS': extras.metricas_casos(),
        'CUMPLIMIENTO_RQ': extras.cumplimiento_rq(res), 'COBERTURA_HU': extras.cobertura_hu(res), 'INSPECCION_MODULOS': extras.inspeccion_modulos(res),
        'COMPARACION_METRICAS': extras.comparacion_metricas(), 'LARGOS_ANTES': extras.archivos_largos('antes'), 'LARGOS_DESPUES': extras.archivos_largos('despues'),
        'N_FALLIDOS_VITEST': cont[('vitest', 'failed')], 'N_OMITIDAS_VITEST': cont[('vitest', 'skipped')],
        'ESTADO_GIT': extras.estado_git(),
        'ESPERADOS_SQL': extras.esperados_sql_md(), 'ESTADO_MYSQL': extras.estado_mysql(), 'ESTADO_MYSQL_CORTO': extras.estado_mysql(True),
        **extras.schema_stats(),
        'COB_SENT': cob.get('statements', '?'), 'COB_RAMAS': cob.get('branches', '?'), 'COB_FUNC': cob.get('functions', '?'), 'COB_LINEAS': cob.get('lines', '?'),
    }
    plantillas = os.path.join(PRACT, '_plantillas')
    generados = []
    for nombre in sorted(os.listdir(plantillas)):
        if not nombre.endswith('.md'):
            continue
        txt = open(os.path.join(plantillas, nombre), encoding='utf8').read()
        txt = re.sub(r'\{\{([A-Z0-9_]+)\}\}', lambda m: str(marcadores[m.group(1)]) if m.group(1) in marcadores else m.group(0), txt)
        txt = re.sub(r'\{\{ESTADO:(CP-\d+)\}\}', lambda m: {r['id']: r['estado'] for r in res}.get(m.group(1), '?'), txt)
        faltan = re.findall(r'\{\{[A-Z_:\-0-9]+\}\}', txt)
        if faltan:
            print('AVISO marcadores sin resolver en', nombre, set(faltan))
        open(os.path.join(PRACT, nombre), 'w', encoding='utf8').write(txt)
        generados.append(nombre)
    print('Generado:', ', '.join(generados), '| casos:', t)
    return 0


if __name__ == '__main__':
    sys.exit(main())
