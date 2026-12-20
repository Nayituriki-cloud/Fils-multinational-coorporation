import type { LanguageCode } from '../types/corporate.ts';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
  { code: 'rw', nativeName: 'Kinyarwanda', englishName: 'Kinyarwanda', dir: 'ltr' },
  { code: 'sw', nativeName: 'Kiswahili', englishName: 'Swahili', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr' },
];

export interface Dictionary {
  navOverview: string;
  navDivisions: string;
  navProjects: string;
  navGlobal: string;
  navPartners: string;
  ctaExecutivePortal: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryBtn: string;
  heroSecondaryBtn: string;
  aboutHeading: string;
  aboutBody: string;
  divisionsHeading: string;
  divisionsSubheading: string;
  projectsHeading: string;
  globalHeading: string;
  portalHeading: string;
  portalSubheading: string;
  careersHeading: string;
  newsHeading: string;
  footerNotice: string;
  kpiDivisions: string;
  kpiProjects: string;
  kpiCapital: string;
  kpiRegions: string;
}

export const TRANSLATIONS: Record<LanguageCode, Dictionary> = {
  en: {
    navOverview: 'Overview',
    navDivisions: 'Divisions',
    navProjects: 'Projects',
    navGlobal: 'Global Ops',
    navPartners: 'Partnerships',
    ctaExecutivePortal: 'Executive Portal',
    heroEyebrow: 'Kigali, Rwanda · Holding Corporation Blueprint',
    heroTitle: 'Building Businesses. Connecting Nations. Creating the Future.',
    heroSubtitle:
      'FILS MULTINATIONAL CORPORATION operates as a disciplined holding company unifying technology, infrastructure, energy, healthcare, logistics, trade, finance, agriculture, and education across international corridors.',
    heroPrimaryBtn: 'Open Executive Portal',
    heroSecondaryBtn: 'Partner & RFQ Inquiry',
    aboutHeading: 'Holding Structure & Statutory Governance',
    aboutBody:
      'Anchored in the Republic of Rwanda with international expansion corridors, FILS CORP establishes separate, legally registered subsidiaries for each operating division—enforcing statutory licensing, multi-currency IFRS accounting, and auditable governance before commercial launch.',
    divisionsHeading: 'Nine Specialized Business Divisions',
    divisionsSubheading:
      'Each division operates under an independent subsidiary charter with explicit regulatory clearance gates.',
    projectsHeading: 'Strategic Projects & Capital Deployment',
    globalHeading: 'International Expansion & Regulatory Readiness',
    portalHeading: 'International Business & Investor Portal',
    portalSubheading:
      'Submit investor registrations, partnership proposals, supplier accreditations, or requests for quotation directly to our Kigali governance desk.',
    careersHeading: 'Careers & Leadership Recruitment',
    newsHeading: 'Corporate Governance Bulletins',
    footerNotice:
      'All subsidiaries, regulated financial services, and international offices operate strictly subject to jurisdictional corporate registration and statutory licensing.',
    kpiDivisions: 'Operating Divisions',
    kpiProjects: 'Tracked Projects',
    kpiCapital: 'Capital & Revenue (USD)',
    kpiRegions: 'Global Corridors',
  },
  fr: {
    navOverview: 'Aperçu',
    navDivisions: 'Divisions',
    navProjects: 'Projets',
    navGlobal: 'Opérations',
    navPartners: 'Partenariats',
    ctaExecutivePortal: 'Portail Exécutif',
    heroEyebrow: 'Kigali, Rwanda · Architecture Holding Internationale',
    heroTitle: 'Bâtir des Entreprises. Connecter les Nations. Créer l’Avenir.',
    heroSubtitle:
      'FILS MULTINATIONAL CORPORATION opère comme une société holding structurée unifiant technologie, infrastructures, énergie, santé, logistique, commerce, finance, agriculture et éducation.',
    heroPrimaryBtn: 'Ouvrir le Portail Exécutif',
    heroSecondaryBtn: 'Demande de Partenariat / RFQ',
    aboutHeading: 'Structure Holding & Gouvernance Statutaire',
    aboutBody:
      'Ancrée en République du Rwanda avec des corridors d’expansion internationale, FILS CORP constitue des filiales juridiquement distinctes pour chaque division opérationnelle, sous réserve d’agréments réglementaires.',
    divisionsHeading: 'Neuf Divisions Opérationnelles Spécialisées',
    divisionsSubheading:
      'Chaque division suit une charte de filiale indépendante avec des jalons stricts de conformité.',
    projectsHeading: 'Projets Stratégiques & Déploiement du Capital',
    globalHeading: 'Expansion Internationale & Conformité Réglementaire',
    portalHeading: 'Portail International Affaires & Investisseurs',
    portalSubheading:
      'Soumettez vos inscriptions d’investisseurs, propositions de partenariat, dossiers fournisseurs ou appels d’offres.',
    careersHeading: 'Carrières & Recrutement de Direction',
    newsHeading: 'Bulletins de Gouvernance',
    footerNotice:
      'Toutes les filiales et activités financières réglementées opèrent strictement sous réserve d’immatriculation et de licence légale.',
    kpiDivisions: 'Divisions Opérationnelles',
    kpiProjects: 'Projets Suivis',
    kpiCapital: 'Capital & Revenus (USD)',
    kpiRegions: 'Corridors Mondiaux',
  },
  rw: {
    navOverview: 'Incamake',
    navDivisions: 'Ibigo',
    navProjects: 'Imishinga',
    navGlobal: 'Isi Yose',
    navPartners: 'Ubufatanye',
    ctaExecutivePortal: 'Ibiro by’Ubuyobozi',
    heroEyebrow: 'Kigali, Rwanda · Ikigo Gikuru Mpuzamahanga',
    heroTitle: 'Kubaka Ibigo. Guhuza Amahanga. Kurema Ejo Hazaza.',
    heroSubtitle:
      'FILS MULTINATIONAL CORPORATION ikora nk’ikigo gikuru gihuza ikoranabuhanga, ubwubatsi, ingufu, ubuzima, ubwikorezi, ubucuruzi, imari, ubuhinzi n’uburezi ku rwego mpuzamahanga.',
    heroPrimaryBtn: 'Injira mu Biro by’Ubuyobozi',
    heroSecondaryBtn: 'Gusaba Ubufatanye / RFQ',
    aboutHeading: 'Imiterere y’Ikigo & Imiyoborere Myiza',
    aboutBody:
      'Ifite icyicaro i Kigali mu Rwanda, FILS CORP ishyiraho ibigo bishamikiyeho byandikishijwe mu buryo bwemewe n’amategeko kuri buri rwego rw’ibikorwa mbere yo gutangira ubucuruzi.',
    divisionsHeading: 'Ibigo Bicyenda Byihariye',
    divisionsSubheading:
      'Buri kigo kigira ubuzimagatozi bwacyo kandi kikabanza guhabwa impushya z’amategeko.',
    projectsHeading: 'Imishinga y’Ingenzi & Imicungire y’Imari',
    globalHeading: 'Kwaguka ku Isi & Iyubahirizwa ry’Amategeko',
    portalHeading: 'Irembo ry’Ubucuruzi Mpuzamahanga n’Abashoramari',
    portalSubheading:
      'Ohereza ubusabe bw’ishoramari, imishinga y’ubufatanye, kwiyandikisha kw’abagemuzi cyangwa ibiciro by’amasoko.',
    careersHeading: 'Akazi & Gushaka Abakozi',
    newsHeading: 'Amakuru y’Ikigo',
    footerNotice:
      'Ibigo bishamikiyeho byose n’ibikorwa by’imari bikora gusa nyuma yo guhabwa ibyangombwa n’impushya byemewe n’amategeko.',
    kpiDivisions: 'Ibigo Byihariye',
    kpiProjects: 'Imishinga Ikorerwa',
    kpiCapital: 'Imari Shingiro (USD)',
    kpiRegions: 'Uturere ku Isi',
  },
  sw: {
    navOverview: 'Muhtasari',
    navDivisions: 'Idara',
    navProjects: 'Miradi',
    navGlobal: 'Kimataifa',
    navPartners: 'Ushirikiano',
    ctaExecutivePortal: 'Lango la Uongozi',
    heroEyebrow: 'Kigali, Rwanda · Muundo wa Kampuni Mama',
    heroTitle: 'Kujenga Biashara. Kuunganisha Mataifa. Kuunda Mustakabali.',
    heroSubtitle:
      'FILS MULTINATIONAL CORPORATION inaunganisha teknolojia, ujenzi, nishati, afya, usafirishaji, biashara, fedha, kilimo na elimu katika kanda za kimataifa.',
    heroPrimaryBtn: 'Fungua Lango la Uongozi',
    heroSecondaryBtn: 'Ombi la Ushirikiano / RFQ',
    aboutHeading: 'Muundo wa Kampuni Mama na Utawala Bora',
    aboutBody:
      'Ikiwa na makao yake makuu Kigali, Rwanda, FILS CORP inaanzisha kampuni tanzu zilizosajiliwa kisheria kwa kila idara kwa kufuata vibali vyote vya udhibiti.',
    divisionsHeading: 'Idara Tisa Maalum za Biashara',
    divisionsSubheading:
      'Kila idara inaongozwa na katiba huru ya kampuni tanzu na ukaguzi wa kisheria.',
    projectsHeading: 'Miradi ya Kimkakati na Uwekezaji',
    globalHeading: 'Upanuzi wa Kimataifa na Udhibiti wa Kisheria',
    portalHeading: 'Lango la Biashara ya Kimataifa na Wawekezaji',
    portalSubheading:
      'Wasilisha usajili wa wawekezaji, mapendekezo ya ushirikiano, wasambazaji au maombi ya nukuu za bei.',
    careersHeading: 'Ajira na Uongozi',
    newsHeading: 'Taarifa za Utawala',
    footerNotice:
      'Kampuni zote tanzu na huduma za kifedha zinafanya kazi kwa mujibu wa usajili wa kisheria na leseni husika.',
    kpiDivisions: 'Idara za Biashara',
    kpiProjects: 'Miradi Iliyofuatiliwa',
    kpiCapital: 'Mtaji na Mapato (USD)',
    kpiRegions: 'Kanda za Kimataifa',
  },
  zh: {
    navOverview: '概览',
    navDivisions: '业务部门',
    navProjects: '项目',
    navGlobal: '全球运营',
    navPartners: '合作伙伴',
    ctaExecutivePortal: '高管门户',
    heroEyebrow: '卢旺达基加利 · 跨国控股集团架构',
    heroTitle: '筑造企业 · 联通国界 · 共创未来',
    heroSubtitle:
      'FILS MULTINATIONAL CORPORATION 以严谨的控股集团架构统筹科技、建设、能源、医疗、物流、贸易、金融、农业及教育九大国际业务板块。',
    heroPrimaryBtn: '进入高管门户',
    heroSecondaryBtn: '合作与询价提交',
    aboutHeading: '控股架构与法定治理体系',
    aboutBody:
      'FILS CORP 以卢旺达基加利为核心总部，为各业务板块设立独立合法注册的子公司，在商业运营前严格履行牌照审批、多币种财务核算及合规审计。',
    divisionsHeading: '九大专业化业务板块',
    divisionsSubheading: '每个板块均设有独立子公司治理章程与监管审批节点。',
    projectsHeading: '战略项目与资本配置',
    globalHeading: '全球拓展与区域合规进展',
    portalHeading: '国际商务与投资者门户',
    portalSubheading: '向基加利集团治理中心提交投资意向、合作伙伴提案、供应商资质或报价请求。',
    careersHeading: '人才招聘与管理层招募',
    newsHeading: '集团治理公告',
    footerNotice: '所有子公司、受监管金融服务及海外机构均严格依法取得注册登记与法定许可后方可开展业务。',
    kpiDivisions: '业务板块',
    kpiProjects: '在册项目',
    kpiCapital: '资本与营收 (USD)',
    kpiRegions: '全球区域',
  },
  ar: {
    navOverview: 'نظرة عامة',
    navDivisions: 'الأقسام',
    navProjects: 'المشاريع',
    navGlobal: 'العمليات العالمية',
    navPartners: 'الشراكات',
    ctaExecutivePortal: 'بوابة الإدارة التنفيذية',
    heroEyebrow: 'كيغالي، رواندا · هيكل الشركة القابضة متعددة الجنسيات',
    heroTitle: 'نبني الأعمال. نربط الأمم. نصنع المستقبل.',
    heroSubtitle:
      'تعمل شركة FILS MULTINATIONAL CORPORATION كشركة قابضة منضبطة توحد التكنولوجيا والبنية التحتية والطاقة والرعاية الصحية واللوجستيات والتجارة والمالية والزراعة والتعليم عبر الممرات الدولية.',
    heroPrimaryBtn: 'فتح بوابة الإدارة التنفيذية',
    heroSecondaryBtn: 'طلب شراكة أو عرض سعر',
    aboutHeading: 'هيكل الشركة القابضة والحوكمة القانونية',
    aboutBody:
      'تتخذ FILS CORP من جمهورية رواندا مقراً رئيسياً لها، وتؤسس شركات تابعة مسجلة قانونياً لكل قطاع تشغيلي مع الالتزام الكامل بالتراخيص التنظيمية والمعايير المالية الدولية.',
    divisionsHeading: 'تسعة قطاعات أعمال متخصصة',
    divisionsSubheading: 'يعمل كل قطاع بموجب ميثاق شركة تابعة مستقل وبوابات امتثال وتراخيص واضحة.',
    projectsHeading: 'المشاريع الاستراتيجية وتوظيف رأس المال',
    globalHeading: 'التوسع الدولي والجاهزية التنظيمية',
    portalHeading: 'بوابة الأعمال الدولية والمستثمرين',
    portalSubheading: 'قدّم طلبات تسجيل المستثمرين ومقترحات الشراكة واعتماد الموردين وطلبات عروض الأسعار.',
    careersHeading: 'الوظائف واستقطاب القيادات',
    newsHeading: 'نشرات الحوكمة المؤسسية',
    footerNotice: 'تعمل جميع الشركات التابعة والخدمات المالية المنظمة حصرياً وفقاً للتسجيل القانوني والتراخيص الرسمية.',
    kpiDivisions: 'القطاعات التشغيلية',
    kpiProjects: 'المشاريع المسجلة',
    kpiCapital: 'رأس المال والإيرادات (USD)',
    kpiRegions: 'المناطق العالمية',
  },
  es: {
    navOverview: 'Resumen',
    navDivisions: 'Divisiones',
    navProjects: 'Proyectos',
    navGlobal: 'Operaciones',
    navPartners: 'Alianzas',
    ctaExecutivePortal: 'Portal Ejecutivo',
    heroEyebrow: 'Kigali, Ruanda · Estructura Holding Multinacional',
    heroTitle: 'Construyendo Empresas. Conectando Naciones. Creando el Futuro.',
    heroSubtitle:
      'FILS MULTINATIONAL CORPORATION opera como un grupo holding que integra tecnología, infraestructura, energía, salud, logística, comercio, finanzas, agricultura y educación.',
    heroPrimaryBtn: 'Abrir Portal Ejecutivo',
    heroSecondaryBtn: 'Solicitud de Alianza / RFQ',
    aboutHeading: 'Estructura Holding y Gobernanza Estatutaria',
    aboutBody:
      'Con sede proyectada en la República de Ruanda, FILS CORP constituye filiales legalmente independientes para cada división, cumpliendo licencias regulatorias y auditoría multidivisa.',
    divisionsHeading: 'Nueve Divisiones Empresariales Especializadas',
    divisionsSubheading: 'Cada división opera bajo estatutos societarios propios y control regulatorio.',
    projectsHeading: 'Proyectos Estratégicos y Capital',
    globalHeading: 'Expansión Internacional y Cumplimiento',
    portalHeading: 'Portal Internacional de Negocios e Inversión',
    portalSubheading:
      'Envíe registros de inversores, propuestas de alianza, acreditación de proveedores o solicitudes de cotización.',
    careersHeading: 'Carreras y Talento Ejecutivo',
    newsHeading: 'Boletines Corporativos',
    footerNotice:
      'Todas las filiales y servicios financieros regulados operan estrictamente sujetos a registro mercantil y licencia oficial.',
    kpiDivisions: 'Divisiones Activas',
    kpiProjects: 'Proyectos Registrados',
    kpiCapital: 'Capital e Ingresos (USD)',
    kpiRegions: 'Corredores Globales',
  },
  pt: {
    navOverview: 'Visão Geral',
    navDivisions: 'Divisões',
    navProjects: 'Projetos',
    navGlobal: 'Operações',
    navPartners: 'Parcerias',
    ctaExecutivePortal: 'Portal Executivo',
    heroEyebrow: 'Kigali, Ruanda · Arquitetura Holding Multinacional',
    heroTitle: 'Construindo Negócios. Conectando Nações. Criando o Futuro.',
    heroSubtitle:
      'A FILS MULTINATIONAL CORPORATION atua como uma holding estruturada integrando tecnologia, infraestrutura, energia, saúde, logística, comércio, finanças, agricultura e educação.',
    heroPrimaryBtn: 'Abrir Portal Executivo',
    heroSecondaryBtn: 'Solicitação de Parceria / RFQ',
    aboutHeading: 'Estrutura Holding e Governança Estatutária',
    aboutBody:
      'Sediada na República de Ruanda com corredores de expansão internacional, a FILS CORP estabelece subsidiárias juridicamente independentes para cada divisão com licenciamento regulatório.',
    divisionsHeading: 'Nove Divisões de Negócios Especializadas',
    divisionsSubheading: 'Cada divisão segue um estatuto societário independente e requisitos legais.',
    projectsHeading: 'Projetos Estratégicos e Capital',
    globalHeading: 'Expansão Internacional e Conformidade',
    portalHeading: 'Portal Internacional de Negócios e Investidores',
    portalSubheading:
      'Submeta registros de investidores, propostas de parceria, credenciamento de fornecedores ou cotações (RFQ).',
    careersHeading: 'Carreiras e Recrutamento Executivo',
    newsHeading: 'Boletins de Governança',
    footerNotice:
      'Todas as subsidiárias e serviços financeiros regulados operam estritamente mediante registro societário e licenciamento oficial.',
    kpiDivisions: 'Divisões Operacionais',
    kpiProjects: 'Projetos Registrados',
    kpiCapital: 'Capital e Receitas (USD)',
    kpiRegions: 'Corredores Globais',
  },
};
