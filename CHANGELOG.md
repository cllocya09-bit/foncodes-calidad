# Historial de cambios

Todos los cambios relevantes del proyecto. Las fechas son las de la sesión de desarrollo; el repositorio Git comienza en el commit inicial (el historial anterior no estaba bajo control de versiones y aquí se resume a partir de la documentación del trabajo).

## [Sin publicar] — 03/12/2026

### Agregado
- **Inicio de sesión con roles** (administrador, jefe de proyecto, monitor y gerente), claves con scrypt, sesiones por cookie, bloqueo por intentos fallidos, permisos por ruta, comprobación de origen y auditoría.
- **Publicación de obras en el portal**: el administrador publica o retira cada obra desde su pestaña "Portal público", con imagen de portada (y "antes") subida con validación, reducción y borrado de metadatos. El portal lee las obras publicadas de la API y muestra el gasto, el sello de verificación y la línea de tiempo de evidencias; sin servidor usa los datos de ejemplo.
- **Papelera de proyectos** (restaurar o eliminar para siempre) y fotos en las evidencias.
- Una imagen propia por obra (ilustraciones referenciales), tarjeta destacada, vista previa al hacer clic, ficha con comparador "antes y después", código QR, enlace directo `#obra/<id>`, copiar enlace e imprimir.
- **Mapa dividido**: el mapa queda fijo a un lado con un pin por obra (ubicación referencial: el departamento, no la comunidad); al pasar el cursor por un pin se resalta su tarjeta y al hacer clic se abre la vista previa. "Obras cerca de mí" ordena por distancia aproximada; la ubicación se calcula en el navegador y no se envía a ningún servidor.
- Barras de avance y línea de tiempo animadas (respetan "reducir movimiento").
- **Escuchar esta página** (voz del navegador, en español) y selector de idioma con **quechua y aimara** para los textos más visibles; esas traducciones son de referencia y falta validarlas con hablantes.
- **Modo sin conexión** (service worker): se guardan los archivos de la web y las obras publicadas; nada de la gestión ni de las sesiones.
- Migración `database/migraciones/001_publicacion_y_acceso.sql` (`npm run db:migrar`) y cuentas por línea de comandos (`npm run usuario:crear`).
- Pruebas de navegador contra Docker (`npm run e2e:docker`).
- Despliegue con Docker (`docker-compose.yml`): web (Nginx), API (Express) y MySQL 8.4, con contraseñas como archivos secretos, red interna para la base de datos, contenedores sin permisos de administrador y de solo lectura, cabeceras de seguridad y límite de peticiones. Guía en `docs/DOCKER.md`.
- Cabeceras de seguridad en la API (`helmet`) y prueba que las verifica.
- Las pruebas de integración con MySQL real (10) y el contrato del repositorio (12) se ejecutaron por primera vez: 34 de 34 aprobadas.

### Corregido
- El resumen del mapa mostraba cifras fijas (7 intervenciones, 3.130 hogares); ahora suma las obras publicadas.
- El manifiesto de la aplicación se servía como `application/octet-stream`; ahora como `application/manifest+json`.
- `resetDemo` ejecutaba el `USE foncodes_gestion;` del archivo `seed.sql`, con el nombre de la base escrito a mano: la conexión cambiaba de base y el reinicio de datos podía escribir en otra base distinta de la configurada (en las pruebas, la de la aplicación en vez de la de pruebas). Hallado al ejecutar las pruebas contra MySQL real.
- Los datos de demostración con tildes y eñes se cargaban corruptos en MySQL dentro de Docker (codificación del cliente `mysql`); ahora se cargan con `utf8mb4` explícito. Hallado al revisar la página conectada a la base.
- `npm run test:db` ejecuta los dos archivos de integración en serie: en paralelo recreaban la misma base de pruebas y se pisaban.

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
