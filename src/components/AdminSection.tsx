import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Pin,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ACADEMY_CLASSES,
  AdmissionApplication,
  AdmissionCustomField,
  AdmissionStatus,
  AttendanceRecord,
  AttendanceStatus,
  CustomFieldType,
  EMBLEM_IMAGE_URL,
  NoticeCategory,
  NoticeItem,
  SchoolPhoto,
  SiteSettings,
  StudentResult,
  SubjectMark,
  TEACHER_ROLES,
  TeacherAccount,
  TeacherProfile,
} from '../types/portal';
import {
  compressImageFile,
  formatCurrentTime,
  formatTodayDate,
  makeTeacherUsername,
  toBanglaDigits,
} from '../data/portalStorage';
import { FacultyGallerySection } from './FacultyGallerySection';

interface AdminSectionProps {
  settings: SiteSettings;
  activeAccount: TeacherAccount | null;
  onLogin: (account: TeacherAccount) => void;
  onLogout: () => void;
  onSaveSettings: (settings: SiteSettings) => void;
  notices: NoticeItem[];
  results: StudentResult[];
  admissions: AdmissionApplication[];
  admissionFields: AdmissionCustomField[];
  teachers: TeacherProfile[];
  gallery: SchoolPhoto[];
  attendance: AttendanceRecord[];
  onAddOrUpdateNotice: (notice: NoticeItem, isEditing: boolean) => void;
  onDeleteNotice: (id: number) => void;
  onAddOrUpdateResult: (result: StudentResult) => void;
  onDeleteResult: (id: string) => void;
  onUpdateAdmissionStatus: (id: string, status: AdmissionStatus) => void;
  onDeleteAdmission: (id: string) => void;
  onSaveAdmissionFields: (fields: AdmissionCustomField[]) => void;
  onConfirmAttendance: (record: AttendanceRecord) => void;
  onDeleteAttendance: (id: string) => void;
  onSaveTeacher: (teacher: TeacherProfile, isNew: boolean) => void;
  onDeleteTeacher: (id: string) => void;
  onSavePhoto: (photo: SchoolPhoto, isNew: boolean) => void;
  onDeletePhoto: (id: string) => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

type AdminTab = 'attendance' | 'notices' | 'results' | 'admissions' | 'faculty' | 'settings';

export function AdminSection({
  settings,
  activeAccount,
  onLogin,
  onLogout,
  onSaveSettings,
  notices,
  results,
  admissions,
  admissionFields,
  teachers,
  gallery,
  attendance,
  onAddOrUpdateNotice,
  onDeleteNotice,
  onAddOrUpdateResult,
  onDeleteResult,
  onUpdateAdmissionStatus,
  onDeleteAdmission,
  onSaveAdmissionFields,
  onConfirmAttendance,
  onDeleteAttendance,
  onSaveTeacher,
  onDeleteTeacher,
  onSavePhoto,
  onDeletePhoto,
  onNotify,
}: AdminSectionProps) {
  const logoSrc = settings.logoUrl || EMBLEM_IMAGE_URL;

  // Single-passcode login state (zero demo credentials shown or accepted)
  const [teacherIdentity, setTeacherIdentity] = useState('');
  const [teacherRoleInput, setTeacherRoleInput] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('attendance');

  // Attendance state
  const today = formatTodayDate();
  const [attDate, setAttDate] = useState(today);
  const [attNote, setAttNote] = useState('');
  const [manualTeacherName, setManualTeacherName] = useState('');

  // Notice state
  const [editingNoticeId, setEditingNoticeId] = useState<number | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeType, setNoticeType] = useState<NoticeCategory>(NoticeCategory.NOTICE);
  const [noticeContent, setNoticeContent] = useState('');
  const [noticePinned, setNoticePinned] = useState(false);

  // Result state
  const [resId, setResId] = useState('');
  const [resRegNo, setResRegNo] = useState('');
  const [resName, setResName] = useState('');
  const [resFatherName, setResFatherName] = useState('');
  const [resClass, setResClass] = useState<string>(ACADEMY_CLASSES[5]);
  const [resExam, setResExam] = useState('বার্ষিক পরীক্ষা');
  const [resStatus, setResStatus] = useState('উত্তীর্ণ (PASSED)');
  const [resGrade, setResGrade] = useState('');
  const [resSubjects, setResSubjects] = useState<SubjectMark[]>([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubMarks, setNewSubMarks] = useState('');
  const [newSubGrade, setNewSubGrade] = useState('');
  const [resSearch, setResSearch] = useState('');

  // Admission review & Form Builder state
  const [admFilter, setAdmFilter] = useState<'ALL' | AdmissionStatus>('ALL');
  const [viewingAdmission, setViewingAdmission] = useState<AdmissionApplication | null>(null);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<CustomFieldType>(CustomFieldType.TEXT);
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldPlaceholder, setNewFieldPlaceholder] = useState('');
  const [newFieldOptions, setNewFieldOptions] = useState('');

  // Site settings draft state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  const [docsText, setDocsText] = useState(settings.requiredDocuments.join('\n'));
  const [logoUploading, setLogoUploading] = useState(false);
  const [newSecretPasscode, setNewSecretPasscode] = useState('');
  const [showNewSecret, setShowNewSecret] = useState(false);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = teacherIdentity.trim();
    const enteredPass = passcodeInput.trim();
    const expectedPass = (settings.teacherPasscode ?? 'MKA@2026').trim();

    if (!cleanName) {
      setLoginError('অনুগ্রহ করে আপনার নাম অথবা পরিচিতি লিখুন।');
      return;
    }

    if (enteredPass !== expectedPass) {
      setLoginError('ভুল গোপন পাসওয়ার্ড। অনুগ্রহ করে সঠিক পাসওয়ার্ড দিয়ে পুনরায় চেষ্টা করুন।');
      return;
    }

    const matchedProfile = teachers.find(
      (t) =>
        t.name.trim().toLowerCase() === cleanName.toLowerCase() ||
        t.ownerUsername === makeTeacherUsername(cleanName),
    );

    const account: TeacherAccount = {
      id: `session-${Date.now()}`,
      username: matchedProfile?.ownerUsername ?? makeTeacherUsername(cleanName),
      password: '',
      displayName: matchedProfile?.name ?? cleanName,
      roleTitle: teacherRoleInput.trim() || matchedProfile?.designation || TEACHER_ROLES[1],
    };

    setLoginError('');
    setTeacherIdentity('');
    setPasscodeInput('');
    setShowPasscode(false);
    onLogin(account);
    onNotify(`${account.displayName}, শিক্ষক ড্যাশবোর্ডে স্বাগতম।`, 'success');
  };

  // --- SINGLE SECRET PASSCODE LOGIN SCREEN (NO DEMO ACCOUNTS) ---
  if (!activeAccount) {
    return (
      <section aria-labelledby="admin-login-heading" className="mx-auto max-w-md py-8">
        <form
          onSubmit={handleLoginSubmit}
          className="space-y-5 rounded-xl border border-[#E2E8E4] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col items-center border-b border-[#E2E8E4] pb-5 text-center">
            <img
              src={logoSrc}
              alt={settings.academyName}
              referrerPolicy="no-referrer"
              className="mb-3 h-16 w-16 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
            />
            <p className="text-xs font-medium text-[#15803D]">সংরক্ষিত প্রশাসনিক প্রবেশাধিকার</p>
            <h1
              id="admin-login-heading"
              className="mt-1 font-display text-2xl font-bold text-[#17211B]"
            >
              শিক্ষক কন্ট্রোল প্যানেল
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#526258]">
              শুধুমাত্র অনুমোদিত শিক্ষকবৃন্দ নিজের নাম ও নির্ধারিত গোপন পাসওয়ার্ড দিয়ে প্রবেশ
              করতে পারবেন।
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="rounded-md border border-[#DC2626]/25 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]"
            >
              {loginError}
            </div>
          )}

          <div>
            <label htmlFor="teacherIdentity" className="block text-sm font-semibold text-[#17211B]">
              শিক্ষকের নাম / পরিচিতি *
            </label>
            <input
              id="teacherIdentity"
              type="text"
              required
              autoComplete="name"
              value={teacherIdentity}
              onChange={(e) => setTeacherIdentity(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2.5 text-[15px] text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="teacherRoleInput" className="block text-sm font-semibold text-[#17211B]">
              পদবি *
            </label>
            <select
              id="teacherRoleInput"
              required
              value={teacherRoleInput}
              onChange={(e) => setTeacherRoleInput(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2.5 text-[15px] text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
            >
              <option value="">নির্বাচন করুন</option>
              {TEACHER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="teacherSecretPass" className="block text-sm font-semibold text-[#17211B]">
              গোপন পাসওয়ার্ড *
            </label>
            <div className="relative mt-1.5">
              <input
                id="teacherSecretPass"
                type={showPasscode ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                className="w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] py-2.5 pl-3.5 pr-10 text-[15px] text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[#526258] hover:text-[#17211B]"
              >
                {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116A32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
          >
            প্রবেশ করুন
          </button>
        </form>
      </section>
    );
  }

  // --- HANDLERS INSIDE DASHBOARD ---
  const quickMarkAttendance = (
    teacherName: string,
    status: AttendanceStatus,
    teacherId?: string,
    customNote?: string,
  ) => {
    onConfirmAttendance({
      id: `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      teacherId,
      teacherName,
      date: attDate,
      time: formatCurrentTime(),
      status,
      note: customNote?.trim() || undefined,
      confirmedBy: activeAccount.displayName,
    });
    onNotify(`${teacherName}-এর উপস্থিতি (${status}) নিশ্চিত করা হয়েছে।`, 'success');
  };

  const handleManualAttendance = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = manualTeacherName.trim();
    if (!cleanName) return;
    quickMarkAttendance(cleanName, AttendanceStatus.PRESENT, undefined, attNote);
    setManualTeacherName('');
    setAttNote('');
  };

  const resetNoticeForm = () => {
    setEditingNoticeId(null);
    setNoticeTitle('');
    setNoticeType(NoticeCategory.NOTICE);
    setNoticeContent('');
    setNoticePinned(false);
  };

  const handleNoticeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const title = noticeTitle.trim();
    const content = noticeContent.trim();
    if (!title || !content) {
      onNotify('শিরোনাম ও বিস্তারিত বিবরণ পূরণ করুন।', 'error');
      return;
    }
    const existing =
      editingNoticeId !== null ? notices.find((item) => item.id === editingNoticeId) : undefined;
    onAddOrUpdateNotice(
      {
        id: editingNoticeId ?? Date.now(),
        title,
        type: noticeType,
        content,
        date: existing?.date ?? formatTodayDate(),
        pinned: noticePinned,
        updatedBy: activeAccount.displayName,
      },
      editingNoticeId !== null,
    );
    onNotify(
      editingNoticeId !== null ? 'নোটিশ হালনাগাদ করা হয়েছে।' : 'নতুন নোটিশ প্রকাশিত হয়েছে।',
      'success',
    );
    resetNoticeForm();
  };

  const handleAddSubjectRow = () => {
    const s = newSubName.trim();
    const m = newSubMarks.trim();
    const g = newSubGrade.trim();
    if (!s || !m || !g) {
      onNotify('বিষয়ের নাম, নম্বর ও গ্রেড পূরণ করুন।', 'error');
      return;
    }
    setResSubjects((prev) => [...prev, { subject: s, marks: m, grade: g }]);
    setNewSubName('');
    setNewSubMarks('');
    setNewSubGrade('');
  };

  const handleResultSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!resId.trim() || !resName.trim() || !resGrade.trim()) {
      onNotify('রোল নম্বর, শিক্ষার্থীর নাম এবং জিপিএ/গ্রেড পূরণ করুন।', 'error');
      return;
    }
    onAddOrUpdateResult({
      id: resId.trim(),
      regNo: resRegNo.trim() || undefined,
      name: resName.trim(),
      fatherName: resFatherName.trim() || undefined,
      class: resClass,
      examName: resExam.trim() || 'বার্ষিক পরীক্ষা',
      year: settings.academicYear,
      status: resStatus.trim() || 'উত্তীর্ণ (PASSED)',
      grade: resGrade.trim(),
      subjects: resSubjects.length > 0 ? resSubjects : undefined,
      updatedBy: activeAccount.displayName,
      updatedAt: `${formatTodayDate()} ${formatCurrentTime()}`,
    });
    onNotify('ফলাফল সফলভাবে সংরক্ষিত ও সকল শিক্ষকের জন্য সিঙ্ক হয়েছে।', 'success');
    setResId('');
    setResRegNo('');
    setResName('');
    setResFatherName('');
    setResGrade('');
    setResSubjects([]);
  };

  const handleEditResult = (item: StudentResult) => {
    setResId(item.id);
    setResRegNo(item.regNo ?? '');
    setResName(item.name);
    setResFatherName(item.fatherName ?? '');
    setResClass(item.class);
    setResExam(item.examName ?? 'বার্ষিক পরীক্ষা');
    setResStatus(item.status ?? 'উত্তীর্ণ (PASSED)');
    setResGrade(item.grade);
    setResSubjects(item.subjects ?? []);
  };

  const handleAddCustomField = (e: FormEvent) => {
    e.preventDefault();
    const label = newFieldLabel.trim();
    if (!label) {
      onNotify('তথ্যের নাম (লেবেল) লিখুন।', 'error');
      return;
    }
    const parsedOptions =
      newFieldType === CustomFieldType.SELECT
        ? newFieldOptions
            .split(',')
            .map((opt) => opt.trim())
            .filter(Boolean)
        : undefined;

    if (newFieldType === CustomFieldType.SELECT && (!parsedOptions || parsedOptions.length === 0)) {
      onNotify('ড্রপডাউনের জন্য কমা দিয়ে অপশন লিখুন।', 'error');
      return;
    }

    const field: AdmissionCustomField = {
      id: `field_${Date.now()}`,
      label,
      type: newFieldType,
      required: newFieldRequired,
      placeholder: newFieldPlaceholder.trim() || undefined,
      options: parsedOptions,
    };

    onSaveAdmissionFields([...admissionFields, field]);
    setNewFieldLabel('');
    setNewFieldPlaceholder('');
    setNewFieldOptions('');
    setNewFieldRequired(false);
    setNewFieldType(CustomFieldType.TEXT);
    onNotify(`"${label}" ফিল্ডটি ভর্তি ফর্মে যুক্ত হয়েছে।`, 'success');
  };

  const handleLogoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 420, 0.85);
      setSettingsDraft((prev) => ({ ...prev, logoUrl: dataUrl }));
      onNotify('নতুন লোগো লোড হয়েছে। "সেটিংস সংরক্ষণ করুন" বাটনে ক্লিক করুন।', 'info');
    } catch {
      onNotify('সঠিক ছবির ফাইল নির্বাচন করুন।', 'error');
    } finally {
      setLogoUploading(false);
    }
  };

  const handleSaveSiteSettings = (e: FormEvent) => {
    e.preventDefault();
    const cleanedDocs = docsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const updatedPasscode = newSecretPasscode.trim()
      ? newSecretPasscode.trim()
      : settings.teacherPasscode ?? 'MKA@2026';

    onSaveSettings({
      ...settingsDraft,
      teacherPasscode: updatedPasscode,
      requiredDocuments: cleanedDocs.length > 0 ? cleanedDocs : settings.requiredDocuments,
    });
    if (newSecretPasscode.trim()) {
      setNewSecretPasscode('');
      onNotify('সেটিংস এবং নতুন গোপন পাসওয়ার্ড সফলভাবে সংরক্ষিত হয়েছে।', 'success');
    } else {
      onNotify('সম্পূর্ণ ওয়েবসাইটের সেটিংস সফলভাবে হালনাগাদ হয়েছে।', 'success');
    }
  };

  const todayPresentCount = attendance.filter(
    (item) => item.date === today && item.status === AttendanceStatus.PRESENT,
  ).length;

  const filteredResults = results.filter((item) => {
    const q = resSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.id.toLowerCase().includes(q) ||
      (item.regNo ?? '').toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.class.toLowerCase().includes(q)
    );
  });

  const filteredAdmissions = admissions.filter(
    (item) => admFilter === 'ALL' || item.status === admFilter,
  );

  return (
    <section aria-labelledby="admin-dash-heading" className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8E4] pb-5 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3.5">
          <img
            src={logoSrc}
            alt={settings.academyName}
            referrerPolicy="no-referrer"
            className="h-12 w-12 shrink-0 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
          />
          <div>
            <p className="text-xs font-medium text-[#15803D]">
              মাল্টি-টিচার অ্যাডমিন প্যানেল · {activeAccount.displayName} ({activeAccount.roleTitle})
            </p>
            <h1
              id="admin-dash-heading"
              className="mt-0.5 font-display text-2xl font-bold text-[#17211B] sm:text-3xl"
            >
              শিক্ষক ড্যাশবোর্ড
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onLogout();
            onNotify('আপনি সফলভাবে লগআউট করেছেন।', 'info');
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-md border border-[#DC2626]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] lg:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" />
          লগআউট
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 divide-x divide-y divide-[#E2E8E4] overflow-hidden rounded-xl border border-[#E2E8E4] bg-white sm:grid-cols-4 sm:divide-y-0">
        <div className="p-5">
          <p className="text-xs text-[#526258]">আজকের উপস্থিত শিক্ষক</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#15803D] tabular-nums">
            {toBanglaDigits(todayPresentCount)} / {toBanglaDigits(teachers.length)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#526258]">প্রকাশিত নোটিশ</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17211B] tabular-nums">
            {toBanglaDigits(notices.length)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#526258]">সংরক্ষিত ফলাফল</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17211B] tabular-nums">
            {toBanglaDigits(results.length)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#526258]">প্রাপ্ত ভর্তি আবেদন</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17211B] tabular-nums">
            {toBanglaDigits(admissions.length)}
          </p>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div
        role="tablist"
        aria-label="ড্যাশবোর্ড বিভাগ"
        className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8E4] bg-white p-1"
      >
        {(
          [
            { id: 'attendance', label: 'দৈনিক হাজিরা' },
            { id: 'notices', label: 'নোটিশ ও রুটিন' },
            { id: 'results', label: 'ফলাফল ব্যবস্থাপনা' },
            { id: 'admissions', label: 'ভর্তি ও ফর্ম এডিটর' },
            { id: 'faculty', label: 'শিক্ষক ও গ্যালারি' },
            { id: 'settings', label: 'ওয়েবসাইট সেটিংস' },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'settings') {
                  setSettingsDraft(settings);
                  setDocsText(settings.requiredDocuments.join('\n'));
                }
              }}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#526258] hover:bg-[#F6F8F6] hover:text-[#17211B]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MULTI-TEACHER COLLABORATIVE ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8E4] bg-white p-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#17211B]">
                মাল্টি-টিচার দৈনিক হাজিরা বোর্ড
              </h2>
              <p className="text-xs text-[#526258]">
                একাধিক শিক্ষক একই সাথে যেকোনো তারিখ অনুযায়ী উপস্থিতি নিশ্চিত করতে পারবেন — সকল তথ্য
                তাৎক্ষণিকভাবে সিঙ্ক হয়
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="attBoardDate" className="text-xs font-semibold text-[#526258]">
                তারিখ:
              </label>
              <input
                id="attBoardDate"
                type="date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                className="rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-1.5 text-sm text-[#17211B] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => {
              const record = attendance.find(
                (item) =>
                  item.date === attDate &&
                  item.teacherName.toLowerCase() === teacher.name.toLowerCase(),
              );
              return (
                <div
                  key={teacher.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E2E8E4] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#17211B]">
                        {teacher.name}
                      </h3>
                      {record ? (
                        <span className="text-xs font-semibold text-[#15803D]">
                          {record.status}
                        </span>
                      ) : (
                        <span className="text-xs text-[#78887E]">অনিশ্চিত</span>
                      )}
                    </div>
                    <p className="text-xs text-[#526258]">{teacher.designation}</p>
                    {record && (
                      <p className="mt-2 text-xs text-[#526258] tabular-nums">
                        সময়: {record.time} · নিশ্চিতকারী: {record.confirmedBy ?? teacher.name}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E2E8E4] pt-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        quickMarkAttendance(teacher.name, AttendanceStatus.PRESENT, teacher.id)
                      }
                      className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                        record?.status === AttendanceStatus.PRESENT
                          ? 'bg-[#15803D] text-white'
                          : 'border border-[#15803D]/40 bg-white text-[#15803D] hover:bg-[#15803D] hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      উপস্থিত নিশ্চিত করুন
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        quickMarkAttendance(teacher.name, AttendanceStatus.LATE, teacher.id)
                      }
                      className="cursor-pointer rounded border border-[#E2E8E4] bg-[#FAFBF9] px-2 py-1 text-xs font-medium text-[#17211B] hover:bg-[#FEF3C7]"
                    >
                      দেরি
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        quickMarkAttendance(teacher.name, AttendanceStatus.LEAVE, teacher.id)
                      }
                      className="cursor-pointer rounded border border-[#E2E8E4] bg-[#FAFBF9] px-2 py-1 text-xs font-medium text-[#17211B] hover:bg-[#F3F4F6]"
                    >
                      ছুটি
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleManualAttendance}
              className="space-y-3 rounded-xl border border-[#E2E8E4] bg-white p-5 lg:col-span-4"
            >
              <h3 className="font-display text-base font-bold text-[#17211B]">
                অন্যান্য / খণ্ডকালীন শিক্ষকের হাজিরা
              </h3>
              <div>
                <label htmlFor="manualTeacherName" className="block text-xs font-semibold text-[#17211B]">
                  শিক্ষকের নাম *
                </label>
                <input
                  id="manualTeacherName"
                  type="text"
                  required
                  value={manualTeacherName}
                  onChange={(e) => setManualTeacherName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="manualAttNote" className="block text-xs font-semibold text-[#17211B]">
                  মন্তব্য (ঐচ্ছিক)
                </label>
                <input
                  id="manualAttNote"
                  type="text"
                  value={attNote}
                  onChange={(e) => setAttNote(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#116A32]"
              >
                উপস্থিতি নিশ্চিত করুন
              </button>
            </form>

            <div className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white lg:col-span-8">
              <div className="border-b border-[#E2E8E4] px-5 py-3.5">
                <h3 className="font-display text-base font-bold text-[#17211B]">
                  সকল হাজিরার রেকর্ড ({toBanglaDigits(attendance.length)})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8E4] bg-[#FAFBF9] text-xs font-semibold text-[#526258]">
                      <th className="px-4 py-2.5">তারিখ / সময়</th>
                      <th className="px-4 py-2.5">শিক্ষক</th>
                      <th className="px-4 py-2.5">অবস্থা</th>
                      <th className="px-4 py-2.5">নিশ্চিতকারী</th>
                      <th className="px-4 py-2.5 text-right">মুছুন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {attendance.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-[#526258]">
                          এখনো কোনো হাজিরা নথিভুক্ত করা হয়নি।
                        </td>
                      </tr>
                    ) : (
                      attendance.map((item) => (
                        <tr key={item.id} className="hover:bg-[#FAFBF9]">
                          <td className="px-4 py-3 tabular-nums">
                            <p className="font-medium text-[#17211B]">
                              {toBanglaDigits(item.date)}
                            </p>
                            <p className="text-xs text-[#526258]">{item.time}</p>
                          </td>
                          <td className="px-4 py-3 font-semibold text-[#17211B]">
                            {item.teacherName}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#15803D]">
                            {item.status}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#526258]">
                            {item.confirmedBy ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAttendance(item.id);
                                onNotify('হাজিরার রেকর্ড মুছে ফেলা হয়েছে।', 'info');
                              }}
                              aria-label="রেকর্ড মুছে ফেলুন"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NOTICES & ROUTINE */}
      {activeTab === 'notices' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleNoticeSubmit}
            className="space-y-4 rounded-xl border border-[#E2E8E4] bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#17211B]">
                {editingNoticeId !== null ? 'নোটিশ সম্পাদনা করুন' : 'নতুন নোটিশ বা রুটিন যুক্ত করুন'}
              </h2>
              {editingNoticeId !== null && (
                <button
                  type="button"
                  onClick={resetNoticeForm}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#526258] hover:text-[#17211B]"
                >
                  <X className="h-3.5 w-3.5" />
                  বাতিল
                </button>
              )}
            </div>

            <div>
              <label htmlFor="noticeTitle" className="block text-sm font-semibold text-[#17211B]">
                শিরোনাম
              </label>
              <input
                id="noticeTitle"
                type="text"
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="noticeType" className="block text-sm font-semibold text-[#17211B]">
                ধরন
              </label>
              <select
                id="noticeType"
                value={noticeType}
                onChange={(e) => setNoticeType(e.target.value as NoticeCategory)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              >
                <option value={NoticeCategory.NOTICE}>নোটিশ</option>
                <option value={NoticeCategory.ROUTINE}>ক্লাস রুটিন</option>
                <option value={NoticeCategory.OTHER}>অন্যান্য</option>
              </select>
            </div>

            <div>
              <label htmlFor="noticeContent" className="block text-sm font-semibold text-[#17211B]">
                বিস্তারিত বিবরণ
              </label>
              <textarea
                id="noticeContent"
                rows={5}
                required
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[#17211B]">
              <input
                type="checkbox"
                checked={noticePinned}
                onChange={(e) => setNoticePinned(e.target.checked)}
                className="h-4 w-4 rounded border-[#E2E8E4] accent-[#15803D]"
              />
              <span>প্রধান ঘোষণা হিসেবে সবার উপরে দেখান</span>
            </label>

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116A32]"
            >
              <Check className="h-4 w-4" />
              {editingNoticeId !== null ? 'পরিবর্তন সংরক্ষণ করুন' : 'নোটিশ / রুটিন প্রকাশ করুন'}
            </button>
          </form>

          <div className="rounded-xl border border-[#E2E8E4] bg-white lg:col-span-7">
            <div className="border-b border-[#E2E8E4] px-6 py-4">
              <h2 className="font-display text-lg font-bold text-[#17211B]">
                প্রকাশিত নোটিশ তালিকা ({toBanglaDigits(notices.length)})
              </h2>
            </div>
            <ul className="divide-y divide-[#E2E8E4]">
              {notices.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 px-6 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#526258] tabular-nums">
                      <span className="font-semibold text-[#15803D]">{item.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{toBanglaDigits(item.date)}</span>
                      {item.pinned && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#17211B]">
                            <Pin className="h-3 w-3" />
                            প্রধান
                          </span>
                        </>
                      )}
                      {item.updatedBy && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>প্রকাশক: {item.updatedBy}</span>
                        </>
                      )}
                    </div>
                    <p className="mt-1 font-semibold text-[#17211B]">{item.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[#526258]">{item.content}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoticeId(item.id);
                        setNoticeTitle(item.title);
                        setNoticeType(item.type);
                        setNoticeContent(item.content);
                        setNoticePinned(Boolean(item.pinned));
                      }}
                      aria-label="সম্পাদনা করুন"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:bg-[#F6F8F6] hover:text-[#17211B]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteNotice(item.id);
                        onNotify('নোটিশ মুছে ফেলা হয়েছে।', 'info');
                      }}
                      aria-label="মুছে ফেলুন"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB 3: COLLABORATIVE RESULTS MANAGEMENT */}
      {activeTab === 'results' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleResultSubmit}
            className="space-y-4 rounded-xl border border-[#E2E8E4] bg-white p-6 lg:col-span-5"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#17211B]">
                ফলাফল ও নম্বরপত্র যুক্ত / আপডেট
              </h2>
              <p className="mt-0.5 text-xs text-[#526258]">
                একাধিক শিক্ষক একসাথে ফলাফল এন্ট্রি করতে পারবেন; প্রতিটি এন্ট্রিতে সংরক্ষণকারী
                শিক্ষকের নাম স্বয়ংক্রিয়ভাবে যুক্ত হবে
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="resId" className="block text-xs font-semibold text-[#17211B]">
                  রোল নম্বর *
                </label>
                <input
                  id="resId"
                  type="text"
                  required
                  value={resId}
                  onChange={(e) => setResId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="resRegNo" className="block text-xs font-semibold text-[#17211B]">
                  রেজিস্ট্রেশন নম্বর
                </label>
                <input
                  id="resRegNo"
                  type="text"
                  value={resRegNo}
                  onChange={(e) => setResRegNo(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="resName" className="block text-xs font-semibold text-[#17211B]">
                শিক্ষার্থীর নাম *
              </label>
              <input
                id="resName"
                type="text"
                required
                value={resName}
                onChange={(e) => setResName(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="resFather" className="block text-xs font-semibold text-[#17211B]">
                পিতার নাম (ঐচ্ছিক)
              </label>
              <input
                id="resFather"
                type="text"
                value={resFatherName}
                onChange={(e) => setResFatherName(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="resClass" className="block text-xs font-semibold text-[#17211B]">
                  শ্রেণি
                </label>
                <select
                  id="resClass"
                  value={resClass}
                  onChange={(e) => setResClass(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                >
                  {ACADEMY_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="resStatus" className="block text-xs font-semibold text-[#17211B]">
                  অবস্থা
                </label>
                <input
                  id="resStatus"
                  type="text"
                  value={resStatus}
                  onChange={(e) => setResStatus(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="resExam" className="block text-xs font-semibold text-[#17211B]">
                  পরীক্ষার নাম
                </label>
                <input
                  id="resExam"
                  type="text"
                  value={resExam}
                  onChange={(e) => setResExam(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="resGrade" className="block text-xs font-semibold text-[#17211B]">
                  জিপিএ / গ্রেড *
                </label>
                <input
                  id="resGrade"
                  type="text"
                  required
                  value={resGrade}
                  onChange={(e) => setResGrade(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Optional Subject-wise Marks Builder */}
            <div className="space-y-2.5 rounded-lg border border-[#E2E8E4] bg-[#FAFBF9] p-3.5">
              <p className="text-xs font-bold text-[#17211B]">বিষয়ভিত্তিক নম্বরপত্র (ঐচ্ছিক)</p>
              {resSubjects.length > 0 && (
                <ul className="space-y-1 text-xs">
                  {resSubjects.map((sub, idx) => (
                    <li
                      key={`${sub.subject}-${idx}`}
                      className="flex items-center justify-between rounded border border-[#E2E8E4] bg-white px-2.5 py-1.5"
                    >
                      <span>
                        {sub.subject} — {sub.marks} ({sub.grade})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setResSubjects((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="cursor-pointer text-[#B91C1C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="newSubName" className="block text-[11px] font-medium text-[#526258]">
                    বিষয়
                  </label>
                  <input
                    id="newSubName"
                    type="text"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    className="mt-0.5 w-full rounded border border-[#E2E8E4] bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="newSubMarks" className="block text-[11px] font-medium text-[#526258]">
                    নম্বর
                  </label>
                  <input
                    id="newSubMarks"
                    type="text"
                    value={newSubMarks}
                    onChange={(e) => setNewSubMarks(e.target.value)}
                    className="mt-0.5 w-full rounded border border-[#E2E8E4] bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="newSubGrade" className="block text-[11px] font-medium text-[#526258]">
                    গ্রেড
                  </label>
                  <input
                    id="newSubGrade"
                    type="text"
                    value={newSubGrade}
                    onChange={(e) => setNewSubGrade(e.target.value)}
                    className="mt-0.5 w-full rounded border border-[#E2E8E4] bg-white px-2 py-1 text-xs"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleAddSubjectRow}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#15803D] bg-white px-2.5 py-1 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white"
              >
                <Plus className="h-3 w-3" />
                বিষয় যোগ করুন
              </button>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#116A32]"
            >
              ফলাফল সংরক্ষণ করুন
            </button>
          </form>

          <div className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8E4] px-6 py-4">
              <h2 className="font-display text-lg font-bold text-[#17211B]">
                সংরক্ষিত ফলাফল ({toBanglaDigits(results.length)})
              </h2>
              <div className="flex items-center gap-2">
                <label htmlFor="resSearchInput" className="shrink-0 text-xs font-medium text-[#526258]">
                  খুঁজুন:
                </label>
                <input
                  id="resSearchInput"
                  type="search"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  className="w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-1.5 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none sm:w-48"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8E4] bg-[#FAFBF9] text-xs font-semibold text-[#526258]">
                    <th className="px-5 py-3">রোল / রেজি.</th>
                    <th className="px-5 py-3">শিক্ষার্থী</th>
                    <th className="px-5 py-3">ফলাফল</th>
                    <th className="px-5 py-3">সংরক্ষণকারী</th>
                    <th className="px-5 py-3 text-right">ব্যবস্থাপনা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E4]">
                  {filteredResults.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAFBF9]">
                      <td className="px-5 py-3.5 tabular-nums">
                        <p className="font-semibold text-[#17211B]">{item.id}</p>
                        {item.regNo && <p className="text-xs text-[#526258]">{item.regNo}</p>}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#17211B]">{item.name}</p>
                        <p className="text-xs text-[#526258]">{item.class}</p>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#15803D] tabular-nums">
                        {item.grade}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#526258]">
                        <p>{item.updatedBy ?? '—'}</p>
                        {item.updatedAt && (
                          <p className="tabular-nums">{toBanglaDigits(item.updatedAt)}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditResult(item)}
                            aria-label="সম্পাদনা করুন"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:bg-[#F6F8F6] hover:text-[#17211B]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteResult(item.id);
                              onNotify('ফলাফল মুছে ফেলা হয়েছে।', 'info');
                            }}
                            aria-label="মুছে ফেলুন"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ADMISSION APPLICATIONS + DYNAMIC FORM BUILDER */}
      {activeTab === 'admissions' && (
        <div className="space-y-8">
          <div className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8E4] px-6 py-4">
              <h2 className="font-display text-lg font-bold text-[#17211B]">
                প্রাপ্ত ভর্তির আবেদনসমূহ ({toBanglaDigits(filteredAdmissions.length)})
              </h2>
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8E4] bg-[#FAFBF9] p-1">
                {(
                  [
                    { value: 'ALL', label: 'সব' },
                    { value: AdmissionStatus.PENDING, label: AdmissionStatus.PENDING },
                    { value: AdmissionStatus.APPROVED, label: AdmissionStatus.APPROVED },
                    { value: AdmissionStatus.WAITLISTED, label: AdmissionStatus.WAITLISTED },
                  ] as { value: 'ALL' | AdmissionStatus; label: string }[]
                ).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setAdmFilter(option.value)}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      admFilter === option.value
                        ? 'bg-[#15803D] text-white'
                        : 'text-[#526258] hover:text-[#17211B]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8E4] bg-[#FAFBF9] text-xs font-semibold text-[#526258]">
                    <th className="px-5 py-3">শিক্ষার্থী</th>
                    <th className="px-5 py-3">শ্রেণি</th>
                    <th className="px-5 py-3">স্থানীয় ঠিকানা</th>
                    <th className="px-5 py-3">মোবাইল</th>
                    <th className="px-5 py-3">অবস্থা</th>
                    <th className="px-5 py-3 text-right">ব্যবস্থাপনা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E4]">
                  {filteredAdmissions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-[#526258]">
                        কোনো ভর্তি আবেদন নেই।
                      </td>
                    </tr>
                  ) : (
                    filteredAdmissions.map((item) => (
                      <tr key={item.id} className="hover:bg-[#FAFBF9]">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            {item.photoUrl && (
                              <img
                                src={item.photoUrl}
                                alt={item.name}
                                className="h-10 w-9 shrink-0 rounded border border-[#E2E8E4] object-cover"
                              />
                            )}
                            <div>
                              <p className="font-semibold text-[#17211B]">{item.name}</p>
                              <p className="text-xs text-[#526258] tabular-nums">{item.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-[#526258]">{item.class}</td>
                        <td className="px-5 py-3.5 text-xs text-[#526258]">
                          গ্রাম: {item.village}, ওয়ার্ড: {item.ward}, {item.upazila}
                        </td>
                        <td className="px-5 py-3.5 text-[#17211B] tabular-nums">{item.phone}</td>
                        <td className="px-5 py-3.5">
                          <select
                            aria-label={`${item.name} এর অবস্থা`}
                            value={item.status}
                            onChange={(e) => {
                              onUpdateAdmissionStatus(item.id, e.target.value as AdmissionStatus);
                              onNotify('আবেদনের অবস্থা হালনাগাদ হয়েছে।', 'success');
                            }}
                            className="rounded-md border border-[#E2E8E4] bg-white px-2.5 py-1 text-xs font-medium text-[#17211B] focus:border-[#15803D] focus:outline-none"
                          >
                            <option value={AdmissionStatus.PENDING}>
                              {AdmissionStatus.PENDING}
                            </option>
                            <option value={AdmissionStatus.APPROVED}>
                              {AdmissionStatus.APPROVED}
                            </option>
                            <option value={AdmissionStatus.WAITLISTED}>
                              {AdmissionStatus.WAITLISTED}
                            </option>
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingAdmission(item)}
                              aria-label="বিস্তারিত দেখুন"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:bg-[#F6F8F6] hover:text-[#17211B]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAdmission(item.id);
                                onNotify('আবেদন মুছে ফেলা হয়েছে।', 'info');
                              }}
                              aria-label="মুছে ফেলুন"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dynamic Admission Form Builder */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleAddCustomField}
              className="space-y-4 rounded-xl border border-[#E2E8E4] bg-white p-6 lg:col-span-5"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#17211B]">
                  ভর্তি ফর্মে নতুন তথ্য / ক্রাইটেরিয়া যোগ করুন
                </h2>
                <p className="mt-1 text-xs text-[#526258]">
                  ভর্তি ফর্মে কোনো তথ্য বাদ পড়লে এখান থেকে নতুন ফিল্ড যুক্ত করুন — পাবলিক ভর্তি ফর্মে
                  সাথে সাথে যুক্ত হয়ে যাবে
                </p>
              </div>

              <div>
                <label
                  htmlFor="newFieldLabel"
                  className="block text-xs font-semibold text-[#17211B]"
                >
                  তথ্যের নাম (লেবেল) *
                </label>
                <input
                  id="newFieldLabel"
                  type="text"
                  required
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="newFieldType"
                    className="block text-xs font-semibold text-[#17211B]"
                  >
                    ইনপুটের ধরন
                  </label>
                  <select
                    id="newFieldType"
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as CustomFieldType)}
                    className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
                  >
                    <option value={CustomFieldType.TEXT}>টেক্সট (ছোট লেখা)</option>
                    <option value={CustomFieldType.TEXTAREA}>বিবরণ (বড় লেখা)</option>
                    <option value={CustomFieldType.NUMBER}>সংখ্যা (Number)</option>
                    <option value={CustomFieldType.DATE}>তারিখ (Date)</option>
                    <option value={CustomFieldType.SELECT}>ড্রপডাউন নির্বাচন</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="newFieldPlaceholder"
                    className="block text-xs font-semibold text-[#17211B]"
                  >
                    ইঙ্গিত লেখা (ঐচ্ছিক)
                  </label>
                  <input
                    id="newFieldPlaceholder"
                    type="text"
                    value={newFieldPlaceholder}
                    onChange={(e) => setNewFieldPlaceholder(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {newFieldType === CustomFieldType.SELECT && (
                <div>
                  <label
                    htmlFor="newFieldOptions"
                    className="block text-xs font-semibold text-[#17211B]"
                  >
                    ড্রপডাউন অপশনসমূহ (কমা দিয়ে লিখুন) *
                  </label>
                  <input
                    id="newFieldOptions"
                    type="text"
                    required
                    value={newFieldOptions}
                    onChange={(e) => setNewFieldOptions(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#17211B]">
                <input
                  type="checkbox"
                  checked={newFieldRequired}
                  onChange={(e) => setNewFieldRequired(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E2E8E4] accent-[#15803D]"
                />
                <span>এই তথ্যটি পূরণ করা আবশ্যক (Required)</span>
              </label>

              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#116A32]"
              >
                <Plus className="h-4 w-4" />
                ভর্তি ফর্মে যুক্ত করুন
              </button>
            </form>

            <div className="rounded-xl border border-[#E2E8E4] bg-white lg:col-span-7">
              <div className="border-b border-[#E2E8E4] px-6 py-4">
                <h2 className="font-display text-lg font-bold text-[#17211B]">
                  বর্তমান অতিরিক্ত ফিল্ডসমূহ ({toBanglaDigits(admissionFields.length)})
                </h2>
              </div>
              {admissionFields.length === 0 ? (
                <p className="px-6 py-10 text-center text-sm text-[#526258]">
                  কোনো অতিরিক্ত ফিল্ড যুক্ত নেই।
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E8E4]">
                  {admissionFields.map((field) => (
                    <li
                      key={field.id}
                      className="flex items-center justify-between gap-4 px-6 py-4"
                    >
                      <div>
                        <p className="font-semibold text-[#17211B]">
                          {field.label}{' '}
                          {field.required && (
                            <span className="text-xs font-medium text-[#DC2626]">(আবশ্যক)</span>
                          )}
                        </p>
                        <p className="text-xs text-[#526258]">
                          ধরন: {field.type}
                          {field.options?.length ? ` · অপশন: ${field.options.join(', ')}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSaveAdmissionFields(
                            admissionFields.filter((item) => item.id !== field.id),
                          );
                          onNotify(`"${field.label}" ফিল্ডটি সরানো হয়েছে।`, 'info');
                        }}
                        aria-label="মুছে ফেলুন"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Application Details Modal */}
          {viewingAdmission && (
            <div
              role="dialog"
              aria-modal="true"
              onClick={() => setViewingAdmission(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/50 p-4 backdrop-blur-[2px]"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-xl border border-[#E2E8E4] bg-white p-6 shadow-lg"
              >
                <div className="flex items-start justify-between gap-4 border-b border-[#E2E8E4] pb-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#17211B]">
                      {viewingAdmission.name}
                    </h3>
                    <p className="text-xs text-[#526258] tabular-nums">
                      {viewingAdmission.id} · {toBanglaDigits(viewingAdmission.date)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewingAdmission(null)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {viewingAdmission.photoUrl && (
                  <img
                    src={viewingAdmission.photoUrl}
                    alt={viewingAdmission.name}
                    className="h-28 w-24 rounded-md border border-[#E2E8E4] object-cover"
                  />
                )}

                <dl className="divide-y divide-[#E2E8E4] text-sm">
                  <div className="flex justify-between gap-2 py-2">
                    <dt className="text-[#526258]">পিতার নাম</dt>
                    <dd className="font-medium text-[#17211B]">{viewingAdmission.father}</dd>
                  </div>
                  <div className="flex justify-between gap-2 py-2">
                    <dt className="text-[#526258]">শ্রেণি</dt>
                    <dd className="font-medium text-[#17211B]">{viewingAdmission.class}</dd>
                  </div>
                  <div className="flex justify-between gap-2 py-2">
                    <dt className="text-[#526258]">মোবাইল</dt>
                    <dd className="font-medium text-[#17211B] tabular-nums">
                      {viewingAdmission.phone}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 py-2">
                    <dt className="text-[#526258]">ঠিকানা</dt>
                    <dd className="text-right font-medium text-[#17211B]">
                      গ্রাম: {viewingAdmission.village}, ওয়ার্ড: {viewingAdmission.ward}, উপজেলা:{' '}
                      {viewingAdmission.upazila}
                    </dd>
                  </div>
                  {admissionFields.map((field) => {
                    const val = viewingAdmission.customValues?.[field.id];
                    if (!val) return null;
                    return (
                      <div key={field.id} className="flex justify-between gap-2 py-2">
                        <dt className="text-[#526258]">{field.label}</dt>
                        <dd className="font-medium text-[#17211B]">{val}</dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: FACULTY & SCHOOL GALLERY */}
      {activeTab === 'faculty' && (
        <FacultyGallerySection
          teachers={teachers}
          gallery={gallery}
          readOnly={false}
          currentTeacher={activeAccount}
          onSaveTeacher={onSaveTeacher}
          onDeleteTeacher={onDeleteTeacher}
          onSavePhoto={onSavePhoto}
          onDeletePhoto={onDeletePhoto}
          onNotify={onNotify}
        />
      )}

      {/* TAB 6: FULL WEBSITE SETTINGS, LOGO UPLOADER & SINGLE SECRET PASSCODE */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSiteSettings}
          className="space-y-6 rounded-xl border border-[#E2E8E4] bg-white p-6 sm:p-8"
        >
          <div className="border-b border-[#E2E8E4] pb-4">
            <h2 className="font-display text-xl font-bold text-[#17211B]">
              সম্পূর্ণ ওয়েবসাইট সেটিংস ও নিরাপত্তা
            </h2>
            <p className="mt-1 text-xs text-[#526258]">
              এখান থেকে প্রতিষ্ঠানের লোগো, শিরোনাম, টিকার, সময়সূচি, যোগাযোগ এবং শিক্ষক প্যানেলের
              একক গোপন পাসওয়ার্ড পরিবর্তন করতে পারবেন
            </p>
          </div>

          {/* Single Shared Secret Passcode Editor */}
          <div className="rounded-lg border border-[#15803D]/25 bg-[#F0FDF4] p-4">
            <label
              htmlFor="newSecretPasscode"
              className="block text-sm font-bold text-[#17211B]"
            >
              শিক্ষক প্যানেলের একক গোপন পাসওয়ার্ড পরিবর্তন করুন
            </label>
            <p className="mt-0.5 text-xs text-[#526258]">
              সকল শিক্ষক এই একটি পাসওয়ার্ড দিয়েই প্রবেশ করবেন। পরিবর্তন করতে চাইলে নিচে নতুন
              পাসওয়ার্ড লিখে সংরক্ষণ করুন (খালি রাখলে আগেরটিই বহাল থাকবে)।
            </p>
            <div className="relative mt-2.5 max-w-sm">
              <input
                id="newSecretPasscode"
                type={showNewSecret ? 'text' : 'password'}
                value={newSecretPasscode}
                onChange={(e) => setNewSecretPasscode(e.target.value)}
                className="w-full rounded-md border border-[#CBD5CF] bg-white py-2 pl-3.5 pr-10 text-sm text-[#17211B] focus:border-[#15803D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewSecret((prev) => !prev)}
                aria-label={showNewSecret ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[#526258] hover:text-[#17211B]"
              >
                {showNewSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 rounded-lg border border-[#E2E8E4] bg-[#FAFBF9] p-4">
            <img
              src={settingsDraft.logoUrl || EMBLEM_IMAGE_URL}
              alt="প্রতিষ্ঠানের লোগো"
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-full border border-[#E2E8E4] bg-white object-contain p-1"
            />
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#17211B]">প্রতিষ্ঠানের অফিসিয়াল লোগো</p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#15803D] bg-white px-3.5 py-2 text-xs font-semibold text-[#15803D] hover:bg-[#15803D] hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  {logoUploading ? 'আপলোড হচ্ছে...' : 'নিজের লোগো আপলোড করুন'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileChange}
                    className="sr-only"
                  />
                </label>
                {settingsDraft.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setSettingsDraft((prev) => ({ ...prev, logoUrl: undefined }))}
                    className="cursor-pointer rounded-md border border-[#E2E8E4] bg-white px-3 py-2 text-xs font-medium text-[#526258]"
                  >
                    ডিফল্ট লোগো ব্যবহার করুন
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[#17211B]">প্রতিষ্ঠানের নাম</label>
              <input
                type="text"
                value={settingsDraft.academyName}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, academyName: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#17211B]">শিক্ষাবর্ষ</label>
              <input
                type="text"
                value={settingsDraft.academicYear}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, academicYear: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#17211B]">হিরো মূল শিরোনাম</label>
            <input
              type="text"
              value={settingsDraft.heroTitle}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, heroTitle: e.target.value }))
              }
              className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#17211B]">হিরো বিবরণ</label>
            <textarea
              rows={2}
              value={settingsDraft.heroSubtitle}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, heroSubtitle: e.target.value }))
              }
              className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#17211B]">
              শিরোনাম নিউজ টিকার বার্তা
            </label>
            <input
              type="text"
              value={settingsDraft.tickerText}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, tickerText: e.target.value }))
              }
              className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-semibold text-[#17211B]">সময়সূচি</label>
              <input
                type="text"
                value={settingsDraft.schoolHours}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, schoolHours: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#17211B]">শ্রেণিসমূহ</label>
              <input
                type="text"
                value={settingsDraft.classRange}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, classRange: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#17211B]">ভর্তি ব্যানার</label>
              <input
                type="text"
                value={settingsDraft.admissionBanner}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, admissionBanner: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[#17211B]">যোগাযোগের ঠিকানা</label>
              <input
                type="text"
                value={settingsDraft.contactAddress}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, contactAddress: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#17211B]">যোগাযোগের ফোন</label>
              <input
                type="text"
                value={settingsDraft.contactPhone}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, contactPhone: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#17211B]">
              ভর্তি পরবর্তী নির্দেশনা
            </label>
            <textarea
              rows={2}
              value={settingsDraft.admissionInstructions}
              onChange={(e) =>
                setSettingsDraft((prev) => ({
                  ...prev,
                  admissionInstructions: e.target.value,
                }))
              }
              className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#17211B]">
              প্রয়োজনীয় কাগজপত্র (প্রতি লাইনে একটি)
            </label>
            <textarea
              rows={4}
              value={docsText}
              onChange={(e) => setDocsText(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm focus:border-[#15803D] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={logoUploading}
            className="cursor-pointer rounded-md bg-[#15803D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#116A32] disabled:opacity-60"
          >
            সেটিংস সংরক্ষণ করুন
          </button>
        </form>
      )}
    </section>
  );
}
