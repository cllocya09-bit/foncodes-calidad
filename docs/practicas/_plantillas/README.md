# Portafolio de Prácticas de Campo — Pruebas y Calidad de Software

**Proyecto:** Sistema web de gestión y seguimiento de proyectos sociales de FONCODES (con portal público complementario).
**Generado:** {{FECHA}} · **Todos los resultados provienen de ejecuciones reales.** Lo que no se pudo ejecutar figura como "No ejecutado" con su motivo.

## Resumen en cifras reales

| Indicador | Valor |
|---|---|
| Requisitos · historias · criterios de aceptación | {{N_REQ}} · {{N_HU}} · {{N_CA}} |
| Casos de prueba registrados | {{N_CASOS}} |
| Casos ejecutados / aprobados / fallidos / no ejecutados | {{N_EJECUTADOS}} / {{N_APROBADOS}} / {{N_FALLIDOS}} / {{N_NO_EJECUTADOS}} ({{PCT_EJECUCION}} % de ejecución) |
| Pruebas automatizadas ejecutadas | {{N_PRUEBAS_AUTO}} (Vitest {{N_VITEST}}, Playwright {{N_PW}}, Cucumber JS {{N_CUC_JS}}, Selenium {{N_SEL}}, JUnit {{N_JUNIT}}, Cucumber-JVM {{N_CUC_JVM}}) |
| Pruebas omitidas (requieren MySQL real) | {{N_PRUEBAS_OMITIDAS}} |
| Cobertura de código (TypeScript, sentencias) | {{COB_SENT}} % |
| Defectos encontrados / abiertos | {{N_DEFECTOS}} / 0 |

## Índice

| Práctica | Documento | Qué contiene |
|---|---|---|
| 1 | [Formato de proyecto de software](PC01-formato-proyecto.md) | Problema, alcance, usuarios, arquitectura, tecnologías y herramienta de pruebas |
| 2 | [Clases UML, historias y criterios](PC02-clases-historias-criterios.md) | Diagrama de clases, historias de usuario y criterios en Gherkin |
| 3 | [Trazabilidad, SOLID y base de datos](PC03-trazabilidad-solid-bd.md) | Matriz RQ→HU→CA→CP→Def, SOLID, modelo lógico y físico, ER, SQL y consultas de validación |
| 4 | [Paquetes y estrategia de pruebas](PC04-paquetes-estrategia-pruebas.md) | Diagrama de paquetes y estrategia con métricas |
| 5 | [Caso de uso principal (50 %)](PC05-caso-uso-principal-50.md) | CU-01, flujos, implementación parcial y casos iniciales |
| 6 | [Caso de uso al 100 % y ambiente](PC06-caso-uso-100-ambiente.md) | Verificación completa, ambiente de pruebas, control de versiones y capturas |
| 7 | [Pruebas unitarias](PC07-pruebas-unitarias.md) | Componentes probados, escenarios, uso de IA y cobertura |
| 8 | [Prueba funcional con Selenium](PC08-selenium.md) | Caso, script, selectores y capturas de la ejecución |
| 9 | [Registro de casos de prueba](PC09-registro-casos-prueba.md) | Suites, campos y trazabilidad (libro de Excel) |
| 10 | [Ejecución y defectos](PC10-ejecucion-defectos.md) | Resultados por caso, defectos y análisis |
| 11 | [Inspección y calidad](PC11-inspeccion-calidad.md) | Cobertura, defectos, riesgos y evaluación final |
| 12 | [Refactorización](PC12-refactorizacion.md) | Cambios, pruebas actualizadas y comparación antes/después |

Archivos de apoyo: [`casos-de-prueba.xlsx`](casos-de-prueba.xlsx) (herramienta de gestión de pruebas), [`diagramas/`](diagramas/) (fuentes `.mmd` e imágenes), [`evidencias/`](evidencias/) (reportes y capturas reales), [`datos/`](datos/) (resultados calculados).

## Lo que debe completar el equipo (no se inventó)

| Dato | Dónde |
|---|---|
| Integrantes, códigos, roles y correos | Práctica 1, sección 2 |
| Institución, docente y periodo académico | Práctica 1, sección 1 |
| URL del repositorio remoto | Práctica 1 y Práctica 6 |

## Lo que está pendiente (con su motivo)

| Pendiente | Motivo | Cómo se cierra |
|---|---|---|
| Ejecutar la base de datos en MySQL real | Faltan las credenciales de administración del servidor | Completar `.env`, ejecutar `npm run db:setup`, `npm run db:validar` y `npm run portafolio` |
| Registrar los casos en TestLink o Testomat.io | Se usó la plantilla equivalente permitida (Excel) | Importar el libro si el docente lo exige |
| Prueba de accesibilidad con lector de pantalla (CP-054) | Es manual | Ejecutarla con Narrador o NVDA |
| Publicar el repositorio y ejecutar el CI | Requiere una cuenta de GitHub | Subir el repositorio y comprobar los checks |
| Práctica 5 al "50 %" | El proyecto ya tiene el caso de uso completo | Ver el aviso en la Práctica 5 |

## Cómo regenerar todo con resultados nuevos

```bash
npm run lint && npm run typecheck
npx vitest run --reporter=json --outputFile=docs/practicas/evidencias/ejecucion/vitest.json
npm run coverage
npx playwright test --reporter=json      # con PLAYWRIGHT_JSON_OUTPUT_NAME=docs/practicas/evidencias/ejecucion/playwright.json
npm run selenium
cd java-tests && ./mvnw test && cd ..
npm run portafolio                        # regenera los documentos y el libro de Excel
```

La fuente única de requisitos, historias, criterios, casos y defectos es [`scripts/portafolio/datos.py`](../../scripts/portafolio/datos.py). Los documentos `PCxx-*.md` se generan desde `docs/practicas/_plantillas/`: edite la plantilla o los datos, no el resultado.
