"""Genera el XML de importación de TestLink (casos de prueba por suite) desde el modelo del portafolio.
Uso: python scripts/portafolio/testlink_xml.py   ->  docs/practicas/testlink/foncodes-casos-testlink.xml
"""
import os
import re
import xml.etree.ElementTree as ET
from collections import OrderedDict

import datos as D

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SALIDA = os.path.join(RAIZ, 'docs', 'practicas', 'testlink')
IMPORTANCIA = {'Alta': 3, 'Media': 2, 'Baja': 1}  # TestLink: 1 baja, 2 media, 3 alta


def cdata(t):
    return '<![CDATA[' + str(t).replace(']]>', ']]]]><![CDATA[>') + ']]>'


def pasos_xml(c):
    pasos = [re.sub(r'^\s*\d+\.\s*', '', l).strip() for l in c['pasos'].split('\n') if l.strip()]
    auto = 2 if c['auto'] else 1
    salida = []
    for i, p in enumerate(pasos, 1):
        esperado = c['esperado'] if i == len(pasos) else ''
        salida.append(f'<step><step_number>{i}</step_number><actions>{cdata("<p>" + p + "</p>")}</actions>'
                      f'<expectedresults>{cdata("<p>" + esperado + "</p>" if esperado else "")}</expectedresults>'
                      f'<execution_type>{auto}</execution_type></step>')
    return '<steps>' + ''.join(salida) + '</steps>'


def caso_xml(c):
    resumen = (f'<p><b>Historia:</b> {c["hu"]} &middot; <b>Criterio:</b> {c["ca"]} &middot; <b>Tipo:</b> {c["tipo"]}</p>'
               f'<p><b>Datos de prueba:</b> {c["datos"]}</p>')
    auto = ', '.join(sorted({f'{a[0]}' for a in c['auto']})) or 'ninguna'
    resumen += f'<p><b>Automatizada con:</b> {auto}</p>'
    return (f'<testcase name={ET.QuoteAttrib(c["id"] + " " + c["nombre"]) if hasattr(ET, "QuoteAttrib") else atributo(c["id"] + " " + c["nombre"])}>'
            f'<summary>{cdata(resumen)}</summary>'
            f'<preconditions>{cdata("<p>" + c["pre"] + "</p>")}</preconditions>'
            f'<importance>{IMPORTANCIA[c["prioridad"]]}</importance>'
            f'<execution_type>{2 if c["auto"] else 1}</execution_type>'
            f'{pasos_xml(c)}'
            f'<keywords><keyword name={atributo(c["hu"])}><notes/></keyword><keyword name={atributo(c["tipo"].replace(" ", "_"))}><notes/></keyword></keywords>'
            f'</testcase>')


def atributo(texto):
    t = str(texto).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
    return f'"{t}"'


def main():
    suites = OrderedDict()
    for c in D.CASOS:
        suites.setdefault(c['suite'], []).append(c)
    partes = ['<?xml version="1.0" encoding="UTF-8"?>', f'<testsuite name={atributo("FONCODES - Gestión de proyectos sociales")}>',
              '<node_order><![CDATA[1]]></node_order><details><![CDATA[<p>Casos de prueba del sistema de gestión y seguimiento de proyectos sociales de FONCODES.</p>]]></details>']
    for i, (nombre, casos) in enumerate(sorted(suites.items()), 1):
        partes.append(f'<testsuite name={atributo(nombre)}><node_order><![CDATA[{i}]]></node_order><details><![CDATA[]]></details>')
        partes += [caso_xml(c) for c in casos]
        partes.append('</testsuite>')
    partes.append('</testsuite>')
    xml = '\n'.join(partes)
    ET.fromstring(xml.encode('utf8'))  # falla si el XML no está bien formado
    os.makedirs(SALIDA, exist_ok=True)
    ruta = os.path.join(SALIDA, 'foncodes-casos-testlink.xml')
    with open(ruta, 'w', encoding='utf8') as f:
        f.write(xml)
    print('ok', ruta, '|', len(D.CASOS), 'casos |', len(suites), 'suites')


if __name__ == '__main__':
    main()
