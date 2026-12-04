# Práctica de Campo 8 — Prueba funcional automatizada con Selenium

> Generado el 03/12/2026. La prueba interactúa con la **aplicación real** (compilación de producción servida con `vite preview`) en Microsoft Edge. Las capturas son las que tomó el propio script durante la ejecución; no hay imágenes simuladas.

## 1. Flujo principal seleccionado

| Elemento | Contenido |
|---|---|
| Funcionalidad | CU-01: registrar un proyecto y dar seguimiento al avance de una actividad |
| Usuario que lo ejecuta | Jefe de proyecto (con el rol de monitor para el avance) |
| Condiciones previas | Aplicación compilada (`npm run build`); Microsoft Edge instalado; puerto 4175 libre |
| Pasos automatizados | 1. Abrir el tablero · 2. Registrar un proyecto válido · 3. Agregar una actividad · 4. Actualizar el avance y ver el historial · 5. Probar un código duplicado (flujo de error) |

## 2. Caso de prueba

| Campo | Valor |
|---|---|
| Identificador | CP-065 / CP-SEL-01 |
| Nombre | Registrar un proyecto y dar seguimiento al avance (Selenium + Edge) |
| Objetivo | Verificar de punta a punta que el flujo principal funciona en un navegador real y que el sistema rechaza un código duplicado |
| Precondiciones | Aplicación en modo local (sin datos previos); Edge 157 o superior |
| Historias y criterios | HU-01, HU-02, HU-03, HU-04 · CA-01.1, CA-02.1, CA-03.1, CA-04.2 |

### Datos de prueba (ficticios)

| Dato | Valor |
|---|---|
| Código | `PRY-SEL-001` |
| Nombre | `Canal de riego en Yungay (prueba Selenium)` |
| Departamento / distrito | Áncash / Yungay |
| Periodo | 01/12/2026 al 30/06/2027 |
| Presupuesto | S/ 150 000 |
| Actividad | `Capacitación de regantes` |
| Avance nuevo | 40 % |

### Pasos, resultado esperado y resultado obtenido

| N.º | Paso de ejecución | Resultado esperado | Resultado obtenido (ejecución real) |
|---|---|---|---|
| 1 | Abrir `/#/gestion` | Título "Gestión de Proyectos Sociales" y encabezado "Tablero" | Cumplido — captura adjunta |
| 2 | Proyectos → Nuevo proyecto → completar el formulario → Registrar | El diálogo se cierra y el proyecto aparece en la lista | Cumplido — captura adjunta |
| 3 | Abrir el proyecto → Nueva actividad → completar → Registrar | La actividad aparece en la tabla | Cumplido — captura adjunta |
| 4 | Cambiar el avance a 40 y salir del campo → pestaña Historial | El historial muestra "Capacitación de regantes: 0 % → 40 %" | Cumplido — captura adjunta |
| 5 | Volver → Nuevo proyecto → mismo código → Registrar | Mensaje "registro duplicado" y no se guarda | Cumplido — captura adjunta |

**Estado general:** Aprobado (5 de 5 pasos) (ejecución del 03/12/2026; salida completa en `evidencias/ejecucion/selenium.txt`).

## 3. Automatización

| Elemento | Detalle |
|---|---|
| Herramienta | **Selenium WebDriver 4.51** (`selenium-webdriver` para Node.js) |
| Navegador y controlador | Microsoft Edge, en modo sin ventana (`--headless=new`), 1366×900. El controlador (`msedgedriver`) lo descarga automáticamente *Selenium Manager* |
| Ejecutor de pruebas | `node:test` con `tsx` |
| Servidor | El propio script levanta `vite preview` en el puerto 4175 y lo cierra al terminar |
| Archivo | [`selenium/flujo-principal.test.ts`](../../selenium/flujo-principal.test.ts) |
| Comando | `npm run selenium` |
| Esperas | Explícitas (`driver.wait(until.elementLocated…)`, hasta 10 s); no hay pausas fijas |

### 3.1 Selectores empleados

| Elemento | Selector | Tipo | Motivo |
|---|---|---|---|
| Encabezado del tablero | `//h1[normalize-space()='Tablero']` | XPath | Texto visible estable |
| Menú "Proyectos" | `//nav[@aria-label='Sistema de gestión']//button[normalize-space()='Proyectos']` | XPath | Se apoya en el nombre accesible del menú |
| Botones de acción | `//button[normalize-space(.)='<texto>' or @aria-label='<texto>']` | XPath | Cubre botones con texto y con `aria-label` |
| Campos del proyecto | `#p-code`, `#p-name`, `#p-dis`, `#p-start`, `#p-end`, `#p-budget` | ID (`By.id`) | Cada campo tiene un `id` único asociado a su `<label>` |
| Lista desplegable | `//select[@id='p-dep']/option[normalize-space()='Áncash']` | XPath | Selecciona la opción por su texto |
| Campo de avance | `//input[@aria-label='Avance de <actividad> (porcentaje)']` | XPath | Aprovecha la etiqueta accesible |
| Mensaje de error | `//*[@role='dialog']//p[@role='alert' and contains(., 'registro duplicado')]` | XPath | Verifica el rol `alert` |

**Dato técnico:** los campos `<input type="date">` dependen del idioma del navegador; por eso la prueba asigna el valor ISO con el *setter* nativo y dispara el evento `input`, para que React lo detecte. Es una técnica estándar para estos controles.

## 4. Evidencias de ejecución

Capturas generadas por el script en cada paso:

| Paso | Captura |
|---|---|
| 1. Tablero | ![](evidencias/capturas/selenium-01-tablero.png) |
| 2. Formulario completado | ![](evidencias/capturas/selenium-02-formulario-proyecto.png) |
| 2. Proyecto en la lista | ![](evidencias/capturas/selenium-03-proyecto-en-lista.png) |
| 3. Actividad registrada | ![](evidencias/capturas/selenium-04-actividad-registrada.png) |
| 4. Historial con 0 % → 40 % | ![](evidencias/capturas/selenium-05-historial-avance.png) |
| 5. Error por código duplicado | ![](evidencias/capturas/selenium-06-error-codigo-duplicado.png) |

Salida de la ejecución:

```
> foncodes-portal@1.0.0 selenium
> npm run build && node --import tsx --test --test-reporter=spec selenium/flujo-principal.test.ts


> foncodes-portal@1.0.0 build
> vite build

vite v8.3.5 building client environment for production...
transforming...
✓ 1715 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                                                      1.71 kB │ gzip:   0.76 kB
dist/assets/foncodes_nucleo_ejecutor_1792678742196-DTz-D06s.webp   188.31 kB
dist/assets/foncodes_agua_mas_1792678743381-B3WqF9Sg.webp          228.98 kB
dist/assets/foncodes_haku_winay_field_1792678727598-DRAJR-kC.webp  262.55 kB
dist/assets/index-DLtDKa5k.css                                      57.26 kB │ gzip:  10.72 kB
dist/assets/seed-BhxUgbQq.js                                         9.72 kB │ gzip:   3.74 kB
dist/assets/SoftwareQualitySuite-DS4upzA3.js                        36.78 kB │ gzip:  11.70 kB
dist/assets/GestionApp-BYX9HACx.js                                  55.07 kB │ gzip:  13.86 kB
dist/assets/index-CIW6iQ4Q.js                                      398.68 kB │ gzip: 119.43 kB

✓ built in 2.57s
(node:40784) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
▶ CP-SEL-01: registrar un proyecto y dar seguimiento (Selenium + Edge)
  ✔ 1. abre el sistema de gestión y muestra el tablero (958.0018ms)
  ✔ 2. registra un proyecto válido y aparece en la lista (4920.0241ms)
  ✔ 3. agrega una actividad al proyecto (2242.4973ms)
  ✔ 4. actualiza el avance y queda registrado en el historial (2010.9521ms)
  ✔ 5. rechaza un proyecto con código duplicado (flujo de error) (2263.6555ms)
✔ CP-SEL-01: registrar un proyecto y dar seguimiento (Selenium + Edge) (18510.686ms)
ℹ tests 5
ℹ suites 1
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 20521.4777
```

## 5. Limitaciones de esta prueba

- Se ejecutó solo en Microsoft Edge; no se probó en Firefox ni en Safari.
- Cubre el flujo en modo local (sin base de datos). La misma interfaz con MySQL queda pendiente (R-01).
- No hay archivo de Selenium IDE (`.side`); se eligió WebDriver porque permite esperas explícitas y versionar el código.

## Entregables

| Entregable | Dónde está |
|---|---|
| Caso de prueba funcional | Sección 2 |
| Script automatizado | `selenium/flujo-principal.test.ts` |
| Datos de prueba | Sección 2 |
| Documentación de pasos | Secciones 2 y 3 |
| Resultado esperado | Sección 2 |
| Evidencias de ejecución | Sección 4 y `evidencias/` |
