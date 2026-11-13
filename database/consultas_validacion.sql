-- Consultas de validación del flujo principal y de la integridad de los datos.
-- Requisito previo: haber ejecutado database/schema.sql y database/seed.sql (o `npm run db:setup`).
-- Ejecución sugerida:  mysql -u <usuario> -p --force foncodes_gestion < database/consultas_validacion.sql
-- ("--force" permite continuar tras los errores que se provocan a propósito en la sección 5).
-- Los resultados esperados están en docs/practicas/PC03-trazabilidad-solid-bd.md y se calcularon con la
-- lógica de la aplicación (no se copiaron de una ejecución en MySQL).

USE foncodes_gestion;

-- ============================================================================
-- 1. Conteo de registros cargados (esperado: 5, 5, 12, 10, 4, 3)
-- ============================================================================
SELECT 'responsables' AS tabla, COUNT(*) AS filas FROM responsables
UNION ALL SELECT 'proyectos',   COUNT(*) FROM proyectos
UNION ALL SELECT 'actividades', COUNT(*) FROM actividades
UNION ALL SELECT 'partidas',    COUNT(*) FROM partidas
UNION ALL SELECT 'evidencias',  COUNT(*) FROM evidencias
UNION ALL SELECT 'historial',   COUNT(*) FROM historial;

-- ============================================================================
-- 2. Integridad referencial: no debe existir ningún registro huérfano (esperado: 0 filas en cada consulta)
-- ============================================================================
SELECT a.id AS actividad_huerfana FROM actividades a LEFT JOIN proyectos p ON p.id = a.proyecto_id WHERE p.id IS NULL;
SELECT b.id AS partida_huerfana   FROM partidas b    LEFT JOIN proyectos p ON p.id = b.proyecto_id WHERE p.id IS NULL;
SELECT e.id AS evidencia_huerfana FROM evidencias e  LEFT JOIN proyectos p ON p.id = e.proyecto_id WHERE p.id IS NULL;
SELECT p.id AS proyecto_sin_responsable FROM proyectos p LEFT JOIN responsables r ON r.id = p.responsable_id WHERE r.id IS NULL;
SELECT e.id AS evidencia_con_actividad_inexistente FROM evidencias e
  LEFT JOIN actividades a ON a.id = e.actividad_id WHERE e.actividad_id IS NOT NULL AND a.id IS NULL;

-- ============================================================================
-- 3. Flujo principal: proyecto -> actividades -> avance -> presupuesto
-- ============================================================================
-- 3.1 Avance ponderado por duración de cada proyecto (misma regla que la aplicación: RN-11)
SELECT p.codigo,
       p.nombre,
       ROUND(SUM(a.avance * (DATEDIFF(a.fecha_fin, a.fecha_inicio) + 1)) / SUM(DATEDIFF(a.fecha_fin, a.fecha_inicio) + 1)) AS avance_proyecto
FROM proyectos p
JOIN actividades a ON a.proyecto_id = p.id
GROUP BY p.id, p.codigo, p.nombre
ORDER BY p.codigo;

-- 3.2 Actividades vencidas y sin completar (esperado: 3 filas -> act-5, act-6, act-9)
SELECT a.id, a.nombre, a.avance, a.fecha_fin, DATEDIFF(CURDATE(), a.fecha_fin) AS dias_de_atraso
FROM actividades a
WHERE a.avance < 100 AND a.fecha_fin < CURDATE()
ORDER BY dias_de_atraso DESC;

-- 3.3 Resumen presupuestal por proyecto (vista)
SELECT codigo, asignado, programado, ejecutado, saldo, porcentaje_ejecucion
FROM v_resumen_presupuesto
ORDER BY codigo;

-- 3.4 Proyectos que exceden lo programado (esperado: PRY-2026-002)
SELECT codigo, nombre, saldo FROM v_resumen_presupuesto WHERE saldo < 0;

-- 3.5 Cumplimiento de metas por proyecto (promedio del logro con tope de 100 %, RN-17)
SELECT p.codigo,
       ROUND(AVG(LEAST(1, a.meta_lograda / a.meta_programada)) * 100) AS cumplimiento_metas
FROM proyectos p
JOIN actividades a ON a.proyecto_id = p.id
WHERE a.meta_programada > 0
GROUP BY p.id, p.codigo
ORDER BY p.codigo;

-- 3.6 Historial de un proyecto, del más reciente al más antiguo
SELECT fecha_hora, accion, detalle FROM historial WHERE proyecto_id = 'pro-1' ORDER BY fecha_hora DESC;

-- ============================================================================
-- 4. Evidencias por actividad
-- ============================================================================
SELECT e.id, e.descripcion, a.nombre AS actividad, r.nombre AS autor
FROM evidencias e
LEFT JOIN actividades a ON a.id = e.actividad_id
JOIN responsables r ON r.id = e.autor_id
ORDER BY e.fecha DESC;

-- ============================================================================
-- 5. Pruebas de restricciones: cada sentencia DEBE fallar. Todo se deshace al final (ROLLBACK).
-- ============================================================================
START TRANSACTION;

-- 5.1 Código duplicado -> error 1062 (ER_DUP_ENTRY)
INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id)
VALUES ('pro-t1', 'PRY-2026-001', 'Proyecto duplicado', 'Cusco', 'Ccatcca', 'Planificado', '2026-01-01', '2026-12-31', 1000, 'per-1');

-- 5.2 Responsable inexistente -> error 1452 (clave foránea)
INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id)
VALUES ('pro-t2', 'PRY-T-002', 'Proyecto sin responsable válido', 'Cusco', 'Ccatcca', 'Planificado', '2026-01-01', '2026-12-31', 1000, 'per-999');

-- 5.3 Fechas invertidas -> error 3819 (CHECK ck_proyectos_fechas)
INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id)
VALUES ('pro-t3', 'PRY-T-003', 'Proyecto con fechas invertidas', 'Cusco', 'Ccatcca', 'Planificado', '2026-12-31', '2026-01-01', 1000, 'per-1');

-- 5.4 Presupuesto en cero -> error 3819 (CHECK ck_proyectos_presupuesto)
INSERT INTO proyectos (id, codigo, nombre, departamento, distrito, estado, fecha_inicio, fecha_fin, presupuesto, responsable_id)
VALUES ('pro-t4', 'PRY-T-004', 'Proyecto sin presupuesto', 'Cusco', 'Ccatcca', 'Planificado', '2026-01-01', '2026-12-31', 0, 'per-1');

-- 5.5 Avance fuera de rango -> error 3819 (CHECK ck_actividades_avance)
UPDATE actividades SET avance = 101 WHERE id = 'act-1';

-- 5.6 Eliminar un responsable con proyectos asignados -> error 1451 (ON DELETE RESTRICT)
DELETE FROM responsables WHERE id = 'per-1';

ROLLBACK;

-- ============================================================================
-- 6. Eliminación en cascada (se deshace al final)
-- ============================================================================
START TRANSACTION;
DELETE FROM proyectos WHERE id = 'pro-1';
-- esperado: 0 actividades, 0 partidas, 0 evidencias y 0 historial del proyecto pro-1
SELECT (SELECT COUNT(*) FROM actividades WHERE proyecto_id = 'pro-1') AS actividades,
       (SELECT COUNT(*) FROM partidas     WHERE proyecto_id = 'pro-1') AS partidas,
       (SELECT COUNT(*) FROM evidencias   WHERE proyecto_id = 'pro-1') AS evidencias,
       (SELECT COUNT(*) FROM historial    WHERE proyecto_id = 'pro-1') AS historial;
ROLLBACK;
