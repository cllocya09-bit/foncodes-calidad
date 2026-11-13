# Portal FONCODES — proyecto de Pruebas y Calidad de Software

Dos aplicaciones en un mismo proyecto (React 19, Vite y Tailwind):

1. **Portal público** de FONCODES (`/`): programas, mapa de obras por departamento, consulta de beneficiarios y mesa de partes.
2. **Sistema web de gestión y seguimiento de proyectos sociales** (`/#/gestion`), que responde al caso problemático de FONCODES: centraliza proyectos, actividades y metas, controla avances y presupuesto, gestiona responsables y evidencias, y genera reportes e indicadores.
Es un proyecto académico: **todos los datos (beneficiarios, proyectos, estadísticas) son ficticios**.

## Ejecutar

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # pruebas automáticas (Vitest + Testing Library)
npm run coverage   # cobertura de src/lib y src/qa
npm run lint       # ESLint con reglas de accesibilidad (jsx-a11y)
npm run typecheck  # verificación de tipos (tsc)
npm run e2e        # pruebas end-to-end con Playwright (usa Edge/Chrome instalado)
npm run bdd        # escenarios Cucumber (Gherkin en español) sobre la web, con Playwright
npm run selenium   # prueba funcional con Selenium WebDriver (Edge) con capturas
npm run portafolio # regenera los documentos de las 12 prácticas a partir de los resultados reales
npm run build      # compilación de producción
```

Pruebas Java (JUnit 5 y Cucumber) en `java-tests/`:

```bash
cd java-tests
./mvnw test        # en Windows: mvnw.cmd test
```

Si Maven no puede descargar dependencias por un error de certificado (redes con proxy corporativo), usa el almacén de certificados de Windows: `set MAVEN_OPTS=-Djavax.net.ssl.trustStoreType=Windows-ROOT -Djavax.net.ssl.trustStore=NUL`.

**Portafolio de las 12 prácticas de campo:** [`docs/practicas/README.md`](docs/practicas/README.md) (documentos, libro de casos de prueba, diagramas y evidencias reales).

Documentación de calidad: [`docs/plan-de-pruebas.md`](docs/plan-de-pruebas.md) (estrategia, matriz de trazabilidad, resultados y defectos) e informes Lighthouse en `docs/lighthouse/`.

## Sistema de gestión (`#/gestion`)

| Módulo | Qué hace |
|---|---|
| Tablero | Indicadores, proyectos que requieren atención prioritaria, actividades retrasadas, avance y presupuesto por proyecto, alerta de posibles duplicados |
| Proyectos | Registro con validación (código único, fechas, presupuesto), filtros y detalle |
| Detalle del proyecto | Actividades con avance y metas, presupuesto programado vs ejecutado, evidencias e historial de cambios |
| Responsables | Alta y baja (no se elimina uno con asignaciones) |
| Reportes | 6 reportes con exportación a CSV e impresión |

**Datos:** con la API y MySQL en marcha, el sistema guarda todo en la base de datos (la cabecera dice "Conectado a la base de datos MySQL"). Sin API funciona en modo local, guardando en el navegador. Ver [`docs/base-de-datos.md`](docs/base-de-datos.md).

```bash
cp .env.example .env      # completa las contraseñas de MySQL
npm run db:setup          # crea la base, el usuario de la aplicación y los datos de demostración
npm run dev:full          # API (3100) + web (3000)
npm run test:db           # pruebas de integración contra MySQL real
```

Limitaciones: no tiene inicio de sesión ni roles, y la API no tiene autenticación (prototipo local).

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/lib` | Lógica pura y probada: validación de DNI/RUC/correo/celular, filtros, balance presupuestal, tickets, contraste WCAG, chequeos de accesibilidad |
| `src/qa` | Casos de prueba reales (`testSuite.ts`). Los ejecutan **tanto Vitest como el panel "Pruebas QA"** de la página |
| `src/components` | Interfaz del portal público |
| `database` | `schema.sql` (tablas, restricciones, vista) y `seed.sql` (datos de demostración) |
| `server` | API REST (Express) y acceso a MySQL; repositorio en memoria para pruebas |
| `scripts` | `db-setup.ts` (instala la base) y `gen-seed-sql.ts` |
| `src/gestion` | Sistema de gestión: lógica (`logic.ts`), estado (`store.tsx`), datos demo y pantallas |
| `src/hooks` | `useOnlineStatus`, `useEscapeKey`, `useScrollSpy`, `useInView` |
| `e2e` | Pruebas Playwright |
| `bdd` | Cucumber (JavaScript): escenarios en Gherkin, definición de pasos y entorno de Playwright |
| `java-tests` | Proyecto Maven con las reglas de gestión en Java, pruebas JUnit 5 y escenarios Cucumber-JVM |
| `docs` | Plan de pruebas e informes Lighthouse |

## Calidad: qué se mejoró respecto a la versión inicial

- Las pruebas del panel QA eran simuladas (resultado "passed" fijo tras un `setTimeout`). Ahora ejecutan las funciones reales y los resultados cambian si el código falla.
- Mutation testing real: el panel puede ejecutar CP-VAL-01 contra un validador defectuoso y detectar el fallo.
- La prueba de integridad de datos detectó 3 beneficiarios que referenciaban núcleos ejecutores inexistentes; se corrigió.
- Mesa de Partes aceptaba DNI/RUC de 9 o 10 dígitos; ahora exige 8 dígitos (DNI) u 11 con dígito verificador (RUC).
- La sanitización duplicaba el escape que ya hace React (se veía `&lt;` en pantalla); ahora se guarda el texto tal cual.
- Las imágenes usaban rutas `/src/assets/...` que no existen en producción; ahora se importan y Vite las incluye en el build.
- Accesibilidad: enlace "saltar al contenido", botones de cierre con nombre accesible, `role="dialog"` y cierre con Escape, `aria-pressed` en controles, foco visible, `prefers-reduced-motion`, aviso de pérdida de conexión.
- Se retiraron cifras inventadas (porcentajes de mejora, tiempos "garantizados", puntajes ISO fijos). El panel ahora muestra solo lo que mide.
- Dependencias sin uso eliminadas (`express`, `@google/genai`, `dotenv`).

## Limitaciones

- No se pudo analizar gob.pe/foncodes (bloquea el acceso automatizado); las comparaciones con el sitio original deben hacerse con Lighthouse/WAVE sobre el sitio real.
- El rendimiento medido es el de la lógica local, sin red ni servidor.
- Lighthouse móvil: rendimiento 76 (red lenta simulada); accesibilidad, buenas prácticas y SEO en 100.
