# Historial de cambios

Todos los cambios relevantes del proyecto. Las fechas son las de la sesión de desarrollo; el repositorio Git comienza en el commit inicial (el historial anterior no estaba bajo control de versiones y aquí se resume a partir de la documentación del trabajo).

## [1.0.0] — 12/11/2026

### Agregado
- Portafolio de las 12 prácticas de campo (`docs/practicas/`), con libro de casos de prueba, diagramas y evidencias reales.
- Prueba funcional con Selenium WebDriver (`selenium/`), con capturas en cada paso.
- Contrato común del repositorio (`repoContract.test.ts`), prueba de la pasarela inyectable, de los reportes y del informe del panel QA.
- Umbrales mínimos de cobertura en `vite.config.ts` (85 % sentencias).
- Consultas de validación SQL (`database/consultas_validacion.sql`) y script para ejecutarlas contra MySQL (`npm run db:validar`).

### Cambiado (refactorización, sin cambiar el comportamiento)
- `ProjectDetail` dividido en cuatro pestañas; panel QA dividido en cuatro paneles; reportes como módulo puro.
- `reducer` y cliente de la API con tabla de manejadores; validaciones con funciones auxiliares.
- Repositorios con interfaces segregadas y `MemoryRepo` fiel al esquema MySQL.
- `GestionProvider` recibe la pasarela de datos por propiedad.

### Corregido
- DEF-13: una prueba de la API dependía de la fecha actual.
- DEF-14: `vite preview` reenviaba `/api` a la API real (las pruebas E2E podían modificar la base de datos).
- DEF-15: los contadores animados de la portada podían mostrar números negativos (`Reveal.tsx`); se halló al revisar las capturas de evidencia.

### Eliminado
- Dependencia sin uso `motion`.

## [0.9.0] — hasta el 23/10/2026

### Agregado
- Sistema de gestión y seguimiento de proyectos sociales (`#/gestion`): proyectos, actividades, presupuesto, responsables, evidencias, historial, tablero y seis reportes con CSV.
- API REST (Express) y base de datos MySQL con restricciones de integridad; modo local sin API.
- Pruebas de la API, de integración con MySQL (omitidas sin credenciales), E2E (Playwright), BDD (Cucumber JS), JUnit 5 y Cucumber-JVM.
- Integración continua definida (GitHub Actions) con trabajos de web, Java y MySQL.

## [0.5.0] — hasta el 22/10/2026

### Agregado
- Portal público mejorado: mapa real de departamentos, consulta de beneficiarios, mesa de partes, modo oscuro, accesibilidad (Lighthouse 100) y diseño adaptable.
- Panel de pruebas con casos reales (sustituyó a pruebas simuladas, DEF-01).
- ESLint con reglas de accesibilidad y Playwright.

### Corregido
- DEF-02 a DEF-12 (datos, validación, imágenes, enlaces, accesibilidad, SEO y desborde en móvil).
