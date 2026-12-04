"""Fragmentos adicionales del portafolio: estadísticas del esquema SQL, resultados esperados y estado de la ejecución en MySQL."""
import json
import os
import re

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PRACT = os.path.join(RAIZ, 'docs', 'practicas')


def md_tabla(cabecera, filas):
    esc = lambda x: str(x).replace('|', '\\|').replace('\n', '<br>')
    out = ['| ' + ' | '.join(cabecera) + ' |', '|' + '|'.join(['---'] * len(cabecera)) + '|']
    out += ['| ' + ' | '.join(esc(c) for c in f) + ' |' for f in filas]
    return '\n'.join(out)


def schema_stats():
    txt = open(os.path.join(RAIZ, 'database', 'schema.sql'), encoding='utf8').read()
    limpio = re.sub(r'--[^\n]*', '', txt)
    return dict(
        N_TABLAS=len(re.findall(r'CREATE TABLE', limpio)),
        N_PK=len(re.findall(r'PRIMARY KEY', limpio)),
        N_FK=len(re.findall(r'FOREIGN KEY', limpio)),
        N_UQ=len(re.findall(r'UNIQUE KEY', limpio)),
        N_CK=len(re.findall(r'CONSTRAINT\s+\w+\s+CHECK', limpio)),
        N_IX=len(re.findall(r'^\s*KEY ix_', limpio, re.M)),
    )


def _cargar(nombre):
    ruta = os.path.join(PRACT, 'datos', nombre)
    return json.load(open(ruta, encoding='utf8')) if os.path.exists(ruta) else None


def esperados_sql_md():
    j = _cargar('esperados-sql.json')
    if not j:
        return '_Ejecute `npm run portafolio` para calcular los valores esperados._'
    out = ['**Consulta 1 — conteo de registros**\n', md_tabla(['Tabla', 'Filas esperadas'], list(j['conteos'].items())), '']
    out += ['**Consultas 3.1, 3.3 y 3.5 — avance, presupuesto y metas por proyecto**\n',
            md_tabla(['Código', 'Avance ponderado %', 'Asignado (S/)', 'Programado (S/)', 'Ejecutado (S/)', 'Saldo (S/)', 'Ejecución %', 'Cumplimiento de metas %'],
                     [(p['codigo'], p['avance_proyecto'], p['asignado'], p['programado'], p['ejecutado'], p['saldo'], p['porcentaje_ejecucion'], p['cumplimiento_metas']) for p in j['proyectos']]), '']
    out += ['**Consulta 3.2 — actividades vencidas y sin completar**\n',
            md_tabla(['Actividad', 'Avance %', 'Días de atraso'], [(a['id'], a['avance'], a['dias_de_atraso']) for a in j['actividades_vencidas_sin_completar']]), '']
    out += [f"**Consulta 3.4 — proyectos que exceden lo programado:** {', '.join(j['proyectos_que_exceden_lo_programado'])}", '',
            '**Consultas de la sección 2 — registros huérfanos:** 0 filas en cada una.', '']
    m = _cargar('mysql-ejecucion.json')
    if m:
        esperado = {p['codigo']: p for p in j['proyectos']}
        filas = [(f['codigo'], esperado[f['codigo']]['avance_proyecto'], f['avance_proyecto'], 'Coincide' if int(f['avance_proyecto']) == esperado[f['codigo']]['avance_proyecto'] else 'DIFIERE')
                 for f in m['avance_ponderado']]
        out += ['**Comparación con la ejecución real en MySQL (avance ponderado)**\n', md_tabla(['Proyecto', 'Esperado', 'Obtenido en MySQL', 'Resultado'], filas), '']
    return '\n'.join(out)


def estado_mysql(corto=False):
    m = _cargar('mysql-ejecucion.json')
    if m:
        return f"**Comprobado en MySQL {m['version_mysql']} el {m['fecha_ejecucion'][:10]}** (ver `datos/mysql-ejecucion.json`)."
    if corto:
        return '**No ejecutado en MySQL real** (ejecute `npm run docker:up` y `npm run db:validar`).'
    return ('> **Estado de la ejecución en MySQL: NO EJECUTADO.** El servidor MySQL 8.4 está instalado en el equipo, pero faltan las credenciales de administración para crear la base. '
            'El script y las consultas están listos y se validó su sintaxis; los resultados "esperados" de este documento se calcularon con la lógica de la aplicación, no con MySQL. '
            'Para completar esta evidencia: completar `.env`, ejecutar `npm run db:setup`, `npm run db:validar` y `npm run portafolio`.')


# ---------------------------------------------------------------------------------------------- caso de uso principal (CU-01)
import datos as D  # noqa: E402

HU_CU01 = ['HU-01', 'HU-02', 'HU-03', 'HU-04', 'HU-05', 'HU-09']


def cu01_historias():
    filas = [(h[0], f'Como {h[2]}, quiero {h[3]}, para {h[4]}.', h[5]) for h in D.HISTORIAS if h[0] in HU_CU01]
    return md_tabla(['ID', 'Historia de usuario', 'Prioridad'], filas)


def cu01_criterios():
    filas = [(c[0], c[1], c[2], c[5]) for c in D.CRITERIOS if c[1] in HU_CU01]
    return md_tabla(['Criterio', 'Historia', 'Título', 'Resultado esperado'], filas)


def cu01_casos():
    filas = [(c['id'], c['hu'], c['nombre'], c['pre'], c['datos'], c['pasos'], c['esperado'], c['ca'], c['prioridad']) for c in D.CASOS if c['hu'] in HU_CU01]
    return md_tabla(['ID', 'Historia', 'Descripción', 'Precondiciones', 'Datos de prueba', 'Pasos', 'Resultado esperado', 'Criterio', 'Prioridad'], filas)


def estado_git():
    import subprocess
    try:
        r = subprocess.run(['git', 'log', '--format=%ad  %s', '--date=short', '-n', '5'], cwd=RAIZ, capture_output=True, text=True, encoding='utf8')
        if r.returncode != 0 or not r.stdout.strip():
            return '> **Estado actual:** el repositorio todavía no tiene commits.'
        n = subprocess.run(['git', 'rev-list', '--count', 'HEAD'], cwd=RAIZ, capture_output=True, text=True, encoding='utf8').stdout.strip()
        rama = subprocess.run(['git', 'branch', '--show-current'], cwd=RAIZ, capture_output=True, text=True, encoding='utf8').stdout.strip()
        return f"> **Estado actual (leído de `git`):** rama `{rama}` con {n} commit(s). Últimos commits (fecha y mensaje):\n\n```\n{r.stdout.strip()}\n```"
    except Exception:
        return '> No se pudo leer el estado de git.'


# ---------------------------------------------------------------------------------------------- pruebas unitarias (PC07)
def archivos_prueba(pruebas):
    from collections import OrderedDict, Counter
    grupos = OrderedDict()
    for p in pruebas:
        if p['fuente'] in ('vitest', 'junit'):
            grupos.setdefault((p['fuente'], p['archivo']), Counter())[p['estado']] += 1
    etiqueta = {'vitest': 'Vitest', 'junit': 'JUnit 5'}
    filas = [(etiqueta[f], a.replace('src/', '').replace('server/', ''), c['passed'], c['failed'], c['skipped'], c['passed'] + c['failed'] + c['skipped']) for (f, a), c in sorted(grupos.items())]
    return md_tabla(['Herramienta', 'Archivo de pruebas', 'Aprobadas', 'Fallidas', 'Omitidas', 'Total'], filas)


def jacoco_md():
    import csv
    ruta = os.path.join(RAIZ, 'java-tests', 'target', 'site', 'jacoco', 'jacoco.csv')
    if not os.path.exists(ruta):
        return '_No hay reporte de JaCoCo (ejecute `./mvnw test` en `java-tests`)._'
    filas = []
    for r in csv.DictReader(open(ruta, encoding='utf8')):
        im, ic, bm, bc = int(r['INSTRUCTION_MISSED']), int(r['INSTRUCTION_COVERED']), int(r['BRANCH_MISSED']), int(r['BRANCH_COVERED'])
        filas.append((r['CLASS'], f'{ic / (ic + im) * 100:.0f}', f'{bc / (bc + bm) * 100:.0f}' if bc + bm else '—'))
    return md_tabla(['Clase Java', '% Instrucciones', '% Ramas'], sorted(filas))


def cobertura_baja(umbral=70):
    ruta = os.path.join(RAIZ, 'coverage', 'coverage-summary.json')
    if not os.path.exists(ruta):
        return ''
    j = json.load(open(ruta, encoding='utf8'))
    filas = []
    for k, v in sorted(j.items()):
        if k == 'total':
            continue
        if v['statements']['pct'] < umbral:
            filas.append((k.replace(chr(92), '/').split('foncodes-pro/')[-1], f"{v['statements']['pct']}", f"{v['branches']['pct']}", f"{v['functions']['pct']}"))
    return md_tabla(['Archivo', '% Sentencias', '% Ramas', '% Funciones'], filas) if filas else '_Todos los archivos medidos superan el umbral._'


# ---------------------------------------------------------------------------------------------- Selenium (PC08)
def selenium_marcadores(pruebas):
    ejec = {p['nombre'][:1]: p for p in pruebas if p['fuente'] == 'selenium'}
    m = {}
    for i in range(1, 6):
        p = ejec.get(str(i))
        m[f'SEL_{i}'] = ('Cumplido' if p and p['estado'] == 'passed' else ('NO cumplido' if p else 'No ejecutado')) + (' — captura adjunta' if p and p['estado'] == 'passed' else '')
    estados = [p['estado'] for p in ejec.values()]
    m['SEL_ESTADO'] = 'Aprobado (5 de 5 pasos)' if estados and all(e == 'passed' for e in estados) and len(estados) == 5 else ('Fallido' if 'failed' in estados else 'No ejecutado')
    ruta = os.path.join(RAIZ, 'docs', 'practicas', 'evidencias', 'ejecucion', 'selenium.txt')
    m['SELENIUM_SALIDA'] = open(ruta, encoding='utf8').read().strip() if os.path.exists(ruta) else '(sin salida registrada)'
    return m


def metricas_casos():
    from collections import Counter
    por_tipo = Counter(c['tipo'] for c in D.CASOS)
    por_prio = Counter(c['prioridad'] for c in D.CASOS)
    por_suite = Counter(c['suite'] for c in D.CASOS)
    por_mod = Counter(f"{c['modulo']} {D.MODULOS[c['modulo']]}" for c in D.CASOS)
    return '\n\n'.join([
        '**Por tipo de prueba**\n\n' + md_tabla(['Tipo', 'Casos'], sorted(por_tipo.items(), key=lambda kv: -kv[1])),
        '**Por prioridad**\n\n' + md_tabla(['Prioridad', 'Casos'], [(k, por_prio[k]) for k in ('Alta', 'Media', 'Baja')]),
        '**Por módulo**\n\n' + md_tabla(['Módulo', 'Casos'], sorted(por_mod.items())),
        '**Por suite**\n\n' + md_tabla(['Suite', 'Casos'], sorted(por_suite.items())),
    ])


# ---------------------------------------------------------------------------------------------- inspección (PC11)
def _estado_por_cp(res):
    return {r['id']: r['estado'] for r in res}


def cumplimiento_rq(res):
    est = _estado_por_cp(res)
    filas = []
    for rq in D.REQUISITOS:
        hus = [h[0] for h in D.HISTORIAS if h[1] == rq[0]]
        cas = [c[0] for c in D.CRITERIOS if c[1] in hus]
        cps = [c for c in D.CASOS if c['ca'] in cas]
        n = len(cps)
        ok = sum(1 for c in cps if est[c['id']] == 'Aprobado')
        ko = sum(1 for c in cps if est[c['id']] == 'Fallido')
        sin = n - ok - ko
        if n == 0:
            veredicto = 'Sin casos de prueba'
        elif ko:
            veredicto = 'Incumplido'
        elif sin == 0:
            veredicto = 'Verificado'
        else:
            veredicto = 'Verificado parcialmente'
        filas.append((rq[0], D.MODULOS[rq[1]], n, ok, ko, sin, veredicto))
    return md_tabla(['Requisito', 'Módulo', 'Casos', 'Aprobados', 'Fallidos', 'Sin ejecutar', 'Veredicto'], filas)


def cobertura_hu(res):
    est = _estado_por_cp(res)
    filas = []
    for h in D.HISTORIAS:
        cas = [c[0] for c in D.CRITERIOS if c[1] == h[0]]
        cps = [c['id'] for c in D.CASOS if c['ca'] in cas]
        ejecutados = [i for i in cps if est[i] in ('Aprobado', 'Fallido')]
        filas.append((h[0], len(cas), len(cps), len(ejecutados), 'Sí' if cps else 'NO'))
    return md_tabla(['Historia', 'Criterios', 'Casos de prueba', 'Casos ejecutados', 'Cubierta por pruebas'], filas)


def inspeccion_modulos(res):
    est = _estado_por_cp(res)
    from collections import Counter
    filas = []
    for k, nombre in D.MODULOS.items():
        c = Counter(est[x['id']] for x in D.CASOS if x['modulo'] == k)
        filas.append((f'{k} {nombre}', sum(c.values()), c['Aprobado'], c['Fallido'], c['No ejecutado']))
    return md_tabla(['Módulo', 'Casos', 'Aprobados', 'Fallidos', 'No ejecutados'], filas)


# ---------------------------------------------------------------------------------------------- refactorización (PC12)
def comparacion_metricas():
    a = _cargar_ejec('metricas-antes.json')
    d = _cargar_ejec('metricas-despues.json')
    if not a or not d:
        return '_Ejecute `python scripts/portafolio/metricas_codigo.py antes|despues` para medir._'
    reglas = [('complexity', 'Funciones con complejidad mayor que 12'), ('max-lines-per-function', 'Funciones de más de 80 líneas'), ('max-lines', 'Archivos de más de 400 líneas')]
    filas = [(n, a['advertencias'][k], d['advertencias'][k]) for k, n in reglas]
    filas.append(('Líneas de código del producto (sin pruebas ni datos)', a['total_lineas'], d['total_lineas']))
    if a.get('duplicacion') and d.get('duplicacion'):
        filas.append(('Líneas duplicadas (jscpd)', a['duplicacion']['lineas_duplicadas'], d['duplicacion']['lineas_duplicadas']))
        filas.append(('Porcentaje de duplicación (jscpd)', f"{a['duplicacion']['porcentaje']:.2f} %", f"{d['duplicacion']['porcentaje']:.2f} %"))
    out = [md_tabla(['Métrica (ESLint y jscpd)', 'Antes', 'Después'], filas), '']
    quitados = sorted({(x['archivo'], x['regla']) for x in a['detalle']} - {(x['archivo'], x['regla']) for x in d['detalle']})
    nuevos = sorted({(x['archivo'], x['regla']) for x in d['detalle']} - {(x['archivo'], x['regla']) for x in a['detalle']})
    out.append('**Hallazgos eliminados** (archivo y regla que ya no se incumple): ' + ('; '.join(f'`{f}` ({r})' for f, r in quitados) or 'ninguno'))
    out.append('')
    out.append('**Hallazgos nuevos** (aparecieron tras el cambio): ' + ('; '.join(f'`{f}` ({r})' for f, r in nuevos) or 'ninguno'))
    return '\n'.join(out)


def _cargar_ejec(nombre):
    ruta = os.path.join(PRACT, 'evidencias', 'ejecucion', nombre)
    return json.load(open(ruta, encoding='utf8')) if os.path.exists(ruta) else None


def archivos_largos(etapa):
    j = _cargar_ejec(f'metricas-{etapa}.json')
    if not j:
        return ''
    return md_tabla(['Líneas', 'Archivo'], [(n, a) for a, n in j['archivos_mas_largos'][:8]])
