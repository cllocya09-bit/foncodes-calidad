-- Datos de demostración (ficticios). Generado por scripts/gen-seed-sql.ts; no editar a mano.
USE foncodes_gestion;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE historial;
TRUNCATE TABLE evidencias;
TRUNCATE TABLE partidas;
TRUNCATE TABLE actividades;
TRUNCATE TABLE proyectos;
TRUNCATE TABLE responsables;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO responsables (id, nombre, cargo, correo) VALUES
  ('per-1', 'Ing. Braulio Condori Quispe', 'Jefe de proyecto', 'bcondori@ejemplo.pe'),
  ('per-2', 'Téc. Soledad Mamani Cutipa', 'Coordinadora técnica', 'smamani@ejemplo.pe'),
  ('per-3', 'Lic. Marleni Ruiz Vela', 'Especialista social', 'mruiz@ejemplo.pe'),
  ('per-4', 'Ing. Teodoro Huamaní Soto', 'Residente de obra', 'thuamani@ejemplo.pe'),
  ('per-5', 'CPC. Rosario Vásquez Mego', 'Administradora', 'rvasquez@ejemplo.pe');

INSERT INTO proyectos (id, codigo, nombre, departamento, provincia, distrito, descripcion, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id) VALUES
  ('pro-1', 'PRY-2026-001', 'Biohuertos y riego tecnificado en Ccatcca', 'Cusco', 'Quispicanchi', 'Ccatcca', 'Biohuertos familiares, riego por aspersión y crianza de cuyes para 420 hogares.', 'En ejecución', DATE_ADD(CURDATE(), INTERVAL -150 DAY), DATE_ADD(CURDATE(), INTERVAL 120 DAY), 2400000, 'per-1'),
  ('pro-2', 'PRY-2026-002', 'Sistema de agua clorada en Cangalli', 'Puno', 'Chucuito', 'Juli', 'Captación, cloración continua y capacitación a la JASS local.', 'En ejecución', DATE_ADD(CURDATE(), INTERVAL -200 DAY), DATE_ADD(CURDATE(), INTERVAL -10 DAY), 480000, 'per-2'),
  ('pro-3', 'PRY-2026-003', 'Viviendas térmicas Mi Abrigo en Yauli', 'Huancavelica', 'Huancavelica', 'Yauli', 'Módulos bioclimáticos frente a heladas para familias altoandinas.', 'Culminado', DATE_ADD(CURDATE(), INTERVAL -420 DAY), DATE_ADD(CURDATE(), INTERVAL -60 DAY), 1850000, 'per-4'),
  ('pro-4', 'PRY-2026-004', 'Piscigranjas ribereñas en San Joaquín', 'Loreto', 'Loreto', 'Nauta', 'Inclusión productiva con piscigranjas de gamitana y camu camu.', 'En ejecución', DATE_ADD(CURDATE(), INTERVAL -90 DAY), DATE_ADD(CURDATE(), INTERVAL 200 DAY), 1200000, 'per-3'),
  ('pro-5', 'PRY-2026-005', 'Reservorios de geomembrana en Churucancha', 'Cajamarca', 'Chota', 'Chota', 'Seguridad alimentaria con reservorios y pastos cultivados.', 'Planificado', DATE_ADD(CURDATE(), INTERVAL 30 DAY), DATE_ADD(CURDATE(), INTERVAL 300 DAY), 750000, 'per-5');

INSERT INTO actividades (id, proyecto_id, nombre, responsable_id, fecha_inicio, fecha_fin, avance, meta_programada, meta_lograda, meta_unidad) VALUES
  ('act-1', 'pro-1', 'Instalación de riego por aspersión', 'per-1', DATE_ADD(CURDATE(), INTERVAL -150 DAY), DATE_ADD(CURDATE(), INTERVAL -20 DAY), 100, 420, 420, 'parcelas'),
  ('act-2', 'pro-1', 'Construcción de biohuertos', 'per-2', DATE_ADD(CURDATE(), INTERVAL -100 DAY), DATE_ADD(CURDATE(), INTERVAL 20 DAY), 62, 420, 260, 'biohuertos'),
  ('act-3', 'pro-1', 'Módulos de crianza de cuyes', 'per-1', DATE_ADD(CURDATE(), INTERVAL -30 DAY), DATE_ADD(CURDATE(), INTERVAL 100 DAY), 18, 420, 60, 'módulos'),
  ('act-4', 'pro-2', 'Captación de manantial', 'per-4', DATE_ADD(CURDATE(), INTERVAL -200 DAY), DATE_ADD(CURDATE(), INTERVAL -90 DAY), 100, 1, 1, 'captación'),
  ('act-5', 'pro-2', 'Instalación del sistema de cloración', 'per-4', DATE_ADD(CURDATE(), INTERVAL -100 DAY), DATE_ADD(CURDATE(), INTERVAL -20 DAY), 70, 1, 0, 'sistema'),
  ('act-6', 'pro-2', 'Capacitación a la JASS', 'per-2', DATE_ADD(CURDATE(), INTERVAL -60 DAY), DATE_ADD(CURDATE(), INTERVAL -10 DAY), 40, 165, 70, 'familias'),
  ('act-7', 'pro-3', 'Construcción de módulos térmicos', 'per-4', DATE_ADD(CURDATE(), INTERVAL -420 DAY), DATE_ADD(CURDATE(), INTERVAL -120 DAY), 100, 180, 180, 'viviendas'),
  ('act-8', 'pro-3', 'Entrega y liquidación', 'per-5', DATE_ADD(CURDATE(), INTERVAL -120 DAY), DATE_ADD(CURDATE(), INTERVAL -60 DAY), 100, 1, 1, 'liquidación'),
  ('act-9', 'pro-4', 'Excavación de estanques', 'per-4', DATE_ADD(CURDATE(), INTERVAL -90 DAY), DATE_ADD(CURDATE(), INTERVAL -20 DAY), 90, 40, 36, 'estanques'),
  ('act-10', 'pro-4', 'Siembra de alevinos', 'per-3', DATE_ADD(CURDATE(), INTERVAL -20 DAY), DATE_ADD(CURDATE(), INTERVAL 60 DAY), 30, 40, 10, 'estanques'),
  ('act-11', 'pro-4', 'Asistencia técnica productiva', 'per-3', DATE_ADD(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 190 DAY), 0, 120, 0, 'visitas'),
  ('act-12', 'pro-5', 'Expediente técnico', 'per-5', DATE_ADD(CURDATE(), INTERVAL 30 DAY), DATE_ADD(CURDATE(), INTERVAL 90 DAY), 0, 1, 0, 'expediente');

INSERT INTO partidas (id, proyecto_id, concepto, programado, ejecutado) VALUES
  ('bud-1', 'pro-1', 'Materiales de riego', 900000, 880000),
  ('bud-2', 'pro-1', 'Asistencia técnica', 700000, 320000),
  ('bud-3', 'pro-1', 'Insumos y semillas', 800000, 150000),
  ('bud-4', 'pro-2', 'Obras civiles', 300000, 340000),
  ('bud-5', 'pro-2', 'Equipos de cloración', 180000, 150000),
  ('bud-6', 'pro-3', 'Construcción', 1700000, 1690000),
  ('bud-7', 'pro-3', 'Supervisión', 150000, 148000),
  ('bud-8', 'pro-4', 'Estanques y equipos', 700000, 420000),
  ('bud-9', 'pro-4', 'Alevinos y alimento', 500000, 90000),
  ('bud-10', 'pro-5', 'Estudios', 750000, 0);

INSERT INTO evidencias (id, proyecto_id, actividad_id, descripcion, fecha, archivo, autor_id) VALUES
  ('evi-1', 'pro-1', 'act-1', 'Acta de conformidad del riego instalado', DATE_ADD(CURDATE(), INTERVAL -20 DAY), 'acta-conformidad.pdf', 'per-1'),
  ('evi-2', 'pro-1', 'act-2', 'Fotografías de 260 biohuertos terminados', DATE_ADD(CURDATE(), INTERVAL -5 DAY), 'biohuertos.zip', 'per-2'),
  ('evi-3', 'pro-2', 'act-4', 'Informe de la captación concluida', DATE_ADD(CURDATE(), INTERVAL -90 DAY), 'captacion.pdf', 'per-4'),
  ('evi-4', 'pro-3', 'act-8', 'Acta de entrega y liquidación final', DATE_ADD(CURDATE(), INTERVAL -60 DAY), 'liquidacion.pdf', 'per-5');

INSERT INTO historial (id, proyecto_id, fecha_hora, accion, detalle) VALUES
  ('his-1', 'pro-1', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL -20 DAY), '09:00:00'), 'Avance actualizado', 'Instalación de riego por aspersión: 100 %'),
  ('his-2', 'pro-1', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL -5 DAY), '09:00:00'), 'Evidencia registrada', 'Fotografías de 260 biohuertos terminados'),
  ('his-3', 'pro-2', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL -10 DAY), '09:00:00'), 'Avance actualizado', 'Capacitación a la JASS: 40 %');
