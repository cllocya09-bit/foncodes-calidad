"""Exporta las cifras REALES del portafolio a docs/practicas/datos/resumen.json para que las presentaciones no tengan números escritos a mano.

Uso:  python scripts/portafolio/resumen_json.py   (se ejecuta solo con `npm run portafolio` y antes de generar las presentaciones)
"""
import json
import os
import subprocess
import sys
from collections import Counter, OrderedDict

sys.path.insert(0, os.path.dirname(__file__))
import datos as D  # noqa: E402
import extras  # noqa: E402
import generar as G  # noqa: E402
import resultados  # noqa: E402

RAIZ = resultados.RAIZ
PRACT = os.path.join(RAIZ, 'docs', 'practicas')


def cargar(ruta):
    return json.load(open(ruta, encoding='utf8')) if os.path.exists(ruta) else None


def cobertura():
    j = cargar(os.path.join(RAIZ, 'coverage', 'coverage-summary.json'))
    if not j:
        return {}, []
    areas = {}
    for k, v in j.items():
        if k == 'total':
            continue
        rel = k.replace(chr(92), '/').split('foncodes-pro/')[-1]
        partes = rel.split('/')
        area = '/'.join(partes[:3]) if rel.startswith('src/gestion/pages') else '/'.join(partes[:2]) if rel.startswith('src') else partes[0]
        a = areas.setdefault(area, [0, 0])
        a[0] += v['statements']['covered']
        a[1] += v['statements']['total']
    por_area = [dict(area=k, pct=round(c / t * 100, 1) if t else 0, sentencias=t) for k, (c, t) in sorted(areas.items())]
    archivos = [dict(archivo=k.replace(chr(92), '/').split('foncodes-pro/')[-1], pct=v['statements']['pct']) for k, v in j.items() if k != 'total']
    return por_area, archivos


def main():
    pruebas = resultados.cargar()
    res, _ = G.evaluar(pruebas)
    t = G.totales(res)
    est = {r['id']: r['estado'] for r in res}

    def agrupar(clave):
        c = OrderedDict()
        for caso in D.CASOS:
            k = caso[clave]
            c.setdefault(k, Counter())[est[caso['id']]] += 1
        return [dict(nombre=k, casos=sum(v.values()), aprobados=v['Aprobado'], fallidos=v['Fallido'], no_ejecutados=v['No ejecutado']) for k, v in c.items()]

    por_modulo = [dict(nombre=f"{m['nombre'].split(' ', 1)[0]} {D.MODULOS[m['nombre'].split(' ', 1)[0]]}", **{k: v for k, v in m.items() if k != 'nombre'}) for m in agrupar('modulo')]
    cont = Counter((p['fuente'], p['estado']) for p in pruebas)
    area, archivos = cobertura()
    antes, despues = cargar(os.path.join(PRACT, 'evidencias', 'ejecucion', 'metricas-antes.json')), cargar(os.path.join(PRACT, 'evidencias', 'ejecucion', 'metricas-despues.json'))
    lh = G.lighthouse_estado()
    etiquetas = {'mobile': 'Portal · móvil', 'desktop': 'Portal · escritorio', 'gestion-mobile': 'Gestión · móvil', 'gestion-desktop': 'Gestión · escritorio'}
    est_rq = []
    for rq in D.REQUISITOS:
        hus = [h[0] for h in D.HISTORIAS if h[1] == rq[0]]
        cas = [c[0] for c in D.CRITERIOS if c[1] in hus]
        cps = [c['id'] for c in D.CASOS if c['ca'] in cas]
        ok = sum(1 for i in cps if est[i] == 'Aprobado')
        est_rq.append(dict(rq=rq[0], modulo=D.MODULOS[rq[1]], casos=len(cps), aprobados=ok, sin_ejecutar=len(cps) - ok, verificado=(ok == len(cps) and len(cps) > 0)))
    try:
        commits = int(subprocess.run(['git', 'rev-list', '--count', 'HEAD'], cwd=RAIZ, capture_output=True, text=True).stdout.strip())
    except Exception:
        commits = 0
    sev = Counter(d['severidad'] for d in D.DEFECTOS)
    resumen = dict(
        fecha=G.FECHA,
        totales=t,
        requisitos=len(D.REQUISITOS), historias=len(D.HISTORIAS), criterios=len(D.CRITERIOS), defectos_total=len(D.DEFECTOS),
        pruebas=dict(vitest=cont[('vitest', 'passed')], vitest_omitidas=cont[('vitest', 'skipped')], vitest_fallidas=cont[('vitest', 'failed')],
                     playwright=cont[('playwright', 'passed')], cucumber_js=cont[('cucumber-js', 'passed')], selenium=cont[('selenium', 'passed')],
                     junit=cont[('junit', 'passed')], cucumber_jvm=cont[('cucumber-jvm', 'passed')],
                     total=sum(v for (f, e), v in cont.items() if e != 'skipped'), omitidas=sum(v for (f, e), v in cont.items() if e == 'skipped')),
        cobertura_total=G.cobertura_total(), cobertura_areas=area, cobertura_archivos=archivos,
        por_suite=agrupar('suite'), por_tipo=agrupar('tipo'), por_prioridad=agrupar('prioridad'), por_modulo=por_modulo,
        casos=[dict(id=c['id'], nombre=c['nombre'], hu=c['hu'], ca=c['ca'], suite=c['suite'], tipo=c['tipo'], prioridad=c['prioridad'], estado=est[c['id']]) for c in D.CASOS],
        defectos=[dict(id=d['id'], titulo=d['titulo'], severidad=d['severidad'], prioridad=d['prioridad'], modulo=D.MODULOS[d['modulo']], tipo=d['tipo'], detectado=d['detectado_por'], estado=d['estado']) for d in D.DEFECTOS],
        severidad={k: sev[k] for k in ('Crítica', 'Alta', 'Media', 'Baja')},
        defectos_por_modulo=[dict(nombre=k, cantidad=v) for k, v in Counter(D.MODULOS[d['modulo']] for d in D.DEFECTOS).most_common()],
        defectos_por_tipo=[dict(nombre=k, cantidad=v) for k, v in Counter(d['tipo'] for d in D.DEFECTOS).most_common()],
        lighthouse=[dict(pagina=etiquetas[n], rendimiento=p['performance'], accesibilidad=p['accessibility'], buenas_practicas=p['best-practices'], seo=p['seo']) for n, f, p in (lh[1] if lh else [])],
        rq=est_rq, riesgos=[dict(id=r[0], tipo=r[1], texto=r[2], nivel=r[3], accion=r[4]) for r in D.RIESGOS],
        metricas_codigo=dict(antes=antes and dict(advertencias=antes['advertencias'], lineas=antes['total_lineas'], dup=antes['duplicacion']),
                             despues=despues and dict(advertencias=despues['advertencias'], lineas=despues['total_lineas'], dup=despues['duplicacion'])),
        esquema=extras.schema_stats(), commits=commits,
        esperados=cargar(os.path.join(PRACT, 'datos', 'esperados-sql.json')),
    )
    os.makedirs(os.path.join(PRACT, 'datos'), exist_ok=True)
    json.dump(resumen, open(os.path.join(PRACT, 'datos', 'resumen.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('resumen.json: casos', t['total'], '| pruebas', resumen['pruebas']['total'], '| defectos', len(D.DEFECTOS), '| commits', commits)


if __name__ == '__main__':
    main()
