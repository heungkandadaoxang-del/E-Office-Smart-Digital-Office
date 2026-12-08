import {
  Department,
  DocCategoryItem,
  User,
  EDocument,
  WorkflowTemplate,
  SavedSignature,
  NotificationItem,
  AuditLogEntry,
  RbacMatrix,
  SystemSettings,
  DocumentStatus,
  DocumentType,
  Priority,
  LocalizedText,
  OrganizationEntry,
  LetterTemplate,
  DelegationRule,
  SavedSearchView,
  AccessRequest,
  ConfidentialityLevel,
  ReceivingChannel,
  DeliveryMethod,
  InternalSubtype,
  RetentionYears,
} from '../types';

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: 'dept-admin',
    code: 'ADM',
    name: {
      lo: 'ຫ້ອງການບໍລິຫານທົ່ວໄປ',
      en: 'General Administration',
    },
  },
  {
    id: 'dept-fin',
    code: 'FIN',
    name: {
      lo: 'ກົມການເງິນ ແລະ ແຜນການ',
      en: 'Finance & Planning',
    },
  },
  {
    id: 'dept-legal',
    code: 'LEG',
    name: {
      lo: 'ກົມກົດໝາຍ ແລະ ລະບຽບການ',
      en: 'Legal & Compliance',
    },
  },
  {
    id: 'dept-tech',
    code: 'DIG',
    name: {
      lo: 'ກົມເຕັກໂນໂລຊີດິຈິຕອນ',
      en: 'Digital Technology',
    },
  },
  {
    id: 'dept-hr',
    code: 'HRT',
    name: {
      lo: 'ກົມຈັດຕັ້ງ ແລະ ພະນັກງານ',
      en: 'HR & Capacity Building',
    },
  },
];

export const INITIAL_DOC_CATEGORIES: DocCategoryItem[] = [
  { id: 'cat-1', name: { lo: 'ແຈ້ງການດ່ວນ', en: 'Urgent Directive' } },
  { id: 'cat-2', name: { lo: 'ໜັງສືທາງການ', en: 'Official Letter' } },
  { id: 'cat-3', name: { lo: 'ໃບອະນຸຍາດ', en: 'Permit & License' } },
  { id: 'cat-4', name: { lo: 'ງົບປະມານ ແລະ ຈັດຊື້', en: 'Budget & Procurement' } },
  { id: 'cat-5', name: { lo: 'ບົດບັນທຶກພາຍໃນ', en: 'General Memo' } },
];

export const EXTERNAL_ORGS: LocalizedText[] = [
  { lo: 'ກະຊວງການເງິນ', en: 'Ministry of Finance' },
  { lo: 'ກະຊວງເຕັກໂນໂລຊີ ແລະ ການສື່ສານ', en: 'Ministry of Technology & Communications' },
  { lo: 'ຫ້ອງວ່າການສຳນັກງານນາຍົກລັດຖະມົນຕີ', en: 'Prime Minister’s Office' },
  { lo: 'ຫ້ອງການປົກຄອງນະຄອນຫຼວງວຽງຈັນ', en: 'Vientiane Capital Administration' },
  { lo: 'ສະຖາບັນກວດສອບມາດຕະຖານ ISO', en: 'ISO Accreditation Board' },
  { lo: 'ສູນຂໍ້ມູນຂ່າວສານແຫ່ງຊາດ', en: 'National Data Center' },
];

export const INITIAL_ORGANIZATIONS: OrganizationEntry[] = [
  {
    id: 'org-1',
    code: 'MOF',
    name: { lo: 'ກະຊວງການເງິນ', en: 'Ministry of Finance' },
    contactPerson: 'Sengdavanh Phouthavong',
    email: 'registry@mof.gov.la',
    phone: '+856 21 212 401',
    address: '23 Singha Road, Vientiane Capital',
  },
  {
    id: 'org-2',
    code: 'MTC',
    name: { lo: 'ກະຊວງເຕັກໂນໂລຊີ ແລະ ການສື່ສານ', en: 'Ministry of Technology & Communications' },
    contactPerson: 'Vilayphone Keobounpha',
    email: 'office@mtc.gov.la',
    phone: '+856 21 218 810',
    address: 'Lanexang Avenue, Vientiane Capital',
  },
  {
    id: 'org-3',
    code: 'PMO',
    name: { lo: 'ຫ້ອງວ່າການສຳນັກງານນາຍົກລັດຖະມົນຕີ', en: 'Prime Minister’s Office' },
    contactPerson: 'Khamla Vongsa',
    email: 'secretariat@pmo.gov.la',
    phone: '+856 21 213 650',
    address: 'Lanexang Avenue, Chanthabouly, Vientiane',
  },
  {
    id: 'org-4',
    code: 'VCA',
    name: { lo: 'ຫ້ອງການປົກຄອງນະຄອນຫຼວງວຽງຈັນ', en: 'Vientiane Capital Administration' },
    contactPerson: 'Bounthavy Insixiengmay',
    email: 'admin@vientiane.gov.la',
    phone: '+856 21 212 092',
    address: 'Setthathirath Road, Vientiane Capital',
  },
  {
    id: 'org-5',
    code: 'ISO',
    name: { lo: 'ສະຖາບັນກວດສອບມາດຕະຖານ ISO', en: 'ISO Accreditation Board' },
    contactPerson: 'Dr. Elena Rostova',
    email: 'audits@iso-board.org',
    phone: '+856 21 264 118',
    address: 'Kaysone Phomvihane Ave, Vientiane',
  },
  {
    id: 'org-6',
    code: 'NDC',
    name: { lo: 'ສູນຂໍ້ມູນຂ່າວສານແຫ່ງຊາດ', en: 'National Data Center' },
    contactPerson: 'Thongchanh Phomvihan',
    email: 'noc@ndc.gov.la',
    phone: '+856 21 250 900',
    address: 'Nongbone Road, Xaysettha, Vientiane',
  },
  {
    id: 'org-7',
    code: 'BOL',
    name: { lo: 'ທະນາຄານແຫ່ງ ສປປ ລາວ', en: 'Bank of the Lao PDR' },
    contactPerson: 'Manivone Xayyavong',
    email: 'correspondence@bol.gov.la',
    phone: '+856 21 213 109',
    address: 'Yonnet Road, Vientiane Capital',
  },
  {
    id: 'org-8',
    code: 'MOJ',
    name: { lo: 'ກະຊວງຍຸຕິທຳ', en: 'Ministry of Justice' },
    contactPerson: 'Phouthone Souvannavong',
    email: 'legal@moj.gov.la',
    phone: '+856 21 414 102',
    address: 'Lanexang Avenue, Vientiane Capital',
  },
  {
    id: 'org-9',
    code: 'MPI',
    name: { lo: 'ກະຊວງແຜນການ ແລະ ການລົງທຶນ', en: 'Ministry of Planning & Investment' },
    contactPerson: 'Douangta Sisoulith',
    email: 'planning@mpi.gov.la',
    phone: '+856 21 217 010',
    address: 'Souphanouvong Ave, Vientiane Capital',
  },
  {
    id: 'org-10',
    code: 'ASN',
    name: { lo: 'ກອງເລຂາອາຊຽນ (ພາກສ່ວນດິຈິຕອນ)', en: 'ASEAN Digital Secretariat' },
    contactPerson: 'Arif Santoso',
    email: 'digital@asean.org',
    phone: '+62 21 726 2991',
    address: 'Jl. Sisingamangaraja 70A, Jakarta',
  },
];

export const INITIAL_LETTER_TEMPLATES: LetterTemplate[] = [
  {
    id: 'ltpl-1',
    name: { lo: 'ໜັງສືທາງການ (Official Letter)', en: 'Official Letter' },
    category: 'outgoing',
    docType: 'official',
    header: 'ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ · ຫ້ອງການບໍລິຫານດິຈິຕອນແຫ່ງຊາດ',
    footer: 'ເອກະສານທາງການອອກຜ່ານລະບົບ E-Office · ກວດສອບຄວາມຖືກຕ້ອງຜ່ານ QR Code',
    bodyTemplate: {
      lo: 'ຮຽນ: {{recipient}}\nເລກທີ: {{ref_no}} · ລົງວັນທີ: {{date}}\n\nອີງຕາມແຜນງານການບໍລິຫານດິຈິຕອນປະຈຳປີ 2026, ຫ້ອງການບໍລິຫານດິຈິຕອນແຫ່ງຊາດ ຂໍແຈ້ງ ແລະ ປະສານງານມາຍັງທ່ານກ່ຽວກັບເນື້ອໃນດັ່ງລຸ່ມນີ້...\n\nຂໍສະແດງຄວາມນັບຖື,\n{{signer}}',
      en: 'To: {{recipient}}\nRef No: {{ref_no}} · Date: {{date}}\n\nPursuant to the 2026 Digital Administration Roadmap, the National Digital Administration Office formally communicates the following matter for your review and action...\n\nSincerely,\n{{signer}}',
    },
    mergeFields: ['{{recipient}}', '{{date}}', '{{ref_no}}', '{{signer}}'],
  },
  {
    id: 'ltpl-2',
    name: { lo: 'ແຈ້ງການທາງການ (Notice)', en: 'Official Notice' },
    category: 'outgoing',
    docType: 'urgent',
    header: 'ແຈ້ງການທາງການ · OFFICIAL NOTICE',
    footer: 'ກະລຸນາປະຕິບັດຕາມກຳນົດເວລາຢ່າງເຄັ່ງຄັດ',
    bodyTemplate: {
      lo: 'ແຈ້ງການເຖິງ: {{recipient}}\nເລກທີ: {{ref_no}} · ວັນທີ: {{date}}\n\nຫ້ອງການບໍລິຫານດິຈິຕອນແຫ່ງຊາດ ຂໍແຈ້ງມາຍັງທຸກພາກສ່ວນຊາບ ແລະ ຈັດຕັ້ງປະຕິບັດມາດຕະການດັ່ງນີ້:\n1. ...\n2. ...\n\nຜູ້ລົງນາມ: {{signer}}',
      en: 'NOTICE TO: {{recipient}}\nRef No: {{ref_no}} · Date: {{date}}\n\nAll concerned organizations are hereby notified of the following operational measures effective immediately:\n1. ...\n2. ...\n\nAuthorized by: {{signer}}',
    },
    mergeFields: ['{{recipient}}', '{{date}}', '{{ref_no}}', '{{signer}}'],
  },
  {
    id: 'ltpl-3',
    name: { lo: 'ໜັງສືເຊີນປະຊຸມ (Invitation)', en: 'Formal Invitation' },
    category: 'outgoing',
    docType: 'official',
    header: 'ໜັງສືເຊີນເຂົ້າຮ່ວມກອງປະຊຸມ · FORMAL INVITATION',
    footer: 'ກະລຸນາຢືນຢັນການເຂົ້າຮ່ວມລ່ວງໜ້າ 2 ວັນລັດຖະການ',
    bodyTemplate: {
      lo: 'ຮຽນເຊີນ: {{recipient}}\nເລກທີ: {{ref_no}} · ວັນທີ: {{date}}\n\nຂໍຖືເປັນກຽດຮຽນເຊີນທ່ານ ແລະ ຄະນະ ເຂົ້າຮ່ວມກອງປະຊຸມວິຊາການ ທີ່ຫ້ອງປະຊຸມໃຫຍ່ ຫ້ອງການບໍລິຫານດິຈິຕອນແຫ່ງຊາດ.\n\nດ້ວຍຄວາມນັບຖື,\n{{signer}}',
      en: 'Dear {{recipient}},\nRef No: {{ref_no}} · Date: {{date}}\n\nWe are honored to invite you and your delegation to attend our upcoming executive session at the National Digital Administration Office.\n\nWarm regards,\n{{signer}}',
    },
    mergeFields: ['{{recipient}}', '{{date}}', '{{ref_no}}', '{{signer}}'],
  },
  {
    id: 'ltpl-4',
    name: { lo: 'ໜັງສືຕອບກັບ (Official Reply)', en: 'Official Reply' },
    category: 'outgoing',
    docType: 'official',
    header: 'ໜັງສືຕອບກັບທາງການ · OFFICIAL RESPONSE',
    footer: 'ອ້າງອີງລະບົບຕິດຕາມເອກະສານ E-Office',
    bodyTemplate: {
      lo: 'ຮຽນ: {{recipient}}\nເລກທີ: {{ref_no}} · ວັນທີ: {{date}}\n\nອີງຕາມໜັງສືສະເໜີຂອງທ່ານ, ພວກຂ້າພະເຈົ້າໄດ້ພິຈາລະນາ ແລະ ຂໍຕອບກັບຜົນການພິຈາລະນາດັ່ງນີ້...\n\nຂໍສະແດງຄວາມນັບຖື,\n{{signer}}',
      en: 'To: {{recipient}}\nRef No: {{ref_no}} · Date: {{date}}\n\nIn response to your referenced correspondence, we have completed our review and provide the following official reply...\n\nSincerely,\n{{signer}}',
    },
    mergeFields: ['{{recipient}}', '{{date}}', '{{ref_no}}', '{{signer}}'],
  },
  {
    id: 'ltpl-5',
    name: { lo: 'ໃບສະເໜີຂໍອະນຸມັດ (Formal Request)', en: 'Formal Request' },
    category: 'outgoing',
    docType: 'permit',
    header: 'ໃບສະເໜີທາງການ · FORMAL REQUEST',
    footer: 'ກະລຸນາພິຈາລະນາຕາມລະບຽບການ',
    bodyTemplate: {
      lo: 'ຮຽນ: {{recipient}}\nເລກທີ: {{ref_no}} · ວັນທີ: {{date}}\n\nຂໍສະເໜີພິຈາລະນາອະນຸມັດຕາມລາຍລະອຽດ ແລະ ເອກະສານຄັດຕິດມາພ້ອມນີ້.\n\nຜູ້ສະເໜີ: {{signer}}',
      en: 'To: {{recipient}}\nRef No: {{ref_no}} · Date: {{date}}\n\nWe respectfully submit this formal request for your consideration and authorization as detailed in the attached documentation.\n\nSubmitted by: {{signer}}',
    },
    mergeFields: ['{{recipient}}', '{{date}}', '{{ref_no}}', '{{signer}}'],
  },
  {
    id: 'ltpl-6',
    name: { lo: 'ບົດລາຍງານທາງການ (Formal Report)', en: 'Executive Report' },
    category: 'internal',
    docType: 'official',
    header: 'ບົດລາຍງານຜົນການປະຕິບັດງານ · EXECUTIVE REPORT',
    footer: 'ສັງລວມໂດຍລະບົບ E-Office',
    bodyTemplate: {
      lo: 'ຮຽນ: {{recipient}}\nເລກທີ: {{ref_no}} · ວັນທີ: {{date}}\n\n1. ສະຫຼຸບຫຍໍ້ຜົນການດຳເນີນງານ\n2. ຂໍ້ສະດວກ ແລະ ຂໍ້ຫຍຸ້ງຍາກ\n3. ທິດທາງແຜນການຕໍ່ໜ້າ\n\nຜູ້ລາຍງານ: {{signer}}',
      en: 'To: {{recipient}}\nRef No: {{ref_no}} · Date: {{date}}\n\n1. Executive Summary\n2. Key Outcomes & Challenges\n3. Next-Quarter Recommendations\n\nPrepared by: {{signer}}',
    },
    mergeFields: ['{{recipient}}', '{{date}}', '{{ref_no}}', '{{signer}}'],
  },
];

export const INITIAL_DELEGATIONS: DelegationRule[] = [
  {
    id: 'del-1',
    fromUserId: 'u-2',
    fromUserName: 'Dr. Khamphone Phommasone',
    toUserId: 'u-5',
    toUserName: 'Somphone Phommachanh',
    startDate: '2026-06-15',
    endDate: '2026-06-30',
    active: true,
  },
  {
    id: 'del-2',
    fromUserId: 'u-16',
    fromUserName: 'Dr. Sengphet Luangrath',
    toUserId: 'u-2',
    toUserName: 'Dr. Khamphone Phommasone',
    startDate: '2026-06-20',
    endDate: '2026-07-05',
    active: false,
  },
];

export const INITIAL_SAVED_VIEWS: SavedSearchView[] = [
  {
    id: 'sv-1',
    name: 'Urgent Pending',
    box: 'all',
    search: '',
    status: 'pending',
    priority: 'urgent',
    dept: 'all',
    confidentiality: 'all',
    tag: '',
    dateFrom: '',
    dateTo: '',
  },
  {
    id: 'sv-2',
    name: 'Confidential & Secret',
    box: 'all',
    search: '',
    status: 'all',
    priority: 'all',
    dept: 'all',
    confidentiality: 'confidential',
    tag: '',
    dateFrom: '',
    dateTo: '',
  },
  {
    id: 'sv-3',
    name: 'Incoming In Review',
    box: 'inbox',
    search: '',
    status: 'in_review',
    priority: 'all',
    dept: 'all',
    confidentiality: 'all',
    tag: '',
    dateFrom: '',
    dateTo: '',
  },
];

export const INITIAL_ACCESS_REQUESTS: AccessRequest[] = [
  {
    id: 'acr-1',
    docId: 'doc-1',
    docNumber: 'EO-IN-2026/0001',
    userId: 'u-6',
    userName: 'Bouasone Chanthavong',
    reason: 'Need budget reference lines for Q3 security allocation.',
    status: 'pending',
    requestedAt: '2026-06-18 14:20',
  },
];

const EXTRA_ROLE_USERS: Array<{
  id: string;
  name: string;
  email: string;
  role: User['role'];
  departmentId: string;
  position: string;
  twoFactorEnabled: boolean;
  avatarColor: string;
}> = [
  // Creator (3 more -> total 5 with u-1, u-6, u-8, u-9? Wait: u-1, u-6, u-8, u-9 are 4 creators, add 1 more = 5)
  { id: 'u-11', name: 'Keo Phommavong', email: 'keo.creator@eoffice.gov.la', role: 'creator', departmentId: 'dept-hr', position: 'HR Documentation Officer', twoFactorEnabled: false, avatarColor: '#2563EB' },
  // Reviewer (5)
  { id: 'u-12', name: 'Sithiphone Manivong', email: 'reviewer@eoffice.gov.la', role: 'reviewer', departmentId: 'dept-admin', position: 'Senior Quality Reviewer', twoFactorEnabled: true, avatarColor: '#0284C7' },
  { id: 'u-13', name: 'Khamphanh Vilayvong', email: 'khamphanh.rev@eoffice.gov.la', role: 'reviewer', departmentId: 'dept-tech', position: 'Technical Architecture Reviewer', twoFactorEnabled: true, avatarColor: '#0369A1' },
  { id: 'u-14', name: 'Daovone Souksavath', email: 'daovone.rev@eoffice.gov.la', role: 'reviewer', departmentId: 'dept-fin', position: 'Budget Policy Reviewer', twoFactorEnabled: false, avatarColor: '#0891B2' },
  { id: 'u-15', name: 'Phetmany Xayavong', email: 'phetmany.rev@eoffice.gov.la', role: 'reviewer', departmentId: 'dept-legal', position: 'Regulatory Text Reviewer', twoFactorEnabled: true, avatarColor: '#0E7490' },
  { id: 'u-16', name: 'Vanhxay Phouthavong', email: 'vanhxay.rev@eoffice.gov.la', role: 'reviewer', departmentId: 'dept-hr', position: 'Operations Reviewer', twoFactorEnabled: false, avatarColor: '#0D9488' },
  // Approver (2 more -> total 5 with u-2, u-5, u-7)
  { id: 'u-17', name: 'Sengchanh Boutdy', email: 'sengchanh.app@eoffice.gov.la', role: 'approver', departmentId: 'dept-tech', position: 'Head of Digital Systems', twoFactorEnabled: true, avatarColor: '#7C3AED' },
  { id: 'u-18', name: 'Chanthala Phimmasone', email: 'chanthala.app@eoffice.gov.la', role: 'approver', departmentId: 'dept-hr', position: 'Head of HR & Capacity', twoFactorEnabled: true, avatarColor: '#6D28D9' },
  // Director (5)
  { id: 'u-19', name: 'Dr. Sengphet Luangrath', email: 'director@eoffice.gov.la', role: 'director', departmentId: 'dept-admin', position: 'Executive Director General', twoFactorEnabled: true, avatarColor: '#4338CA' },
  { id: 'u-20', name: 'Dr. Bounpheng Inthavong', email: 'bounpheng.dir@eoffice.gov.la', role: 'director', departmentId: 'dept-fin', position: 'Deputy Director General (Finance)', twoFactorEnabled: true, avatarColor: '#3730A3' },
  { id: 'u-21', name: 'Dr. Somchit Vongkham', email: 'somchit.dir@eoffice.gov.la', role: 'director', departmentId: 'dept-tech', position: 'Deputy Director General (Digital)', twoFactorEnabled: true, avatarColor: '#312E81' },
  { id: 'u-22', name: 'Outhay Keovongsa', email: 'outhay.dir@eoffice.gov.la', role: 'director', departmentId: 'dept-legal', position: 'Executive Policy Director', twoFactorEnabled: true, avatarColor: '#4F46E5' },
  { id: 'u-23', name: 'Malaithong Sisombath', email: 'malaithong.dir@eoffice.gov.la', role: 'director', departmentId: 'dept-hr', position: 'Executive Operations Director', twoFactorEnabled: true, avatarColor: '#6366F1' },
  // Registrar (3 more -> total 5 with u-3, u-10)
  { id: 'u-24', name: 'Latsamy Phongsavath', email: 'latsamy.reg@eoffice.gov.la', role: 'registrar', departmentId: 'dept-admin', position: 'Incoming Registry Specialist', twoFactorEnabled: true, avatarColor: '#15803D' },
  { id: 'u-25', name: 'Sounthone Vongxay', email: 'sounthone.reg@eoffice.gov.la', role: 'registrar', departmentId: 'dept-admin', position: 'Outgoing Dispatch Officer', twoFactorEnabled: true, avatarColor: '#16A34A' },
  { id: 'u-26', name: 'Vansy Keomany', email: 'vansy.reg@eoffice.gov.la', role: 'registrar', departmentId: 'dept-legal', position: 'Archive & Seal Clerk', twoFactorEnabled: false, avatarColor: '#059669' },
  // Legal / Finance (5)
  { id: 'u-27', name: 'Souvanna Phengsavanh', email: 'legalfinance@eoffice.gov.la', role: 'legal_finance', departmentId: 'dept-legal', position: 'Senior Legal & Finance Reviewer', twoFactorEnabled: true, avatarColor: '#B45309' },
  { id: 'u-28', name: 'Khamphoui Chanthala', email: 'khamphoui.lf@eoffice.gov.la', role: 'legal_finance', departmentId: 'dept-fin', position: 'Treasury Compliance Officer', twoFactorEnabled: true, avatarColor: '#D97706' },
  { id: 'u-29', name: 'Phimpha Vongphoumy', email: 'phimpha.lf@eoffice.gov.la', role: 'legal_finance', departmentId: 'dept-legal', position: 'Contract Law Counsel', twoFactorEnabled: true, avatarColor: '#CA8A04' },
  { id: 'u-30', name: 'Thongdee Xayyasith', email: 'thongdee.lf@eoffice.gov.la', role: 'legal_finance', departmentId: 'dept-fin', position: 'Procurement Budget Controller', twoFactorEnabled: false, avatarColor: '#EA580C' },
  { id: 'u-31', name: 'Sivilay Phommachak', email: 'sivilay.lf@eoffice.gov.la', role: 'legal_finance', departmentId: 'dept-legal', position: 'Statutory Verification Officer', twoFactorEnabled: true, avatarColor: '#C2410C' },
  // Auditor (5)
  { id: 'u-32', name: 'Ounheuan Siharath', email: 'auditor@eoffice.gov.la', role: 'auditor', departmentId: 'dept-legal', position: 'Chief Internal Auditor', twoFactorEnabled: true, avatarColor: '#475569' },
  { id: 'u-33', name: 'Naly Phonekeo', email: 'naly.aud@eoffice.gov.la', role: 'auditor', departmentId: 'dept-fin', position: 'Financial Systems Auditor', twoFactorEnabled: true, avatarColor: '#334155' },
  { id: 'u-34', name: 'Khamsing Douangmala', email: 'khamsing.aud@eoffice.gov.la', role: 'auditor', departmentId: 'dept-tech', position: 'ISO 27001 Security Auditor', twoFactorEnabled: true, avatarColor: '#1E293B' },
  { id: 'u-35', name: 'Bounnhang Phoumsavanh', email: 'bounnhang.aud@eoffice.gov.la', role: 'auditor', departmentId: 'dept-admin', position: 'Governance Compliance Inspector', twoFactorEnabled: false, avatarColor: '#64748B' },
  { id: 'u-36', name: 'Xaypanya Saysompheng', email: 'xaypanya.aud@eoffice.gov.la', role: 'auditor', departmentId: 'dept-hr', position: 'Records Retention Auditor', twoFactorEnabled: true, avatarColor: '#52525B' },
  // Admin (4 more -> total 5 with u-4)
  { id: 'u-37', name: 'Phoutthasak Keovilay', email: 'phoutthasak.adm@eoffice.gov.la', role: 'admin', departmentId: 'dept-tech', position: 'Platform Security Admin', twoFactorEnabled: true, avatarColor: '#0F172A' },
  { id: 'u-38', name: 'Somsanit Vorachak', email: 'somsanit.adm@eoffice.gov.la', role: 'admin', departmentId: 'dept-tech', position: 'Identity & RBAC Admin', twoFactorEnabled: true, avatarColor: '#1E3A8A' },
  { id: 'u-39', name: 'Khamkeo Phetlasy', email: 'khamkeo.adm@eoffice.gov.la', role: 'admin', departmentId: 'dept-admin', position: 'Registry Systems Admin', twoFactorEnabled: true, avatarColor: '#111827' },
  { id: 'u-40', name: 'Vilaysack Chanthavong', email: 'vilaysack.adm@eoffice.gov.la', role: 'admin', departmentId: 'dept-tech', position: 'Archive Infrastructure Admin', twoFactorEnabled: true, avatarColor: '#1F2937' },
];

export const INITIAL_USERS: User[] = [
  {
    id: 'u-1',
    name: 'Somsack Vongphachanh',
    email: 'somsack@eoffice.gov.la',
    role: 'creator',
    departmentId: 'dept-admin',
    position: 'Senior Administrative Officer',
    status: 'active',
    twoFactorEnabled: true,
    initials: 'SV',
    avatarColor: '#1E4FD8',
  },
  {
    id: 'u-2',
    name: 'Dr. Khamphone Phommasone',
    email: 'khamphone@eoffice.gov.la',
    role: 'approver',
    departmentId: 'dept-admin',
    position: 'Department Head & Approver',
    status: 'active',
    twoFactorEnabled: true,
    initials: 'KP',
    avatarColor: '#6D5BD0',
  },
  {
    id: 'u-3',
    name: 'Noy Keomany',
    email: 'noy.registrar@eoffice.gov.la',
    role: 'registrar',
    departmentId: 'dept-admin',
    position: 'Chief Document Registrar',
    status: 'active',
    twoFactorEnabled: true,
    initials: 'NK',
    avatarColor: '#22A06B',
  },
  {
    id: 'u-4',
    name: 'Anousone Sisavath',
    email: 'admin@eoffice.gov.la',
    role: 'admin',
    departmentId: 'dept-tech',
    position: 'System Administrator',
    status: 'active',
    twoFactorEnabled: true,
    initials: 'AS',
    avatarColor: '#0F172A',
  },
  {
    id: 'u-5',
    name: 'Somphone Phommachanh',
    email: 'somphone@eoffice.gov.la',
    role: 'approver',
    departmentId: 'dept-fin',
    position: 'Finance Director',
    status: 'active',
    twoFactorEnabled: true,
    initials: 'SP',
    avatarColor: '#D97706',
  },
  {
    id: 'u-6',
    name: 'Bouasone Chanthavong',
    email: 'bouasone@eoffice.gov.la',
    role: 'creator',
    departmentId: 'dept-fin',
    position: 'Budget Analyst',
    status: 'active',
    twoFactorEnabled: false,
    initials: 'BC',
    avatarColor: '#2563EB',
  },
  {
    id: 'u-7',
    name: 'Bounmy Saysavanh',
    email: 'bounmy@eoffice.gov.la',
    role: 'approver',
    departmentId: 'dept-legal',
    position: 'Chief Legal Counsel',
    status: 'active',
    twoFactorEnabled: true,
    initials: 'BS',
    avatarColor: '#4F46E5',
  },
  {
    id: 'u-8',
    name: 'Viengkham Latsamy',
    email: 'viengkham@eoffice.gov.la',
    role: 'creator',
    departmentId: 'dept-legal',
    position: 'Compliance Specialist',
    status: 'active',
    twoFactorEnabled: false,
    initials: 'VL',
    avatarColor: '#0891B2',
  },
  {
    id: 'u-9',
    name: 'Phonesavanh Xayyavong',
    email: 'phonesavanh@eoffice.gov.la',
    role: 'creator',
    departmentId: 'dept-tech',
    position: 'Cloud Infrastructure Lead',
    status: 'active',
    twoFactorEnabled: true,
    initials: 'PX',
    avatarColor: '#059669',
  },
  {
    id: 'u-10',
    name: 'Chansouk Phetsavong',
    email: 'chansouk@eoffice.gov.la',
    role: 'registrar',
    departmentId: 'dept-hr',
    position: 'Records Archivist',
    status: 'inactive',
    twoFactorEnabled: false,
    initials: 'CP',
    avatarColor: '#64748B',
  },
  ...EXTRA_ROLE_USERS.map((u) => ({
    ...u,
    status: 'active' as const,
    initials: u.name
      .replace(/^Dr\.\s+/i, '')
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  })),
];

interface SeedDocDef {
  title_lo: string;
  title_en: string;
  type: DocumentType;
  status: DocumentStatus;
  priority: Priority;
  confidential: boolean;
  departmentId: string;
  creatorIdx: number;
  createdAt: string;
  dueDate: string;
  daysPending: number;
  box: 'inbox' | 'outbox' | 'internal' | 'drafts';
  archiveYear?: number;
  content_lo: string;
  content_en: string;
}

const SEED_DOCS: SeedDocDef[] = [
  {
    title_lo: 'ແຈ້ງການດ່ວນ: ມາດຕະການຍົກລະດັບຄວາມປອດໄພໄຊເບີ ປະຈຳປີ 2026',
    title_en: 'Urgent Notice: 2026 Cybersecurity Hardening Directive',
    type: 'urgent',
    status: 'pending',
    priority: 'urgent',
    confidential: true,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-14',
    dueDate: '2026-06-18',
    daysPending: 5,
    box: 'inbox',
    content_lo:
      'ອີງຕາມຍຸດທະສາດຄວາມປອດໄພຂໍ້ມູນຂ່າວສານແຫ່ງຊາດ 2026, ກົມເຕັກໂນໂລຊີດິຈິຕອນ ຂໍແຈ້ງມາຍັງທຸກພະແນກການໃຫ້ເປີດນຳໃຊ້ລະບົບຢືນຢັນຕົວຕົນ 2 ຂັ້ນຕອນ (2FA) ແລະ ກວດສອບສິດທິການເຂົ້າເຖິງເອກະສານລັບພາຍໃນວັນທີ 20 ມິຖຸນາ 2026.',
    content_en:
      'In accordance with the 2026 National Information Security Strategy, the Digital Technology Department directs all divisions to enforce Two-Factor Authentication (2FA) and audit confidential access roles by 20 June 2026.',
  },
  {
    title_lo: 'ຂໍອະນຸມັດງົບປະມານຈັດຊື້ລະບົບເຊີບເວີສຳຮອງຂໍ້ມູນແຫ່ງຊາດ',
    title_en: 'Budget Approval Request for National Backup Server Cluster',
    type: 'official',
    status: 'pending',
    priority: 'high',
    confidential: true,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-12',
    dueDate: '2026-06-16',
    daysPending: 7,
    box: 'inbox',
    content_lo:
      'ກົມການເງິນ ແລະ ແຜນການ ຂໍສະເໜີອະນຸມັດງົບປະມານຈຳນວນ 1,450,000,000 ກີບ ເພື່ອຈັດຊື້ ແລະ ຕິດຕັ້ງລະບົບເຊີບເວີສຳຮອງຂໍ້ມູນສຳລັບຄັງເກັບເອກະສານ E-Office ຕາມແຜນງານໄຕມາດ 2.',
    content_en:
      'Finance & Planning requests authorization of 1,450,000,000 LAK to procure and deploy a redundant backup server cluster supporting the E-Office permanent archive under the Q2 2026 capital plan.',
  },
  {
    title_lo: 'ໃບອະນຸຍາດໂຄງການເຊື່ອມຕໍ່ລະບົບແລກປ່ຽນເອກະສານຂ້າມພາກສ່ວນ',
    title_en: 'Inter-Agency Electronic Document Exchange Permit',
    type: 'permit',
    status: 'in_review',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-legal',
    creatorIdx: 7,
    createdAt: '2026-06-13',
    dueDate: '2026-06-20',
    daysPending: 6,
    box: 'inbox',
    content_lo:
      'ກົມກົດໝາຍ ແລະ ລະບຽບການ ຂໍສະເໜີພິຈາລະນາອອກໃບອະນຸຍາດເຊື່ອມຕໍ່ລະບົບແລກປ່ຽນເອກະສານເອເລັກໂຕຣນິກຕາມມາດຕະຖານຄວາມປອດໄພ ISO/IEC 27001 ລະຫວ່າງໜ່ວຍງານຄູ່ຮ່ວມງານ.',
    content_en:
      'Legal & Compliance submits this permit request authorizing encrypted ISO/IEC 27001 electronic document exchange gateways between partner ministries.',
  },
  {
    title_lo: 'ບົດລາຍງານການກວດສອບຄວາມສອດຄ່ອງດ້ານການປົກຄອງດິຈິຕອນ ໄຕມາດ 2 ປີ 2026',
    title_en: 'Annual Digital Governance Compliance Audit Report Q2 2026',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-legal',
    creatorIdx: 7,
    createdAt: '2026-06-02',
    dueDate: '2026-06-10',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ບົດລາຍງານນີ້ສັງລວມຜົນການກວດສອບຄວາມສອດຄ່ອງໄຕມາດ 2 ປີ 2026 ທົ່ວທັງ 5 ພະແນກການ. ອັດຕາການນຳໃຊ້ລາຍເຊັນດິຈິຕອນບັນລຸ 96.4% ໂດຍບໍ່ມີເຫດການເຂົ້າເຖິງໂດຍບໍ່ໄດ້ຮັບອະນຸຍາດ.',
    content_en:
      'This report consolidates Q2 2026 compliance verification across all five operating departments. Overall electronic signature adoption reached 96.4% with zero unauthorized access incidents.',
  },
  {
    title_lo: 'ໜັງສືສະເໜີແຕ່ງຕັ້ງຄະນະກຳມະການຝຶກອົບຮົມການນຳໃຊ້ AI ໃນຫ້ອງການ',
    title_en: 'Appointment of AI Digital Office Training Committee',
    type: 'official',
    status: 'pending',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-15',
    dueDate: '2026-06-22',
    daysPending: 4,
    box: 'internal',
    content_lo:
      'ຫ້ອງການບໍລິຫານທົ່ວໄປ ຂໍສະເໜີແຕ່ງຕັ້ງຄະນະກຳມະການຈັດຝຶກອົບຮົມທັກສະການນຳໃຊ້ຜູ້ຊ່ວຍ AI ສຳລັບພະນັກງານສາລະບານ ແລະ ຫົວໜ້າພະແນກ ຈຳນວນ 85 ທ່ານ.',
    content_en:
      'General Administration proposes appointing a steering committee to deliver AI Assistant workflow training for 85 registrars and division heads.',
  },
  {
    title_lo: 'ບົດບັນທຶກດ່ວນ: ແນວທາງການລົງລາຍເຊັນດິຈິຕອນສຳລັບສັນຍາຈັດຊື້-ຈັດຈ້າງ',
    title_en: 'Urgent Memo: E-Signature Guidelines for Procurement Contracts',
    type: 'urgent',
    status: 'in_review',
    priority: 'urgent',
    confidential: true,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-11',
    dueDate: '2026-06-15',
    daysPending: 8,
    box: 'inbox',
    content_lo:
      'ເພື່ອເລັ່ງລັດຂະບວນການຈັດຊື້-ຈັດຈ້າງພາກລັດ, ໃຫ້ທຸກໜ່ວຍງານນຳໃຊ້ລາຍເຊັນດິຈິຕອນທີ່ມີລະຫັດ Hash SHA-256 ແລະ ລະຫັດ QR ຢືນຢັນຄວາມຖືກຕ້ອງແນບທ້າຍສັນຍາທຸກສະບັບ.',
    content_en:
      'To accelerate institutional procurement turnaround, all divisions must apply SHA-256 cryptographic e-signatures and QR verification seals to every contract.',
  },
  {
    title_lo: 'ໃບອະນຸຍາດນຳໃຊ້ລະບົບຄລາວພາຍໃນສຳລັບຂໍ້ມູນພົນລະເມືອງ',
    title_en: 'Private Cloud Infrastructure Deployment Permit',
    type: 'permit',
    status: 'completed',
    priority: 'high',
    confidential: true,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-05-28',
    dueDate: '2026-06-05',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ອະນຸຍາດໃຫ້ກົມເຕັກໂນໂລຊີດິຈິຕອນ ດຳເນີນການຍ້າຍຖານຂໍ້ມູນເອກະສານສູ່ລະບົບຄລາວແຫ່ງຊາດ ພ້ອມມາດຕະການເຂົ້າລະຫັດຂໍ້ມູນແບບ AES-256.',
    content_en:
      'Authorizes Digital Technology to migrate document repositories to the sovereign private cloud with mandatory AES-256 encryption at rest.',
  },
  {
    title_lo: 'ບົດສະຫຼຸບການປະເມີນຜູ້ສະໜອງຈັດຊື້ປະຈຳໄຕມາດ',
    title_en: 'Quarterly Procurement Vendor Evaluation Summary',
    type: 'other',
    status: 'draft',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-fin',
    creatorIdx: 0,
    createdAt: '2026-06-18',
    dueDate: '2026-06-28',
    daysPending: 1,
    box: 'drafts',
    content_lo:
      'ແບບຮ່າງຕາຕະລາງປະເມີນຜົນຜູ້ສະໜອງຊອບແວ ແລະ ອຸປະກອນຫ້ອງການຈຳນວນ 12 ບໍລິສັດ ສຳລັບງວດຕໍ່ໄປ.',
    content_en:
      'Draft evaluation scorecard reviewing 12 registered enterprise software and office infrastructure vendors for the upcoming fiscal half.',
  },
  {
    title_lo: 'ແຈ້ງການປັບປຸງໂຄງສ້າງເລກທີເອກະສານສາລະບານ ປະຈຳປີ 2026',
    title_en: 'Official Circular: 2026 Document Numbering Standard',
    type: 'official',
    status: 'archived',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 2,
    createdAt: '2026-01-12',
    dueDate: '2026-01-20',
    daysPending: 0,
    box: 'internal',
    archiveYear: 2026,
    content_lo:
      'ກຳນົດມາດຕະຖານການອອກເລກທີເອກະສານໃນຮູບແບບ EO-YYYY/NNNN ໃຫ້ເປັນເອກະພາບທົ່ວທັງ 5 ກົມ ນັບແຕ່ວັນທີ 15 ມັງກອນ 2026 ເປັນຕົ້ນໄປ.',
    content_en:
      'Establishes the unified EO-YYYY/NNNN document numbering standard across all five departments effective 15 January 2026.',
  },
  {
    title_lo: 'ຂໍອະນຸຍາດຈັດກອງປະຊຸມສຳມະນາຫັນເປັນດິຈິຕອນພາກພື້ນອາຊຽນ',
    title_en: 'Permit Request for ASEAN Digital Office Symposium',
    type: 'permit',
    status: 'pending',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-16',
    dueDate: '2026-06-25',
    daysPending: 3,
    box: 'inbox',
    content_lo:
      'ຂໍອະນຸຍາດຈັດກອງປະຊຸມແລກປ່ຽນບົດຮຽນການບໍລິຫານຫ້ອງການທັນສະໄໝ ຮ່ວມກັບຜູ້ແທນຈາກ 5 ປະເທດອາຊຽນ ທີ່ນະຄອນຫຼວງວຽງຈັນ.',
    content_en:
      'Requests authorization to host the ASEAN Digital Office Modernization Symposium in Vientiane Capital with delegates from 5 member states.',
  },
  {
    title_lo: 'ແຈ້ງການນະໂຍບາຍປະຢັດພະລັງງານ ແລະ ຫຼຸດຜ່ອນການໃຊ້ເຈ້ຍ 80%',
    title_en: 'Paperless Office & 80% Sustainability Policy Circular',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-05-19',
    dueDate: '2026-05-26',
    daysPending: 0,
    box: 'internal',
    content_lo:
      'ທຸກພະແນກການຕ້ອງສົ່ງເອກະສານພາຍໃນຜ່ານລະບົບ E-Office ເທົ່ານັ້ນ ເພື່ອຫຼຸດຜ່ອນປະລິມານການໃຊ້ເຈ້ຍລົງ 80% ພາຍໃນທ້າຍປີ 2026.',
    content_en:
      'All divisions shall route internal memoranda exclusively through E-Office to achieve an 80% paper reduction target by year-end 2026.',
  },
  {
    title_lo: 'ບົດບັນທຶກຜູ້ບໍລິຫານ: ແຜນຊ້ອມກູ້ຄືນລະບົບສຸກເສີນປະຈຳປີ',
    title_en: 'Executive Memo: Emergency Disaster Recovery Drill Schedule',
    type: 'urgent',
    status: 'completed',
    priority: 'urgent',
    confidential: true,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-05-22',
    dueDate: '2026-05-24',
    daysPending: 0,
    box: 'internal',
    content_lo:
      'ກຳນົດການທົດສອບສະຫຼັບລະບົບ ແລະ ກູ້ຄືນຖານຂໍ້ມູນສຳຮອງລະຫວ່າງສູນຂໍ້ມູນຫຼັກ ແລະ ສູນສຳຮອງ ໃນວັນເສົາ ເວລາ 02:00 ໂມງ.',
    content_en:
      'Mandatory failover and backup restoration drill across primary and secondary data centers scheduled for Saturday 02:00 ICT.',
  },
  {
    title_lo: 'ບົດສະເໜີປັບປຸງລະບຽບການເກັບຮັກສາເອກະສານລັບທາງລັດຖະການ',
    title_en: 'Amendment to Classified Records Retention Regulation',
    type: 'official',
    status: 'rejected',
    priority: 'high',
    confidential: true,
    departmentId: 'dept-legal',
    creatorIdx: 7,
    createdAt: '2026-06-05',
    dueDate: '2026-06-12',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ສະເໜີປັບປຸງໄລຍະເວລາເກັບຮັກສາເອກະສານລັບຈາກ 10 ປີ ເປັນ 15 ປີ. ໝາຍເຫດ: ຕ້ອງເພີ່ມມາດຕາອ້າງອີງກົດໝາຍວ່າດ້ວຍສຳເນົາເອກະສານແຫ່ງຊາດກ່ອນສະເໜີໃໝ່.',
    content_en:
      'Proposes extending classified archive retention from 10 to 15 years. Note: Returned to include updated statutory citations before resubmission.',
  },
  {
    title_lo: 'ບົດລາຍງານສະຫຼຸບການເບີກຈ່າຍງົບປະມານ ໄຕມາດ 2 ປີ 2026',
    title_en: 'Q2 2026 Budget Disbursement Summary Report',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-08',
    dueDate: '2026-06-14',
    daysPending: 0,
    box: 'inbox',
    content_lo:
      'ຜົນການເບີກຈ່າຍງົບປະມານປະຈຳໄຕມາດ 2 ປີ 2026 ບັນລຸ 91.2% ເຊິ່ງສອດຄ່ອງກັບເປົ້າໝາຍທີ່ຄະນະກຳມະການການເງິນກຳນົດໄວ້.',
    content_en:
      'Q2 2026 budget disbursement reached 91.2% execution, fully aligned with the Finance Committee quarterly allocation benchmarks.',
  },
  {
    title_lo: 'ໃບສະເໜີຂໍອະນຸມັດຕິດຕັ້ງຕູ້ຄີອອສກວດສອບ QR ສາທາລະນະ',
    title_en: 'Approval for Public QR Verification Kiosk Deployment',
    type: 'permit',
    status: 'pending',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-14',
    dueDate: '2026-06-21',
    daysPending: 5,
    box: 'inbox',
    content_lo:
      'ສະເໜີຕິດຕັ້ງຈຸດບໍລິການກວດສອບຄວາມຖືກຕ້ອງຂອງເອກະສານທາງການຜ່ານລະຫັດ QR ຢູ່ຫ້ອງຮັບແຂກຊັ້ນ 1 ເພື່ອອຳນວຍຄວາມສະດວກໃຫ້ປະຊາຊົນ.',
    content_en:
      'Proposal to install self-service public QR document authenticity kiosks in the main lobby for immediate citizen verification.',
  },
  {
    title_lo: 'ການປະເມີນຜົນກະທົບຄວາມເປັນສ່ວນຕົວຂໍ້ມູນ (DPIA) ສຳລັບໂມດູນ AI',
    title_en: 'Data Privacy Impact Assessment (DPIA) for AI Assistant Module',
    type: 'official',
    status: 'in_review',
    priority: 'high',
    confidential: true,
    departmentId: 'dept-legal',
    creatorIdx: 7,
    createdAt: '2026-06-15',
    dueDate: '2026-06-19',
    daysPending: 4,
    box: 'internal',
    content_lo:
      'ການປະເມີນຮອບດ້ານເພື່ອຢັ້ງຢືນມາດຕະການປົກປ້ອງຂໍ້ມູນສ່ວນບຸກຄົນ, ການກອງສິດທິຕາມບົດບາດ ແລະ ການປ້ອງກັນຂໍ້ມູນລັບໃນລະບົບຜູ້ຊ່ວຍ AI.',
    content_en:
      'Comprehensive assessment verifying zero-retention safeguards, role-based access filtering, and redaction protocols for AI document summarization.',
  },
  {
    title_lo: 'ແບບຮ່າງແຜນການຝຶກອົບຮົມພະນັກງານໃໝ່ ປະຈຳເດືອນ ກໍລະກົດ 2026',
    title_en: 'Draft Onboarding Training Plan for July 2026',
    type: 'other',
    status: 'draft',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-19',
    dueDate: '2026-06-30',
    daysPending: 0,
    box: 'drafts',
    content_lo:
      'ຫຼັກສູດແນະນຳການນຳໃຊ້ລະບົບ E-Office, ການສ້າງເອກະສານ, ການລົງລາຍເຊັນດິຈິຕອນ ແລະ ມາດຕະຖານຄວາມປອດໄພຂໍ້ມູນ.',
    content_en:
      'Curriculum covering E-Office onboarding, document drafting, digital signature verification, and information security policies.',
  },
  {
    title_lo: 'ຂໍ້ຕົກລົງແຕ່ງຕັ້ງຄະນະສະເພາະກິດກວດສອບມາດຕະຖານເອກະສານດິຈິຕອນ',
    title_en: 'Order Appointing Electronic Document Standards Taskforce',
    type: 'official',
    status: 'archived',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-legal',
    creatorIdx: 6,
    createdAt: '2025-11-18',
    dueDate: '2025-11-25',
    daysPending: 0,
    box: 'outbox',
    archiveYear: 2025,
    content_lo:
      'ແຕ່ງຕັ້ງຄະນະສະເພາະກິດເພື່ອກຳນົດມາດຕະຖານຮູບແບບເອກະສານດິຈິຕອນ ແລະ ການຮັບຮອງລາຍເຊັນເອເລັກໂຕຣນິກ ສຳລັບປີ 2025–2026.',
    content_en:
      'Appoints the cross-department taskforce establishing digital document formatting and e-signature certification standards for 2025–2026.',
  },
  {
    title_lo: 'ຂໍອະນຸມັດຈັດຊື້ດ່ວນ: ຍົກລະດັບສາຍໃຍແກ້ວສຳຮອງ 10Gbps',
    title_en: 'Urgent Procurement Approval: Fiber Redundancy Link Upgrade',
    type: 'urgent',
    status: 'pending',
    priority: 'urgent',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-10',
    dueDate: '2026-06-14',
    daysPending: 9,
    box: 'inbox',
    content_lo:
      'ຕ້ອງການເພີ່ມສາຍໃຍແກ້ວສຳຮອງຄວາມໄວ 10Gbps ເພື່ອຮັບປະກັນຄວາມພ້ອມໃຊ້ງານ 99.99% SLA ຂອງລະບົບກວດສອບເອກະສານແຫ່ງຊາດ.',
    content_en:
      'Secondary 10Gbps fiber uplink required to ensure 99.99% uptime SLA for the national document verification portal.',
  },
  {
    title_lo: 'ໜັງສືຢັ້ງຢືນການເປີດນຳໃຊ້ລະບົບຄັງເກັບເອກະສານດິຈິຕອນ ປີ 2025',
    title_en: 'Certification of Digital Archive Rollout 2025',
    type: 'permit',
    status: 'archived',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 2,
    createdAt: '2025-08-14',
    dueDate: '2025-08-22',
    daysPending: 0,
    box: 'outbox',
    archiveYear: 2025,
    content_lo:
      'ຢັ້ງຢືນວ່າລະບົບຄັງເກັບເອກະສານຖາວອນໄດ້ຜ່ານການກວດສອບມາດຕະຖານຄວາມຄົບຖ້ວນ ແລະ ຄວາມປອດໄພຄົບທຸກລາຍການ.',
    content_en:
      'Certifies that the permanent digital archive vault passed all integrity, retention, and cryptographic verification audits.',
  },
  {
    title_lo: 'ບົດລາຍງານການກວດສອບບັນຊີພາຍໃນ ປະຈຳປີ 2025',
    title_en: 'Annual Internal Financial Audit Report 2025',
    type: 'official',
    status: 'archived',
    priority: 'high',
    confidential: true,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2025-12-20',
    dueDate: '2025-12-28',
    daysPending: 0,
    box: 'internal',
    archiveYear: 2025,
    content_lo:
      'ສະຫຼຸບຜົນການກວດສອບລາຍຮັບ-ລາຍຈ່າຍ ແລະ ຊັບສິນຄົງທີ່ຂອງອົງກອນປະຈຳປີ 2025 ພ້ອມຂໍ້ສະເໜີປັບປຸງການຄວບຄຸມພາຍໃນ.',
    content_en:
      'Consolidates fiscal year 2025 revenue, expenditure, and fixed-asset audit results with internal control recommendations.',
  },
  {
    title_lo: 'ໃບອະນຸຍາດເຂົ້າເຖິງຖານຂໍ້ມູນກາງສຳລັບຫ້ອງການສາຂາພາກພື້ນ',
    title_en: 'Regional Branch Central Registry Access Permit',
    type: 'permit',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-04-17',
    dueDate: '2026-04-25',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ອະນຸຍາດໃຫ້ຫ້ອງການສາຂາແຂວງ ຈຳນວນ 6 ແຫ່ງ ເຊື່ອມຕໍ່ເຂົ້າສູ່ລະບົບທະບຽນເອກະສານກາງຜ່ານເຄືອຂ່າຍ VPN ທີ່ເຂົ້າລະຫັດ.',
    content_en:
      'Grants six provincial branch offices encrypted VPN access to the centralized electronic document registry.',
  },
  {
    title_lo: 'ແຜນຍຸດທະສາດຫັນເປັນທັນສະໄໝດ້ານໄອທີ 2024–2026',
    title_en: 'Strategic IT Modernization Roadmap 2024–2026',
    type: 'official',
    status: 'archived',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 3,
    createdAt: '2024-09-10',
    dueDate: '2024-09-20',
    daysPending: 0,
    box: 'outbox',
    archiveYear: 2024,
    content_lo:
      'ແຜນສະຖາປັດຕະຍະກຳ 3 ປີ ໃນການຫັນປ່ຽນທະບຽນເອກະສານເຈ້ຍແບບດັ້ງເດີມ ສູ່ລະບົບອັດຕະໂນມັດທີ່ມີຜູ້ຊ່ວຍ AI.',
    content_en:
      'Three-year institutional architecture plan transitioning legacy paper registries to automated AI-assisted workflows.',
  },
  {
    title_lo: 'ແຈ້ງການມອບ-ຮັບໜ້າທີ່ຫົວໜ້າພະແນກສາລະບານ',
    title_en: 'Official Handover Notice: Chief Registrar Office',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-03-11',
    dueDate: '2026-03-18',
    daysPending: 0,
    box: 'internal',
    content_lo:
      'ບັນທຶກການມອບ-ຮັບຕາປະທັບດິຈິຕອນ, ທະບຽນເອກະສານຂາເຂົ້າ-ຂາອອກ ແລະ ກະແຈເຂົ້າລະຫັດຄັງເອກະສານ.',
    content_en:
      'Formal handover record of institutional digital seals, incoming/outgoing registries, and encrypted archive keys.',
  },
  {
    title_lo: 'ຂໍອະນຸມັດຕໍ່ອາຍຸລິຂະສິດຊອບແວຄວາມປອດໄພປາຍທາງ',
    title_en: 'Endpoint Security License Renewal Request',
    type: 'official',
    status: 'pending',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-15',
    dueDate: '2026-06-21',
    daysPending: 4,
    box: 'inbox',
    content_lo:
      'ຂໍອະນຸມັດຕໍ່ອາຍຸລິຂະສິດຊອບແວປ້ອງກັນໄພຄຸກຄາມໄຊເບີສຳລັບເຄື່ອງຄອມພິວເຕີພະນັກງານຈຳນວນ 250 ເຄື່ອງ.',
    content_en:
      'Requests annual renewal of endpoint threat protection licenses covering 250 staff workstations.',
  },
  {
    title_lo: 'ການທົບທວນຂໍ້ຕົກລົງລະດັບການບໍລິການ (SLA): ຜູ້ໃຫ້ບໍລິການ PKI',
    title_en: 'Service Level Agreement (SLA) Review: E-Signature PKI Provider',
    type: 'other',
    status: 'completed',
    priority: 'normal',
    confidential: true,
    departmentId: 'dept-legal',
    creatorIdx: 7,
    createdAt: '2026-04-04',
    dueDate: '2026-04-12',
    daysPending: 0,
    box: 'inbox',
    content_lo:
      'ກວດສອບຄວາມພ້ອມໃຊ້ງານປະຈຳປີ, ໄລຍະເວລາການຍົກເລີກໃບຢັ້ງຢືນ ແລະ ໃບຮັບຮອງມາດຕະຖານ HSM.',
    content_en:
      'Verified annual uptime, certificate revocation response times, and HSM compliance audit certificates.',
  },
  {
    title_lo: 'ຂໍອະນຸມັດຈັດສັນງົບປະມານປັບປຸງຫ້ອງປະຊຸມອອນລາຍອັດສະລິຍະ',
    title_en: 'Smart Conferencing Room Renovation Budget Request',
    type: 'other',
    status: 'draft',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-18',
    dueDate: '2026-06-29',
    daysPending: 0,
    box: 'drafts',
    content_lo:
      'ສະເໜີປັບປຸງອຸປະກອນກອງປະຊຸມທາງໄກ ແລະ ຈໍສະແດງຜົນຄວາມລະອຽດສູງສຳລັບຫ້ອງປະຊຸມໃຫຍ່ຊັ້ນ 4.',
    content_en:
      'Proposal to upgrade video conferencing arrays and high-resolution displays in the 4th-floor executive boardroom.',
  },
  {
    title_lo: 'ແຈ້ງການດ່ວນ: ກຳນົດເວລາສົ່ງບົດສະຫຼຸບຜົນງານ 6 ເດືອນຕົ້ນປີ',
    title_en: 'Urgent Notice: Mid-Year Performance Report Deadline',
    type: 'urgent',
    status: 'completed',
    priority: 'urgent',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-01',
    dueDate: '2026-06-05',
    daysPending: 0,
    box: 'internal',
    content_lo:
      'ໃຫ້ທຸກພະແນກສົ່ງບົດສະຫຼຸບຜົນງານ 6 ເດືອນຕົ້ນປີ 2026 ຜ່ານລະບົບ E-Office ບໍ່ໃຫ້ກາຍວັນທີ 5 ມິຖຸນາ 2026.',
    content_en:
      'All divisions must submit their H1 2026 performance summaries via E-Office no later than 5 June 2026.',
  },
  {
    title_lo: 'ແຈ້ງການນະໂຍບາຍຄຸ້ມຄອງຂໍ້ມູນສ່ວນບຸກຄົນສຳລັບປະຕູບໍລິການປະຊາຊົນ',
    title_en: 'Citizen Portal Personal Data Protection Policy',
    type: 'official',
    status: 'archived',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-legal',
    creatorIdx: 7,
    createdAt: '2024-06-15',
    dueDate: '2024-06-25',
    daysPending: 0,
    box: 'outbox',
    archiveYear: 2024,
    content_lo:
      'ກຳນົດຫຼັກເກນການເກັບກຳ, ນຳໃຊ້ ແລະ ປົກປ້ອງຂໍ້ມູນສ່ວນບຸກຄົນໃນລະບົບບໍລິການເອເລັກໂຕຣນິກພາກລັດ.',
    content_en:
      'Establishes collection, usage, and disclosure safeguards for personal data processed through public e-services.',
  },
  {
    title_lo: 'ໃບອະນຸຍາດທົດສອບເຈາະລະບົບຄວາມປອດໄພໂດຍໜ່ວຍງານພາຍນອກ 2026',
    title_en: 'Permit for External Security Penetration Testing 2026',
    type: 'permit',
    status: 'in_review',
    priority: 'high',
    confidential: true,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-16',
    dueDate: '2026-06-23',
    daysPending: 3,
    box: 'inbox',
    content_lo:
      'ອະນຸຍາດໃຫ້ຜູ້ກວດສອບຄວາມປອດໄພພາຍນອກທີ່ໄດ້ຮັບການຮັບຮອງ ດຳເນີນການທົດສອບຄວາມປອດໄພລະບົບຕາມຂອບເຂດທີ່ກຳນົດ.',
    content_en:
      'Authorization for accredited third-party security auditors to conduct controlled black-box penetration testing.',
  },
  {
    title_lo: 'ໜັງສືເຊີນເຂົ້າຮ່ວມກອງປະຊຸມສະຫຼຸບໂຄງການ E-Office ໄລຍະທີ 2',
    title_en: 'Invitation to E-Office Phase 2 Review Meeting',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-05-11',
    dueDate: '2026-05-15',
    daysPending: 0,
    box: 'internal',
    content_lo:
      'ຂໍເຊີນຫົວໜ້າພະແນກ ແລະ ຕາງໜ້າຜູ້ນຳໃຊ້ເຂົ້າຮ່ວມປະເມີນຜົນການນຳໃຊ້ລະບົບໄລຍະທີ 2.',
    content_en:
      'Invites department directors and key users to review Phase 2 E-Office adoption milestones and KPIs.',
  },
  {
    title_lo: 'ຂໍອະນຸມັດຂະຫຍາຍພື້ນທີ່ຈັດເກັບໄຟລ໌ເອກະສານດິຈິຕອນ 50TB',
    title_en: '50TB Digital Document Archive Storage Expansion',
    type: 'other',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-02-19',
    dueDate: '2026-02-27',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ເພີ່ມພື້ນທີ່ຈັດເກັບຂໍ້ມູນໄລຍະຍາວ ພ້ອມລະບົບສຳເນົາອັດຕະໂນມັດຂ້າມສູນຂໍ້ມູນເພື່ອຮອງຮັບເອກະສານຍ້ອນຫຼັງ 10 ປີ.',
    content_en:
      'Expands long-term encrypted object storage by 50TB with cross-site replication to support 10-year archive retention.',
  },
  {
    title_lo: 'ຄວາມເຫັນທາງກົດໝາຍກ່ຽວກັບການຮັບຮອງເວລາປະທັບດິຈິຕອນ',
    title_en: 'Legal Opinion on Digital Timestamp Admissibility',
    type: 'official',
    status: 'archived',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-legal',
    creatorIdx: 6,
    createdAt: '2025-04-08',
    dueDate: '2025-04-16',
    daysPending: 0,
    box: 'outbox',
    archiveYear: 2025,
    content_lo:
      'ການຕີຄວາມທາງກົດໝາຍຢັ້ງຢືນວ່າເວລາປະທັບເຂົ້າລະຫັດ SHA-256 ມີຜົນບັງຄັບໃຊ້ຕາມກົດໝາຍວ່າດ້ວຍທຸລະກຳທາງເອເລັກໂຕຣນິກ.',
    content_en:
      'Formal legal interpretation confirming cryptographic SHA-256 timestamps satisfy national electronic transactions legislation.',
  },
  {
    title_lo: 'ແຈ້ງການດ່ວນ: ແຜນການບຳລຸງຮັກສາລະບົບປະຈຳເດືອນ ມິຖຸນາ',
    title_en: 'Urgent Maintenance Window Notice - June 2026',
    type: 'urgent',
    status: 'completed',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 3,
    createdAt: '2026-06-03',
    dueDate: '2026-06-04',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ແຈ້ງປັບປຸງລະບົບເຊີບເວີໃນວັນອາທິດ ເວລາ 01:00–03:00 ໂມງ ເພື່ອອັບເດດຄວາມປອດໄພ.',
    content_en:
      'Scheduled server security patching window on Sunday from 01:00 to 03:00 ICT with minimal service interruption.',
  },
  {
    title_lo: 'ໜັງສືເຂົ້າຈາກກະຊວງການເງິນ: ແນະນຳການປິດບັນຊີກາງປີ 2026',
    title_en: 'Ministry of Finance Mid-Year Accounting Closure Guidance',
    type: 'official',
    status: 'pending',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-17',
    dueDate: '2026-06-21',
    daysPending: 2,
    box: 'inbox',
    content_lo:
      'ແນະນຳຂັ້ນຕອນການສັງລວມລາຍງານການເງິນ 6 ເດືອນຕົ້ນປີ 2026 ແລະ ກຳນົດເວລາສົ່ງຜ່ານລະບົບເອເລັກໂຕຣນິກ.',
    content_en:
      'Guidance from the Ministry of Finance detailing H1 2026 financial statement reconciliation and electronic submission deadlines.',
  },
  {
    title_lo: 'ໜັງສືຂາເຂົ້າ: ຂໍຄວາມຮ່ວມມືເຊື່ອມໂຍງຂໍ້ມູນທະບຽນດິຈິຕອນລະດັບແຂວງ',
    title_en: 'Provincial Digital Registry Data Exchange Request',
    type: 'permit',
    status: 'in_review',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-16',
    dueDate: '2026-06-24',
    daysPending: 3,
    box: 'inbox',
    content_lo:
      'ຂໍຄວາມຮ່ວມມືໃນການເຊື່ອມໂຍງຖານຂໍ້ມູນທະບຽນເອກະສານທາງການຜ່ານມາດຕະຖານ REST API ທີ່ເຂົ້າລະຫັດ.',
    content_en:
      'Requests technical integration to synchronize provincial document registry metadata via encrypted REST APIs.',
  },
  {
    title_lo: 'ໜັງສືສອບຖາມຂາເຂົ້າ: ກຳນົດການກວດສອບຕິດຕາມມາດຕະຖານ ISO 27001',
    title_en: 'Incoming Inquiry: ISO 27001 Surveillance Audit Schedule',
    type: 'official',
    status: 'pending',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-legal',
    creatorIdx: 7,
    createdAt: '2026-06-18',
    dueDate: '2026-06-20',
    daysPending: 1,
    box: 'inbox',
    content_lo:
      'ການຢືນຢັນຈາກສະຖາບັນຮັບຮອງມາດຕະຖານພາຍນອກ ສຳລັບການກວດສອບຕິດຕາມຄວາມປອດໄພຂໍ້ມູນໄຕມາດ 3.',
    content_en:
      'External accreditation body confirmation for the upcoming Q3 information security surveillance audit.',
  },
  {
    title_lo: 'ແຈ້ງການຂາອອກ: ຢັ້ງຢືນຜົນການປະມູນຈັດຊື້ອຸປະກອນເຄືອຂ່າຍ',
    title_en: 'Outgoing Award Notice: Network Equipment Procurement',
    type: 'official',
    status: 'completed',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-09',
    dueDate: '2026-06-14',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ແຈ້ງຜົນການຄັດເລືອກຜູ້ສະໜອງອຸປະກອນເຄືອຂ່າຍຄວາມໄວສູງ ສຳລັບອາຄານຫ້ອງການສູນກາງ.',
    content_en:
      'Official award notification confirming selection of the high-speed network switching vendor for headquarters.',
  },
  {
    title_lo: 'ໜັງສືຂາອອກ: ຕອບຮັບການເຂົ້າຮ່ວມເວທີຜູ້ນຳດິຈິຕອນອາຊຽນ',
    title_en: 'Outgoing Confirmation: ASEAN Digital Leaders Forum',
    type: 'official',
    status: 'pending',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-17',
    dueDate: '2026-06-22',
    daysPending: 2,
    box: 'outbox',
    content_lo:
      'ຢືນຢັນລາຍຊື່ຜູ້ແທນລະດັບສູງເຂົ້າຮ່ວມກອງປະຊຸມແລກປ່ຽນນະໂຍບາຍລັດຖະບານດິຈິຕອນປະຈຳປີ 2026.',
    content_en:
      'Confirms senior delegation roster attending the 2026 ASEAN Digital Governance Policy Forum.',
  },
  {
    title_lo: 'ໃບອະນຸຍາດຂາອອກ: ມອບລະຫັດເຂົ້າເຖິງ Public API Sandbox',
    title_en: 'Outgoing Permit Dispatch: Public API Sandbox Access Token',
    type: 'permit',
    status: 'in_review',
    priority: 'normal',
    confidential: true,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-16',
    dueDate: '2026-06-21',
    daysPending: 3,
    box: 'outbox',
    content_lo:
      'ອອກຂໍ້ມູນຢືນຢັນຕົວຕົນ Sandbox ສຳລັບການທົດສອບເຊື່ອມຕໍ່ລະບົບກັບກະຊວງຄູ່ຮ່ວມງານ.',
    content_en:
      'Issuance of scoped sandbox credentials for partner ministry integration testing.',
  },
  {
    title_lo: 'ໜັງສືສົ່ງອອກ: ແຜນການຮ່ວມມືພັດທະນາບຸກຄະລາກອນ 2026',
    title_en: 'Outgoing Letter: 2026 Inter-Agency HR Capacity Program',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-hr',
    creatorIdx: 0,
    createdAt: '2026-05-14',
    dueDate: '2026-05-20',
    daysPending: 0,
    box: 'outbox',
    content_lo:
      'ສົ່ງແຜນການແລກປ່ຽນວິທະຍາກອນ ແລະ ຫຼັກສູດພັດທະນາທັກສະດິຈິຕອນໃຫ້ສະຖາບັນຄູ່ຮ່ວມງານ.',
    content_en:
      'Dispatches the joint instructor exchange schedule and digital skills curriculum to partner training institutes.',
  },
  {
    title_lo: 'ບົດບັນທຶກພາຍໃນ: ແຜນປະເມີນຜົນງານພະນັກງານ 6 ເດືອນຕົ້ນປີ',
    title_en: 'Internal Memo: Mid-Year Staff Performance Review Cycle',
    type: 'official',
    status: 'pending',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-hr',
    creatorIdx: 0,
    createdAt: '2026-06-15',
    dueDate: '2026-06-19',
    daysPending: 4,
    box: 'internal',
    content_lo:
      'ແຈ້ງຫົວໜ້າພະແນກທຸກພາກສ່ວນດຳເນີນການປະເມີນຜົນງານພະນັກງານຜ່ານລະບົບພາຍໃນກ່ອນວັນທີ 25 ມິຖຸນາ 2026.',
    content_en:
      'Notifies all department heads to complete H1 staff performance evaluations via the internal portal by 25 June 2026.',
  },
  {
    title_lo: 'ບົດບັນທຶກພາຍໃນ: ແນວທາງການນຳໃຊ້ຜູ້ຊ່ວຍ AI ຢ່າງປອດໄພໃນອົງກອນ',
    title_en: 'Internal Policy: Safe Enterprise AI Assistant Usage Guidelines',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-04',
    dueDate: '2026-06-10',
    daysPending: 0,
    box: 'internal',
    content_lo:
      'ກຳນົດຫຼັກປະຕິບັດໃນການນຳໃຊ້ AI ຊ່ວຍສະຫຼຸບ ແລະ ຮ່າງເອກະສານ ໂດຍຫ້າມເຜີຍແຜ່ຂໍ້ມູນຊັ້ນຄວາມລັບອອກນອກລະບົບ.',
    content_en:
      'Defines operational guidelines for AI-assisted drafting and summarization while prohibiting external disclosure of classified records.',
  },
  {
    title_lo: 'ແຈ້ງການພາຍໃນ: ຕາຕະລາງພັກປະຈຳປີ ແລະ ການປະຈຳການ ໄຕມາດ 3',
    title_en: 'Internal Circular: Annual Leave & Shift Coverage Schedule Q3',
    type: 'other',
    status: 'in_review',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-hr',
    creatorIdx: 0,
    createdAt: '2026-06-17',
    dueDate: '2026-06-25',
    daysPending: 2,
    box: 'internal',
    content_lo:
      'ໃຫ້ທຸກພາກສ່ວນລົງທະບຽນຕາຕະລາງພັກຜ່ອນໄຕມາດ 3 ເພື່ອຮັບປະກັນການບໍລິການຫ້ອງສາລະບານຢ່າງຕໍ່ເນື່ອງ.',
    content_en:
      'All divisions must register Q3 leave coverage rosters to maintain uninterrupted registry desk service.',
  },
  {
    title_lo: 'ແຈ້ງການພາຍໃນ: ກວດກາຄຸນນະພາບເອກະສານທີ່ຈັດເກັບໃນຄັງດິຈິຕອນ',
    title_en: 'Internal Notice: Quarterly Digital Archive Quality Inspection',
    type: 'official',
    status: 'archived',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-hr',
    creatorIdx: 2,
    createdAt: '2026-03-22',
    dueDate: '2026-03-30',
    daysPending: 0,
    box: 'internal',
    archiveYear: 2026,
    content_lo:
      'ຜົນການກວດກາຄວາມຖືກຕ້ອງຂອງລະຫັດ QR ແລະ ລາຍເຊັນດິຈິຕອນໃນຄັງເອກະສານໄຕມາດ 1 ຄົບຖ້ວນ 100%.',
    content_en:
      'Q1 digital archive audit confirmed 100% QR seal and SHA-256 signature integrity across all archived items.',
  },
  {
    title_lo: 'ແບບຮ່າງຂໍ້ຕົກລົງພາຍໃນ: ໂຄງການຍົກລະດັບຫ້ອງຝຶກອົບຮົມບຸກຄະລາກອນ',
    title_en: 'Internal Draft: Staff Training Center Upgrade Proposal',
    type: 'other',
    status: 'rejected',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-hr',
    creatorIdx: 0,
    createdAt: '2026-06-11',
    dueDate: '2026-06-17',
    daysPending: 0,
    box: 'internal',
    content_lo:
      'ສະເໜີປັບປຸງຫ້ອງຝຶກອົບຮົມຊັ້ນ 3 — ສົ່ງກັບເພື່ອປັບຕາຕະລາງງົບປະມານໃຫ້ສອດຄ່ອງກັບແຜນໄຕມາດ 3.',
    content_en:
      'Proposal to modernize the 3rd-floor training center — returned to align budget phasing with Q3 allocations.',
  },
  // Extra docs to ensure 16+ per category across all statuses, overdue, minutes, orders, circulars, requests
  {
    title_lo: 'ໜັງສືຂາເຂົ້າ: ແຈ້ງຕາຕະລາງກວດສອບລະບົບໄຟຟ້າສຳຮອງຈາກສູນຂໍ້ມູນແຫ່ງຊາດ',
    title_en: 'Incoming Notice: National Data Center Backup Power Inspection',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 2,
    createdAt: '2026-06-06',
    dueDate: '2026-06-12',
    daysPending: 0,
    box: 'inbox',
    content_lo: 'ແຈ້ງຕາຕະລາງການກວດສອບລະບົບ UPS ແລະ ເຄື່ອງປັ່ນໄຟສຳຮອງປະຈຳໄຕມາດ 2.',
    content_en: 'Quarterly inspection schedule for primary UPS arrays and standby generators at the National Data Center.',
  },
  {
    title_lo: 'ໜັງສືຂາເຂົ້າດ່ວນ: ຂໍຂໍ້ມູນສະຖິຕິການນຳໃຊ້ລາຍເຊັນດິຈິຕອນ (ຕ້ອງຕອບກັບ)',
    title_en: 'Urgent Incoming: E-Signature Adoption Statistics Inquiry (Reply Required)',
    type: 'urgent',
    status: 'pending',
    priority: 'urgent',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 2,
    createdAt: '2026-06-17',
    dueDate: '2026-06-19',
    daysPending: 2,
    box: 'inbox',
    content_lo: 'ຫ້ອງວ່າການສຳນັກງານນາຍົກລັດຖະມົນຕີ ຂໍສັງລວມສະຖິຕິການນຳໃຊ້ລາຍເຊັນເອເລັກໂຕຣນິກ 6 ເດືອນຕົ້ນປີ 2026 ພາຍໃນ 48 ຊົ່ວໂມງ.',
    content_en: 'Prime Minister’s Office requests consolidated H1 2026 e-signature adoption metrics within 48 hours.',
  },
  {
    title_lo: 'ໜັງສືຂາເຂົ້າ: ຂໍຄຳເຫັນຮ່າງກົດໝາຍວ່າດ້ວຍການປົກປ້ອງຂໍ້ມູນດິຈິຕອນ',
    title_en: 'Incoming Consultation: Draft Digital Data Protection Decree',
    type: 'official',
    status: 'in_review',
    priority: 'high',
    confidential: true,
    departmentId: 'dept-legal',
    creatorIdx: 2,
    createdAt: '2026-06-10',
    dueDate: '2026-06-15',
    daysPending: 9,
    box: 'inbox',
    content_lo: 'ກະຊວງຍຸຕິທຳ ຂໍຄຳເຫັນປະກອບຕໍ່ຮ່າງດຳລັດວ່າດ້ວຍການຄຸ້ມຄອງ ແລະ ປົກປ້ອງຂໍ້ມູນດິຈິຕອນພາກລັດ.',
    content_en: 'Ministry of Justice requests institutional legal comments on the Draft Public Digital Data Protection Decree.',
  },
  {
    title_lo: 'ໜັງສືຂາເຂົ້າ: ບົດສະເໜີໂຄງການຮ່ວມມືທະນາຄານກາງດ້ານການຢັ້ງຢືນ QR',
    title_en: 'Incoming Proposal: Central Bank Cross-Platform QR Authentication',
    type: 'permit',
    status: 'archived',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-fin',
    creatorIdx: 2,
    createdAt: '2026-02-10',
    dueDate: '2026-02-20',
    daysPending: 0,
    box: 'inbox',
    archiveYear: 2026,
    content_lo: 'ທະນາຄານແຫ່ງ ສປປ ລາວ ສະເໜີການເຊື່ອມຕໍ່ມາດຕະຖານ QR ຢັ້ງຢືນເອກະສານການເງິນ.',
    content_en: 'Bank of the Lao PDR proposal for interoperable QR verification across treasury documents.',
  },
  {
    title_lo: 'ໜັງສືຂາອອກ: ຕອບກັບກະຊວງການເງິນ ກ່ຽວກັບແຜນການປິດບັນຊີກາງປີ',
    title_en: 'Outgoing Reply: Ministry of Finance Mid-Year Closure Confirmation',
    type: 'official',
    status: 'pending',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-18',
    dueDate: '2026-06-22',
    daysPending: 1,
    box: 'outbox',
    content_lo: 'ຢືນຢັນຄວາມພ້ອມຂອງກົມການເງິນໃນການສົ່ງບົດສະຫຼຸບບັນຊີກາງປີ 2026 ຕາມແບບຟອມດິຈິຕອນ.',
    content_en: 'Confirms Finance & Planning readiness to submit H1 2026 reconciled statements in the standardized digital format.',
  },
  {
    title_lo: 'ໜັງສືຂາອອກ: ແຈ້ງມາດຕະຖານຄວາມປອດໄພ API ເຖິງໜ່ວຍງານຄູ່ຮ່ວມງານ',
    title_en: 'Outgoing Circular: Partner Inter-Agency API Security Standards',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-07',
    dueDate: '2026-06-14',
    daysPending: 0,
    box: 'outbox',
    content_lo: 'ແຈ້ງຂໍ້ກຳນົດການເຂົ້າລະຫັດ TLS 1.3 ແລະ OAuth2 ສຳລັບການແລກປ່ຽນເອກະສານລະຫວ່າງກະຊວງ.',
    content_en: 'Communicates mandatory TLS 1.3 and OAuth2 specifications for inter-ministry document exchange gateways.',
  },
  {
    title_lo: 'ໜັງສືຂາອອກ: ຂໍອະນຸມັດງົບປະມານສົມທົບໂຄງການຄລາວພາກພື້ນ',
    title_en: 'Outgoing Request: Co-Funding for Regional Sovereign Cloud Node',
    type: 'permit',
    status: 'in_review',
    priority: 'urgent',
    confidential: true,
    departmentId: 'dept-fin',
    creatorIdx: 5,
    createdAt: '2026-06-13',
    dueDate: '2026-06-17',
    daysPending: 6,
    box: 'outbox',
    content_lo: 'ສະເໜີກະຊວງແຜນການ ແລະ ການລົງທຶນ ພິຈາລະນາອະນຸມັດງົບປະມານສົມທົບສູນຂໍ້ມູນສຳຮອງພາກເໜືອ.',
    content_en: 'Requests Ministry of Planning & Investment co-funding authorization for the northern disaster-recovery cloud node.',
  },
  {
    title_lo: 'ບົດບັນທຶກກອງປະຊຸມ: ຄະນະກຳມະການຫັນເປັນດິຈິຕອນ ປະຈຳເດືອນ ມິຖຸນາ 2026',
    title_en: 'Meeting Minutes: Digital Transformation Steering Committee (June 2026)',
    type: 'official',
    status: 'completed',
    priority: 'high',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-12',
    dueDate: '2026-06-18',
    daysPending: 0,
    box: 'internal',
    content_lo: 'ບັນທຶກມະຕິກອງປະຊຸມຄະນະຊີ້ນຳໂຄງການ E-Office ພ້ອມມອບໝາຍໜ້າວຽກລະອຽດໃຫ້ແຕ່ລະກົມ.',
    content_en: 'Minutes and formal resolutions of the June 2026 E-Office Steering Committee with assigned departmental action items.',
  },
  {
    title_lo: 'ຄຳສັ່ງພາຍໃນ: ແຕ່ງຕັ້ງໜ່ວຍງານຮັບຜິດຊອບຄວາມປອດໄພໄຊເບີ 24/7',
    title_en: 'Internal Order: Establishment of 24/7 Cybersecurity Incident Desk',
    type: 'urgent',
    status: 'completed',
    priority: 'urgent',
    confidential: false,
    departmentId: 'dept-tech',
    creatorIdx: 8,
    createdAt: '2026-06-10',
    dueDate: '2026-06-15',
    daysPending: 0,
    box: 'internal',
    content_lo: 'ຄຳສັ່ງແຕ່ງຕັ້ງທີມງານເຝົ້າລະວັງຄວາມປອດໄພໄຊເບີຕະຫຼອດ 24 ຊົ່ວໂມງ ສຳລັບລະບົບ E-Office ແຫ່ງຊາດ.',
    content_en: 'Executive order establishing a 24/7 Cybersecurity Incident Response Desk overseeing the National E-Office platform.',
  },
  {
    title_lo: 'ໃບສະເໜີພາຍໃນ: ຂໍອະນຸມັດຈັດຊື້ເຄື່ອງສະແກນຄວາມໄວສູງ ສຳລັບຫ້ອງສາລະບານ',
    title_en: 'Internal Purchase Request: High-Speed OCR Scanners for Registry',
    type: 'other',
    status: 'pending',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-16',
    dueDate: '2026-06-24',
    daysPending: 3,
    box: 'internal',
    content_lo: 'ສະເໜີຈັດຊື້ເຄື່ອງສະແກນເອກະສານຄວາມໄວສູງ 4 ເຄື່ອງ ພ້ອມຊອບແວ OCR ພາສາລາວ ສຳລັບຫ້ອງສາລະບານ.',
    content_en: 'Purchase request for 4 duplex high-speed document scanners with Lao OCR bundles for the Central Registry.',
  },
  {
    title_lo: 'ໜັງສືວຽນພາຍໃນ: ລະບຽບການລາພັກ ແລະ ມອບສິດອະນຸມັດຕາງໜ້າ',
    title_en: 'Internal Circular: Leave Request & Approval Delegation Policy',
    type: 'official',
    status: 'completed',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-hr',
    creatorIdx: 10,
    createdAt: '2026-06-08',
    dueDate: '2026-06-14',
    daysPending: 0,
    box: 'internal',
    content_lo: 'ແນະນຳຂັ້ນຕອນການຍື່ນໃບລາພັກອອນລາຍ ແລະ ການຕັ້ງຄ່າມອບສິດອະນຸມັດຕາງໜ້າໃນຊ່ວງໄປວຽກທາງການ.',
    content_en: 'Circular outlining online leave request approvals and mandatory delegation setup during executive travel.',
  },
  {
    title_lo: 'ແບບຮ່າງເກົ່າ (ລົບແລ້ວ): ສະເໜີຊື້ເຄື່ອງພິມສີຊົ່ວຄາວ',
    title_en: 'Deleted Draft: Temporary Color Printer Requisition',
    type: 'other',
    status: 'draft',
    priority: 'normal',
    confidential: false,
    departmentId: 'dept-admin',
    creatorIdx: 0,
    createdAt: '2026-06-01',
    dueDate: '2026-06-15',
    daysPending: 0,
    box: 'drafts',
    content_lo: 'ແບບຮ່າງທີ່ຖືກຍົກເລີກ ແລະ ຍ້າຍໄປຖັງຂີ້ເຫຍື້ອເພື່ອທົດສອບການກູ້ຄືນພາຍໃນ 30 ວັນ.',
    content_en: 'Superseded draft moved to the Recycle Bin to demonstrate 30-day administrative recovery.',
  },
];

function pseudoHash(seed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return `${part(h1)}${part(h2)}${part(h1 ^ 0x5a5a5a5a)}${part(h2 ^ 0x3c3c3c3c)}${part(h1 + h2)}${part(h1 * 3)}${part(h2 * 7)}${part(h1 ^ h2)}`.slice(
    0,
    64
  );
}

const INTERNAL_SUBTYPES: InternalSubtype[] = [
  'memo',
  'notice',
  'request',
  'report',
  'minutes',
  'order',
  'circular',
];

const RECEIVING_CHANNELS: ReceivingChannel[] = ['post', 'hand', 'email', 'fax', 'portal'];
const DELIVERY_METHODS: DeliveryMethod[] = ['email', 'post', 'hand', 'courier', 'online'];
const DELIVERY_STATUSES: Array<'sent' | 'delivered' | 'acknowledged'> = ['sent', 'delivered', 'acknowledged'];
const EXT_ORG_CODES = ['MOF', 'MTC', 'PMO', 'VCA', 'ISO', 'NDC', 'BOL', 'MOJ', 'MPI', 'ASN'];
const TAG_POOL = [
  ['cybersecurity', '2FA', 'compliance'],
  ['budget', 'procurement', 'Q2'],
  ['ISO27001', 'inter-agency', 'permit'],
  ['governance', 'audit', 'digital'],
  ['AI', 'training', 'HR'],
  ['e-signature', 'SLA', 'urgent'],
];

const categoryCounters: Record<'incoming' | 'outgoing' | 'internal', Record<number, number>> = {
  incoming: {},
  outgoing: {},
  internal: {},
};

const RAW_DOCUMENTS: EDocument[] = SEED_DOCS.map((seed, index) => {
  const year = seed.archiveYear || 2026;
  const category: 'incoming' | 'outgoing' | 'internal' =
    seed.box === 'inbox'
      ? 'incoming'
      : seed.box === 'outbox'
      ? 'outgoing'
      : seed.box === 'internal'
      ? 'internal'
      : index % 2 === 0
      ? 'outgoing'
      : 'internal';

  const nextSeq = (categoryCounters[category][year] || 0) + 1;
  categoryCounters[category][year] = nextSeq;
  const seqStr = String(nextSeq).padStart(4, '0');
  const catPrefix = category === 'incoming' ? 'EO-IN' : category === 'outgoing' ? 'EO-OUT' : 'EO-INT';
  const docNumber = seed.box === 'drafts' ? `${catPrefix}-${year}/DFT-${seqStr}` : `${catPrefix}-${year}/${seqStr}`;

  const creator = INITIAL_USERS[seed.creatorIdx] || INITIAL_USERS[0];
  const dept = INITIAL_DEPARTMENTS.find((d) => d.id === seed.departmentId) || INITIAL_DEPARTMENTS[0];
  const orgEntry = INITIAL_ORGANIZATIONS[index % INITIAL_ORGANIZATIONS.length];
  const extOrg = orgEntry.name;
  const extCode = orgEntry.code || EXT_ORG_CODES[index % EXT_ORG_CODES.length];

  const senderOrg: LocalizedText = category === 'incoming' ? extOrg : dept.name;
  const targetDept = INITIAL_DEPARTMENTS[(index + 1) % INITIAL_DEPARTMENTS.length];
  const targetDept2 = INITIAL_DEPARTMENTS[(index + 2) % INITIAL_DEPARTMENTS.length];
  const recipientOrg: LocalizedText =
    category === 'outgoing'
      ? extOrg
      : category === 'incoming'
      ? dept.name
      : targetDept.name;

  const isCompletedOrArchived = seed.status === 'completed' || seed.status === 'archived';
  const isRejected = seed.status === 'rejected';
  const isDraft = seed.status === 'draft';
  const isInReview = seed.status === 'in_review';
  const isInternal = category === 'internal';
  const isIncoming = category === 'incoming';
  const isOutgoing = category === 'outgoing';
  const isSoftDeleted = index === SEED_DOCS.length - 1;

  // Determine confidentiality level (include 2 'secret' docs, several 'confidential', rest 'internal'/'public')
  const confidentialityLevel: ConfidentialityLevel =
    index === 0 || index === 15
      ? 'secret'
      : seed.confidential
      ? 'confidential'
      : isInternal
      ? 'internal'
      : 'public';

  const retentionYears: RetentionYears =
    seed.status === 'archived' ? (index % 3 === 0 ? 'permanent' : index % 2 === 0 ? 10 : 5) : 5;

  const isOverdueStep = !isCompletedOrArchived && !isDraft && seed.daysPending >= 5;

  const workflowSteps: EDocument['workflowSteps'] = isInternal
    ? [
        {
          id: `ws-${index}-1`,
          label: 'Document Created',
          roleType: 'creator',
          assigneeId: creator.id,
          assigneeName: creator.name,
          status: 'completed',
          timestamp: `${seed.createdAt} 09:15`,
          slaHours: 12,
          mode: 'sequential',
        },
        {
          id: `ws-${index}-2`,
          label: 'Head of Department Review',
          roleType: 'approver',
          assigneeId: 'u-2',
          assigneeName: 'Dr. Khamphone Phommasone',
          status: isDraft
            ? 'pending'
            : isCompletedOrArchived
            ? 'completed'
            : isRejected
            ? 'rejected'
            : 'current',
          timestamp: isCompletedOrArchived ? `${seed.dueDate} 11:30` : undefined,
          slaHours: 24,
          escalated: isOverdueStep,
          mode: 'sequential',
        },
        {
          id: `ws-${index}-3`,
          label: 'Publish & Acknowledge',
          roleType: 'acknowledge',
          assigneeId: 'u-3',
          assigneeName: 'Noy Keomany',
          status: isCompletedOrArchived ? 'completed' : 'pending',
          timestamp: isCompletedOrArchived ? `${seed.dueDate} 14:10` : undefined,
          slaHours: 48,
          mode: 'parallel_all',
        },
      ]
    : [
        {
          id: `ws-${index}-1`,
          label: 'Document Created',
          roleType: 'creator',
          assigneeId: creator.id,
          assigneeName: creator.name,
          status: 'completed',
          timestamp: `${seed.createdAt} 09:15`,
          slaHours: 8,
          mode: 'sequential',
        },
        {
          id: `ws-${index}-2`,
          label: 'Registrar Verification',
          roleType: 'registrar',
          assigneeId: 'u-3',
          assigneeName: 'Noy Keomany',
          status: isDraft ? 'pending' : 'completed',
          timestamp: isDraft ? undefined : `${seed.createdAt} 10:05`,
          slaHours: 12,
          mode: 'sequential',
        },
        {
          id: `ws-${index}-3`,
          label: 'Department & Legal Review',
          roleType: 'reviewer',
          assigneeId: 'u-5',
          assigneeName: 'Somphone Phommachanh',
          status: isDraft
            ? 'pending'
            : isInReview
            ? 'current'
            : isRejected
            ? 'rejected'
            : 'completed',
          timestamp: isDraft || isInReview ? undefined : `${seed.createdAt} 14:20`,
          slaHours: 24,
          escalated: isInReview && isOverdueStep,
          mode: 'parallel_all',
        },
        {
          id: `ws-${index}-4`,
          label: 'Executive Approval & Sign',
          roleType: 'approver',
          assigneeId: 'u-2',
          assigneeName: 'Dr. Khamphone Phommasone',
          status: isCompletedOrArchived
            ? 'completed'
            : seed.status === 'pending'
            ? 'current'
            : 'pending',
          timestamp: isCompletedOrArchived ? `${seed.dueDate} 11:30` : undefined,
          slaHours: 24,
          escalated: seed.status === 'pending' && isOverdueStep,
          mode: 'sequential',
        },
        {
          id: `ws-${index}-5`,
          label: 'Number, Seal & Archive',
          roleType: 'registrar',
          assigneeId: 'u-3',
          assigneeName: 'Noy Keomany',
          status: seed.status === 'archived' ? 'completed' : 'pending',
          timestamp: seed.status === 'archived' ? `${seed.dueDate} 16:00` : undefined,
          slaHours: 12,
          mode: 'sequential',
        },
      ];

  // Specific internal subtypes for enriched demo docs
  const specificSubtype: InternalSubtype | undefined = !isInternal
    ? undefined
    : seed.title_en.includes('Meeting Minutes')
    ? 'minutes'
    : seed.title_en.includes('Internal Order')
    ? 'order'
    : seed.title_en.includes('Purchase Request')
    ? 'request'
    : seed.title_en.includes('Circular')
    ? 'circular'
    : INTERNAL_SUBTYPES[index % INTERNAL_SUBTYPES.length];

  const isPinnedNotice =
    isInternal &&
    isCompletedOrArchived &&
    (seed.title_en.includes('Internal Order') || seed.title_en.includes('Mid-Year Performance Report'));

  const isReplyRequiredIncoming = isIncoming && (index === 0 || seed.title_en.includes('Reply Required'));

  const docId = `doc-${index + 1}`;

  return {
    id: docId,
    docNumber,
    category,
    title_lo: seed.title_lo,
    title_en: seed.title_en,
    title: seed.title_lo,
    summary: seed.content_en.slice(0, 140),
    type: seed.type,
    status: seed.status,
    priority: seed.priority,
    confidential: confidentialityLevel === 'confidential' || confidentialityLevel === 'secret',
    confidentialityLevel,
    departmentId: seed.departmentId,
    creatorId: creator.id,
    creatorName: creator.name,
    senderOrg,
    recipientOrg,
    recipients: isOutgoing
      ? [extOrg.en]
      : isInternal
      ? [targetDept.name.en, targetDept2.name.en]
      : ['Dr. Khamphone Phommasone', 'Noy Keomany'],
    createdAt: seed.createdAt,
    updatedAt: seed.createdAt,
    dueDate: seed.dueDate,
    daysPending: seed.daysPending,
    box: seed.box,
    content: seed.content_lo,
    content_lo: seed.content_lo,
    content_en: seed.content_en,
    tags: TAG_POOL[index % TAG_POOL.length],
    version: isCompletedOrArchived ? 2 : 1,
    isArchived: seed.status === 'archived',
    retentionYears,
    legalHold: seed.status === 'archived' && index === 8,
    isDeleted: isSoftDeleted,
    deletedAt: isSoftDeleted ? '2026-06-15 10:00:00' : undefined,
    archiveYear: seed.archiveYear,
    qrCode: `EOFFICE-VERIFY-${year}-${catPrefix}-${seqStr}`,
    // Incoming specifics
    incomingStage: isIncoming
      ? seed.status === 'archived'
        ? 'archived'
        : seed.status === 'completed'
        ? 'completed'
        : seed.status === 'rejected'
        ? 'rejected'
        : seed.status === 'in_review'
        ? 'in_progress'
        : index % 5 === 0
        ? 'registered'
        : 'directed'
      : undefined,
    receivingChannel: isIncoming ? RECEIVING_CHANNELS[index % RECEIVING_CHANNELS.length] : undefined,
    senderOrgId: isIncoming ? orgEntry.id : undefined,
    originalDocNo: isIncoming ? `${extCode}-${year}/${String(410 + index * 17).padStart(4, '0')}` : undefined,
    receivedDate: isIncoming ? seed.createdAt : undefined,
    receivedTime: isIncoming ? '09:30' : undefined,
    pageCount: isIncoming ? 3 + (index % 8) : undefined,
    receivedStampApplied: isIncoming ? index % 2 === 0 : undefined,
    directive:
      isIncoming && index % 5 !== 0
        ? {
            text: isReplyRequiredIncoming
              ? 'Analyze impact across departments and prepare a formal outgoing response prior to the deadline.'
              : 'Review attached circular and coordinate implementation with relevant unit heads.',
            action: isReplyRequiredIncoming ? 'reply_required' : index % 2 === 0 ? 'for_action' : 'for_comment',
            directedBy: 'Dr. Sengphet Luangrath',
            directedAt: `${seed.createdAt} 11:15`,
            primaryDeptId: seed.departmentId,
            primaryPerson: INITIAL_USERS[(index + 1) % 10].name,
            coHandlers: [targetDept.name.en],
            deadline: seed.dueDate,
          }
        : undefined,
    assignedDeptId: isIncoming ? (index % 5 === 0 ? undefined : seed.departmentId) : undefined,
    assignedPersonName: isIncoming && index % 5 !== 0 ? INITIAL_USERS[(index + 1) % 10].name : undefined,
    assignedInstruction: isIncoming && index % 5 !== 0 ? 'Review compliance impact and prepare formal reply before deadline.' : undefined,
    acknowledgedBy: isIncoming && isCompletedOrArchived ? [creator.name, 'Dr. Khamphone Phommasone'] : isIncoming && isInReview ? [creator.name] : [],
    progressNotes:
      isIncoming && isInReview
        ? [
            {
              id: `pn-${index}-1`,
              author: INITIAL_USERS[(index + 1) % 10].name,
              text: 'Initial compliance verification completed; compiling annex data.',
              timestamp: `${seed.createdAt} 15:40`,
            },
          ]
        : [],
    // Outgoing specifics
    outgoingStage: isOutgoing
      ? seed.status === 'draft'
        ? 'draft'
        : seed.status === 'archived'
        ? 'archived'
        : seed.status === 'rejected'
        ? 'rejected'
        : seed.status === 'completed'
        ? 'sent'
        : seed.status === 'in_review'
        ? 'pending_review'
        : 'pending_approval'
      : undefined,
    recipientOrgIds: isOutgoing ? [orgEntry.id] : undefined,
    distributionList: isOutgoing ? [orgEntry.name.en, 'Archive Registry Copy'] : undefined,
    deliveryMethod: isOutgoing && isCompletedOrArchived ? DELIVERY_METHODS[index % DELIVERY_METHODS.length] : undefined,
    trackingNumber: isOutgoing && isCompletedOrArchived ? `LA-EMS-${year}${seqStr}` : undefined,
    sentDate: isOutgoing && isCompletedOrArchived ? seed.dueDate : undefined,
    deliveryStatus: isOutgoing && isCompletedOrArchived ? DELIVERY_STATUSES[index % DELIVERY_STATUSES.length] : undefined,
    sealApplied: isOutgoing && isCompletedOrArchived,
    lockedAfterSign: isOutgoing && isCompletedOrArchived,
    emailSendLog:
      isOutgoing && isCompletedOrArchived
        ? [
            {
              id: `eml-${index}-1`,
              to: orgEntry.email,
              sentAt: `${seed.dueDate} 14:05`,
              status: 'delivered',
            },
          ]
        : [],
    // Internal specifics
    toDepartmentIds: isInternal ? (index % 3 === 0 ? [targetDept.id, targetDept2.id] : [targetDept.id]) : undefined,
    broadcastAllStaff: isInternal ? index % 4 === 0 : undefined,
    ccList: isInternal ? ['Noy Keomany', 'Somphone Phommachanh'] : undefined,
    readReceipts: isInternal
      ? [
          {
            userId: creator.id,
            userName: creator.name,
            deliveredAt: `${seed.createdAt} 09:16`,
            readAt: `${seed.createdAt} 09:20`,
            acknowledgedAt: `${seed.createdAt} 09:22`,
            status: 'acknowledged',
          },
          {
            userId: 'u-2',
            userName: 'Dr. Khamphone Phommasone',
            deliveredAt: `${seed.createdAt} 09:16`,
            readAt: isCompletedOrArchived || isInReview ? `${seed.createdAt} 11:45` : '',
            acknowledgedAt: isCompletedOrArchived ? `${seed.createdAt} 11:50` : undefined,
            status: isCompletedOrArchived ? 'acknowledged' : isInReview ? 'read' : 'delivered',
          },
          {
            userId: 'u-5',
            userName: 'Somphone Phommachanh',
            deliveredAt: `${seed.createdAt} 09:16`,
            readAt: isCompletedOrArchived ? `${seed.createdAt} 13:10` : '',
            status: isCompletedOrArchived ? 'read' : 'delivered',
          },
          {
            userId: 'u-7',
            userName: 'Bounmy Saysavanh',
            deliveredAt: `${seed.createdAt} 09:16`,
            readAt: '',
            status: 'delivered',
          },
        ]
      : undefined,
    internalSubtype: specificSubtype,
    allowedUserIds:
      confidentialityLevel === 'secret'
        ? ['u-2', 'u-4', 'u-19', creator.id]
        : seed.confidential
        ? [creator.id, 'u-2', 'u-3', 'u-4', 'u-5', 'u-7', 'u-19']
        : undefined,
    pinnedNotice: isPinnedNotice,
    noticeExpiryDate: isPinnedNotice ? '2026-07-31' : undefined,
    actionItems:
      specificSubtype === 'minutes' || specificSubtype === 'order'
        ? [
            {
              id: `ai-${index}-1`,
              docId,
              docNumber,
              title:
                specificSubtype === 'minutes'
                  ? 'Finalize departmental 2FA enrollment audit report'
                  : 'Publish 24/7 Incident Response escalation contacts',
              ownerName: 'Phonesavanh Xayyavong',
              ownerId: 'u-9',
              dueDate: '2026-06-25',
              status: 'open',
            },
            {
              id: `ai-${index}-2`,
              docId,
              docNumber,
              title:
                specificSubtype === 'minutes'
                  ? 'Deploy Lao OCR training handbook to all registrars'
                  : 'Test automated backup failover notification alerts',
              ownerName: 'Noy Keomany',
              ownerId: 'u-3',
              dueDate: '2026-06-28',
              status: 'done',
            },
          ]
        : [],
    internalPayload:
      specificSubtype === 'minutes'
        ? {
            meetingDate: seed.createdAt,
            attendees: 'Dr. Sengphet Luangrath, Dr. Khamphone Phommasone, Somphone Phommachanh, Noy Keomany',
            agenda: '1. H1 E-Office Adoption KPIs · 2. Lao OCR Rollout · 3. Archive Security Compliance',
          }
        : specificSubtype === 'request' && seed.title_en.includes('Purchase')
        ? {
            purchaseItems: [
              { name: 'Duplex High-Speed Document Scanner (A4/A3)', qty: 4, unitPrice: 12500000 },
              { name: 'Lao/EN Enterprise OCR Software License', qty: 4, unitPrice: 3200000 },
            ],
          }
        : undefined,
    relatedDocIds: [],
    workflowSteps,
    comments: [
      {
        id: `cm-${index}-1`,
        authorId: 'u-3',
        authorName: 'Noy Keomany',
        authorRole: 'registrar',
        text: 'Document registered and assigned tracking sequence. Formatting verified against institutional standards.',
        timestamp: `${seed.createdAt} 10:12`,
        visibility: 'public',
      },
      ...(isRejected
        ? [
            {
              id: `cm-${index}-2`,
              authorId: 'u-7',
              authorName: 'Bounmy Saysavanh',
              authorRole: 'approver' as const,
              text: 'Please attach the updated legal statutory reference clause before resubmission.',
              timestamp: `${seed.dueDate} 09:40`,
              visibility: 'public' as const,
            },
          ]
        : []),
    ],
    versions: [
      {
        version: 'v1.0',
        updatedBy: creator.name,
        timestamp: `${seed.createdAt} 09:15`,
        summary: 'Initial official draft created',
      },
      ...(isCompletedOrArchived
        ? [
            {
              version: 'v1.1',
              updatedBy: 'Dr. Khamphone Phommasone',
              timestamp: `${seed.dueDate} 11:30`,
              summary: 'Approved and digitally signed with SHA-256 seal',
            },
          ]
        : []),
    ],
    attachments: [
      {
        id: `att-${index}-1`,
        name: `${docNumber.replace(/\//g, '_')}_official.pdf`,
        size: '428 KB',
        type: 'pdf',
        isMain: true,
        scanStatus: 'clean',
        version: 'v1.0',
        uploadedAt: `${seed.createdAt} 09:15`,
      },
      ...(index % 2 === 0
        ? [
            {
              id: `att-${index}-2`,
              name: `Annex_Reference_${seqStr}.xlsx`,
              size: '164 KB',
              type: 'xlsx' as const,
              isMain: false,
              scanStatus: 'clean' as const,
              version: 'v1.0',
              uploadedAt: `${seed.createdAt} 09:18`,
            },
          ]
        : []),
    ],
    signature: isCompletedOrArchived
      ? {
          signerName: 'Dr. Khamphone Phommasone',
          signerTitle: 'Director General',
          signedAt: `${seed.dueDate} 11:30:14 ICT`,
          hash: pseudoHash(docNumber + seed.title_en),
          signatureText: 'Khamphone Phommasone',
          position: 'bottom-right',
          verifiedBy2FA: true,
        }
      : undefined,
  };
});

// Wire 3 realistic Incoming <-> Outgoing reply pairs bidirectionally
const incomingDocsRef = RAW_DOCUMENTS.filter((d) => d.category === 'incoming' && !d.isDeleted);
const outgoingDocsRef = RAW_DOCUMENTS.filter((d) => d.category === 'outgoing' && d.box === 'outbox' && !d.isDeleted);
for (let pairIdx = 0; pairIdx < 3; pairIdx++) {
  const inDoc = incomingDocsRef[pairIdx + 1];
  const outDoc = outgoingDocsRef[pairIdx];
  if (inDoc && outDoc) {
    outDoc.replyToDocId = inDoc.id;
    outDoc.relatedDocIds = Array.from(new Set([...(outDoc.relatedDocIds || []), inDoc.id]));
    inDoc.relatedDocIds = Array.from(new Set([...(inDoc.relatedDocIds || []), outDoc.id]));
  }
}

export const INITIAL_DOCUMENTS: EDocument[] = RAW_DOCUMENTS;

export const INITIAL_WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'wf-tpl-1',
    name: 'Outgoing Official Approval (4 Steps)',
    description: 'Reviewer → Department Head → Legal Review (Parallel) → Director Sign-off',
    category: 'outgoing',
    docType: 'official',
    conditionRule: 'Standard outgoing official letters',
    steps: [
      { id: 'st-1', label: 'Reviewer Check', roleType: 'reviewer', assigneeId: 'u-12', assigneeName: 'Sithiphone Manivong', slaHours: 12, mode: 'sequential' },
      { id: 'st-2', label: 'Department Head', roleType: 'approver', assigneeId: 'u-5', assigneeName: 'Somphone Phommachanh', slaHours: 24, mode: 'sequential' },
      { id: 'st-3', label: 'Legal & Finance Check', roleType: 'reviewer', assigneeId: 'u-27', assigneeName: 'Souvanna Phengsavanh', slaHours: 24, mode: 'parallel_all' },
      { id: 'st-4', label: 'Director Sign-off', roleType: 'signer', assigneeId: 'u-19', assigneeName: 'Dr. Sengphet Luangrath', slaHours: 24, mode: 'sequential' },
    ],
  },
  {
    id: 'wf-tpl-2',
    name: 'Incoming Directive & Assignment (3 Steps)',
    description: 'Registrar Intake → Director Directive → Department Handler Action',
    category: 'incoming',
    docType: 'urgent',
    conditionRule: 'All incoming official & urgent correspondence',
    steps: [
      { id: 'st-in-1', label: 'Registrar Intake', roleType: 'registrar', assigneeId: 'u-3', assigneeName: 'Noy Keomany', slaHours: 4, mode: 'sequential' },
      { id: 'st-in-2', label: 'Executive Directing', roleType: 'director', assigneeId: 'u-19', assigneeName: 'Dr. Sengphet Luangrath', slaHours: 12, mode: 'sequential' },
      { id: 'st-in-3', label: 'Handler Execution', roleType: 'acknowledge', assigneeId: 'u-2', assigneeName: 'Dr. Khamphone Phommasone', slaHours: 48, mode: 'parallel_any' },
    ],
  },
  {
    id: 'wf-tpl-3',
    name: 'Internal Memo / Notice Fast Route (2 Steps)',
    description: 'Head of Department Approval → Publish & Read Tracking',
    category: 'internal',
    docType: 'memo',
    conditionRule: 'Internal memos, notices, and circulars',
    steps: [
      { id: 'st-m-1', label: 'Head of Department', roleType: 'approver', assigneeId: 'u-2', assigneeName: 'Dr. Khamphone Phommasone', slaHours: 12, mode: 'sequential' },
      { id: 'st-m-2', label: 'Publish & Acknowledge', roleType: 'acknowledge', assigneeId: 'u-3', assigneeName: 'Noy Keomany', slaHours: 48, mode: 'parallel_all' },
    ],
  },
  {
    id: 'wf-tpl-4',
    name: 'Internal Request (Leave / Purchase / Travel)',
    description: 'Head of Department → Finance / HR Verification → Director Approval',
    category: 'internal',
    docType: 'request',
    conditionRule: 'Requests or procurement exceeding 10,000,000 LAK',
    steps: [
      { id: 'st-r-1', label: 'Head of Department', roleType: 'approver', assigneeId: 'u-2', assigneeName: 'Dr. Khamphone Phommasone', slaHours: 12, mode: 'sequential' },
      { id: 'st-r-2', label: 'Finance / HR Verification', roleType: 'reviewer', assigneeId: 'u-28', assigneeName: 'Khamphoui Chanthala', slaHours: 24, mode: 'parallel_all' },
      { id: 'st-r-3', label: 'Director Final Sign-off', roleType: 'director', assigneeId: 'u-19', assigneeName: 'Dr. Sengphet Luangrath', slaHours: 24, mode: 'sequential' },
    ],
  },
];

export const INITIAL_SAVED_SIGNATURES: SavedSignature[] = [
  {
    id: 'sig-1',
    name: 'Official Executive Cursive',
    mode: 'type',
    typedText: 'Dr. Khamphone Phommasone',
    fontStyle: 'italic font-serif',
    isDefault: true,
    createdAt: '2026-01-10',
  },
  {
    id: 'sig-2',
    name: 'Initials Stamp (KP)',
    mode: 'type',
    typedText: 'K. Phommasone',
    fontStyle: 'font-semibold tracking-wider italic',
    isDefault: false,
    createdAt: '2026-03-04',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: {
      lo: 'ເອກະສານດ່ວນລໍຖ້າອະນຸມັດ',
      en: 'Urgent Document Pending Approval',
    },
    description: {
      lo: 'EO-IN-2026/0001: ມາດຕະການຍົກລະດັບຄວາມປອດໄພໄຊເບີ ລໍຖ້າການພິຈາລະນາ (5 ມື້)',
      en: 'EO-IN-2026/0001: Cybersecurity Hardening Directive awaiting review (5 days)',
    },
    timestamp: { lo: '10 ນາທີກ່ອນ', en: '10m ago' },
    read: false,
    documentId: 'doc-1',
    kind: 'approval',
  },
  {
    id: 'notif-2',
    title: {
      lo: 'ເອກະສານເກີນກຳນົດເວລາ (Overdue)',
      en: 'Overdue Approval Reminder',
    },
    description: {
      lo: 'EO-IN-2026/0002: ຂໍອະນຸມັດງົບປະມານເຊີບເວີ ຄ້າງອະນຸມັດ 7 ມື້',
      en: 'EO-IN-2026/0002: Backup Server Budget Request has been pending for 7 days',
    },
    timestamp: { lo: '1 ຊົ່ວໂມງກ່ອນ', en: '1h ago' },
    read: false,
    documentId: 'doc-2',
    kind: 'overdue',
  },
  {
    id: 'notif-3',
    title: {
      lo: 'ໃກ້ຄົບກຳນົດພາຍໃນ 1 ມື້',
      en: 'Due Soon (1 Day Remaining)',
    },
    description: {
      lo: 'EO-IN-2026/0013: ຂໍຂໍ້ມູນສະຖິຕິລາຍເຊັນດິຈິຕອນ ຕ້ອງຕອບກັບພາຍໃນມື້ອື່ນ',
      en: 'EO-IN-2026/0013: E-Signature Adoption Inquiry requires reply by tomorrow',
    },
    timestamp: { lo: '2 ຊົ່ວໂມງກ່ອນ', en: '2h ago' },
    read: false,
    documentId: 'doc-41',
    kind: 'due_soon',
  },
  {
    id: 'notif-4',
    title: {
      lo: 'ລົງລາຍເຊັນດິຈິຕອນສຳເລັດ',
      en: 'Document Digitally Signed',
    },
    description: {
      lo: 'EO-OUT-2026/0001 ໄດ້ຮັບການລົງນາມໂດຍ Dr. Khamphone ພ້ອມລະຫັດ QR',
      en: 'EO-OUT-2026/0001 was cryptographically signed by Dr. Khamphone',
    },
    timestamp: { lo: '3 ຊົ່ວໂມງກ່ອນ', en: '3h ago' },
    read: false,
    documentId: 'doc-4',
    kind: 'signed',
  },
  {
    id: 'notif-5',
    title: {
      lo: 'ມອບໝາຍເອກະສານໃໝ່',
      en: 'New Document Assigned',
    },
    description: {
      lo: 'Dr. Sengphet ໄດ້ສັ່ງການມອບໝາຍ EO-IN-2026/0003 ໃຫ້ກົມກົດໝາຍ',
      en: 'Dr. Sengphet directed and assigned EO-IN-2026/0003 to Legal & Compliance',
    },
    timestamp: { lo: 'ມື້ວານນີ້', en: 'Yesterday' },
    read: true,
    documentId: 'doc-3',
    kind: 'assigned',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: '2026-06-19 09:42:10',
    userId: 'u-2',
    userName: 'Dr. Khamphone Phommasone',
    userRole: 'approver',
    action: 'sign',
    target: 'EO-OUT-2026/0001',
    docId: 'doc-4',
    details: 'Applied cryptographic digital signature (SHA-256 verified)',
    beforeValue: 'status: pending_approval',
    afterValue: 'status: completed (signed)',
    ipAddress: '10.24.18.42',
  },
  {
    id: 'aud-2',
    timestamp: '2026-06-19 08:55:04',
    userId: 'u-1',
    userName: 'Somsack Vongphachanh',
    userRole: 'creator',
    action: 'create',
    target: 'EO-INT-2026/0005',
    docId: 'doc-5',
    details: 'Created draft document using AI Draft assistant',
    beforeValue: 'none',
    afterValue: 'v1.0 (pending)',
    ipAddress: '10.24.12.19',
  },
  {
    id: 'aud-3',
    timestamp: '2026-06-18 16:31:22',
    userId: 'u-3',
    userName: 'Noy Keomany',
    userRole: 'registrar',
    action: 'assign_number',
    target: 'EO-IN-2026/0005',
    docId: 'doc-10',
    details: 'Assigned official registry number and routed to Digital Technology',
    beforeValue: 'unregistered',
    afterValue: 'EO-IN-2026/0005',
    ipAddress: '10.24.10.08',
  },
  {
    id: 'aud-4',
    timestamp: '2026-06-18 14:15:47',
    userId: 'u-7',
    userName: 'Bounmy Saysavanh',
    userRole: 'approver',
    action: 'reject',
    target: 'EO-OUT-2026/0003',
    docId: 'doc-13',
    details: 'Returned document with legal statutory reference revision request',
    beforeValue: 'status: in_review',
    afterValue: 'status: rejected',
    ipAddress: '10.24.15.61',
  },
  {
    id: 'aud-5',
    timestamp: '2026-06-18 11:08:30',
    userId: 'u-4',
    userName: 'Anousone Sisavath',
    userRole: 'admin',
    action: 'security',
    target: 'System Policy',
    details: 'Enabled mandatory 2FA requirement for all Executive Signers',
    beforeValue: 'require2FA: false',
    afterValue: 'require2FA: true',
    ipAddress: '10.24.01.02',
  },
];

export const INITIAL_RBAC: RbacMatrix = {
  creator: {
    viewDoc: true,
    createDoc: true,
    editDoc: true,
    routeDoc: true,
    approveDoc: false,
    signDoc: false,
    assignDocNumber: false,
    dispatchDoc: false,
    archiveDoc: false,
    deleteDoc: false,
    exportDoc: true,
    viewConfidential: false,
    manageWorkflows: false,
    manageUsers: false,
    viewAuditLog: false,
  },
  reviewer: {
    viewDoc: true,
    createDoc: true,
    editDoc: true,
    routeDoc: true,
    approveDoc: false,
    signDoc: false,
    assignDocNumber: false,
    dispatchDoc: false,
    archiveDoc: false,
    deleteDoc: false,
    exportDoc: true,
    viewConfidential: true,
    manageWorkflows: false,
    manageUsers: false,
    viewAuditLog: false,
  },
  approver: {
    viewDoc: true,
    createDoc: true,
    editDoc: true,
    routeDoc: true,
    approveDoc: true,
    signDoc: true,
    assignDocNumber: false,
    dispatchDoc: false,
    archiveDoc: false,
    deleteDoc: false,
    exportDoc: true,
    viewConfidential: true,
    manageWorkflows: true,
    manageUsers: false,
    viewAuditLog: false,
  },
  director: {
    viewDoc: true,
    createDoc: true,
    editDoc: true,
    routeDoc: true,
    approveDoc: true,
    signDoc: true,
    assignDocNumber: false,
    dispatchDoc: false,
    archiveDoc: true,
    deleteDoc: false,
    exportDoc: true,
    viewConfidential: true,
    manageWorkflows: true,
    manageUsers: false,
    viewAuditLog: true,
  },
  registrar: {
    viewDoc: true,
    createDoc: true,
    editDoc: true,
    routeDoc: true,
    approveDoc: false,
    signDoc: false,
    assignDocNumber: true,
    dispatchDoc: true,
    archiveDoc: true,
    deleteDoc: false,
    exportDoc: true,
    viewConfidential: true,
    manageWorkflows: true,
    manageUsers: false,
    viewAuditLog: true,
  },
  legal_finance: {
    viewDoc: true,
    createDoc: true,
    editDoc: true,
    routeDoc: true,
    approveDoc: true,
    signDoc: false,
    assignDocNumber: false,
    dispatchDoc: false,
    archiveDoc: false,
    deleteDoc: false,
    exportDoc: true,
    viewConfidential: true,
    manageWorkflows: false,
    manageUsers: false,
    viewAuditLog: true,
  },
  auditor: {
    viewDoc: true,
    createDoc: false,
    editDoc: false,
    routeDoc: false,
    approveDoc: false,
    signDoc: false,
    assignDocNumber: false,
    dispatchDoc: false,
    archiveDoc: false,
    deleteDoc: false,
    exportDoc: true,
    viewConfidential: true,
    manageWorkflows: false,
    manageUsers: false,
    viewAuditLog: true,
  },
  admin: {
    viewDoc: true,
    createDoc: true,
    editDoc: true,
    routeDoc: true,
    approveDoc: true,
    signDoc: true,
    assignDocNumber: true,
    dispatchDoc: true,
    archiveDoc: true,
    deleteDoc: true,
    exportDoc: true,
    viewConfidential: true,
    manageWorkflows: true,
    manageUsers: true,
    viewAuditLog: true,
  },
};

export const INITIAL_SETTINGS: SystemSettings = {
  organizationName: {
    lo: 'ຫ້ອງການບໍລິຫານດິຈິຕອນແຫ່ງຊາດ',
    en: 'National Digital Administration Office',
  },
  docNumberPrefix: 'EO-2026',
  sessionTimeoutMinutes: 30,
  require2FAForSigners: true,
  autoArchiveCompletedDays: 90,
  numberingConfig: {
    incoming: {
      prefix: 'EO-IN',
      padding: 4,
      resetYearly: true,
      nextSeq: (categoryCounters.incoming[2026] || 0) + 1,
    },
    outgoing: {
      prefix: 'EO-OUT',
      padding: 4,
      resetYearly: true,
      nextSeq: (categoryCounters.outgoing[2026] || 0) + 1,
    },
    internal: {
      prefix: 'EO-INT',
      padding: 4,
      resetYearly: true,
      nextSeq: (categoryCounters.internal[2026] || 0) + 1,
    },
  },
};

export const MONTHLY_PERFORMANCE_DATA = [
  { monthNum: 1, incoming: 54, outgoing: 42, internal: 38, completed: 118, avgDays: 2.9 },
  { monthNum: 2, incoming: 68, outgoing: 51, internal: 44, completed: 146, avgDays: 2.6 },
  { monthNum: 3, incoming: 79, outgoing: 63, internal: 52, completed: 175, avgDays: 2.4 },
  { monthNum: 4, incoming: 64, outgoing: 55, internal: 49, completed: 154, avgDays: 2.2 },
  { monthNum: 5, incoming: 92, outgoing: 74, internal: 61, completed: 209, avgDays: 2.0 },
  { monthNum: 6, incoming: 108, outgoing: 86, internal: 72, completed: 244, avgDays: 1.8 },
  { monthNum: 7, incoming: 96, outgoing: 79, internal: 68, completed: 221, avgDays: 1.9 },
  { monthNum: 8, incoming: 112, outgoing: 91, internal: 76, completed: 256, avgDays: 1.7 },
  { monthNum: 9, incoming: 104, outgoing: 84, internal: 70, completed: 239, avgDays: 1.8 },
  { monthNum: 10, incoming: 118, outgoing: 95, internal: 82, completed: 271, avgDays: 1.6 },
  { monthNum: 11, incoming: 126, outgoing: 102, internal: 88, completed: 292, avgDays: 1.5 },
  { monthNum: 12, incoming: 134, outgoing: 109, internal: 94, completed: 312, avgDays: 1.5 },
];

export const AVG_APPROVAL_TREND_DATA = [
  { monthNum: 1, days: 2.9 },
  { monthNum: 2, days: 2.6 },
  { monthNum: 3, days: 2.4 },
  { monthNum: 4, days: 2.2 },
  { monthNum: 5, days: 2.0 },
  { monthNum: 6, days: 1.8 },
];

export function generateSha256Mock(input: string): string {
  return pseudoHash(input + Date.now().toString());
}
