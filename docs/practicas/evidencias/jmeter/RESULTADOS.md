# Prueba de carga con Apache JMeter 5.6.3

Ejecutada el 26/11/2026 contra la API Express **con datos en memoria** (`npx tsx jmeter/api-memoria.ts`), en la misma computadora que JMeter. Plan: `jmeter/plan-carga.jmx`.

Cada usuario repite, con pausa de 200 ms, estas 6 operaciones: `GET /api/health`, `GET /api/gestion`, `POST /api/proyectos`, `POST /api/actividades`, `PATCH /api/actividades/:id/avance` y `DELETE /api/proyectos/:id`. Cada respuesta se valida por código (200, 201 o 204).

## Resultados

| Escenario | Usuarios | Peticiones | Errores | Promedio | p95 | p99 | Máximo | Peticiones/s |
|---|---|---|---|---|---|---|---|---|
| Normal | 50 (rampa 10 s, 20 ciclos) | 6.000 | 0 (0 %) | 9,4 ms | 14 ms | 25 ms | 398 ms | 173 |
| Estrés | 200 (rampa 20 s, 15 ciclos) | 18.000 | 0 (0 %) | 14,1 ms | 40 ms | 74 ms | 275 ms | 464 |

Informes HTML de JMeter: `informe/index.html` (normal) y `estres/informe/index.html` (estrés). Datos crudos: `resultados.jtl`.

## Qué se puede afirmar

- Con hasta 200 usuarios simultáneos y unas 460 peticiones por segundo, la API en memoria respondió sin errores y con tiempos bajos.
- Con 200 usuarios los tiempos suben (p95 de 14 a 40 ms) pero **no se encontró un límite**: no hubo errores ni saturación visible.

## Qué NO se puede afirmar

- **No es una medición de MySQL.** La API trabajó con datos en memoria; con MySQL real los tiempos serán distintos (conexiones, disco, índices) y no se ha medido.
- JMeter y la API corrieron en la **misma computadora**, de modo que comparten CPU; en un servidor separado y con red los tiempos serían otros.
- La API no tiene autenticación ni límite de peticiones; no se probó seguridad.
- La carga máxima probada fue de 200 usuarios; no se buscó el punto de ruptura.

## Prueba de la página web (portal y gestión)

Plan `jmeter/plan-pagina.jmx` contra la compilación de producción (`npm run build` y `vite preview`, puerto 4177): 100 visitantes simultáneos (rampa 15 s), 10 visitas cada uno, con pausa de lectura de 500 ms. Cada visita pide el HTML y sus 5 archivos (CSS, JS e imágenes). Informe: `pagina/informe/index.html`.

| Medición | Resultado |
|---|---|
| Visitas completas | 1.000 (6.000 peticiones en total) |
| Errores | 0 (0 %) |
| Tiempo de una visita completa (HTML + recursos) | promedio 165 ms, p95 391 ms, máximo 1.212 ms |
| Peticiones por segundo | 295 |

Alcance: mide la **entrega de los archivos** de la página, no su dibujado en el navegador (JMeter no ejecuta JavaScript); eso lo mide Lighthouse (rendimiento 95 a 99). Servidor y JMeter en la misma computadora.

## Cómo repetirla

```bash
npx tsx jmeter/api-memoria.ts
jmeter -n -t jmeter/plan-carga.jmx -Jusuarios=50 -Jrampa=10 -Jciclos=20 -l resultados.jtl -e -o informe
```
