export enum PortalSection {
  NEWS = 'news',
  ADMISSION = 'admission',
  ADMIN = 'admin',
}

export enum NoticeCategory {
  NOTICE = 'নোটিশ',
  ROUTINE = 'ক্লাস রুটিন',
  OTHER = 'অন্যান্য',
}

export enum AdmissionStatus {
  PENDING = 'অপেক্ষমাণ',
  APPROVED = 'অনুমোদিত',
  WAITLISTED = 'অপেক্ষা তালিকা',
}

export enum CustomFieldType {
  TEXT = 'text',
  NUMBER = 'number',
  DATE = 'date',
  TEXTAREA = 'textarea',
  SELECT = 'select',
}

export enum AttendanceStatus {
  PRESENT = 'উপস্থিত',
  LATE = 'দেরিতে উপস্থিত',
  ABSENT = 'অনুপস্থিত',
  LEAVE = 'ছুটি',
}

export interface SiteSettings {
  academyName: string;
  heroTitle: string;
  heroSubtitle: string;
  schoolHours: string;
  classRange: string;
  academicYear: string;
  admissionBanner: string;
  tickerText: string;
  admissionInstructions: string;
  requiredDocuments: string[];
  contactAddress: string;
  contactPhone: string;
  logoUrl?: string;
  teacherPasscode?: string;
}

export interface NoticeItem {
  id: number;
  title: string;
  type: NoticeCategory;
  date: string;
  content: string;
  pinned?: boolean;
  updatedBy?: string;
}

export interface SubjectMark {
  subject: string;
  marks: string;
  grade: string;
}

export interface StudentResult {
  id: string;
  regNo?: string;
  name: string;
  class: string;
  grade: string;
  status?: string;
  examName?: string;
  year?: string;
  fatherName?: string;
  subjects?: SubjectMark[];
  updatedBy?: string;
  updatedAt?: string;
}

export interface AdmissionCustomField {
  id: string;
  label: string;
  type: CustomFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface AdmissionApplication {
  id: string;
  name: string;
  father: string;
  class: string;
  phone: string;
  upazila: string;
  village: string;
  ward: string;
  addressDetail?: string;
  photoUrl?: string;
  customValues?: Record<string, string>;
  date: string;
  status: AdmissionStatus;
}

export interface TeacherProfile {
  id: string;
  name: string;
  designation: string;
  subject: string;
  bio: string;
  photoUrl: string;
  ownerUsername?: string;
  isLocked?: boolean;
  updatedAt?: string;
}

export interface TeacherAccount {
  id: string;
  username: string;
  password: string;
  displayName: string;
  roleTitle: string;
  isRootAdmin?: boolean;
}

export interface SchoolPhoto {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  updatedBy?: string;
}

export interface AttendanceRecord {
  id: string;
  teacherId?: string;
  teacherName: string;
  date: string;
  time: string;
  status: AttendanceStatus;
  note?: string;
  confirmedBy?: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export const ACADEMY_CLASSES = [
  'শিশু শ্রেণি',
  'প্রথম শ্রেণি',
  'দ্বিতীয় শ্রেণি',
  'তৃতীয় শ্রেণি',
  'চতুর্থ শ্রেণি',
  'পঞ্চম শ্রেণি',
] as const;

export const TEACHER_ROLES = [
  'প্রধান শিক্ষক',
  'সহকারী শিক্ষক',
  'কেরানি',
] as const;

export const HERO_IMAGE_URL = '/src/assets/images/mka_campus_hero_1797665377316.jpg';
export const CLASSROOM_IMAGE_URL = '/src/assets/images/mka_classroom_routine_1797665377978.jpg';
export const EMBLEM_IMAGE_URL = '/src/assets/images/mka_official_logo_1797668098151.jpg';
export const PLAYGROUND_IMAGE_URL = '/src/assets/images/mka_school_playground_1797666310082.jpg';
export const TEACHER_PORTRAIT_1_URL = '/src/assets/images/mka_teacher_portrait_1_1797666308887.jpg';
export const TEACHER_PORTRAIT_2_URL = '/src/assets/images/mka_teacher_portrait_2_1797666310608.jpg';
