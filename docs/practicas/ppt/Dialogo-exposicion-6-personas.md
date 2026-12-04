---
title: "Guion de exposición — 12 prácticas de campo (6 personas)"
lang: es
---

Cada persona presenta **2 diapositivas** del archivo `Resumen-12-practicas.pptx`. Reemplaza "Persona 1…6" por sus nombres. Cada diapositiva dura entre 1 y 1,5 minutos; la exposición completa, unos 15 minutos. Todas las cifras son las de las ejecuciones reales del proyecto.

| Persona | Diapositivas |
|---|---|
| Persona 1 | 1 y 2 |
| Persona 2 | 3 y 4 |
| Persona 3 | 5 y 6 |
| Persona 4 | 7 y 8 |
| Persona 5 | 9 y 10 |
| Persona 6 | 11 y 12 |

## Persona 1

**Diapositiva 1 · Fundamentos y planificación**
"Buenos días a todos. Somos el equipo que desarrolló y probó el Sistema de gestión y seguimiento de proyectos sociales de FONCODES, para el curso de Pruebas y Calidad de Software. Empecemos por el problema: en la práctica, el seguimiento de las actividades, el presupuesto y las evidencias de un proyecto social queda repartido en archivos sueltos, y eso hace difícil detectar a tiempo un retraso o un gasto que se pasa de lo programado. Nuestro objetivo fue construir un sistema web que centralice esa información. Para tener claro qué debía hacer, lo descompusimos en 12 requisitos, 14 historias de usuario y 47 casos de prueba. Como herramienta de gestión de pruebas usamos un libro de Excel; no usamos TestLink y preferimos decirlo claramente."

**Diapositiva 2 · Análisis y diseño**
"En el análisis dibujamos el diagrama de clases del dominio: proyecto, actividad, partida de presupuesto, responsable, evidencia e historial. Luego convertimos los requisitos en 14 historias de usuario, y cada historia tiene criterios de aceptación; en total son 38. Algunos de esos criterios los escribimos como escenarios en español, con el formato Dado, Cuando, Entonces, para poder ejecutarlos después con Cucumber. Esto nos dio una cadena completa: requisito, historia, criterio, caso de prueba. Esa trazabilidad es la base de todo lo que sigue. Le paso la palabra a mi compañero, que explica cómo cuidamos el diseño."

## Persona 2

**Diapositiva 3 · SOLID y base de datos**
"Gracias. En el diseño aplicamos los cinco principios SOLID, y todos tienen un ejemplo real en el código. Por ejemplo, la pantalla de detalle del proyecto se dividió en pestañas para que cada pieza tenga una sola responsabilidad, y los dos repositorios de datos, el de memoria y el de MySQL, son intercambiables. La base de datos en MySQL tiene 6 tablas, 8 claves foráneas, 6 restricciones de validación y 10 índices, de modo que el propio motor protege la integridad de los datos. Ahora, una aclaración importante: el script SQL lo validamos solo de forma sintáctica; todavía no lo ejecutamos contra un servidor MySQL real, porque falta la contraseña de administración. Lo dejamos registrado como riesgo."

**Diapositiva 4 · Arquitectura, riesgos y estrategia**
"La arquitectura está en capas: la interfaz, una pasarela de datos, la API y la base de datos, y el dominio no depende de la interfaz. Identificamos 8 riesgos, cada uno con su nivel y la acción para reducirlo; los más serios son que la integración con MySQL real aún no se ejecutó y que la API no tiene autenticación. Con eso definimos la estrategia de pruebas como una pirámide: muchas pruebas rápidas en la base, como las unitarias, y pocas en la cima, que son las de punta a punta, porque son más lentas y frágiles. En total el proyecto tiene 296 pruebas automatizadas."

## Persona 3

**Diapositiva 5 · Caso de uso y avance**
"Aquí presentamos el caso de uso principal, Registrar actividad. El flujo normal tiene 7 pasos: abrir el proyecto, crear la actividad, completar los datos, validar, guardar, que quede en el historial y que se actualice el avance. También describimos los flujos alternativos, por ejemplo cuando las fechas no son válidas o el código está duplicado. Y queremos ser transparentes con algo: la guía de esta práctica pedía un avance del 50 %, pero nuestro proyecto ya estaba completo, así que mostramos todo y dejamos aclarada esa diferencia en lugar de ajustar el porcentaje para que coincida."

**Diapositiva 6 · Flujos verificados y repositorio**
"En esta práctica comprobamos que los flujos funcionan de verdad. Las imágenes son capturas reales del portal público y del sistema de gestión. También verificamos el manejo de errores: si alguien escribe un DNI con menos de 8 dígitos, el sistema muestra un mensaje claro junto al campo, accesible para lectores de pantalla, en lugar de fallar. El código está bajo control de versiones con Git, con 3 commits. Lo que falta es publicarlo en GitHub; esa dirección la completaremos cuando lo subamos."

## Persona 4

**Diapositiva 7 · Pruebas unitarias e integración**
"Con Vitest, Testing Library y Supertest ejecutamos 210 pruebas, y no falló ninguna. La cobertura de código es de 89,4 % en sentencias, 81,3 % en ramas, 87 % en funciones y 91,5 % en líneas, todas por encima de los umbrales que fijamos. Usamos inteligencia artificial para proponer escenarios, pero cada prueba se ejecutó, y así encontramos el defecto DEF-13: una prueba dependía de la fecha actual y fallaría con el paso del tiempo; la corregimos fijando la fecha. Además hay 22 pruebas omitidas, que son las que necesitan una base MySQL real, y por eso las declaramos como pendientes."

**Diapositiva 8 · Automatización con Selenium**
"Para la prueba de punta a punta con Selenium WebDriver automatizamos un recorrido completo: entrar al tablero, crear un proyecto, verlo en la lista, registrar una actividad y revisar el historial. En cada paso la prueba toma una captura, y esas son las imágenes que ven en las evidencias. Los 5 pasos aprobaron. La limitación es que solo lo ejecutamos en Edge; no lo probamos en Firefox, y lo reconocemos. Además de Selenium usamos Playwright, con 15 pruebas, y Cucumber, con 9 escenarios."

## Persona 5

**Diapositiva 9 · Gestión de casos de prueba**
"Todos los casos están en un libro de Excel: 47 casos organizados en 10 suites y 8 tipos de prueba, como funcionales, valores límite, seguridad y accesibilidad. Cada caso se enlaza con su historia de usuario y su criterio de aceptación. Lo importante es que el estado de cada caso no lo escribimos a mano: se calcula leyendo los reportes reales de las ejecuciones. Así, si una prueba falla o no se ejecuta, el libro lo refleja. La desventaja frente a una herramienta como TestLink es que no ejecuta las pruebas ni guarda el historial de cada corrida."

**Diapositiva 10 · Ejecución y defectos**
"Resultado de la ejecución: aprobaron 45 de los 47 casos, ninguno falló y 2 no se pudieron ejecutar: uno necesita MySQL real y el otro, una prueba manual con lector de pantalla. En Lighthouse el portal y la gestión sacan 100 en accesibilidad, buenas prácticas y SEO, y entre 95 y 99 en rendimiento. Encontramos 15 defectos: 1 crítico, 4 altos, 7 medios y 3 bajos, y los 15 están corregidos. Dos de ellos nos gustan especialmente porque los descubrimos revisando nuestra propia evidencia: la prueba E2E podía modificar la base de datos real, y los contadores de la portada podían mostrar números negativos."

## Persona 6

**Diapositiva 11 · Informe de calidad**
"En el informe final, 10 de los 12 requisitos están verificados, porque todos sus casos aprobaron; los otros 2 tienen casos sin ejecutar. Ejecutamos el 95,7 % de los casos y la cobertura de líneas es de 91,5 %. Los riesgos que siguen abiertos son tres: ejecutar las pruebas contra MySQL real, agregar autenticación y autorización a la API antes de publicarla, y hacer la prueba manual con un lector de pantalla. Nuestras recomendaciones están en ese orden de prioridad."

**Diapositiva 12 · Refactorización y pruebas**
"Cerramos con la refactorización: hicimos 12 cambios para mejorar el código sin cambiar su comportamiento, siempre con la suite de pruebas en verde antes y después. Por ejemplo, dividimos un archivo de 459 líneas en pestañas y reemplazamos un bloque de decisiones gigante por una tabla de manejadores. Las funciones de complejidad alta bajaron de 11 a 5, y las pruebas pasaron de 171 a 210 sin fallos. Para ser honestos, la cantidad de funciones largas casi no cambió, de 21 a 20, y lo informamos tal cual. Con esto terminamos; muchas gracias por su atención, y quedamos atentos a sus preguntas."
