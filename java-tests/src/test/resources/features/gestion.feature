# language: es
Característica: Seguimiento de proyectos sociales de FONCODES
  Como responsable de la gestión de proyectos
  Quiero registrar proyectos y dar seguimiento a sus actividades y presupuesto
  Para identificar a tiempo los retrasos y tomar decisiones con información confiable

  Antecedentes:
    Dado que hoy es 22/10/2026
    Y un registro de proyectos vacío

  # ---------- Registro y calidad de la información ----------

  @registro
  Escenario: Registrar un proyecto válido
    Cuando registro el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Entonces el proyecto queda registrado
    Y el historial indica "Proyecto creado: Biohuertos en Ccatcca"

  @registro @duplicados
  Escenario: No se permite registrar un código duplicado
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Cuando registro el proyecto "pry-2026-001" llamado "Otro proyecto distinto" del 01/02/2026 al 30/11/2026 con presupuesto de 100000 soles
    Entonces el sistema rechaza el registro con el mensaje "Ya existe un proyecto con ese código (registro duplicado)."
    Y solo hay 1 proyecto registrado

  @registro
  Esquema del escenario: No se permiten datos inválidos en un proyecto
    Cuando registro el proyecto "PRY-2026-009" llamado "<nombre>" del <inicio> al <fin> con presupuesto de <presupuesto> soles
    Entonces el sistema rechaza el registro con el mensaje "<mensaje>"
    Y solo hay 0 proyecto registrado

    Ejemplos:
      | nombre            | inicio     | fin        | presupuesto | mensaje                                       |
      | Canal de riego    | 01/06/2026 | 01/03/2026 | 100000      | La fecha de fin no puede ser anterior al inicio. |
      | Canal de riego    | 01/01/2026 | 01/03/2026 | 0           | El presupuesto debe ser mayor que cero.       |
      | Rio               | 01/01/2026 | 01/03/2026 | 100000      | El nombre debe tener al menos 5 caracteres.   |

  @registro
  Escenario: Todo proyecto necesita un responsable
    Cuando intento registrar un proyecto sin responsable
    Entonces el sistema rechaza el registro con el mensaje "Asigne un responsable."

  # ---------- Seguimiento del avance ----------

  @avance
  Esquema del escenario: Estado de una actividad según su plazo y avance
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Y una actividad "Riego" del <inicio> al <fin> con avance de <avance> %
    Cuando consulto el estado de la actividad "Riego"
    Entonces el estado de la actividad es "<estado>"

    Ejemplos:
      | inicio     | fin        | avance | estado     |
      | 12/10/2026 | 01/11/2026 | 45     | EN_CURSO   |
      | 12/10/2026 | 01/11/2026 | 29     | RETRASADA  |
      | 01/08/2026 | 01/10/2026 | 80     | RETRASADA  |
      | 01/08/2026 | 01/10/2026 | 100    | COMPLETADA |
      | 01/11/2026 | 01/12/2026 | 0      | PENDIENTE  |

  @avance
  Escenario: Una actividad vencida informa sus días de atraso
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Y una actividad "Cloración" del 01/08/2026 al 01/10/2026 con avance de 80 %
    Cuando consulto el estado de la actividad "Cloración"
    Entonces la actividad tiene 21 días de atraso

  @avance
  Escenario: El avance del proyecto se pondera por la duración de las actividades
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Y una actividad "Captación" del 01/01/2026 al 30/01/2026 con avance de 100 %
    Y una actividad "Capacitación" del 01/02/2026 al 10/02/2026 con avance de 0 %
    Entonces el avance del proyecto es 75 %

  @avance @historial
  Escenario: Actualizar el avance queda registrado en el historial
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Y una actividad "Riego" del 01/02/2026 al 01/06/2026 con avance de 18 %
    Cuando actualizo el avance de la actividad "Riego" a 55 %
    Entonces el historial indica "Avance actualizado: Riego: 18 % → 55 %"

  @avance
  Escenario: Una actividad no puede salirse del periodo del proyecto
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Cuando intento registrar la actividad "Fuera de plazo" del 01/03/2026 al 01/02/2027
    Entonces el sistema rechaza la actividad con el mensaje "La actividad no puede terminar después del proyecto."

  # ---------- Situación del proyecto ----------

  @situacion
  Esquema del escenario: Situación del proyecto según sus actividades retrasadas
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Y <retrasadas> actividades retrasadas
    Entonces la situación del proyecto es "<situacion>"

    Ejemplos:
      | retrasadas | situacion |
      | 0          | NORMAL    |
      | 1          | EN_RIESGO |
      | 2          | CRITICO   |

  @situacion
  Escenario: Un proyecto con el plazo vencido es crítico
    Dado que existe el proyecto "PRY-2026-002" llamado "Agua clorada en Cangalli" del 01/01/2026 al 01/10/2026 con presupuesto de 480000 soles
    Entonces la situación del proyecto es "CRITICO"

  # ---------- Presupuesto ----------

  @presupuesto
  Esquema del escenario: Presupuesto programado frente al ejecutado
    Dado que existe el proyecto "PRY-2026-001" llamado "Biohuertos en Ccatcca" del 01/01/2026 al 31/12/2026 con presupuesto de 500000 soles
    Y una partida "Obras" con <programado> programados y <ejecutado> ejecutados
    Entonces el saldo es <saldo> soles y la ejecución es <porcentaje> %
    Y <excede> excede lo programado

    Ejemplos:
      | programado | ejecutado | saldo  | porcentaje | excede |
      | 100000     | 40000     | 60000  | 40         | no     |
      | 100000     | 100000    | 0      | 100        | no     |
      | 100000     | 120000    | -20000 | 120        | sí     |
