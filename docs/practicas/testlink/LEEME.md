# Importar los casos en TestLink

Archivo: `foncodes-casos-testlink.xml` (47 casos de prueba en 10 suites, con pasos, resultado esperado, importancia y palabras clave por historia y tipo).

1. Inicia sesión en TestLink y crea un proyecto de pruebas (por ejemplo "FONCODES").
2. Menú **Especificación de pruebas** (Test Specification).
3. Haz clic en el nombre del proyecto (raíz del árbol) y elige **Importar suites de pruebas** (Import Test Suites).
4. Selecciona el archivo XML, deja el tipo "XML" y pulsa **Subir archivo** (Upload).
5. Crea un **plan de pruebas**, agrégale los casos y una **compilación** (build); desde **Ejecutar pruebas** marca cada caso como Aprobado, Fallido o Bloqueado.

Notas:
- La importancia sigue la prioridad del libro de casos: Alta = 3, Media = 2, Baja = 1.
- Los casos que tienen una prueba automatizada llevan el tipo de ejecución "Automatizado"; el resto, "Manual".
- Este archivo se generó con `python scripts/portafolio/testlink_xml.py`. No se probó la importación en un servidor TestLink: no hay uno instalado en este entorno. Si TestLink rechaza el archivo, revisa la versión (el formato corresponde a las versiones 1.9.x).
