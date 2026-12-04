-- Base de datos del Sistema de gestión y seguimiento de proyectos sociales (FONCODES).
-- Motor: MySQL 8.0 o superior (InnoDB, utf8mb4). Las restricciones CHECK requieren MySQL 8.0.16+.

CREATE DATABASE IF NOT EXISTS foncodes_gestion
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE foncodes_gestion;

-- Se borran en orden inverso a las dependencias para poder recrear el esquema.
DROP VIEW  IF EXISTS v_resumen_presupuesto;
DROP TABLE IF EXISTS auditoria;
DROP TABLE IF EXISTS sesiones;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS publicaciones;
DROP TABLE IF EXISTS historial;
DROP TABLE IF EXISTS evidencias;
DROP TABLE IF EXISTS partidas;
DROP TABLE IF EXISTS actividades;
DROP TABLE IF EXISTS proyectos;
DROP TABLE IF EXISTS responsables;

-- ---------------------------------------------------------------------------
-- Responsables de proyectos y actividades
-- ---------------------------------------------------------------------------
CREATE TABLE responsables (
  id      VARCHAR(40)  NOT NULL,
  nombre  VARCHAR(120) NOT NULL,
  cargo   VARCHAR(80)  NOT NULL,
  correo  VARCHAR(120) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_responsables_nombre (nombre)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Proyectos sociales
-- ---------------------------------------------------------------------------
CREATE TABLE proyectos (
  id             VARCHAR(40)   NOT NULL,
  codigo         VARCHAR(30)   NOT NULL,
  nombre         VARCHAR(200)  NOT NULL,
  departamento   VARCHAR(40)   NOT NULL,
  provincia      VARCHAR(60)   NOT NULL DEFAULT '',
  distrito       VARCHAR(60)   NOT NULL,
  descripcion    TEXT          NULL,
  estado         ENUM('Planificado','En ejecución','Culminado','Paralizado') NOT NULL DEFAULT 'Planificado',
  fecha_inicio   DATE          NOT NULL,
  fecha_fin      DATE          NOT NULL,
  presupuesto    DECIMAL(14,2) NOT NULL,
  responsable_id VARCHAR(40)   NOT NULL,
  eliminado_en   DATETIME(3)   NULL,          -- papelera: NULL = visible
  eliminado_por  VARCHAR(120)  NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_proyectos_codigo (codigo),
  KEY ix_proyectos_eliminado (eliminado_en),
  KEY ix_proyectos_estado (estado),
  KEY ix_proyectos_departamento (departamento),
  KEY ix_proyectos_responsable (responsable_id),
  CONSTRAINT fk_proyectos_responsable FOREIGN KEY (responsable_id) REFERENCES responsables (id) ON DELETE RESTRICT,
  CONSTRAINT ck_proyectos_fechas      CHECK (fecha_fin >= fecha_inicio),
  CONSTRAINT ck_proyectos_presupuesto CHECK (presupuesto > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Actividades y metas de cada proyecto
-- ---------------------------------------------------------------------------
CREATE TABLE actividades (
  id              VARCHAR(40)   NOT NULL,
  proyecto_id     VARCHAR(40)   NOT NULL,
  nombre          VARCHAR(200)  NOT NULL,
  responsable_id  VARCHAR(40)   NOT NULL,
  fecha_inicio    DATE          NOT NULL,
  fecha_fin       DATE          NOT NULL,
  avance          TINYINT UNSIGNED NOT NULL DEFAULT 0,
  meta_programada DECIMAL(12,2) NOT NULL DEFAULT 0,
  meta_lograda    DECIMAL(12,2) NOT NULL DEFAULT 0,
  meta_unidad     VARCHAR(40)   NOT NULL DEFAULT '',
  PRIMARY KEY (id),
  KEY ix_actividades_proyecto (proyecto_id),
  KEY ix_actividades_responsable (responsable_id),
  KEY ix_actividades_fin (fecha_fin),
  CONSTRAINT fk_actividades_proyecto    FOREIGN KEY (proyecto_id)    REFERENCES proyectos (id)    ON DELETE CASCADE,
  CONSTRAINT fk_actividades_responsable FOREIGN KEY (responsable_id) REFERENCES responsables (id) ON DELETE RESTRICT,
  CONSTRAINT ck_actividades_fechas  CHECK (fecha_fin >= fecha_inicio),
  CONSTRAINT ck_actividades_avance  CHECK (avance BETWEEN 0 AND 100),
  CONSTRAINT ck_actividades_metas   CHECK (meta_programada >= 0 AND meta_lograda >= 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Partidas presupuestales: programado frente a ejecutado
-- ---------------------------------------------------------------------------
CREATE TABLE partidas (
  id          VARCHAR(40)   NOT NULL,
  proyecto_id VARCHAR(40)   NOT NULL,
  concepto    VARCHAR(160)  NOT NULL,
  programado  DECIMAL(14,2) NOT NULL DEFAULT 0,
  ejecutado   DECIMAL(14,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY ix_partidas_proyecto (proyecto_id),
  CONSTRAINT fk_partidas_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyectos (id) ON DELETE CASCADE,
  CONSTRAINT ck_partidas_montos   CHECK (programado >= 0 AND ejecutado >= 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Evidencias que sustentan los avances (solo se guarda el nombre del archivo)
-- ---------------------------------------------------------------------------
CREATE TABLE evidencias (
  id           VARCHAR(40)  NOT NULL,
  proyecto_id  VARCHAR(40)  NOT NULL,
  actividad_id VARCHAR(40)  NULL,
  descripcion  VARCHAR(500) NOT NULL,
  fecha        DATE         NOT NULL,
  archivo      VARCHAR(255) NULL,
  foto         VARCHAR(120) NULL,             -- nombre del archivo de imagen guardado por la API
  autor_id     VARCHAR(40)  NOT NULL,
  PRIMARY KEY (id),
  KEY ix_evidencias_proyecto (proyecto_id),
  KEY ix_evidencias_actividad (actividad_id),
  CONSTRAINT fk_evidencias_proyecto  FOREIGN KEY (proyecto_id)  REFERENCES proyectos (id)    ON DELETE CASCADE,
  CONSTRAINT fk_evidencias_actividad FOREIGN KEY (actividad_id) REFERENCES actividades (id)  ON DELETE SET NULL,
  CONSTRAINT fk_evidencias_autor     FOREIGN KEY (autor_id)     REFERENCES responsables (id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Historial de cambios de cada proyecto
-- ---------------------------------------------------------------------------
CREATE TABLE historial (
  id          VARCHAR(40)  NOT NULL,
  proyecto_id VARCHAR(40)  NOT NULL,
  fecha_hora  DATETIME(3)  NOT NULL,
  accion      VARCHAR(80)  NOT NULL,
  detalle     VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  KEY ix_historial_proyecto_fecha (proyecto_id, fecha_hora),
  CONSTRAINT fk_historial_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyectos (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Publicación de cada proyecto en el portal público (obra visible en el mapa)
-- ---------------------------------------------------------------------------
CREATE TABLE publicaciones (
  proyecto_id   VARCHAR(40)  NOT NULL,
  publicado     TINYINT(1)   NOT NULL DEFAULT 0,
  programa      ENUM('haku_winay','agua_mas','nucleos_ejecutores','compras_myperu','mi_abrigo') NOT NULL,
  comunidad     VARCHAR(120) NOT NULL DEFAULT '',
  familias      INT          NOT NULL DEFAULT 0,
  nucleo        VARCHAR(160) NOT NULL DEFAULT '',
  yachachiq     VARCHAR(120) NOT NULL DEFAULT '',
  resumen       VARCHAR(1200) NOT NULL DEFAULT '',
  componentes   JSON         NULL,
  portada       VARCHAR(120) NULL,
  portada_alt   VARCHAR(200) NULL,
  portada_antes VARCHAR(120) NULL,
  actualizado_en DATETIME(3) NOT NULL,
  PRIMARY KEY (proyecto_id),
  KEY ix_publicaciones_publicado (publicado),
  CONSTRAINT fk_publicaciones_proyecto FOREIGN KEY (proyecto_id) REFERENCES proyectos (id) ON DELETE CASCADE,
  CONSTRAINT ck_publicaciones_familias CHECK (familias >= 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Cuentas de acceso al sistema (la clave se guarda con scrypt, nunca en texto)
-- ---------------------------------------------------------------------------
CREATE TABLE usuarios (
  id                VARCHAR(40)  NOT NULL,
  usuario           VARCHAR(40)  NOT NULL,
  nombre            VARCHAR(120) NOT NULL,
  rol               ENUM('administrador','jefe_proyecto','monitor','gerente') NOT NULL,
  clave_hash        VARCHAR(255) NOT NULL,
  intentos_fallidos INT          NOT NULL DEFAULT 0,
  bloqueado_hasta   DATETIME(3)  NULL,
  creado_en         DATETIME(3)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_usuario (usuario)
) ENGINE=InnoDB;

-- Sesiones: se guarda solo el hash del código de la cookie, así un volcado de la base no sirve para entrar
CREATE TABLE sesiones (
  token_hash CHAR(64)    NOT NULL,
  usuario_id VARCHAR(40) NOT NULL,
  creada_en  DATETIME(3) NOT NULL,
  expira_en  DATETIME(3) NOT NULL,
  PRIMARY KEY (token_hash),
  KEY ix_sesiones_usuario (usuario_id),
  KEY ix_sesiones_expira (expira_en),
  CONSTRAINT fk_sesiones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Auditoría: quién hizo qué y cuándo (publicar, retirar, eliminar, restaurar, iniciar sesión…)
CREATE TABLE auditoria (
  id         VARCHAR(40)  NOT NULL,
  fecha_hora DATETIME(3)  NOT NULL,
  usuario    VARCHAR(120) NOT NULL,
  accion     VARCHAR(80)  NOT NULL,
  entidad    VARCHAR(40)  NOT NULL,
  entidad_id VARCHAR(40)  NOT NULL DEFAULT '',
  detalle    VARCHAR(500) NOT NULL DEFAULT '',
  PRIMARY KEY (id),
  KEY ix_auditoria_fecha (fecha_hora)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Vista: resumen presupuestal por proyecto (para reportes)
-- ---------------------------------------------------------------------------
CREATE VIEW v_resumen_presupuesto AS
SELECT
  p.id                                         AS proyecto_id,
  p.codigo                                     AS codigo,
  p.nombre                                     AS nombre,
  p.presupuesto                                AS asignado,
  COALESCE(SUM(b.programado), 0)               AS programado,
  COALESCE(SUM(b.ejecutado), 0)                AS ejecutado,
  COALESCE(SUM(b.programado), 0) - COALESCE(SUM(b.ejecutado), 0) AS saldo,
  CASE WHEN COALESCE(SUM(b.programado), 0) > 0
       THEN ROUND(SUM(b.ejecutado) / SUM(b.programado) * 100)
       ELSE 0 END                              AS porcentaje_ejecucion
FROM proyectos p
LEFT JOIN partidas b ON b.proyecto_id = p.id
WHERE p.eliminado_en IS NULL
GROUP BY p.id, p.codigo, p.nombre, p.presupuesto;
