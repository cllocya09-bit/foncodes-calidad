# Práctica de Campo 4 — Diagrama de paquetes y estrategia inicial de pruebas

> Generado el 03/12/2026. La estrategia se basa en las funcionalidades reales del proyecto y en los riesgos que se quieren controlar. Las cifras de ejecución provienen de los reportes reales (ver Práctica 10).

## 1. Diagrama de paquetes UML

Fuente: [`diagramas/paquetes.mmd`](diagramas/paquetes.mmd)

![Diagrama de paquetes](diagramas/paquetes.png)

```mermaid
flowchart TB
  subgraph NAV["NAVEGADOR (React + TypeScript)"]
    direction TB
    subgraph PRES["Presentación"]
      P1["src/components<br/>Portal público"]
      P2["src/gestion/pages<br/>Tablero, Proyectos, Detalle,<br/>Responsables, Reportes"]
      P3["src/gestion/ui y src/hooks<br/>Componentes y hooks compartidos"]
    end
    subgraph APP["Aplicación"]
      A1["src/gestion/store<br/>Estado y modo API/local"]
      A2["src/gestion/api<br/>Cliente HTTP"]
    end
  end

  subgraph DOM["DOMINIO (compartido por navegador y servidor)"]
    D1["src/gestion/logic y types<br/>Reglas de negocio"]
    D2["src/lib<br/>Validadores, contraste, tickets"]
  end

  subgraph SRV["SERVIDOR (Node + Express)"]
    direction TB
    subgraph SERV["Servicios"]
      S1["server/app<br/>Rutas REST y errores"]
      S2["server/service<br/>Casos de uso e historial"]
    end
    subgraph ACC["Acceso a datos"]
      R1["server/repo<br/>Puertos (interfaces)"]
      R2["server/mysqlRepo"]
      R3["server/memoryRepo<br/>(pruebas)"]
    end
  end

  DB[("MySQL 8.4<br/>database/schema.sql")]

  P2 --> P3
  P1 --> P3
  P2 --> A1
  A1 --> A2
  A1 --> D1
  P1 --> D2
  A2 -- "HTTP/JSON" --> S1
  S1 --> S2
  S2 --> D1
  S2 --> D2
  S2 --> R1
  R2 -. implementa .-> R1
  R3 -. implementa .-> R1
  R2 --> DB

  QA["PRUEBAS: Vitest, Playwright, Cucumber,<br/>Selenium, JUnit 5"]
  QA -. "verifica" .-> NAV
  QA -. "verifica" .-> SRV
  QA -. "verifica" .-> DOM
```

### 1.1 Descripción de los paquetes

| Capa | Paquete (carpeta) | Función | Clases / módulos principales | Depende de |
|---|---|---|---|---|
| Presentación | `src/components` | Portal público: inicio, programas, mapa, consulta de beneficiarios, mesa de partes, panel QA. | `Hero`, `PeruMapVector`, `CitizenConsultation`, `DigitalFilingModal` | `src/lib`, `src/hooks` |
| Presentación | `src/gestion/pages` | Pantallas del sistema de gestión. | `Dashboard`, `Projects`, `ProjectDetail` (+ `proyecto/*Tab`), `People`, `Reports` | `src/gestion/ui`, `store`, `logic`, `reportes` |
| Presentación | `src/gestion/ui`, `src/hooks` | Componentes y hooks reutilizables (formularios, modales, barras de avance, accesibilidad). | `TextField`, `Modal`, `ProgressBar`, `useEscapeKey` | — |
| Aplicación | `src/gestion/store` | Estado de la interfaz (reducer), modo `api` o `local`, errores. | `GestionProvider`, `reducer` | `api`, `logic` |
| Aplicación | `src/gestion/api` | Cliente HTTP; define la abstracción `GestionGateway`. | `api`, `ApiError` | Servidor (HTTP/JSON) |
| Dominio | `src/gestion/logic`, `types`, `reportes` | Reglas de negocio puras: estados, avance, presupuesto, validaciones, duplicados, indicadores, reportes, CSV. | `activityStatus`, `projectHealth`, `validateProject`, `buildReport` | — |
| Dominio | `src/lib` | Validadores (DNI, RUC, correo, celular), contraste WCAG, tickets, chequeos de accesibilidad. | `validateDni`, `contrastRatio` | — |
| Servicios | `server/app`, `server/service` | Rutas REST, manejo central de errores, casos de uso con historial. | `createApp`, `GestionService`, `HttpError` | `server/repo`, dominio |
| Acceso a datos | `server/repo`, `mysqlRepo`, `memoryRepo` | Puertos segregados e implementaciones (MySQL y memoria). | `Repo`, `MysqlRepo`, `MemoryRepo` | MySQL |
| Datos | `database` | Esquema, datos de prueba y consultas de validación. | `schema.sql`, `seed.sql` | — |
| Pruebas | `src/**/__tests__`, `server/__tests__`, `e2e`, `bdd`, `selenium`, `java-tests`, `src/qa` | Pruebas unitarias, de integración, E2E, de aceptación y el panel QA. | Vitest, Playwright, Cucumber, Selenium, JUnit | Todas las capas |

### 1.2 Reglas de dependencia (separación de responsabilidades)

1. La presentación **no** conoce MySQL ni Express: solo habla con el almacén y, por él, con la abstracción `GestionGateway`.
2. El dominio **no** depende de nadie: es el único código compartido entre navegador y servidor (`logic.ts` valida igual en ambos lados).
3. Los servicios dependen de interfaces (`Repo`), no de implementaciones.
4. El acceso a datos es el único que conoce SQL; todas sus consultas usan parámetros.
5. Las pruebas pueden depender de cualquier capa, pero ninguna capa depende de las pruebas (excepto `src/qa`, que alimenta el panel QA de la propia página).

## 2. Estrategia inicial de pruebas

### 2.1 Riesgos que se quieren controlar

| N.º | Riesgo | Funcionalidad afectada | Pruebas que lo controlan |
|---|---|---|---|
| RG1 | Registros duplicados o inconsistentes entran al sistema. | M1 Proyectos | Unitarias de validación, API, aceptación (CP-002, CP-003, CP-004) |
| RG2 | Un retraso no se detecta o se calcula mal (límite de 20 puntos, plazos vencidos). | M2 Actividades | Unitarias con valores límite, JUnit, Cucumber (CP-014 a CP-017) |
| RG3 | Cifras de presupuesto incorrectas (saldo, sobre-ejecución, división por cero). | M3 Presupuesto | Unitarias y Cucumber (CP-020 a CP-022) |
| RG4 | Pérdida o corrupción de datos al guardar en MySQL. | M7 Persistencia | Contrato del repositorio, integración con MySQL (CP-040 a CP-046) |
| RG5 | Texto malicioso (HTML o SQL) se ejecuta o se almacena sin control. | M7, M8 | Seguridad de la API, E2E de escape (CP-043, CP-064) |
| RG6 | Personas con teclado o lector de pantalla no pueden usar el sistema. | M9 | Accesibilidad estructural, contraste, Lighthouse, E2E de teclado (CP-050 a CP-055) |
| RG7 | Cambios futuros rompen lo que ya funciona (regresión). | Todo | Suite automatizada completa en cada cambio; CI definido |
| RG8 | Un reporte exportado sale mal formado. | M6 | Prueba del CSV y de los seis reportes (CP-035 a CP-037) |

### 2.2 Tipos de prueba

#### A. Pruebas unitarias
| Qué se prueba | Herramienta | Ejemplos de reglas verificadas | Resultado esperado |
|---|---|---|---|
| Funciones y métodos individuales: `logic.ts`, `validators.ts`, `reportes.ts`, reducer, cliente de la API, informe del panel QA | Vitest | Estado de actividad según plazo y avance; avance ponderado; saldo y porcentaje; DNI de 7, 8 y 9 dígitos; RUC con dígito verificador; CSV con comas y comillas | Cada función devuelve el valor definido en la regla de negocio, incluidos los límites |
| La misma lógica de negocio en Java | JUnit 5 (`@ParameterizedTest`, `@Nested`) | Límite de retraso (20 puntos), proyectos críticos, validaciones | Mismos resultados que en TypeScript |

#### B. Pruebas funcionales
| Qué se prueba | Herramienta | Entradas y salidas | Resultado esperado |
|---|---|---|---|
| Pantallas completas con datos simulados | Vitest + Testing Library | Formularios, tablas, pestañas, reportes | Se muestran los datos y mensajes correctos |
| Flujo de usuario en navegador real | Playwright (Edge) | Registrar proyecto, actividad y partida; exportar CSV; modo oscuro; móvil | Flujo completo sin errores |
| API REST | Supertest | Peticiones válidas e inválidas | Códigos 200, 201, 204, 400, 404, 409, 413, 422, 500 |
| Base de datos | Vitest + MySQL real | UNIQUE, claves foráneas, CHECK, cascadas | MySQL rechaza lo inválido (ejecutado en MySQL 8.4 con Docker) |

#### C. Pruebas de aceptación
| Qué se prueba | Herramienta | Cómo |
|---|---|---|
| Criterios de aceptación en lenguaje natural | Cucumber (Gherkin en español), en JavaScript sobre la web y en Java sobre las reglas | Cada escenario `Dado / Cuando / Entonces` equivale a un criterio (ver Práctica 2) |
| Flujo principal con un navegador automatizado | Selenium WebDriver (Edge) | `CP-065`, con capturas de cada paso |

#### D. Pruebas de accesibilidad
| Aspecto | Cómo se prueba | Criterio |
|---|---|---|
| Navegación y teclado | Playwright: el primer Tab lleva a "Saltar al contenido"; Escape cierra ventanas | WCAG 2.1.1, 2.4.1 |
| Contraste | Cálculo real del contraste de la paleta | ≥ 4.5:1 (WCAG 1.4.3) |
| Etiquetas y formularios | Revisión del DOM (controles sin nombre, campos sin etiqueta, saltos de encabezado) + ESLint `jsx-a11y` + Lighthouse | WCAG 1.1.1, 1.3.1, 4.1.2 |
| Comprensibilidad de la interfaz | Mensajes de error junto a cada campo; estados vacíos con texto | Revisión de las historias y criterios |
| Lector de pantalla y zoom al 200 % | **Prueba manual (CP-054), pendiente** | WCAG 1.4.4 |

#### E. Métricas de calidad
| Métrica | Cómo se obtiene | Meta propuesta |
|---|---|---|
| Cobertura de código | `npm run coverage` (V8) y JaCoCo en Java | Sentencias ≥ 85 % en lógica y servidor (se exige en `vite.config.ts`) |
| Pruebas ejecutadas, aprobadas y fallidas | Reportes JSON de cada herramienta | 0 fallidas |
| Defectos encontrados y severidad | Registro de defectos (Práctica 10) | 0 defectos críticos o altos abiertos |
| Trazabilidad | Matriz RQ → HU → CA → CP → Def (Práctica 3) | 100 % de los requisitos con al menos un caso de prueba |
| Accesibilidad | Puntaje de Lighthouse | 100 |
| Mantenibilidad | ESLint (complejidad, tamaño), jscpd (duplicación) | Reducir advertencias (Práctica 12) |

### 2.3 Herramientas

| Propósito | Herramienta |
|---|---|
| Pruebas unitarias y de componentes | Vitest, Testing Library, jsdom |
| Pruebas de API | Supertest |
| Pruebas E2E | Playwright |
| Pruebas de aceptación (BDD) | Cucumber JS y Cucumber-JVM |
| Pruebas con Selenium | Selenium WebDriver |
| Pruebas Java | JUnit 5, Maven, JaCoCo |
| Gestión de casos de prueba | Plantilla Excel generada (`casos-de-prueba.xlsx`) |
| Calidad estática | ESLint (jsx-a11y), TypeScript, jscpd |
| Accesibilidad y rendimiento | Lighthouse |
| Integración continua | GitHub Actions (definido; sin ejecutar) |

### 2.4 Estado actual de la estrategia (datos reales al 03/12/2026)

**Casos de prueba registrados**

| Métrica | Valor |
|---|---|
| Total de casos | 47 |
| Ejecutados | 46 |
| Aprobados | 46 |
| Fallidos | 0 |
| Bloqueados | 0 |
| No ejecutados | 1 |
| Porcentaje de ejecución | 97.9 % |
| Porcentaje de aprobación (sobre los ejecutados) | 100.0 % |

**Por suite**

| Suite | Casos | Aprobados | Fallidos | No ejecutados |
|---|---|---|---|---|
| S01 Proyectos | 6 | 6 | 0 | 0 |
| S02 Actividades | 9 | 9 | 0 | 0 |
| S03 Presupuesto | 3 | 3 | 0 | 0 |
| S04 Responsables | 2 | 2 | 0 | 0 |
| S05 Evidencias | 2 | 2 | 0 | 0 |
| S06 Reportes | 3 | 3 | 0 | 0 |
| S07 API y base de datos | 7 | 7 | 0 | 0 |
| S09 Accesibilidad | 8 | 7 | 0 | 1 |
| S08 Portal público | 6 | 6 | 0 | 0 |
| S10 Flujo principal (Selenium) | 1 | 1 | 0 | 0 |

**Por tipo de prueba**

| Tipo | Casos | Aprobados | Fallidos | No ejecutados |
|---|---|---|---|---|
| Funcional | 21 | 21 | 0 | 0 |
| Valores límite | 7 | 7 | 0 | 0 |
| Aceptación | 5 | 5 | 0 | 0 |
| Integración | 3 | 3 | 0 | 0 |
| Unitaria | 1 | 1 | 0 | 0 |
| Seguridad | 3 | 3 | 0 | 0 |
| Accesibilidad | 6 | 5 | 0 | 1 |
| Rendimiento | 1 | 1 | 0 | 0 |

**Pruebas automatizadas ejecutadas (reportes reales)**

| Herramienta | Aprobadas | Fallidas | Omitidas | Total |
|---|---|---|---|---|
| Vitest (unitarias, componentes, API) | 235 | 0 | 0 | 235 |
| Playwright (E2E) | 15 | 0 | 0 | 15 |
| Cucumber JS + Playwright (BDD) | 9 | 0 | 0 | 9 |
| Selenium WebDriver | 5 | 0 | 0 | 5 |
| JUnit 5 (Java) | 35 | 0 | 0 | 35 |
| Cucumber-JVM (Java) | 22 | 0 | 0 | 22 |
| **Total** | 321 | 0 | 0 | 321 |

**Defectos por severidad**

| Severidad | Cantidad |
|---|---|
| Crítica | 1 |
| Alta | 5 |
| Media | 10 |
| Baja | 4 |
| **Total** | 20 |

**Defectos por estado**

| Estado | Cantidad |
|---|---|
| Corregido | 20 |


## 3. Entregables

| Entregable | Dónde está |
|---|---|
| Diagrama de paquetes UML | Sección 1 y `diagramas/paquetes.*` |
| Descripción de paquetes | Sección 1.1 y 1.2 |
| Documento de estrategia de pruebas | Sección 2 |
| Tipos de pruebas | Sección 2.2 |
| Métricas de calidad | Sección 2.2 E y 2.4 |
| Herramientas propuestas | Sección 2.3 |
