import { ProjectIntervention, BeneficiaryRecord, NucleoEjecutorDetail, ISOQualityMetric } from '../types/foncodes';

/** Raíz de la web: '/' normalmente; '/foncodes-calidad/' al publicar en GitHub Pages. */
const RUTA = import.meta.env.BASE_URL;

export const OFFICIAL_STATS = {
  familiasAtendidas: 382450,
  nucleosEjecutoresActivos: 1845,
  inversionTotalSoles: 1245800000, // S/. 1,245.8 millones
  comunidadesIntervenidas: 3620,
  yachachiqsEnCampo: 4120,
  anemiaReduccionTasa: '34.2%',
  emprendimientosFinanciados: 19840,
};

export const MOCK_PROJECTS: ProjectIntervention[] = [
  {
    id: 'proj-01',
    image: `${RUTA}obras/proj-01.webp`,
    imageAlt: 'Imagen referencial generada con IA: campesinos cultivando biohuertos con riego por aspersión en los Andes del Cusco',
    imageReferential: true,
    code: 'CUI-249102',
    name: 'Desarrollo de Capacidades Productivas y Emprendimientos Rurales en Ccatcca',
    program: 'haku_winay',
    department: 'Cusco',
    province: 'Quispicanchi',
    district: 'Ccatcca',
    community: 'Ccollana y Ausangate Alta',
    budgetSol: 2400000,
    progressPercent: 78,
    status: 'En ejecución',
    beneficiaryFamilies: 420,
    yachachiqLead: 'Ing. Braulio Condori Quispe',
    nucleoEjecutorName: 'NE Ccatcca Productivo II',
    startDate: '2025-03-15',
    endDate: '2027-03-14',
    summary: 'Implementación de biohuertos a campo abierto y fitotoldos, riego tecnificado por aspersión familiar, crianza tecnificada de cuyes y abonos orgánicos biol para 420 hogares.',
    components: [
      'Riego tecnificado por aspersión (420 parcelas)',
      'Biohuertos de hortalizas con abono orgánico',
      'Módulos de crianza de animales menores (cuyes mejorados)',
      'Cocinas mejoradas a leña y agua segura para consumo',
      'Fondos concursables para 14 grupos de interés rural'
    ]
  },
  {
    id: 'proj-02',
    image: `${RUTA}obras/proj-02.webp`,
    imageAlt: 'Imagen referencial generada con IA: un poblador junto a un tanque de agua con cloración y tuberías a orillas del lago Titicaca, en Puno',
    imageReferential: true,
    code: 'CUI-250811',
    name: 'Reposición y Mantenimiento de Sistema de Agua Clorada en Chucuito',
    program: 'agua_mas',
    department: 'Puno',
    province: 'Chucuito',
    district: 'Juli',
    community: 'Cangalli Centro',
    budgetSol: 480000,
    progressPercent: 95,
    status: 'En ejecución',
    beneficiaryFamilies: 165,
    yachachiqLead: 'Téc. Soledad Mamani Cutipa',
    nucleoEjecutorName: 'NE Agua Limpia Juli',
    startDate: '2025-06-01',
    endDate: '2026-11-30',
    summary: 'Instalación de sistema de cloración por goteo continuo, captación de manantial de ladera, cambio de tuberías de conducción y capacitación a la JASS local.',
    components: [
      'Captación de ladera y cámara de rompepresión',
      'Sistema de dosificación automática de cloro',
      'Línea de conducción de 3.2 km con polietileno HD',
      'Fortalecimiento y certificación de la JASS comunal'
    ]
  },
  {
    id: 'proj-03',
    image: `${RUTA}obras/proj-03.webp`,
    imageAlt: 'Imagen referencial generada con IA: una familia andina frente a su vivienda térmica con ventanal, con cordillera nevada al fondo, en Huancavelica',
    imageBefore: `${RUTA}obras/proj-03-antes.webp`,
    imageReferential: true,
    code: 'CUI-241590',
    name: 'Acondicionamiento Térmico de Viviendas Rurales frente a Heladas en Yauli',
    program: 'mi_abrigo',
    department: 'Huancavelica',
    province: 'Huancavelica',
    district: 'Yauli',
    community: 'Pucapampa',
    budgetSol: 1850000,
    progressPercent: 100,
    status: 'Concluido y liquidado',
    beneficiaryFamilies: 210,
    yachachiqLead: 'Arq. Elmer Huamán Ramos',
    nucleoEjecutorName: 'NE Abrigo Andino Yauli',
    startDate: '2024-05-10',
    endDate: '2025-08-20',
    summary: 'Transformación de viviendas rústicas en viviendas térmicas con tecnología de muro trombe (captación solar pasiva), doble puerta aislante y piso de madera machihembrada.',
    components: [
      '210 Muros Trombe instalados orientados al norte',
      'Cielorrasos aislantes térmicos con yeso y totora',
      'Cocinas mejoradas ecológicas certificadas por SENCICO',
      'Mitigación de Infecciones Respiratorias Agudas (IRAs)'
    ]
  },
  {
    id: 'proj-04',
    image: `${RUTA}obras/proj-04.webp`,
    imageAlt: 'Imagen referencial generada con IA: pobladores cosechando gamitana en una piscigranja junto a un río de Loreto',
    imageReferential: true,
    code: 'CUI-252199',
    name: 'Noa Jayatai: Inclusión Productiva de Familias Ribereñas en Nauta',
    program: 'haku_winay',
    department: 'Loreto',
    province: 'Loreto',
    district: 'Nauta',
    community: 'San Joaquín de Omaguas',
    budgetSol: 3100000,
    progressPercent: 62,
    status: 'En ejecución',
    beneficiaryFamilies: 510,
    yachachiqLead: 'Biól. Romer Pinedo Dávila',
    nucleoEjecutorName: 'NE Ribereños del Marañón',
    startDate: '2025-01-20',
    endDate: '2027-01-19',
    summary: 'Cultivo agroecológico de camu camu, yuca y plátano; piscigranjas familiares con alevines de gamitana y paiche; y formalización de microempresas artesanales.',
    components: [
      'Piscigranjas comunitarias de gamitana',
      'Módulos de secado solar para frutas amazónicas',
      'Acompañamiento en educación financiera y DNI electrónico',
      'Cría de gallinas criollas mejoradas'
    ]
  },
  {
    id: 'proj-05',
    image: `${RUTA}obras/proj-05.webp`,
    imageAlt: 'Imagen referencial generada con IA: costureras en un taller textil de Lima confeccionando prendas de tela verde oliva',
    imageReferential: true,
    code: 'CUI-239410',
    name: 'Adquisición de Bienes Manufacturados para la Policía Nacional del Perú',
    program: 'compras_myperu',
    department: 'Lima',
    province: 'Lima',
    district: 'Ate',
    community: 'Parque Industrial de Calzado El Porvenir / Gamarra',
    budgetSol: 8400000,
    progressPercent: 88,
    status: 'En ejecución',
    beneficiaryFamilies: 1350,
    yachachiqLead: 'Lic. Gladys Torres Morales',
    nucleoEjecutorName: 'NE Compras MYPE Calzado y Confección',
    startDate: '2025-02-01',
    endDate: '2026-12-15',
    summary: 'Convocatoria y compra directa a más de 120 micro y pequeñas empresas de confecciones y calzado de cuero, garantizando empleo productivo y dinamización de la economía interna.',
    components: [
      'Control de calidad textil según NTP 231.001',
      'Entrega de 180,000 prendas y calzados reglamentarios',
      'Capacitación técnica en gestión empresarial y costos'
    ]
  },
  {
    id: 'proj-06',
    image: `${RUTA}obras/proj-06.webp`,
    imageAlt: 'Imagen referencial generada con IA: reservorio de geomembrana con pastos cultivados, ganado y agricultores en Cajamarca',
    imageReferential: true,
    code: 'CUI-248760',
    name: 'Fortalecimiento de la Seguridad Alimentaria y Riego en Chota',
    program: 'haku_winay',
    department: 'Cajamarca',
    province: 'Chota',
    district: 'Lajas',
    community: 'Churucancha',
    budgetSol: 2150000,
    progressPercent: 45,
    status: 'En ejecución',
    beneficiaryFamilies: 380,
    yachachiqLead: 'Ing. Dante Becerra Rojas',
    nucleoEjecutorName: 'NE Chota Verde',
    startDate: '2025-08-01',
    endDate: '2027-07-31',
    summary: 'Instalación de reservorios familiares con geomembrana, pastos cultivados (alfalfa y rye grass), ganado vacuno lechero y producción de derivados lácteos.',
    components: [
      'Reservorios comunales con geomembrana de 200m3',
      'Mejoramiento de pastizales y ensilaje para época de estiaje',
      'Plantas piloto comunales de queso andino pasteurizado'
    ]
  },
  {
    id: 'proj-07',
    image: `${RUTA}obras/proj-07.webp`,
    imageAlt: 'Imagen referencial generada con IA: pobladores junto a un tanque de agua potable con grifo comunal en un pueblo de Ayacucho',
    imageBefore: `${RUTA}obras/proj-07-antes.webp`,
    imageReferential: true,
    code: 'CUI-244118',
    name: 'Sistemas de Agua Potable y Cloración en Vilcashuamán',
    program: 'agua_mas',
    department: 'Ayacucho',
    province: 'Vilcashuamán',
    district: 'Vischongo',
    community: 'Qarampa',
    budgetSol: 620000,
    progressPercent: 100,
    status: 'Concluido y liquidado',
    beneficiaryFamilies: 195,
    yachachiqLead: 'Ing. Maritza Cárdenas Palomino',
    nucleoEjecutorName: 'NE Yaku Kawsay Vischongo',
    startDate: '2024-03-01',
    endDate: '2025-05-30',
    summary: 'Rehabilitación integral de la línea de captación, clorador por difusión continua, y medidores comunitarios de turbidez y pH para consumo humano seguro.',
    components: [
      'Cámara de captación en roca viva',
      'Caseta de cloración automática',
      'Monitoreo semanal de cloro residual (0.5 mg/L)',
      'Escuelas con piletas de lavado de manos contra bacterias'
    ]
  }
];

export const MOCK_BENEFICIARIES: BeneficiaryRecord[] = [
  {
    dni: '45812903',
    fullName: 'Quispe Huamán, Bartolomé',
    department: 'Cusco',
    community: 'Ccollana - Ccatcca',
    program: 'haku_winay',
    nucleoEjecutorCode: 'NE-CUS-2025-042',
    status: 'Activo - En Asistencia Técnica',
    technicalPackage: 'Biohuerto familiar + 20 cuyes reproductor línea Perú + Riego por aspersión',
    registeredDate: '2025-04-12',
    lastInspectionDate: '2026-09-18',
    savingsAccountStatus: 'Aperturada (Banco de la Nación)'
  },
  {
    dni: '70124891',
    fullName: 'Condori Mamani, Rosa Elena',
    department: 'Puno',
    community: 'Cangalli Centro - Juli',
    program: 'agua_mas',
    nucleoEjecutorCode: 'NE-PUN-2025-018',
    status: 'Activo - En Asistencia Técnica',
    technicalPackage: 'Conexión domiciliaria con medidor de cloro + Capacitación sanitaria JASS',
    registeredDate: '2025-06-15',
    lastInspectionDate: '2026-10-05',
    savingsAccountStatus: 'Aperturada (Banco de la Nación)'
  },
  {
    dni: '41209384',
    fullName: 'Alanya Mendoza, Toribio',
    department: 'Huancavelica',
    community: 'Pucapampa - Yauli',
    program: 'mi_abrigo',
    nucleoEjecutorCode: 'NE-HVC-2024-009',
    status: 'Graduado',
    technicalPackage: 'Vivienda térmica Muro Trombe concluida + Cocina certificada SENCICO',
    registeredDate: '2024-05-20',
    lastInspectionDate: '2025-08-15',
    savingsAccountStatus: 'Aperturada (Banco de la Nación)'
  },
  {
    dni: '48901235',
    fullName: 'Yahuarcani Chota, Wilson',
    department: 'Loreto',
    community: 'San Joaquín - Nauta',
    program: 'haku_winay',
    nucleoEjecutorCode: 'NE-LOR-2025-088',
    status: 'Activo - En Asistencia Técnica',
    technicalPackage: 'Módulo piscícola de gamitana (500 alevines) + Secador solar de camu camu',
    registeredDate: '2025-02-10',
    lastInspectionDate: '2026-08-22',
    savingsAccountStatus: 'Aperturada (Banco de la Nación)'
  },
  {
    dni: '23984102',
    fullName: 'Cárdenas Palomino, Saturnina',
    department: 'Ayacucho',
    community: 'Qarampa - Vischongo',
    program: 'agua_mas',
    nucleoEjecutorCode: 'NE-AYA-2024-031',
    status: 'Graduado',
    technicalPackage: 'Servicio de agua clorada continua 24/7 + Huerto de consumo seguro',
    registeredDate: '2024-03-15',
    lastInspectionDate: '2025-05-28',
    savingsAccountStatus: 'Aperturada (Banco de la Nación)'
  },
  {
    dni: '47589214',
    fullName: 'Rojas Díaz, Segundo Marcelino',
    department: 'Cajamarca',
    community: 'Churucancha - Chota',
    program: 'haku_winay',
    nucleoEjecutorCode: 'NE-CAJ-2025-015',
    status: 'Activo - En Asistencia Técnica',
    technicalPackage: 'Reservorio familiar con geomembrana + Parcela de alfalfa tecnificada',
    registeredDate: '2025-08-14',
    lastInspectionDate: '2026-09-30',
    savingsAccountStatus: 'En trámite'
  }
];

export const MOCK_NUCLEOS: NucleoEjecutorDetail[] = [
  {
    code: 'NE-CUS-2025-042',
    name: 'Núcleo Ejecutor Central Ccatcca Productivo II',
    president: 'Melchor Ccori Yucra',
    treasurer: 'Vilma Ttito Huamán',
    fiscal: 'Donato Paucar Quispe',
    secretary: 'Lucía Champi Gómez',
    assignedBudgetSol: 2400000,
    executedBudgetSol: 1872000,
    renditionStatus: 'Al día',
    department: 'Cusco',
    district: 'Ccatcca'
  },
  {
    code: 'NE-PUN-2025-018',
    name: 'Núcleo Ejecutor Comunal Cangalli Agua Limpia',
    president: 'Eusebio Choquehuanca Pari',
    treasurer: 'Gladys Coaquira Mamani',
    fiscal: 'Pedro Calisaya Apaza',
    secretary: 'Néstor Quispe Vilca',
    assignedBudgetSol: 480000,
    executedBudgetSol: 456000,
    renditionStatus: 'Al día',
    department: 'Puno',
    district: 'Juli'
  },
  {
    code: 'NE-HVC-2024-009',
    name: 'Núcleo Ejecutor Comunal Abrigo Andino Yauli',
    president: 'Fortunato Raymundo Curasma',
    treasurer: 'Elena Soto Huamán',
    fiscal: 'Máximo Cárdenas Boza',
    secretary: 'Cipriano Taipe Ramos',
    assignedBudgetSol: 1850000,
    executedBudgetSol: 1850000,
    renditionStatus: 'Al día',
    department: 'Huancavelica',
    district: 'Yauli'
  },
  {
    code: 'NE-LOR-2025-088',
    name: 'Núcleo Ejecutor Comunal San Joaquín Productivo',
    president: 'Segundo Tuanama Pinedo',
    treasurer: 'Marleni Ruiz Vela',
    fiscal: 'Julio Pezo Arirama',
    secretary: 'Dora Sangama Tuesta',
    assignedBudgetSol: 1200000,
    executedBudgetSol: 540000,
    renditionStatus: 'En revisión',
    department: 'Loreto',
    district: 'Nauta'
  },
  {
    code: 'NE-AYA-2024-031',
    name: 'Núcleo Ejecutor Comunal Qarampa Verde',
    president: 'Teodoro Huamaní Quispe',
    treasurer: 'Benita Quispe Ccallo',
    fiscal: 'Alejandro Ccente Vargas',
    secretary: 'Nicolasa Yupanqui Soto',
    assignedBudgetSol: 980000,
    executedBudgetSol: 980000,
    renditionStatus: 'Al día',
    department: 'Ayacucho',
    district: 'Vischongo'
  },
  {
    code: 'NE-CAJ-2025-015',
    name: 'Núcleo Ejecutor Comunal Churucancha',
    president: 'Hermógenes Díaz Tantalean',
    treasurer: 'Rosario Vásquez Mego',
    fiscal: 'Absalón Fernández Chávez',
    secretary: 'Olinda Bustamante Cieza',
    assignedBudgetSol: 750000,
    executedBudgetSol: 310000,
    renditionStatus: 'Observado',
    department: 'Cajamarca',
    district: 'Chota'
  }
];

export const ISO_QUALITY_METRICS: ISOQualityMetric[] = [
  {
    characteristic: 'Adecuación Funcional (Functional Suitability)',
    description: 'Capacidad de proveer funciones que cumplen las especificaciones de FONCODES y MIDIS para beneficiarios, comunidades y supervisores.',
    weight: 20,
    score: 98,
    status: 'Excelente',
    criteria: [
      'Completitud de funciones de consulta ciudadana y padrón de beneficiarios',
      'Corrección en cálculos de asignación presupuestal y rendición de cuentas',
      'Pertinencia del geolocalizador con filtros departamentales y provinciales'
    ]
  },
  {
    characteristic: 'Eficiencia de Desempeño (Performance Efficiency)',
    description: 'Comportamiento temporal y utilización de recursos bajo diversas condiciones de carga y redes rurales de baja conectividad.',
    weight: 15,
    score: 96,
    status: 'Excelente',
    criteria: [
      'Tiempo de respuesta en búsqueda de DNI < 180 ms',
      'Carga ultraligera de activos y bundle optimizado para 3G/4G rural',
      'Rendimiento sostenido de 1,500 req/min en simulador de consultas masivas'
    ]
  },
  {
    characteristic: 'Usabilidad y Accesibilidad (Usability & WCAG 2.1)',
    description: 'Facilidad de uso para comunidades campesinas, personas de la tercera edad y auditores gubernamentales.',
    weight: 20,
    score: 97,
    status: 'Excelente',
    criteria: [
      'Cumplimiento de contraste WCAG AA/AAA (ratio > 4.5:1 en textos)',
      'Escalador de tipografía (A- / A+) para adultos mayores sin pérdida de maquetación',
      'Modo de alto contraste para visibilidad en exteriores a pleno sol andino',
      'Soporte completo de navegación por teclado y etiquetas semánticas ARIA'
    ]
  },
  {
    characteristic: 'Fiabilidad y Tolerancia a Fallos (Reliability)',
    description: 'Capacidad de mantener un nivel especificado de prestaciones y recuperarse ante cortes de red o caídas de servidor.',
    weight: 15,
    score: 94,
    status: 'Excelente',
    criteria: [
      'Modo sin conexión resiliente con caché local en IndexedDB / LocalStorage',
      'Manejo elegante de errores sin pantallas blancas ni caídas fatales',
      'Integridad transaccional en la generación de tickets de Mesa de Partes'
    ]
  },
  {
    characteristic: 'Seguridad e Integridad (Security & Privacy)',
    description: 'Protección de datos personales de familias vulnerables y prevención de vulnerabilidades web (OWASP Top 10).',
    weight: 15,
    score: 95,
    status: 'Excelente',
    criteria: [
      'Sanitización estricta de inputs contra ataques Cross-Site Scripting (XSS)',
      'Validación de formato DNI (8 dígitos) con algoritmo de verificación',
      'Canal de denuncias anónimas con protección de identidad y hash criptográfico',
      'Cumplimiento de la Ley N° 29733 (Protección de Datos Personales en Perú)'
    ]
  },
  {
    characteristic: 'Mantenibilidad y Calidad de Código (Maintainability)',
    description: 'Modularidad, testeabilidad y cumplimiento de estándares limpios en TypeScript y React.',
    weight: 15,
    score: 96,
    status: 'Excelente',
    criteria: [
      'Arquitectura desacoplada en componentes reutilizables sin dead clicks',
      'Tipado estricto con TypeScript para evitar errores de tipo en tiempo de ejecución',
      'Suite de pruebas unitarias y de integración autoejecutable en el cliente'
    ]
  }
];

export const INITIAL_TRAMITES = [
  {
    ticketCode: 'FONCODES-2026-T-10492',
    dniRuc: '45812903',
    applicantName: 'Comunidad Campesina de Ccollana',
    email: 'ccollana.comunidad@gmail.com',
    phone: '984512301',
    subjectType: 'Solicitud de Intervención' as const,
    description: 'Solicitud de ampliación del proyecto Haku Wiñay para 80 familias del sector Ausangate Alta con módulo de alpacas y fitotoldos.',
    createdAt: '2026-10-18 09:30',
    status: 'En Calificación' as const
  },
  {
    ticketCode: 'FONCODES-2026-T-10385',
    dniRuc: '20491029381',
    applicantName: 'Núcleo Ejecutor Comunal Cangalli',
    email: 'ne.cangalli.juli@gmail.com',
    phone: '951234890',
    subjectType: 'Rendición de Cuentas' as const,
    description: 'Presentación del informe mensual de gastos N° 06 y balance de caja de la obra de cloración de agua potable.',
    createdAt: '2026-10-12 14:15',
    status: 'Derivado a Unidad Territorial' as const
  }
];
