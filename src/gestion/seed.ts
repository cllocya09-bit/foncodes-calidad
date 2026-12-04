import { addDays, toISODate } from './logic';
import type { GestionState, Publicacion } from './types';

/** Datos de demostración (ficticios), con fechas relativas a "hoy" para que haya retrasos y alertas visibles. */
export function createSeed(today: Date = new Date()): GestionState {
  const d = (n: number) => toISODate(addDays(today, n));
  const at = (n: number) => `${d(n)}T09:00:00`;

  const people = [
    { id: 'per-1', name: 'Ing. Braulio Condori Quispe', role: 'Jefe de proyecto', email: 'bcondori@ejemplo.pe' },
    { id: 'per-2', name: 'Téc. Soledad Mamani Cutipa', role: 'Coordinadora técnica', email: 'smamani@ejemplo.pe' },
    { id: 'per-3', name: 'Lic. Marleni Ruiz Vela', role: 'Especialista social', email: 'mruiz@ejemplo.pe' },
    { id: 'per-4', name: 'Ing. Teodoro Huamaní Soto', role: 'Residente de obra', email: 'thuamani@ejemplo.pe' },
    { id: 'per-5', name: 'CPC. Rosario Vásquez Mego', role: 'Administradora', email: 'rvasquez@ejemplo.pe' },
  ];

  const projects = [
    {
      id: 'pro-1', code: 'PRY-2026-001', name: 'Biohuertos y riego tecnificado en Ccatcca',
      department: 'Cusco', province: 'Quispicanchi', district: 'Ccatcca',
      description: 'Biohuertos familiares, riego por aspersión y crianza de cuyes para 420 hogares.',
      status: 'En ejecución' as const, startDate: d(-150), endDate: d(120), budget: 2_400_000, responsibleId: 'per-1',
    },
    {
      id: 'pro-2', code: 'PRY-2026-002', name: 'Sistema de agua clorada en Cangalli',
      department: 'Puno', province: 'Chucuito', district: 'Juli',
      description: 'Captación, cloración continua y capacitación a la JASS local.',
      status: 'En ejecución' as const, startDate: d(-200), endDate: d(-10), budget: 480_000, responsibleId: 'per-2',
    },
    {
      id: 'pro-3', code: 'PRY-2026-003', name: 'Viviendas térmicas Mi Abrigo en Yauli',
      department: 'Huancavelica', province: 'Huancavelica', district: 'Yauli',
      description: 'Módulos bioclimáticos frente a heladas para familias altoandinas.',
      status: 'Culminado' as const, startDate: d(-420), endDate: d(-60), budget: 1_850_000, responsibleId: 'per-4',
    },
    {
      id: 'pro-4', code: 'PRY-2026-004', name: 'Piscigranjas ribereñas en San Joaquín',
      department: 'Loreto', province: 'Loreto', district: 'Nauta',
      description: 'Inclusión productiva con piscigranjas de gamitana y camu camu.',
      status: 'En ejecución' as const, startDate: d(-90), endDate: d(200), budget: 1_200_000, responsibleId: 'per-3',
    },
    {
      id: 'pro-5', code: 'PRY-2026-005', name: 'Reservorios de geomembrana en Churucancha',
      department: 'Cajamarca', province: 'Chota', district: 'Chota',
      description: 'Seguridad alimentaria con reservorios y pastos cultivados.',
      status: 'Planificado' as const, startDate: d(30), endDate: d(300), budget: 750_000, responsibleId: 'per-5',
    },
  ];

  const act = (
    id: string, projectId: string, name: string, responsibleId: string, s: number, e: number,
    progress: number, goalTarget: number, goalAchieved: number, goalUnit: string,
  ) => ({ id, projectId, name, responsibleId, startDate: d(s), endDate: d(e), progress, goalTarget, goalAchieved, goalUnit });

  const activities = [
    act('act-1', 'pro-1', 'Instalación de riego por aspersión', 'per-1', -150, -20, 100, 420, 420, 'parcelas'),
    act('act-2', 'pro-1', 'Construcción de biohuertos', 'per-2', -100, 20, 62, 420, 260, 'biohuertos'),
    act('act-3', 'pro-1', 'Módulos de crianza de cuyes', 'per-1', -30, 100, 18, 420, 60, 'módulos'),
    act('act-4', 'pro-2', 'Captación de manantial', 'per-4', -200, -90, 100, 1, 1, 'captación'),
    act('act-5', 'pro-2', 'Instalación del sistema de cloración', 'per-4', -100, -20, 70, 1, 0, 'sistema'),
    act('act-6', 'pro-2', 'Capacitación a la JASS', 'per-2', -60, -10, 40, 165, 70, 'familias'),
    act('act-7', 'pro-3', 'Construcción de módulos térmicos', 'per-4', -420, -120, 100, 180, 180, 'viviendas'),
    act('act-8', 'pro-3', 'Entrega y liquidación', 'per-5', -120, -60, 100, 1, 1, 'liquidación'),
    act('act-9', 'pro-4', 'Excavación de estanques', 'per-4', -90, -20, 90, 40, 36, 'estanques'),
    act('act-10', 'pro-4', 'Siembra de alevinos', 'per-3', -20, 60, 30, 40, 10, 'estanques'),
    act('act-11', 'pro-4', 'Asistencia técnica productiva', 'per-3', 10, 190, 0, 120, 0, 'visitas'),
    act('act-12', 'pro-5', 'Expediente técnico', 'per-5', 30, 90, 0, 1, 0, 'expediente'),
  ];

  const budget = [
    { id: 'bud-1', projectId: 'pro-1', concept: 'Materiales de riego', planned: 900_000, executed: 880_000 },
    { id: 'bud-2', projectId: 'pro-1', concept: 'Asistencia técnica', planned: 700_000, executed: 320_000 },
    { id: 'bud-3', projectId: 'pro-1', concept: 'Insumos y semillas', planned: 800_000, executed: 150_000 },
    { id: 'bud-4', projectId: 'pro-2', concept: 'Obras civiles', planned: 300_000, executed: 340_000 },
    { id: 'bud-5', projectId: 'pro-2', concept: 'Equipos de cloración', planned: 180_000, executed: 150_000 },
    { id: 'bud-6', projectId: 'pro-3', concept: 'Construcción', planned: 1_700_000, executed: 1_690_000 },
    { id: 'bud-7', projectId: 'pro-3', concept: 'Supervisión', planned: 150_000, executed: 148_000 },
    { id: 'bud-8', projectId: 'pro-4', concept: 'Estanques y equipos', planned: 700_000, executed: 420_000 },
    { id: 'bud-9', projectId: 'pro-4', concept: 'Alevinos y alimento', planned: 500_000, executed: 90_000 },
    { id: 'bud-10', projectId: 'pro-5', concept: 'Estudios', planned: 750_000, executed: 0 },
  ];

  const evidence = [
    { id: 'evi-1', projectId: 'pro-1', activityId: 'act-1', description: 'Acta de conformidad del riego instalado', date: d(-20), fileName: 'acta-conformidad.pdf', authorId: 'per-1' },
    { id: 'evi-2', projectId: 'pro-1', activityId: 'act-2', description: 'Fotografías de 260 biohuertos terminados', date: d(-5), fileName: 'biohuertos.zip', authorId: 'per-2' },
    { id: 'evi-3', projectId: 'pro-2', activityId: 'act-4', description: 'Informe de la captación concluida', date: d(-90), fileName: 'captacion.pdf', authorId: 'per-4' },
    { id: 'evi-4', projectId: 'pro-3', activityId: 'act-8', description: 'Acta de entrega y liquidación final', date: d(-60), fileName: 'liquidacion.pdf', authorId: 'per-5' },
  ];

  const history = [
    { id: 'his-1', at: at(-20), projectId: 'pro-1', action: 'Avance actualizado', detail: 'Instalación de riego por aspersión: 100 %' },
    { id: 'his-2', at: at(-5), projectId: 'pro-1', action: 'Evidencia registrada', detail: 'Fotografías de 260 biohuertos terminados' },
    { id: 'his-3', at: at(-10), projectId: 'pro-2', action: 'Avance actualizado', detail: 'Capacitación a la JASS: 40 %' },
  ];

  return { people, projects, activities, budget, evidence, history };
}

/** Publicaciones de demostración: 4 de los 5 proyectos aparecen en el portal; el quinto queda sin publicar. */
export function createSeedPublicaciones(): Record<string, Publicacion> {
  return {
    'pro-1': {
      publicado: true, programa: 'haku_winay', comunidad: 'Ccollana y Ausangate Alta', familias: 420, nucleoEjecutor: 'NE Ccatcca Productiva', yachachiq: 'Ing. Braulio Condori Quispe',
      resumen: 'Biohuertos a campo abierto, riego tecnificado por aspersión familiar, crianza tecnificada de cuyes y abonos orgánicos para 420 hogares.',
      componentes: ['420 biohuertos familiares instalados', 'Riego por aspersión en 38 hectáreas', 'Módulos de crianza de cuyes', 'Capacitación a 420 familias'],
      portada: '/obras/proj-01.webp', portadaAlt: 'Imagen referencial generada con IA: campesinos cultivando biohuertos con riego por aspersión en los Andes del Cusco',
    },
    'pro-2': {
      publicado: true, programa: 'agua_mas', comunidad: 'Cangalli Centro', familias: 165, nucleoEjecutor: 'NE Agua Limpia Juli', yachachiq: 'Téc. Soledad Mamani Cutipa',
      resumen: 'Instalación de sistema de cloración por goteo continuo, captación de manantial de ladera, cambio de tuberías de conducción y capacitación a la JASS local.',
      componentes: ['Captación de ladera y cámara de rompepresión', 'Sistema de dosificación automática de cloro', 'Línea de conducción de 3,2 km', 'Fortalecimiento de la JASS comunal'],
      portada: '/obras/proj-02.webp', portadaAlt: 'Imagen referencial generada con IA: un poblador junto a un tanque de agua con cloración y tuberías a orillas del lago Titicaca, en Puno',
    },
    'pro-3': {
      publicado: true, programa: 'mi_abrigo', comunidad: 'Pucapampa', familias: 210, nucleoEjecutor: 'NE Mi Abrigo Yauli', yachachiq: 'Ing. Teodoro Huamaní Soto',
      resumen: 'Transformación de viviendas rústicas en viviendas térmicas con muro trombe (captación solar pasiva), doble puerta aislante y piso de madera machihembrada.',
      componentes: ['210 muros trombe instalados orientados al norte', 'Cielorrasos aislantes térmicos con paja y totora', 'Doble puerta y piso de madera', 'Capacitación en mantenimiento'],
      portada: '/obras/proj-03.webp', portadaAntes: '/obras/proj-03-antes.webp', portadaAlt: 'Imagen referencial generada con IA: una familia andina frente a su vivienda térmica con ventanal, con cordillera nevada al fondo, en Huancavelica',
    },
    'pro-4': {
      publicado: true, programa: 'haku_winay', comunidad: 'San Joaquín de Omaguas', familias: 510, nucleoEjecutor: 'NE Ribereños de Nauta', yachachiq: 'Lic. Marleni Ruiz Vela',
      resumen: 'Cultivo agroecológico de camu camu, yuca y plátano; piscigranjas familiares con alevines de gamitana y paiche; y formalización de microempresas artesanales.',
      componentes: ['120 estanques piscícolas familiares', 'Cultivos agroecológicos de camu camu', 'Formalización de 14 microempresas', 'Asistencia técnica ribereña'],
      portada: '/obras/proj-04.webp', portadaAlt: 'Imagen referencial generada con IA: pobladores cosechando gamitana en una piscigranja junto a un río de Loreto',
    },
    'pro-5': {
      publicado: false, programa: 'haku_winay', comunidad: 'Churucancha', familias: 380, nucleoEjecutor: 'NE Churucancha', yachachiq: 'CPC. Rosario Vásquez Mego',
      resumen: 'Instalación de reservorios familiares con geomembrana, pastos cultivados y ganado vacuno lechero para la producción de derivados lácteos.',
      componentes: ['Reservorios familiares con geomembrana', 'Pastos cultivados (alfalfa y rye grass)', 'Mejoramiento genético del ganado'],
      portada: '/obras/proj-06.webp', portadaAlt: 'Imagen referencial generada con IA: reservorio de geomembrana con pastos cultivados, ganado y agricultores en Cajamarca',
    },
  };
}
