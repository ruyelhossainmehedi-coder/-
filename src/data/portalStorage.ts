import {
  AdmissionApplication,
  AdmissionCustomField,
  AdmissionStatus,
  AttendanceRecord,
  AttendanceStatus,
  CLASSROOM_IMAGE_URL,
  CustomFieldType,
  HERO_IMAGE_URL,
  NoticeCategory,
  NoticeItem,
  PLAYGROUND_IMAGE_URL,
  SchoolPhoto,
  SiteSettings,
  StudentResult,
  TEACHER_PORTRAIT_1_URL,
  TEACHER_PORTRAIT_2_URL,
  TeacherAccount,
  TeacherProfile,
} from '../types/portal';

export const STORAGE_KEYS = {
  news: 'mka_news',
  results: 'mka_results',
  admissions: 'mka_admissions',
  admissionFields: 'mka_admission_fields',
  siteSettings: 'mka_site_settings',
  ticker: 'mka_ticker',
  activeAccount: 'mka_active_teacher_session',
  teachers: 'mka_teachers',
  gallery: 'mka_gallery',
  attendance: 'mka_attendance',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  academyName: 'মিছিরা খাতুন একাডেমি',
  heroTitle: 'জ্ঞান, শৃঙ্খলা ও মানবিক শিক্ষার নির্ভরযোগ্য প্রতিষ্ঠান',
  heroSubtitle:
    'মিছিরা খাতুন একাডেমির অফিসিয়াল একাডেমিক পোর্টালে স্বাগতম। এখান থেকে সর্বশেষ নোটিশ, ক্লাস রুটিন, পরীক্ষার ফলাফল এবং অনলাইন ভর্তির আবেদন সহজেই সম্পন্ন করতে পারবেন।',
  schoolHours: 'সকাল ৯:০০ – বিকাল ৩:৩০',
  classRange: 'শিশু – পঞ্চম শ্রেণি',
  academicYear: '২০২৬',
  admissionBanner: '২০২৬ ভর্তি চলছে',
  tickerText:
    'স্বাগতম মিছিরা খাতুন একাডেমিতে। ২০২৬ শিক্ষাবর্ষের ভর্তি কার্যক্রম শুরু হয়েছে। ফলাফল দেখতে "বার্ষিক পরীক্ষার ফলাফল প্রকাশ" নোটিশে ক্লিক করুন।',
  admissionInstructions:
    'অনলাইন আবেদনের পর পরবর্তীতে সশরীরে স্কুলে এসে শিক্ষার্থীর জন্ম নিবন্ধন কার্ড এবং পিতামাতার এনআইডি (NID) কার্ড জমা দিতে হবে।',
  requiredDocuments: [
    'শিক্ষার্থীর জন্ম নিবন্ধন সনদের মূল কপি ও ফটোকপি',
    'পিতা ও মাতার জাতীয় পরিচয়পত্র (NID) কার্ডের ফটোকপি',
    'পাসপোর্ট সাইজের ২ কপি সদ্য তোলা রঙিন ছবি',
    'পূর্ববর্তী শ্রেণির প্রশংসাপত্র (প্রযোজ্য ক্ষেত্রে)',
  ],
  contactAddress: 'মিছিরা খাতুন একাডেমি প্রাঙ্গণ',
  contactPhone: '০১৭০০-০০০০০০',
  teacherPasscode: 'MKA@2026',
};

export const DEFAULT_ADMISSION_FIELDS: AdmissionCustomField[] = [
  {
    id: 'motherName',
    label: 'মাতার নাম',
    type: CustomFieldType.TEXT,
    required: true,
  },
  {
    id: 'birthRegNo',
    label: 'জন্ম নিবন্ধন নম্বর',
    type: CustomFieldType.TEXT,
    required: false,
  },
  {
    id: 'dob',
    label: 'জন্ম তারিখ',
    type: CustomFieldType.DATE,
    required: false,
  },
];

export const DEFAULT_NOTICES: NoticeItem[] = [
  {
    id: 2,
    title: 'বার্ষিক পরীক্ষার ফলাফল প্রকাশ',
    type: NoticeCategory.NOTICE,
    date: '২০২৬-০১-০৫',
    pinned: true,
    content:
      'সকল শিক্ষার্থী ও সম্মানিত অভিভাবকবৃন্দকে জানানো যাচ্ছে যে বার্ষিক পরীক্ষার ফলাফল প্রকাশিত হয়েছে। এই নোটিশের নিচে প্রদত্ত অনুসন্ধান ফর্মে শিক্ষার্থীর রোল নম্বর, নাম অথবা রেজিস্ট্রেশন নম্বর লিখে সার্চ করলেই বোর্ডের ফলাফল শিটের মতো সরাসরি ফলাফল দেখা যাবে।',
  },
  {
    id: 1,
    title: '২০২৬ সালের নতুন ক্লাস রুটিন',
    type: NoticeCategory.ROUTINE,
    date: '২০২৬-০১-০১',
    pinned: true,
    content:
      'সকল শ্রেণির জন্য ২০২৬ শিক্ষাবর্ষের নতুন সময়সূচি নির্ধারণ করা হয়েছে:\n\nশিশু শ্রেণি: সকাল ৯:০০ – ১১:০০\n১ম শ্রেণি: সকাল ৯:০০ – ১১:৩০\n২য় শ্রেণি: সকাল ১০:০০ – ১২:৩০\n৩য় শ্রেণি: সকাল ১১:০০ – দুপুর ১:৩০\n৪র্থ শ্রেণি: দুপুর ১২:০০ – ২:৩০\n৫ম শ্রেণি: দুপুর ১:০০ – ৩:৩০\n\nপ্রতিদিন নির্ধারিত সময়ের ১৫ মিনিট পূর্বে শিক্ষার্থীদের বিদ্যালয়ে উপস্থিত থাকতে অনুরোধ করা হলো।',
  },
  {
    id: 3,
    title: 'নতুন শিক্ষাবর্ষের বই বিতরণ ও অভিভাবক সমাবেশ',
    type: NoticeCategory.NOTICE,
    date: '২০২৬-০১-১০',
    content:
      'আগামী ১৫ জানুয়ারি সকাল ১০টায় একাডেমি প্রাঙ্গণে নতুন শিক্ষাবর্ষের পাঠ্যবই বিতরণ এবং সংক্ষিপ্ত অভিভাবক মতবিনিময় সভা অনুষ্ঠিত হবে। সকল অভিভাবকের উপস্থিতি একান্তভাবে কাম্য।',
  },
  {
    id: 4,
    title: 'বিদ্যালয়ের পোশাক ও উপস্থিতি সংক্রান্ত নির্দেশিকা',
    type: NoticeCategory.OTHER,
    date: '২০২৬-০১-১২',
    content:
      'বিদ্যালয়ের শৃঙ্খলা ও সুন্দর পরিবেশ বজায় রাখতে সকল শিক্ষার্থীকে নির্ধারিত পরিষ্কার ইউনিফর্ম পরে আসার অনুরোধ করা যাচ্ছে। কোনো কারণে অনুপস্থিত থাকলে অভিভাবকের স্বাক্ষরিত আবেদনপত্র শ্রেণিশিক্ষকের নিকট জমা দিতে হবে।',
  },
];

export const DEFAULT_RESULTS: StudentResult[] = [
  {
    id: '101',
    regNo: 'REG-2026-101',
    name: 'রাহিম আহমেদ',
    fatherName: 'মোঃ সাইফুল ইসলাম',
    class: 'পঞ্চম শ্রেণি',
    grade: 'জিপিএ ৪.৮০ (A)',
    status: 'উত্তীর্ণ (PASSED)',
    examName: 'বার্ষিক পরীক্ষা',
    year: '২০২৬',
    subjects: [
      { subject: 'বাংলা', marks: '৮৪', grade: 'A+' },
      { subject: 'ইংরেজি', marks: '৭৬', grade: 'A' },
      { subject: 'গণিত', marks: '৮৮', grade: 'A+' },
      { subject: 'প্রাথমিক বিজ্ঞান', marks: '৭৮', grade: 'A' },
      { subject: 'বাংলাদেশ ও বিশ্বপরিচয়', marks: '৭৪', grade: 'A' },
    ],
    updatedBy: 'মোঃ আব্দুল করিম',
    updatedAt: '২০২৬-০১-০৫',
  },
  {
    id: '102',
    regNo: 'REG-2026-102',
    name: 'সাদিয়া ইসলাম',
    fatherName: 'মোঃ কামরুল হাসান',
    class: 'চতুর্থ শ্রেণি',
    grade: 'জিপিএ ৫.০০ (A+)',
    status: 'উত্তীর্ণ (PASSED)',
    examName: 'বার্ষিক পরীক্ষা',
    year: '২০২৬',
    subjects: [
      { subject: 'বাংলা', marks: '৯০', grade: 'A+' },
      { subject: 'ইংরেজি', marks: '৮৫', grade: 'A+' },
      { subject: 'গণিত', marks: '৯২', grade: 'A+' },
      { subject: 'প্রাথমিক বিজ্ঞান', marks: '৮৮', grade: 'A+' },
      { subject: 'বাংলাদেশ ও বিশ্বপরিচয়', marks: '৮৪', grade: 'A+' },
    ],
    updatedBy: 'নাসরিন আক্তার',
    updatedAt: '২০২৬-০১-০৫',
  },
  {
    id: '103',
    regNo: 'MKA-001',
    name: 'তানভীর হাসান',
    fatherName: 'মোঃ জাহাঙ্গীর আলম',
    class: 'তৃতীয় শ্রেণি',
    grade: 'জিপিএ ৪.৬৫ (A)',
    status: 'উত্তীর্ণ (PASSED)',
    examName: 'বার্ষিক পরীক্ষা',
    year: '২০২৬',
    subjects: [
      { subject: 'বাংলা', marks: '৭৮', grade: 'A' },
      { subject: 'ইংরেজি', marks: '৭২', grade: 'A' },
      { subject: 'গণিত', marks: '৮২', grade: 'A+' },
      { subject: 'প্রাথমিক বিজ্ঞান', marks: '৭৫', grade: 'A' },
    ],
    updatedBy: 'মোঃ আব্দুল করিম',
    updatedAt: '২০২৬-০১-০৫',
  },
  {
    id: '104',
    regNo: 'REG-2026-104',
    name: 'মরিয়ম খাতুন',
    fatherName: 'মোঃ আনোয়ার হোসেন',
    class: 'দ্বিতীয় শ্রেণি',
    grade: 'জিপিএ ৪.৯০ (A)',
    status: 'উত্তীর্ণ (PASSED)',
    examName: 'বার্ষিক পরীক্ষা',
    year: '২০২৬',
    subjects: [
      { subject: 'বাংলা', marks: '৮৮', grade: 'A+' },
      { subject: 'ইংরেজি', marks: '৮২', grade: 'A+' },
      { subject: 'গণিত', marks: '৮৫', grade: 'A+' },
    ],
    updatedBy: 'নাসরিন আক্তার',
    updatedAt: '২০২৬-০১-০৫',
  },
  {
    id: '105',
    regNo: 'REG-2026-105',
    name: 'নাঈম ইসলাম',
    fatherName: 'মোঃ শহিদুল ইসলাম',
    class: 'প্রথম শ্রেণি',
    grade: 'জিপিএ ৪.৭৫ (A)',
    status: 'উত্তীর্ণ (PASSED)',
    examName: 'বার্ষিক পরীক্ষা',
    year: '২০২৬',
    subjects: [
      { subject: 'বাংলা', marks: '৮২', grade: 'A+' },
      { subject: 'ইংরেজি', marks: '৭৮', grade: 'A' },
      { subject: 'গণিত', marks: '৮০', grade: 'A+' },
    ],
    updatedBy: 'নাসরিন আক্তার',
    updatedAt: '২০২৬-০১-০৫',
  },
  {
    id: '106',
    regNo: 'REG-2026-106',
    name: 'তাসনিয়া আক্তার',
    fatherName: 'মোঃ রফিকুল ইসলাম',
    class: 'শিশু শ্রেণি',
    grade: 'জিপিএ ৫.০০ (A+)',
    status: 'উত্তীর্ণ (PASSED)',
    examName: 'বার্ষিক পরীক্ষা',
    year: '২০২৬',
    subjects: [
      { subject: 'বাংলা', marks: '৯২', grade: 'A+' },
      { subject: 'ইংরেজি', marks: '৮৮', grade: 'A+' },
      { subject: 'গণিত', marks: '৯০', grade: 'A+' },
    ],
    updatedBy: 'মোঃ আব্দুল করিম',
    updatedAt: '২০২৬-০১-০৫',
  },
];

export const DEFAULT_TEACHERS: TeacherProfile[] = [
  {
    id: 'teacher-1',
    name: 'মোঃ আব্দুল করিম',
    designation: 'প্রধান শিক্ষক',
    subject: 'গণিত ও সাধারণ বিজ্ঞান',
    bio: '১৫ বছরেরও বেশি সময় ধরে প্রাথমিক শিক্ষায় নিষ্ঠার সঙ্গে পাঠদান ও প্রতিষ্ঠান পরিচালনা করছেন।',
    photoUrl: TEACHER_PORTRAIT_1_URL,
    ownerUsername: 'মোঃ_আব্দুল_করিম',
    isLocked: true,
    updatedAt: '২০২৬-০১-০১',
  },
  {
    id: 'teacher-2',
    name: 'নাসরিন আক্তার',
    designation: 'সহকারী শিক্ষক',
    subject: 'বাংলা ও নৈতিক শিক্ষা',
    bio: 'শিক্ষার্থীদের সৃজনশীল ভাষা চর্চা ও আনন্দময় শ্রেণি পরিবেশ গড়ে তুলতে বিশেষভাবে যত্নশীল।',
    photoUrl: TEACHER_PORTRAIT_2_URL,
    ownerUsername: 'নাসরিন_আক্তার',
    isLocked: true,
    updatedAt: '২০২৬-০১-০১',
  },
];

export const DEFAULT_GALLERY: SchoolPhoto[] = [
  {
    id: 'photo-1',
    title: 'প্রধান একাডেমিক ভবন',
    caption: 'সবুজ গাছপালায় ঘেরা শান্ত ও মনোরম শিক্ষাঙ্গন।',
    imageUrl: HERO_IMAGE_URL,
    updatedBy: 'প্রধান সমন্বয়ক (Admin)',
  },
  {
    id: 'photo-2',
    title: 'শ্রেণিকক্ষের পরিবেশ',
    caption: 'পর্যাপ্ত আলো-বাতাসযুক্ত পরিপাটি শ্রেণিকক্ষে নিয়মিত পাঠদান।',
    imageUrl: CLASSROOM_IMAGE_URL,
    updatedBy: 'প্রধান সমন্বয়ক (Admin)',
  },
  {
    id: 'photo-3',
    title: 'খেলার মাঠ ও বাগান',
    caption: 'শিক্ষার্থীদের শারীরিক ও মানসিক বিকাশে প্রশস্ত প্রাঙ্গণ।',
    imageUrl: PLAYGROUND_IMAGE_URL,
    updatedBy: 'প্রধান সমন্বয়ক (Admin)',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalizeNoticeType(raw: unknown): NoticeCategory {
  if (raw === NoticeCategory.ROUTINE) return NoticeCategory.ROUTINE;
  if (raw === NoticeCategory.OTHER) return NoticeCategory.OTHER;
  return NoticeCategory.NOTICE;
}

function normalizeAdmissionStatus(raw: unknown): AdmissionStatus {
  if (raw === AdmissionStatus.APPROVED) return AdmissionStatus.APPROVED;
  if (raw === AdmissionStatus.WAITLISTED) return AdmissionStatus.WAITLISTED;
  return AdmissionStatus.PENDING;
}

function normalizeAttendanceStatus(raw: unknown): AttendanceStatus {
  if (raw === AttendanceStatus.LATE) return AttendanceStatus.LATE;
  if (raw === AttendanceStatus.ABSENT) return AttendanceStatus.ABSENT;
  if (raw === AttendanceStatus.LEAVE) return AttendanceStatus.LEAVE;
  return AttendanceStatus.PRESENT;
}

function normalizeCustomFieldType(raw: unknown): CustomFieldType {
  if (raw === CustomFieldType.NUMBER) return CustomFieldType.NUMBER;
  if (raw === CustomFieldType.DATE) return CustomFieldType.DATE;
  if (raw === CustomFieldType.TEXTAREA) return CustomFieldType.TEXTAREA;
  if (raw === CustomFieldType.SELECT) return CustomFieldType.SELECT;
  return CustomFieldType.TEXT;
}

export function loadSiteSettings(): SiteSettings {
  const parsed = safeReadJson<Partial<SiteSettings> | null>(STORAGE_KEYS.siteSettings, null);
  const oldTicker = loadLegacyTicker();
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...(parsed ?? {}),
    tickerText: parsed?.tickerText?.trim() || oldTicker || DEFAULT_SITE_SETTINGS.tickerText,
    requiredDocuments: Array.isArray(parsed?.requiredDocuments) && parsed.requiredDocuments.length > 0
      ? parsed.requiredDocuments
      : DEFAULT_SITE_SETTINGS.requiredDocuments,
    academyName: (parsed?.academyName ?? DEFAULT_SITE_SETTINGS.academyName)
      .replaceAll('মিঃখাতুন একাডেমি', 'মিছিরা খাতুন একাডেমি')
      .replaceAll('মিঃ খাতুন একাডেমি', 'মিছিরা খাতুন একাডেমি'),
    teacherPasscode:
      typeof parsed?.teacherPasscode === 'string' && parsed.teacherPasscode.trim().length > 0
        ? parsed.teacherPasscode.trim()
        : DEFAULT_SITE_SETTINGS.teacherPasscode,
  };
}

export function saveSiteSettings(settings: SiteSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.ticker, settings.tickerText.trim());
  } catch {
    // Ignore ticker mirror errors
  }
  return safeWriteJson(STORAGE_KEYS.siteSettings, settings);
}

function loadLegacyTicker(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ticker);
    if (!saved || saved.trim().length === 0) return DEFAULT_SITE_SETTINGS.tickerText;
    return saved
      .replaceAll('মিঃখাতুন একাডেমি', 'মিছিরা খাতুন একাডেমি')
      .replaceAll('মিঃ খাতুন একাডেমি', 'মিছিরা খাতুন একাডেমি');
  } catch {
    return DEFAULT_SITE_SETTINGS.tickerText;
  }
}

export function loadNotices(): NoticeItem[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.news, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_NOTICES;
  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item, idx) => ({
      id: typeof item.id === 'number' ? item.id : Date.now() + idx,
      title: typeof item.title === 'string' ? item.title : 'নোটিশ',
      type: normalizeNoticeType(item.type),
      date: typeof item.date === 'string' ? item.date : formatTodayDate(),
      content: typeof item.content === 'string' ? item.content : '',
      pinned: Boolean(item.pinned),
      updatedBy: typeof item.updatedBy === 'string' ? item.updatedBy : undefined,
    }));
}

export function saveNotices(notices: NoticeItem[]): boolean {
  return safeWriteJson(STORAGE_KEYS.news, notices);
}

export function loadResults(): StudentResult[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.results, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_RESULTS;
  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      id: String(item.id ?? '').trim(),
      regNo: typeof item.regNo === 'string' ? item.regNo.trim() : undefined,
      name: String(item.name ?? '').trim(),
      fatherName: typeof item.fatherName === 'string' ? item.fatherName.trim() : undefined,
      class: String(item.class ?? '').trim(),
      grade: String(item.grade ?? '').trim(),
      status: typeof item.status === 'string' && item.status.trim() ? item.status.trim() : 'উত্তীর্ণ (PASSED)',
      examName: typeof item.examName === 'string' ? item.examName : 'বার্ষিক পরীক্ষা',
      year: typeof item.year === 'string' ? item.year : '২০২৬',
      subjects: Array.isArray(item.subjects) ? (item.subjects as StudentResult['subjects']) : undefined,
      updatedBy: typeof item.updatedBy === 'string' ? item.updatedBy : undefined,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : undefined,
    }))
    .filter((item) => item.id.length > 0 && item.name.length > 0);
}

/**
 * Safe merge write for multi-teacher collaboration: reads the latest localStorage
 * snapshot before writing so concurrent edits in another tab do not wipe records.
 */
export function upsertResultSafe(record: StudentResult): StudentResult[] {
  const latest = loadResults();
  const idx = latest.findIndex((item) => item.id.toLowerCase() === record.id.toLowerCase());
  const next = idx > -1 ? latest.map((item, i) => (i === idx ? record : item)) : [record, ...latest];
  safeWriteJson(STORAGE_KEYS.results, next);
  return next;
}

export function deleteResultSafe(id: string): StudentResult[] {
  const latest = loadResults().filter((item) => item.id !== id);
  safeWriteJson(STORAGE_KEYS.results, latest);
  return latest;
}

export function loadAdmissionFields(): AdmissionCustomField[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.admissionFields, null);
  if (!Array.isArray(parsed)) return DEFAULT_ADMISSION_FIELDS;
  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `field-${Date.now()}-${idx}`,
      label: String(item.label ?? '').trim(),
      type: normalizeCustomFieldType(item.type),
      required: Boolean(item.required),
      placeholder: typeof item.placeholder === 'string' ? item.placeholder : undefined,
      options: Array.isArray(item.options)
        ? item.options.map((opt) => String(opt).trim()).filter(Boolean)
        : undefined,
    }))
    .filter((item) => item.label.length > 0);
}

export function saveAdmissionFields(fields: AdmissionCustomField[]): boolean {
  return safeWriteJson(STORAGE_KEYS.admissionFields, fields);
}

export function loadAdmissions(): AdmissionApplication[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.admissions, null);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item, idx) => ({
      id:
        typeof item.id === 'string' && item.id.trim().length > 0
          ? item.id
          : `MKA-ADM-${String(idx + 101).padStart(3, '0')}`,
      name: String(item.name ?? '').trim(),
      father: String(item.father ?? '').trim(),
      class: String(item.class ?? '').trim(),
      phone: String(item.phone ?? '').trim(),
      upazila: String(item.upazila ?? '').trim(),
      village: String(item.village ?? '').trim(),
      ward: String(item.ward ?? '').trim(),
      addressDetail: typeof item.addressDetail === 'string' ? item.addressDetail.trim() : undefined,
      photoUrl: typeof item.photoUrl === 'string' ? item.photoUrl.trim() : undefined,
      customValues:
        typeof item.customValues === 'object' && item.customValues !== null
          ? (item.customValues as Record<string, string>)
          : undefined,
      date: typeof item.date === 'string' ? item.date : formatTodayDate(),
      status: normalizeAdmissionStatus(item.status),
    }))
    .filter((item) => item.name.length > 0);
}

export function saveAdmissions(admissions: AdmissionApplication[]): boolean {
  return safeWriteJson(STORAGE_KEYS.admissions, admissions);
}

export function loadTeachers(): TeacherProfile[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.teachers, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_TEACHERS;
  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `teacher-${Date.now()}-${idx}`,
      name: String(item.name ?? '').trim(),
      designation: String(item.designation ?? 'শিক্ষক').trim(),
      subject: String(item.subject ?? '').trim(),
      bio: String(item.bio ?? '').trim(),
      photoUrl: String(item.photoUrl ?? '').trim(),
      ownerUsername:
        typeof item.ownerUsername === 'string' && item.ownerUsername.trim()
          ? item.ownerUsername.trim().toLowerCase()
          : undefined,
      isLocked: Boolean(item.isLocked ?? Boolean(item.ownerUsername)),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : undefined,
    }))
    .filter((item) => item.name.length > 0);
}

export function saveTeachers(teachers: TeacherProfile[]): boolean {
  return safeWriteJson(STORAGE_KEYS.teachers, teachers);
}

export function loadActiveTeacherSession(): TeacherAccount | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.activeAccount);
    if (!raw) return null;
    return JSON.parse(raw) as TeacherAccount;
  } catch {
    return null;
  }
}

export function saveActiveTeacherSession(account: TeacherAccount | null): void {
  try {
    if (account) {
      sessionStorage.setItem(STORAGE_KEYS.activeAccount, JSON.stringify(account));
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.activeAccount);
    }
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function loadGallery(): SchoolPhoto[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.gallery, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_GALLERY;
  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `photo-${Date.now()}-${idx}`,
      title: String(item.title ?? '').trim(),
      caption: String(item.caption ?? '').trim(),
      imageUrl: String(item.imageUrl ?? '').trim(),
      updatedBy: typeof item.updatedBy === 'string' ? item.updatedBy : undefined,
    }))
    .filter((item) => item.title.length > 0 && item.imageUrl.length > 0);
}

export function saveGallery(photos: SchoolPhoto[]): boolean {
  return safeWriteJson(STORAGE_KEYS.gallery, photos);
}

export function loadAttendance(): AttendanceRecord[] {
  const parsed = safeReadJson<unknown>(STORAGE_KEYS.attendance, null);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `att-${Date.now()}-${idx}`,
      teacherId: typeof item.teacherId === 'string' ? item.teacherId : undefined,
      teacherName: String(item.teacherName ?? '').trim(),
      date: String(item.date ?? formatTodayDate()).trim(),
      time: String(item.time ?? '').trim(),
      status: normalizeAttendanceStatus(item.status),
      note: typeof item.note === 'string' ? item.note.trim() : undefined,
      confirmedBy: typeof item.confirmedBy === 'string' ? item.confirmedBy : undefined,
    }))
    .filter((item) => item.teacherName.length > 0);
}

export function upsertAttendanceSafe(record: AttendanceRecord): AttendanceRecord[] {
  const latest = loadAttendance();
  const idx = latest.findIndex(
    (item) =>
      item.date === record.date &&
      item.teacherName.toLowerCase() === record.teacherName.toLowerCase(),
  );
  const next = idx > -1 ? latest.map((item, i) => (i === idx ? record : item)) : [record, ...latest];
  safeWriteJson(STORAGE_KEYS.attendance, next);
  return next;
}

export function deleteAttendanceSafe(id: string): AttendanceRecord[] {
  const latest = loadAttendance().filter((item) => item.id !== id);
  safeWriteJson(STORAGE_KEYS.attendance, latest);
  return latest;
}

export function formatTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('bn-BD', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function generateAdmissionRef(existingCount: number): string {
  const num = String(existingCount + 101).padStart(3, '0');
  const suffix = String(Math.floor(10 + Math.random() * 89));
  return `MKA-${new Date().getFullYear()}-${num}${suffix}`;
}

const BANGLA_DIGITS: Record<string, string> = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => BANGLA_DIGITS[d] ?? d);
}

export function makeTeacherUsername(displayName: string): string {
  return displayName.trim().toLowerCase().replace(/\s+/g, '_');
}

export function compressImageFile(file: File, maxDimension = 720, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ফাইল পড়া যায়নি।'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('সঠিক ছবির ফাইল নির্বাচন করুন।'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('ছবি প্রক্রিয়াকরণ করা যায়নি।'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
