# language: es
Característica: Consulta ciudadana de beneficiarios
  Como ciudadano
  Quiero consultar mi estado en el padrón con mi DNI
  Para saber si soy beneficiario de FONCODES

  Antecedentes:
    Dado que abro el portal público

  @consulta
  Escenario: Consultar un beneficiario con DNI válido
    Cuando consulto el DNI "45812903" desde el inicio
    Entonces veo al beneficiario "Quispe Huamán"

  @consulta
  Esquema del escenario: Un DNI inválido muestra un mensaje de validación
    Cuando verifico el DNI "<dni>" en la consulta ciudadana
    Entonces veo el mensaje de validación "<mensaje>"

    Ejemplos:
      | dni       | mensaje                    |
      | 1234567   | Longitud inválida (7       |
      | 123456789 | Longitud inválida (9       |

  @mapa
  Escenario: El mapa filtra las obras por departamento
    Cuando selecciono el departamento "Cusco" en el mapa
    Entonces veo la obra de "Ccatcca" en el directorio de proyectos
