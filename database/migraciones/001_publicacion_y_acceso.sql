-- Migración 001: publicación en el portal, papelera, cuentas de acceso, sesiones y auditoría.
-- Es idempotente: se puede ejecutar varias veces. La necesitan las bases creadas ANTES de esta versión;
-- una base nueva (database/schema.sql) ya trae todo esto. Requiere un usuario con permisos de administración (DDL).
--   npm run db:migrar
USE foncodes_gestion;

-- Papelera de proyectos
SET @c := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'proyectos' AND COLUMN_NAME = 'eliminado_en');
SET @s := IF(@c = 0, 'ALTER TABLE proyectos ADD COLUMN eliminado_en DATETIME(3) NULL AFTER responsable_id, ADD COLUMN eliminado_por VARCHAR(120) NULL AFTER eliminado_en, ADD KEY ix_proyectos_eliminado (eliminado_en)', 'SELECT 1');
PREPARE st FROM @s;
EXECUTE st;
DEALLOCATE PREPARE st;

-- Foto de cada evidencia
SET @c := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'evidencias' AND COLUMN_NAME = 'foto');
SET @s := IF(@c = 0, 'ALTER TABLE evidencias ADD COLUMN foto VARCHAR(120) NULL AFTER archivo', 'SELECT 1');
PREPARE st FROM @s;
EXECUTE st;
DEALLOCATE PREPARE st;

CREATE TABLE IF NOT EXISTS publicaciones (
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

CREATE TABLE IF NOT EXISTS usuarios (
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

CREATE TABLE IF NOT EXISTS sesiones (
  token_hash CHAR(64)    NOT NULL,
  usuario_id VARCHAR(40) NOT NULL,
  creada_en  DATETIME(3) NOT NULL,
  expira_en  DATETIME(3) NOT NULL,
  PRIMARY KEY (token_hash),
  KEY ix_sesiones_usuario (usuario_id),
  KEY ix_sesiones_expira (expira_en),
  CONSTRAINT fk_sesiones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS auditoria (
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

-- La vista de presupuesto no cuenta los proyectos que están en la papelera
CREATE OR REPLACE VIEW v_resumen_presupuesto AS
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
