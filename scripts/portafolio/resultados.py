"""Lee los reportes REALES de ejecución (Vitest, Playwright, Cucumber, JUnit, Selenium) y devuelve una lista
uniforme de pruebas automatizadas con su estado. No inventa nada: si un reporte no existe, no hay pruebas de esa fuente.
"""
import glob
import json
import os
import re
import xml.etree.ElementTree as ET

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
EJEC = os.path.join(RAIZ, 'docs', 'practicas', 'evidencias', 'ejecucion')


def _rel(ruta: str) -> str:
    return ruta.replace('\\', '/').split('foncodes-pro/')[-1]


def _json(ruta):
    with open(ruta, encoding='utf8') as f:
        return json.load(f)


def cargar():
    pruebas = []  # cada una: fuente, archivo, nombre, estado (passed|failed|skipped)

    ruta = os.path.join(EJEC, 'vitest.json')
    if os.path.exists(ruta):
        for f in _json(ruta)['testResults']:
            for t in f['assertionResults']:
                est = {'passed': 'passed', 'failed': 'failed'}.get(t['status'], 'skipped')
                pruebas.append(dict(fuente='vitest', archivo=_rel(f['name']), nombre=t['fullName'], estado=est))

    ruta = os.path.join(EJEC, 'playwright.json')
    if os.path.exists(ruta):
        def recorrer(s, archivo=''):
            archivo = s.get('file', archivo)
            for sp in s.get('specs', []):
                pruebas.append(dict(fuente='playwright', archivo=archivo, nombre=sp['title'], estado='passed' if sp['ok'] else 'failed'))
            for c in s.get('suites', []):
                recorrer(c, archivo)
        for s in _json(ruta)['suites']:
            recorrer(s)

    ruta = os.path.join(EJEC, 'cucumber-js.json')
    if os.path.exists(ruta):
        for feat in _json(ruta):
            for e in feat['elements']:
                estados = [s.get('result', {}).get('status') for s in e['steps']]
                pruebas.append(dict(fuente='cucumber-js', archivo=_rel(feat['uri']), nombre=e['name'], estado='passed' if all(x == 'passed' for x in estados) else 'failed'))

    for f in glob.glob(os.path.join(RAIZ, 'java-tests', 'target', 'surefire-reports', 'TEST-*.xml')):
        if 'EjecutarCucumber' in os.path.basename(f):
            continue  # los escenarios Cucumber-JVM se leen de cucumber.json (más detalle) y no se cuentan dos veces
        raiz = ET.parse(f).getroot()
        for tc in raiz.iter('testcase'):
            if 'EjecutarCucumber' in tc.get('classname', ''):
                continue  # los escenarios Cucumber-JVM se leen de cucumber.json (más detalle)
            fallo = tc.find('failure') is not None or tc.find('error') is not None
            omitido = tc.find('skipped') is not None
            pruebas.append(dict(fuente='junit', archivo=tc.get('classname', '').split('.')[-1], nombre=tc.get('name'), estado='failed' if fallo else ('skipped' if omitido else 'passed')))

    ruta = os.path.join(RAIZ, 'java-tests', 'target', 'cucumber.json')
    if os.path.exists(ruta):
        for feat in _json(ruta):
            for e in feat['elements']:
                if e.get('type') != 'scenario':
                    continue
                estados = [s.get('result', {}).get('status') for s in e['steps']]
                pruebas.append(dict(fuente='cucumber-jvm', archivo=feat['uri'], nombre=e['name'], estado='passed' if all(x == 'passed' for x in estados) else 'failed'))

    ruta = os.path.join(EJEC, 'selenium.txt')
    if os.path.exists(ruta):
        with open(ruta, encoding='utf8') as f:
            for linea in f:
                m = re.match(r'\s*(✔|✖)\s+(\d\..*?)\s+\(', linea)
                if m:
                    pruebas.append(dict(fuente='selenium', archivo='selenium/flujo-principal.test.ts', nombre=m.group(2), estado='passed' if m.group(1) == '✔' else 'failed'))
    return pruebas


if __name__ == '__main__':
    todas = cargar()
    from collections import Counter
    print(Counter((p['fuente'], p['estado']) for p in todas))
