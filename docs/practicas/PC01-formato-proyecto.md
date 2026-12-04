# Práctica de Campo 1 — Formato de Proyecto de Software

> Documento generado el 03/12/2026. Los campos entre corchetes `[Completar: …]` los debe llenar el equipo: no se inventaron datos de integrantes ni de la institución.

## 1. Título del proyecto

**Sistema web de gestión y seguimiento de proyectos sociales de FONCODES**
(con un módulo complementario de **portal público de transparencia**).

| Dato | Valor |
|---|---|
| Curso | Pruebas y Calidad de Software |
| Institución | [Completar: nombre de la universidad o instituto] |
| Docente | [Completar: nombre del docente] |
| Periodo académico | [Completar: ciclo o semestre] |
| Repositorio | [Completar: URL del repositorio cuando se publique] (ver Práctica 6) |

## 2. Integrantes

| N.º | Apellidos y nombres | Código de estudiante | Rol en el equipo | Correo |
|---|---|---|---|---|
| 1 | [Completar] | [Completar] | [Completar: p. ej. analista, desarrollador, QA] | [Completar] |
| 2 | [Completar] | [Completar] | [Completar] | [Completar] |
| 3 | [Completar] | [Completar] | [Completar] | [Completar] |
| 4 | [Completar] | [Completar] | [Completar] | [Completar] |

## 3. Descripción del problema

### 3.1 Contexto

FONCODES (Fondo de Cooperación para el Desarrollo Social) desarrolla y gestiona proyectos orientados a mejorar las condiciones de vida de poblaciones en situación de pobreza y vulnerabilidad. Para ejecutarlos bien se requiere un seguimiento permanente de las actividades programadas, los responsables, los recursos, las metas y los resultados.

### 3.2 Problema

La información de los proyectos sociales se encuentra distribuida en distintos archivos, documentos y herramientas. Esto dificulta consultarla y actualizarla a tiempo, y obliga al personal a consolidarla manualmente.

### 3.3 Causas

| N.º | Causa | Evidencia en el caso planteado |
|---|---|---|
| C1 | No existe un registro centralizado de proyectos (identificación, ubicación, responsables, actividades, metas, presupuesto y periodo). | "Cuando estos datos no se encuentran centralizados en una plataforma…" |
| C2 | El avance de las actividades se registra en archivos independientes. | "Cuando el seguimiento se realiza mediante registros independientes…" |
| C3 | El presupuesto programado y el ejecutado no están integrados. | "La falta de información integrada puede dificultar la identificación de diferencias…" |
| C4 | Las evidencias y los responsables se administran por medios distintos. | "Cuando esta información se administra mediante diferentes medios…" |
| C5 | Los reportes se elaboran consolidando manualmente varias fuentes. | "Cuando estos reportes deben elaborarse mediante la consolidación manual…" |

### 3.4 Consecuencias

| N.º | Consecuencia | Causa relacionada |
|---|---|---|
| E1 | Mayor tiempo del personal en consolidar información. | C1, C5 |
| E2 | Riesgo de inconsistencias y registros duplicados. | C1 |
| E3 | Actividades retrasadas que no se detectan a tiempo; no se sabe qué proyectos requieren atención prioritaria. | C2 |
| E4 | Control limitado de los recursos: no se ve la diferencia entre lo planificado y lo ejecutado. | C3 |
| E5 | Verificar avances y revisar el historial de un proyecto demanda más tiempo. | C4 |
| E6 | Decisiones tomadas con información tardía. | C5 |

### 3.5 Necesidades que justifican el software

1. Centralizar la información de los proyectos en una sola plataforma.
2. Registrar actividades y metas y controlar su avance.
3. Identificar a tiempo los retrasos y los proyectos prioritarios.
4. Comparar el presupuesto programado con el ejecutado.
5. Gestionar responsables y evidencias con historial verificable.
6. Generar reportes e indicadores sin consolidar a mano.

### 3.6 Objetivos

**Objetivo general.** Desarrollar un sistema web que mejore la gestión y el seguimiento de proyectos sociales en FONCODES, centralizando la información y facilitando decisiones oportunas.

| Objetivo específico | Necesidad que atiende | Requisito |
|---|---|---|
| OE1 Registrar proyectos sin duplicados ni inconsistencias. | 1 | RQ-01, RQ-02 |
| OE2 Registrar actividades y metas y controlar el avance. | 2, 3 | RQ-03, RQ-04 |
| OE3 Controlar el presupuesto programado frente al ejecutado. | 4 | RQ-05 |
| OE4 Gestionar responsables, evidencias e historial. | 5 | RQ-06, RQ-07 |
| OE5 Generar indicadores y reportes exportables. | 6 | RQ-08 |
| OE6 Guardar la información en una base de datos con integridad. | 1 | RQ-09 |
| OE7 Garantizar un uso accesible. | — | RQ-10 |
| OE8 Ofrecer una consulta pública de beneficiarios y obras (módulo complementario). | — | RQ-11, RQ-12 |

### 3.7 Coherencia entre problema, objetivos, usuarios y funcionalidades

| Problema (causa) | Objetivo | Usuario principal | Funcionalidad | Historias |
|---|---|---|---|---|
| C1 Información dispersa | OE1, OE6 | Jefe de proyecto, administrador | Registro y validación de proyectos; base de datos | HU-01, HU-02, HU-11 |
| C2 Seguimiento por separado | OE2 | Monitor, jefe de proyecto | Actividades, avance, alertas de retraso | HU-03, HU-04, HU-05 |
| C3 Presupuesto sin integrar | OE3 | Administrador | Partidas programado vs ejecutado | HU-06 |
| C4 Responsables y evidencias dispersos | OE4 | Administrador, monitor | Responsables, evidencias, historial | HU-07, HU-08, HU-09 |
| C5 Reportes manuales | OE5 | Gerente | Tablero y seis reportes con CSV | HU-10 |

## 4. Alcance del proyecto

### 4.1 Incluido

| Módulo | Funcionalidades |
|---|---|
| M1 Proyectos | Registrar, editar y eliminar proyectos; validar código único, fechas y presupuesto; detectar posibles duplicados. |
| M2 Actividades y metas | Registrar actividades con responsable, plazo y meta; actualizar avance (0–100 %); calcular el avance ponderado del proyecto; detectar retrasos; determinar la situación del proyecto (Normal, En riesgo, Crítico). |
| M3 Presupuesto | Partidas programadas y ejecutadas; saldo, porcentaje y alerta de sobre-ejecución. |
| M4 Responsables | Alta de responsables; bloqueo de baja con asignaciones. |
| M5 Evidencias e historial | Evidencias por actividad (nombre de archivo y descripción); historial de cambios por proyecto. |
| M6 Reportes e indicadores | Tablero con indicadores; seis reportes; exportación a CSV e impresión. |
| M7 Persistencia | API REST (Express) y base de datos MySQL con restricciones de integridad; modo local sin API. |
| M8 Portal público (complementario) | Consulta de beneficiario por DNI; mapa de obras por departamento; mesa de partes con validaciones y ticket. |
| M9 Calidad transversal | Accesibilidad WCAG 2.1 AA, diseño adaptable, modo oscuro, aviso sin conexión. |

### 4.2 Fuera del alcance

| Elemento | Motivo |
|---|---|
| Inicio de sesión, roles y permisos efectivos | No se pide en el caso; queda como mejora (ver riesgo R-02). |
| Subida del contenido de las evidencias (fotos, PDF) | Se guarda solo el nombre del archivo (riesgo R-03). |
| Notificaciones por correo o móvil | No se pide en el caso. |
| Integración con sistemas del Estado (SIAF, RENIEC, SEACE) | Requiere convenios y credenciales institucionales. |
| Datos reales de FONCODES | Todos los datos del prototipo son ficticios. |
| Aplicación móvil nativa | El sistema es web y se adapta a pantallas pequeñas. |

### 4.3 Limitaciones

- Prototipo académico: no está preparado para producción (sin autenticación ni HTTPS).
- Las pruebas de navegador se ejecutaron en Microsoft Edge (Chromium).
- La base MySQL se verificó en un contenedor Docker (MySQL 8.4) con datos de demostración; falta repetirla en un servidor de producción (ver riesgo R-01).

## 5. Usuarios

| Rol | Descripción | Responsabilidades | Permisos previstos en el diseño | Historias |
|---|---|---|---|---|
| Administrador | Responsable de la información maestra y del presupuesto. | Registrar partidas, gestionar responsables, evitar duplicados. | Total sobre proyectos, partidas y responsables. | HU-02, HU-06, HU-07 |
| Jefe de proyecto | Dirige uno o más proyectos. | Registrar proyectos y actividades; vigilar retrasos y el historial. | Crear y editar sus proyectos y actividades; consultar reportes. | HU-01, HU-03, HU-05, HU-09 |
| Monitor | Supervisa la ejecución en campo. | Actualizar avances y registrar evidencias. | Actualizar avance y evidencias de sus actividades. | HU-04, HU-08 |
| Gerente | Decide con base en indicadores. | Consultar tablero y exportar reportes. | Solo lectura de tablero y reportes. | HU-10 |
| Ciudadano | Persona que consulta el portal público. | Consultar su estado y las obras; presentar trámites. | Acceso público al portal (sin datos internos). | HU-13, HU-14 |
| Usuario con teclado o lector de pantalla | Cualquiera de los anteriores con necesidades de accesibilidad. | Usar el sistema sin ratón. | Los mismos de su rol. | HU-12 |

> **Estado actual:** el prototipo no distingue roles (todos ven y editan todo). La tabla anterior es el **diseño objetivo**; implementarlo es una mejora pendiente (riesgo R-02). Se dejó explícito para no declarar como implementado lo que no lo está.

## 6. Características técnicas del producto

### 6.1 Arquitectura

```
Navegador (React SPA)  ──HTTP/JSON──▶  API REST (Express 5)  ──SQL──▶  MySQL 8.4
        │                                    │
        └─ modo local (localStorage)         └─ reglas de negocio compartidas con la web
```

- **Capas:** presentación (React), lógica de negocio (`src/gestion/logic.ts`, compartida por web y API), servicios (`server/service.ts`), acceso a datos (`server/repo.ts` con implementación MySQL y en memoria), base de datos (`database/schema.sql`).
- **Patrones:** repositorio (puerto `Repo`), inyección de dependencias manual, reductor de estado (reducer), API REST con códigos HTTP semánticos.

### 6.2 Tecnologías

| Componente | Tecnología | Versión |
|---|---|---|
| Lenguaje | TypeScript | 5.9 |
| Interfaz | React | 19 |
| Empaquetado | Vite | 8 |
| Estilos | Tailwind CSS | 4 |
| Servidor | Node.js + Express | Node 22 o superior, Express 5 |
| Base de datos | MySQL (InnoDB, utf8mb4) | 8.4 (mínimo 8.0.16 por las restricciones CHECK) |
| Acceso a MySQL | mysql2 | 3.x |
| Pruebas unitarias y de componentes | Vitest, Testing Library, jsdom | Vitest 5 |
| Pruebas de API | Supertest | 7 |
| Pruebas E2E | Playwright | 1.64 |
| Pruebas de aceptación (BDD) | Cucumber (JavaScript y Java), Gherkin en español | 13 / 7.20 |
| Pruebas funcionales con Selenium | Selenium WebDriver (Edge) | 4.51 |
| Pruebas Java | JUnit 5, Maven | 5.11 / 3.9 |
| Calidad estática | ESLint (jsx-a11y), TypeScript, jscpd | ESLint 10 |
| Auditoría | Lighthouse | 13 |
| Cobertura | V8 (Vitest) y JaCoCo (Java) | — |
| Integración continua | GitHub Actions (definido) | — |

### 6.3 Requisitos técnicos

| Requisito | Valor |
|---|---|
| Sistema operativo | Windows, macOS o Linux |
| Node.js | 22 o superior (probado con 24) |
| Java (solo para las pruebas Java) | JDK 21 o superior (probado con 24) |
| MySQL | 8.0.16 o superior |
| Navegador | Chromium (Edge o Chrome) actualizado |
| Memoria | 4 GB como mínimo |

## 7. Herramienta de gestión de pruebas

**Seleccionada: plantilla estructurada equivalente a TestLink**, implementada como libro de Excel ([`casos-de-prueba.xlsx`](casos-de-prueba.xlsx)) generado desde una única fuente de datos, más los reportes de ejecución automatizada.

| Criterio | TestLink | Testomat.io (plan gratuito) | Plantilla estructurada (elegida) |
|---|---|---|---|
| Instalación | Requiere servidor web con PHP y base de datos | Servicio en la nube con cuenta | Ninguna: abre en Excel |
| Registro de casos, suites y prioridades | Sí | Sí | Sí (hojas por suite, prioridad y tipo) |
| Trazabilidad RQ → HU → CA → CP → Defecto | Parcial | Parcial | Sí (hoja "Trazabilidad") |
| Resultados reales de pruebas automatizadas | Importación manual | Integración con CI | Se calculan leyendo los reportes reales |
| Reproducibilidad por el docente | Media | Requiere acceso | Alta |
| Costo | Libre | Plan gratuito limitado | Libre |

**Justificación.** Las prácticas permiten una plantilla equivalente siempre que contenga todos los campos. Se eligió esta opción porque no exige instalar ni crear cuentas, guarda las pruebas junto al código y permite recalcular el estado de cada caso a partir de los reportes reales, lo que evita registrar resultados inventados. Si el docente exige TestLink o Testomat.io, el libro puede importarse (ver Práctica 9).

## 8. Entregables de esta práctica

| Entregable | Dónde está |
|---|---|
| Formato de Proyecto de Software | Este documento |
| Descripción del problema | Sección 3 |
| Alcance y limitaciones | Sección 4 |
| Identificación de usuarios | Sección 5 |
| Arquitectura y tecnologías | Sección 6 |
| Herramienta de gestión de pruebas | Sección 7 y `casos-de-prueba.xlsx` |
