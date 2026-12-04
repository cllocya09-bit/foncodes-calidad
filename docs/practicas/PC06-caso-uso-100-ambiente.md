# Práctica de Campo 6 — Caso de uso principal al 100 % y ambiente de pruebas

> Generado el 03/12/2026. El "100 %" se refiere **solo al alcance de CU-01** ("Registrar un proyecto social y dar seguimiento a su avance"), no al sistema completo. Cada funcionalidad se declara terminada solo si hay una prueba ejecutada que lo respalda.

## 1. Implementación completa del caso de uso

### 1.1 Verificación del flujo principal y de los flujos alternativos

| Flujo | Descripción | Implementado en | Casos de prueba (estado real) |
|---|---|---|---|
| Principal, pasos 1–3 | Registrar el proyecto | `Projects.tsx`, `validateProject`, `store` | CP-001 (Aprobado) |
| Principal, pasos 4–5 | Registrar la actividad | `ActivitiesTab.tsx`, `validateActivity` | CP-010 (Aprobado) |
| Principal, paso 6 | Actualizar el avance y el historial | `ActivitiesTab.tsx`, reducer / API | CP-012 (Aprobado), CP-013 (Aprobado), CP-016 (Aprobado) |
| Principal, paso 7 | Ver tablero, retrasos y situación | `Dashboard.tsx`, `projectHealth` | CP-014 (Aprobado), CP-015 (Aprobado), CP-017 (Aprobado) |
| A1 / A3 | Datos obligatorios o inválidos | `validateProject` | CP-002 (Aprobado) |
| A2 | Código duplicado | `validateProject`, UNIQUE en MySQL | CP-003 (Aprobado), CP-004 (Aprobado) |
| A4 | Actividad fuera del periodo | `validateActivity` | CP-011 (Aprobado) |
| A5 | Avance fuera de rango | reducer, API, CHECK en MySQL | CP-012 (Aprobado) |
| A6 | Actividad retrasada | `activityStatus` | CP-014 (Aprobado) |
| E1 | El servidor no responde | modo local en `store.tsx` | CP-045 (Aprobado) |
| E2 | El servidor rechaza los datos | manejo de errores del cliente y de la API | CP-041 (Aprobado), CP-040 (Aprobado) |
| Persistencia en MySQL | Guardado y restricciones | `server/`, `database/` | CP-044 (Aprobado) |
| Flujo completo | Todo lo anterior de punta a punta | — | CP-065 (Aprobado, Selenium) |

### 1.2 Manejo de errores y excepciones

| Tipo de error | Cómo se maneja |
|---|---|
| Datos inválidos en el formulario | Mensaje junto al campo, con `role="alert"`; no se guarda. |
| Datos inválidos que llegan a la API | Respuesta 422 con el mensaje por campo; la interfaz lo muestra. |
| Error interno del servidor | Respuesta 500 genérica, sin detalles internos ni consultas SQL; se registra en el servidor. |
| Fallo de red o API caída | La interfaz muestra el error o usa el modo local; no pierde los datos mostrados. |
| Violación de integridad en MySQL | Código 409 con mensaje claro (duplicado, relación inválida). |
| Cuerpo JSON mal formado o muy grande | 400 y 413. |

### 1.3 Qué sigue pendiente del caso de uso

| Pendiente | Estado |
|---|---|
| Comprobar el flujo contra un servidor MySQL de producción | Verificado con MySQL 8.4 en Docker: la página mostró "Conectado a la base de datos MySQL" y las pruebas de integración pasaron. Falta repetirlo en el servidor real (R-01). |

## 2. Ambiente de pruebas

### 2.1 Estructura del proyecto

```
foncodes-pro/
├── src/                 Interfaz (React + TypeScript)
│   ├── components/      Portal público
│   ├── gestion/         Sistema de gestión: lógica, estado, API, pantallas
│   ├── lib/  hooks/     Validadores y hooks compartidos
│   └── qa/              Casos reales del panel de pruebas
├── server/              API REST (Express) y repositorios
├── database/            schema.sql · seed.sql · consultas_validacion.sql
├── e2e/                 Pruebas Playwright
├── bdd/                 Cucumber (JavaScript): escenarios en Gherkin
├── selenium/            Prueba funcional con Selenium WebDriver
├── java-tests/          Proyecto Maven: JUnit 5 y Cucumber-JVM
├── scripts/             db-setup, generación de datos y del portafolio
├── docs/                Plan de pruebas, base de datos, portafolio de prácticas
├── .github/workflows/   Integración continua (GitHub Actions)
└── .env.example         Plantilla de configuración
```

### 2.2 Configuración del entorno

| Elemento | Cómo se configura |
|---|---|
| Dependencias | `npm install` (usa `package-lock.json`); Java: `java-tests/pom.xml` |
| Variables de entorno | Copiar `.env.example` a `.env` y completar (el archivo `.env` está en `.gitignore`) |
| Base de datos | `npm run db:setup` crea la base `foncodes_gestion`, un usuario con permisos mínimos y los datos |
| Base de datos de pruebas | `foncodes_gestion_test`, separada de la de la aplicación (variables `TEST_DB_*`) |
| Datos de prueba | `database/seed.sql` (generado de `src/gestion/seed.ts`); en la web, el botón "Restablecer datos demo" |
| Navegador de pruebas | Microsoft Edge o Chrome instalado (Playwright, Selenium y Cucumber lo usan) |

### 2.3 Herramientas y comandos de ejecución

| Comando | Qué hace |
|---|---|
| `npm run dev` | Web en http://localhost:3000 |
| `npm run dev:full` | API (3100) y web (3000) |
| `npm test` | Pruebas unitarias, de componentes y de API (Vitest) |
| `npm run coverage` | Cobertura con umbrales mínimos |
| `npm run lint` · `npm run typecheck` | Calidad estática y tipos |
| `npm run e2e` | Pruebas E2E (Playwright) |
| `npm run bdd` | Escenarios Cucumber sobre la web |
| `npm run selenium` | Prueba funcional con Selenium WebDriver |
| `npm run test:db` | Integración con MySQL real |
| `cd java-tests && ./mvnw test` | JUnit 5 y Cucumber-JVM |
| `npm run portafolio` | Regenera los documentos de las prácticas a partir de los resultados reales |

> Las pruebas E2E, BDD y Selenium usan `vite preview`, que **no** reenvía `/api` a la API real. Así no pueden modificar la base de datos aunque la API esté encendida (defecto DEF-14, corregido y con prueba de regresión).

## 3. Control de versiones

| Elemento | Detalle |
|---|---|
| Sistema | Git (repositorio local) |
| Rama | `main` |
| Versión | 1.0.0 (`package.json`); cambios en [`CHANGELOG.md`](../../CHANGELOG.md) |
| Archivos ignorados | `node_modules`, `dist`, `coverage`, informes de pruebas, `java-tests/target` y **`.env`** (contiene contraseñas) |
| Publicación remota | **Pendiente:** requiere crear el repositorio en GitHub con la cuenta del equipo. Con el remoto configurado, el flujo de integración continua ya está definido en `.github/workflows/ci.yml`. |

> **Estado actual (leído de `git`):** rama `main` con 3 commit(s). Últimos commits (fecha y mensaje):

```
2026-11-12  Corrige contadores negativos de la portada y agrega los documentos de las prácticas en Word
2026-11-12  Portafolio de prácticas generado con los resultados reales de la última ejecución
2026-11-12  Versión inicial 1.0.0: portal FONCODES, sistema de gestión, API y portafolio de prácticas
```

### Archivos necesarios para ejecutar el sistema

`package.json` y `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `src/`, `server/`, `database/`, `public/`, `.env.example`. Para las pruebas además: `e2e/`, `bdd/`, `selenium/`, `java-tests/`, `eslint.config.js`, `playwright.config.ts`, `cucumber.mjs`.

## 4. Evidencias de funcionamiento

Todas son capturas reales tomadas de la aplicación compilada y ejecutada (scripts `scripts/portafolio/capturas.ts` y `selenium/flujo-principal.test.ts`).

| N.º | Evidencia | Captura |
|---|---|---|
| 1 | Portal público: inicio | ![](evidencias/capturas/portal-01-inicio.png) |
| 2 | Portal: mapa filtrado por Cusco | ![](evidencias/capturas/portal-02-mapa-cusco.png) |
| 3 | Portal: consulta de DNI válido | ![](evidencias/capturas/portal-03-consulta-dni.png) |
| 4 | Portal: DNI inválido (validación) | ![](evidencias/capturas/portal-04-dni-invalido.png) |
| 5 | Sistema de gestión: tablero | ![](evidencias/capturas/gestion-01-tablero.png) |
| 6 | Sistema de gestión: lista de proyectos | ![](evidencias/capturas/gestion-02-proyectos.png) |
| 7 | Validación del formulario de proyecto | ![](evidencias/capturas/gestion-03-validacion-formulario.png) |
| 8 | Detalle del proyecto: actividades y retrasos | ![](evidencias/capturas/gestion-04-detalle-actividades.png) |
| 9 | Presupuesto con sobre-ejecución | ![](evidencias/capturas/gestion-05-presupuesto.png) |
| 10 | Historial de cambios | ![](evidencias/capturas/gestion-06-historial.png) |
| 11 | Reporte de actividades retrasadas | ![](evidencias/capturas/gestion-07-reporte-retrasos.png) |
| 12 | Panel de pruebas QA: 15 casos aprobados | ![](evidencias/capturas/qa-01-panel-pruebas.png) |

**Flujo principal automatizado con Selenium (CP-065):**

| Paso | Captura |
|---|---|
| Tablero | ![](evidencias/capturas/selenium-01-tablero.png) |
| Formulario de proyecto completado | ![](evidencias/capturas/selenium-02-formulario-proyecto.png) |
| Proyecto en la lista | ![](evidencias/capturas/selenium-03-proyecto-en-lista.png) |
| Actividad registrada | ![](evidencias/capturas/selenium-04-actividad-registrada.png) |
| Historial con el avance 0 % → 40 % | ![](evidencias/capturas/selenium-05-historial-avance.png) |
| Error por código duplicado | ![](evidencias/capturas/selenium-06-error-codigo-duplicado.png) |

**Evidencias de configuración y conexión a la base de datos**

| Evidencia | Estado |
|---|---|
| Esquema, datos y consultas (`database/*.sql`) | Disponibles; sintaxis validada |
| Conexión de la API con MySQL y resultados de las consultas | **Comprobado en MySQL 8.4.13 el 2026-12-03** (ver `datos/mysql-ejecucion.json`). La cabecera del sistema indica "Modo local" mientras no haya API conectada (ver la captura 5). |
| Informes de ejecución de las pruebas | `evidencias/ejecucion/` |

## 5. Instrucciones para ejecutar el sistema

1. Instalar Node.js 22 o superior (y, para la base, MySQL 8.0.16 o superior).
2. `npm install`
3. **Solo web (modo local):** `npm run dev` y abrir http://localhost:3000/#/gestion
4. **Con Docker (recomendado):** `npm run docker:secretos` y `npm run docker:up`; abrir `http://localhost:9080` (ver `docs/DOCKER.md`). La cabecera debe decir "Conectado a la base de datos MySQL".
5. **Con MySQL instalado en el equipo:** copiar `.env.example` a `.env`, completar `DB_ADMIN_PASSWORD` y `DB_PASSWORD`, ejecutar `npm run db:setup` y luego `npm run dev:full`. La cabecera debe decir "Conectado a la base de datos MySQL".
5. Pruebas: ver la tabla de comandos de la sección 2.3.

## Entregables

| Entregable | Dónde está |
|---|---|
| Caso de uso principal implementado | Sección 1 y código fuente |
| Repositorio | Sección 3 |
| Ambiente de pruebas configurado | Sección 2 |
| Base de datos y datos de prueba | `database/` |
| Evidencias de funcionamiento | Sección 4 |
| Instrucciones para ejecutar | Sección 5 |
