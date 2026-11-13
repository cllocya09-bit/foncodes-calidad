"""Mide mantenibilidad del código con herramientas reales: ESLint (complejidad, longitud de funciones y archivos) y jscpd (duplicación).

Uso:  python scripts/portafolio/metricas_codigo.py antes|despues
Escribe docs/practicas/evidencias/ejecucion/metricas-<etapa>.json
"""
import json
import os
import subprocess
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SALIDA = os.path.join(RAIZ, 'docs', 'practicas', 'evidencias', 'ejecucion')
UMBRALES = dict(complexity=12, max_lines_per_function=80, max_lines=400)


def sh(cmd):
    return subprocess.run(cmd, cwd=RAIZ, shell=True, capture_output=True, text=True, encoding='utf8')


def eslint():
    npx = 'npx.cmd' if os.name == 'nt' else 'npx'
    cmd = [npx, 'eslint', '-c', 'eslint.metricas.config.js', 'src', 'server', '-f', 'json']
    r = subprocess.run(cmd, cwd=RAIZ, capture_output=True, text=True, encoding='utf8', timeout=240)
    datos = json.loads(r.stdout)
    cuenta = {'complexity': 0, 'max-lines-per-function': 0, 'max-lines': 0}
    detalle = []
    for f in datos:
        for m in f['messages']:
            if m.get('ruleId') in cuenta:
                cuenta[m['ruleId']] += 1
                detalle.append(dict(archivo=f['filePath'].replace('\\', '/').split('foncodes-pro/')[-1], regla=m['ruleId'], linea=m['line'], mensaje=m['message']))
    return cuenta, detalle


def lineas_por_archivo():
    filas = []
    for base in ('src', 'server'):
        for raiz, _, archivos in os.walk(os.path.join(RAIZ, base)):
            if '__tests__' in raiz or os.sep + 'data' in raiz or 'assets' in raiz or raiz.endswith('test'):
                continue
            for a in archivos:
                if a.endswith(('.ts', '.tsx')) and '.test.' not in a:
                    ruta = os.path.join(raiz, a)
                    n = sum(1 for _ in open(ruta, encoding='utf8'))
                    filas.append((os.path.relpath(ruta, RAIZ).replace('\\', '/'), n))
    filas.sort(key=lambda x: -x[1])
    return filas


def duplicacion(etapa):
    destino = os.path.join(SALIDA, f'jscpd-{etapa}')
    subprocess.run(f'npx --yes jscpd src server --min-lines 8 --min-tokens 70 --reporters json --output "{destino}" --ignore "**/__tests__/**,**/data/**,**/*.test.*" --silent',
                   cwd=RAIZ, shell=True, capture_output=True, timeout=300)
    ruta = os.path.join(destino, 'jscpd-report.json')
    if not os.path.exists(ruta):
        return None
    t = json.load(open(ruta, encoding='utf8'))['statistics']['total']
    return dict(clones=t['clones'], lineas_duplicadas=t['duplicatedLines'], lineas_totales=t['lines'], porcentaje=t['percentage'])


def main():
    etapa = sys.argv[1] if len(sys.argv) > 1 else 'antes'
    cuenta, detalle = eslint()
    filas = lineas_por_archivo()
    salida = dict(etapa=etapa, umbrales=UMBRALES, advertencias=cuenta, detalle=detalle, archivos_mas_largos=filas[:12],
                  total_lineas=sum(n for _, n in filas), duplicacion=duplicacion(etapa))
    os.makedirs(SALIDA, exist_ok=True)
    json.dump(salida, open(os.path.join(SALIDA, f'metricas-{etapa}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(etapa, '|', cuenta, '| líneas totales:', salida['total_lineas'], '| duplicación:', salida['duplicacion'])
    for a, n in filas[:8]:
        print(f'  {n:5d}  {a}')


if __name__ == '__main__':
    main()
