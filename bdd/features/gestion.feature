# language: es
Característica: Sistema web de gestión de proyectos sociales
  Como responsable de seguimiento
  Quiero centralizar los proyectos y ver los retrasos
  Para tomar decisiones con información actualizada

  Antecedentes:
    Dado que abro el sistema de gestión

  @tablero
  Escenario: El tablero alerta de las actividades retrasadas
    Entonces el tablero muestra la sección "Actividades retrasadas"
    Y el tablero lista "Instalación del sistema de cloración" entre las actividades retrasadas

  @proyectos
  Escenario: Registrar un proyecto nuevo
    Cuando registro el proyecto "PRY-BDD-001" llamado "Proyecto creado con Cucumber" en "Puno", distrito "Juli", del "2026-11-01" al "2027-03-01" con presupuesto 100000
    Entonces veo el proyecto "Proyecto creado con Cucumber" en la lista de proyectos

  @proyectos @duplicados
  Escenario: No se permite un código de proyecto duplicado
    Cuando registro el proyecto "PRY-2026-001" llamado "Otro proyecto distinto" en "Cusco", distrito "Ccatcca", del "2026-11-01" al "2027-03-01" con presupuesto 100000
    Entonces veo el error "registro duplicado"

  @avance
  Escenario: Actualizar el avance de una actividad queda en el historial
    Cuando abro el proyecto "Biohuertos y riego tecnificado en Ccatcca"
    Y cambio el avance de la actividad "Módulos de crianza de cuyes" a 55
    Entonces el historial del proyecto muestra "18 % → 55 %"

  @reportes
  Escenario: Exportar el reporte de ejecución presupuestal
    Cuando elijo el reporte "presupuesto" y lo exporto a CSV
    Entonces se descarga un archivo CSV de "presupuesto"
