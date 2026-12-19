import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Copy, Printer, RotateCcw, Search, X } from 'lucide-react';
import {
  ACADEMY_CLASSES,
  CLASSROOM_IMAGE_URL,
  EMBLEM_IMAGE_URL,
  HERO_IMAGE_URL,
  NoticeCategory,
  NoticeItem,
  PortalSection,
  SchoolPhoto,
  SiteSettings,
  StudentResult,
  TeacherProfile,
} from '../types/portal';
import { toBanglaDigits } from '../data/portalStorage';
import { FacultyGallerySection } from './FacultyGallerySection';

interface NoticeSectionProps {
  settings: SiteSettings;
  notices: NoticeItem[];
  results: StudentResult[];
  teachers: TeacherProfile[];
  gallery: SchoolPhoto[];
  onNavigate: (section: PortalSection) => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

type FilterValue = 'ALL' | NoticeCategory;

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: 'ALL', label: 'সব' },
  { value: NoticeCategory.NOTICE, label: 'নোটিশ' },
  { value: NoticeCategory.ROUTINE, label: 'ক্লাস রুটিন' },
  { value: NoticeCategory.OTHER, label: 'অন্যান্য' },
];

function isResultNotice(notice: NoticeItem): boolean {
  return notice.title.includes('ফলাফল');
}

export function NoticeSection({
  settings,
  notices,
  results,
  teachers,
  gallery,
  onNavigate,
  onNotify,
}: NoticeSectionProps) {
  const [filter, setFilter] = useState<FilterValue>('ALL');
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [heroError, setHeroError] = useState(false);
  const [classroomError, setClassroomError] = useState(false);
  const [emblemError, setEmblemError] = useState(false);

  // Education Board-style Result Search inside 'বার্ষিক পরীক্ষার ফলাফল প্রকাশ' modal
  const [modalRoll, setModalRoll] = useState('');
  const [modalName, setModalName] = useState('');
  const [modalRegNo, setModalRegNo] = useState('');
  const [modalClass, setModalClass] = useState<string>('ALL');
  const [modalResultSearched, setModalResultSearched] = useState(false);
  const [modalMatchedResult, setModalMatchedResult] = useState<StudentResult | null>(null);

  const logoSrc = settings.logoUrl || EMBLEM_IMAGE_URL;

  const openNoticeModal = (notice: NoticeItem) => {
    setSelectedNotice(notice);
    setModalRoll('');
    setModalName('');
    setModalRegNo('');
    setModalClass('ALL');
    setModalResultSearched(false);
    setModalMatchedResult(null);
  };

  useEffect(() => {
    if (!selectedNotice) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedNotice(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedNotice]);

  const filteredNotices = useMemo(() => {
    return notices.filter((item) => filter === 'ALL' || item.type === filter);
  }, [notices, filter]);

  const leadNotice = filteredNotices[0] ?? null;
  const secondaryNotices = filteredNotices.slice(1);
  const routineNotice = notices.find((item) => item.type === NoticeCategory.ROUTINE) ?? null;
  const resultNotice = notices.find((item) => isResultNotice(item)) ?? null;

  const handleCopy = async (notice: NoticeItem) => {
    const fullText = `${notice.title}\n${notice.type} · ${notice.date}\n\n${notice.content}`;
    try {
      await navigator.clipboard.writeText(fullText);
      onNotify('নোটিশের লেখা কপি করা হয়েছে।', 'success');
    } catch {
      onNotify('কপি করা সম্ভব হয়নি।', 'error');
    }
  };

  const studentNamesForClass = useMemo(() => {
    const filtered =
      modalClass === 'ALL' ? results : results.filter((item) => item.class === modalClass);
    const seen = new Set<string>();
    const names: { name: string; className: string; id: string }[] = [];
    for (const item of filtered) {
      const key = `${item.name.trim().toLowerCase()}|${item.class}`;
      if (!seen.has(key) && item.name.trim()) {
        seen.add(key);
        names.push({ name: item.name.trim(), className: item.class, id: item.id });
      }
    }
    return names;
  }, [results, modalClass]);

  const handleModalResultSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleanRoll = modalRoll.trim().toLowerCase();
    const cleanName = modalName.trim().toLowerCase();
    const cleanReg = modalRegNo.trim().toLowerCase();

    if (!cleanRoll && !cleanName && !cleanReg) {
      onNotify('শিক্ষার্থীর নাম নির্বাচন করুন অথবা রোল / রেজিস্ট্রেশন নম্বর লিখুন।', 'error');
      return;
    }

    const found =
      results.find((item) => {
        if (modalClass !== 'ALL' && item.class !== modalClass) return false;
        const itemRoll = item.id.toLowerCase();
        const itemName = item.name.trim().toLowerCase();
        const itemReg = (item.regNo ?? '').toLowerCase();

        if (cleanRoll && itemRoll !== cleanRoll) return false;
        if (cleanReg && itemReg !== cleanReg && itemRoll !== cleanReg) return false;
        if (cleanName && itemName !== cleanName) return false;
        return true;
      }) ?? null;

    setModalResultSearched(true);
    setModalMatchedResult(found);
  };

  const resetModalSearch = () => {
    setModalRoll('');
    setModalName('');
    setModalRegNo('');
    setModalClass('ALL');
    setModalResultSearched(false);
    setModalMatchedResult(null);
  };

  return (
    <div className="space-y-12">
      {/* Institutional Hero Split (Read-only Public View) */}
      <section className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:p-12">
            <div>
              <div className="mb-6 flex items-center gap-4">
                {!emblemError ? (
                  <img
                    src={logoSrc}
                    alt={`${settings.academyName} এর প্রতীক`}
                    referrerPolicy="no-referrer"
                    onError={() => setEmblemError(true)}
                    className="h-16 w-16 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E2E8E4] bg-[#F6F8F6] text-[#15803D]">
                    <BookOpen className="h-7 w-7" />
                  </div>
                )}
                <p className="text-xs font-medium tracking-wide text-[#526258]">
                  MKA Official Academic Portal
                </p>
              </div>

              <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#17211B] sm:text-4xl lg:text-[42px]">
                {settings.heroTitle}
              </h1>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#526258] sm:text-base">
                {settings.heroSubtitle}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate(PortalSection.ADMISSION)}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116A32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
              >
                অনলাইন ভর্তি ফর্ম
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#notice-board"
                className="inline-flex items-center whitespace-nowrap rounded-md border border-[#E2E8E4] bg-white px-5 py-2.5 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F6F8F6]"
              >
                নোটিশ বোর্ড দেখুন
              </a>
            </div>
          </div>

          <div className="relative min-h-[260px] bg-[#E8EFEA] lg:col-span-6 lg:min-h-[380px]">
            {!heroError ? (
              <img
                src={HERO_IMAGE_URL}
                alt={`${settings.academyName} ক্যাম্পাস প্রাঙ্গণ`}
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#15803D]/15 to-[#0D9488]/10 p-8 text-center">
                <BookOpen className="mb-3 h-10 w-10 text-[#15803D]" />
                <p className="font-display text-lg font-semibold text-[#17211B]">
                  {settings.academyName}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Operational Utility Strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-[#E2E8E4] border-t border-[#E2E8E4] bg-[#FAFBF9] sm:grid-cols-4 sm:divide-y-0">
          <div className="px-5 py-4 sm:px-6">
            <p className="text-xs text-[#526258]">বিদ্যালয়ের সময়সূচি</p>
            <p className="mt-1 text-sm font-semibold text-[#17211B] tabular-nums">
              {settings.schoolHours}
            </p>
          </div>
          <div className="px-5 py-4 sm:px-6">
            <p className="text-xs text-[#526258]">শিক্ষা কার্যক্রম</p>
            <p className="mt-1 text-sm font-semibold text-[#17211B]">{settings.classRange}</p>
          </div>
          <div className="px-5 py-4 sm:px-6">
            <p className="text-xs text-[#526258]">প্রকাশিত নোটিশ ও রুটিন</p>
            <p className="mt-1 text-sm font-semibold text-[#17211B] tabular-nums">
              {toBanglaDigits(notices.length)} টি
            </p>
          </div>
          <div className="px-5 py-4 sm:px-6">
            <p className="text-xs text-[#526258]">বর্তমান শিক্ষাবর্ষ</p>
            <p className="mt-1 text-sm font-semibold text-[#15803D] tabular-nums">
              {settings.admissionBanner}
            </p>
          </div>
        </div>
      </section>

      {/* Live Announcement Ticker */}
      <div
        role="region"
        aria-label="সর্বশেষ ঘোষণা"
        className="mka-marquee-wrap flex items-center overflow-hidden rounded-lg bg-[#17211B] text-white"
      >
        <span className="shrink-0 border-r border-white/15 bg-[#15803D] px-4 py-2.5 text-xs font-semibold tracking-wide">
          সর্বশেষ
        </span>
        <div className="relative flex-1 overflow-hidden py-2.5">
          <div className="mka-marquee-track text-sm text-white/95">
            <span className="pr-16">{settings.tickerText}</span>
            <span className="pr-16" aria-hidden="true">
              {settings.tickerText}
            </span>
          </div>
        </div>
      </div>

      {/* Notices & Routine Board (No standalone result search bar on main page) */}
      <section id="notice-board" aria-labelledby="notice-heading" className="space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8E4] pb-5 md:flex-row md:items-end">
          <div>
            <h2
              id="notice-heading"
              className="font-display text-2xl font-bold text-[#17211B] sm:text-[28px]"
            >
              একাডেমির নোটিশ ও রুটিন
            </h2>
            <p className="mt-1 text-sm text-[#526258]">
              বিস্তারিত পড়তে যেকোনো নোটিশে ক্লিক করুন — ফলাফল দেখতে &ldquo;বার্ষিক পরীক্ষার ফলাফল
              প্রকাশ&rdquo; নোটিশে ক্লিক করুন
            </p>
          </div>

          <div
            role="group"
            aria-label="বিভাগ অনুযায়ী ফিল্টার"
            className="flex items-center gap-1 rounded-lg border border-[#E2E8E4] bg-white p-1"
          >
            {FILTER_OPTIONS.map((option) => {
              const isSelected = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#15803D] text-white'
                      : 'text-[#526258] hover:bg-[#F6F8F6] hover:text-[#17211B]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredNotices.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8E4] bg-white px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-[#17211B]">
              এই বিভাগে কোনো নোটিশ নেই
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Lead Notice + Secondary List */}
            <div className="space-y-5 lg:col-span-8">
              {leadNotice && (
                <article
                  onClick={() => openNoticeModal(leadNotice)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openNoticeModal(leadNotice);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group cursor-pointer rounded-xl border border-[#E2E8E4] bg-white p-6 transition-all hover:border-[#15803D]/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-[#15803D] sm:p-8"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#526258] tabular-nums">
                    <span className="font-semibold text-[#15803D]">{leadNotice.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{toBanglaDigits(leadNotice.date)}</span>
                    {leadNotice.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>প্রধান ঘোষণা</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-[#17211B] transition-colors group-hover:text-[#15803D]">
                    {leadNotice.title}
                  </h3>

                  <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#526258] line-clamp-4">
                    {leadNotice.content}
                  </p>

                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                    {isResultNotice(leadNotice)
                      ? 'ক্লিক করে ফলাফল অনুসন্ধান করুন'
                      : 'সম্পূর্ণ বিবরণ পড়ুন'}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </article>
              )}

              {secondaryNotices.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {secondaryNotices.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => openNoticeModal(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openNoticeModal(item);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className="group flex cursor-pointer flex-col justify-between rounded-xl border border-[#E2E8E4] bg-white p-5 transition-all hover:border-[#15803D]/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-[#15803D]"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#526258] tabular-nums">
                          <span className="font-semibold text-[#15803D]">{item.type}</span>
                          <span aria-hidden="true">·</span>
                          <span>{toBanglaDigits(item.date)}</span>
                        </div>
                        <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#17211B] transition-colors group-hover:text-[#15803D]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#526258] line-clamp-3">
                          {item.content}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                        {isResultNotice(item) ? 'ফলাফল দেখতে ক্লিক করুন' : 'বিস্তারিত দেখুন'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Classroom Editorial Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8EFEA]">
                  {!classroomError ? (
                    <img
                      src={CLASSROOM_IMAGE_URL}
                      alt={`${settings.academyName} শ্রেণিকক্ষ`}
                      referrerPolicy="no-referrer"
                      onError={() => setClassroomError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[#F6F8F6] text-[#15803D]">
                      <BookOpen className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <p className="text-xs font-medium text-[#526258]">একাডেমিক নির্দেশিকা</p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#17211B]">
                    দৈনিক শ্রেণি সময়সূচি
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#526258]">
                    {settings.classRange} পর্যন্ত সকল ক্লাসের হালনাগাদ রুটিন এখানে নিয়মিত প্রকাশ করা
                    হয়।
                  </p>
                  {routineNotice && (
                    <button
                      type="button"
                      onClick={() => openNoticeModal(routineNotice)}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline"
                    >
                      রুটিন দেখুন
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8E4] bg-white p-5">
                <h3 className="font-display text-base font-bold text-[#17211B]">গুরুত্বপূর্ণ লিঙ্ক</h3>
                <div className="mt-3 divide-y divide-[#E2E8E4]">
                  {resultNotice && (
                    <button
                      type="button"
                      onClick={() => openNoticeModal(resultNotice)}
                      className="flex w-full cursor-pointer items-center justify-between py-3 text-sm font-medium text-[#17211B] transition-colors hover:text-[#15803D]"
                    >
                      <span>বার্ষিক পরীক্ষার ফলাফল</span>
                      <ArrowRight className="h-4 w-4 text-[#526258]" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate(PortalSection.ADMISSION)}
                    className="flex w-full cursor-pointer items-center justify-between py-3 text-sm font-medium text-[#17211B] transition-colors hover:text-[#15803D]"
                  >
                    <span>নতুন শিক্ষাবর্ষের ভর্তি আবেদন</span>
                    <ArrowRight className="h-4 w-4 text-[#526258]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(PortalSection.ADMIN)}
                    className="flex w-full cursor-pointer items-center justify-between pt-3 text-sm font-medium text-[#17211B] transition-colors hover:text-[#15803D]"
                  >
                    <span>শিক্ষক কন্ট্রোল প্যানেল</span>
                    <ArrowRight className="h-4 w-4 text-[#526258]" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* Public Read-Only Teacher Directory & Campus Photo Gallery */}
      <FacultyGallerySection teachers={teachers} gallery={gallery} readOnly={true} />

      {/* Notice Modal (with Education Board-style Result Search & Marksheet for Result Notices) */}
      {selectedNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-modal-title"
          onClick={() => setSelectedNotice(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/55 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E2E8E4] bg-white p-6 shadow-lg sm:p-8"
          >
            <div className="no-print flex items-start justify-between gap-4 border-b border-[#E2E8E4] pb-4">
              <div className="flex items-start gap-3">
                <img
                  src={logoSrc}
                  alt={settings.academyName}
                  referrerPolicy="no-referrer"
                  className="mt-0.5 h-10 w-10 shrink-0 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
                />
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#526258] tabular-nums">
                    <span className="font-semibold text-[#15803D]">{selectedNotice.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{toBanglaDigits(selectedNotice.date)}</span>
                  </div>
                  <h2
                    id="notice-modal-title"
                    className="mt-1 font-display text-2xl font-bold leading-snug text-[#17211B]"
                  >
                    {selectedNotice.title}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                aria-label="বন্ধ করুন"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] transition-colors hover:bg-[#F6F8F6] hover:text-[#17211B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!isResultNotice(selectedNotice) && (
              <div className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-[#17211B]">
                {selectedNotice.content}
              </div>
            )}

            {/* Official Bangladesh Board-Style Result Portal inside 'বার্ষিক পরীক্ষার ফলাফল প্রকাশ' */}
            {isResultNotice(selectedNotice) && (
              <div className="mt-5 space-y-6">
                {!modalMatchedResult ? (
                  <>
                    <p className="text-sm leading-relaxed text-[#526258]">
                      {selectedNotice.content}
                    </p>

                    <div className="overflow-hidden rounded-lg border border-[#15803D]/30 bg-white">
                      <div className="bg-[#15803D] px-5 py-3.5 text-center text-white">
                        <p className="font-display text-lg font-bold">
                          {settings.academyName} — ফলাফল অনুসন্ধান
                        </p>
                        <p className="text-xs text-white/85">
                          শ্রেণি ও নাম নির্বাচন করে রোল অথবা রেজিস্ট্রেশন নম্বর দিয়ে ফলাফল দেখুন
                        </p>
                      </div>

                      <form onSubmit={handleModalResultSearch} className="space-y-4 p-5 sm:p-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="modalClassSelect"
                              className="block text-xs font-semibold text-[#17211B]"
                            >
                              শ্রেণি (Class)
                            </label>
                            <select
                              id="modalClassSelect"
                              value={modalClass}
                              onChange={(e) => {
                                const nextClass = e.target.value;
                                setModalClass(nextClass);
                                setModalName('');
                              }}
                              className="mt-1 w-full rounded-md border border-[#CBD5CF] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                            >
                              <option value="ALL">সকল শ্রেণি</option>
                              {ACADEMY_CLASSES.map((cls) => (
                                <option key={cls} value={cls}>
                                  {cls}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="modalNameSelect"
                              className="block text-xs font-semibold text-[#17211B]"
                            >
                              শিক্ষার্থীর নাম (Name)
                            </label>
                            <select
                              id="modalNameSelect"
                              value={modalName}
                              onChange={(e) => setModalName(e.target.value)}
                              className="mt-1 w-full rounded-md border border-[#CBD5CF] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                            >
                              <option value="">নির্বাচন করুন</option>
                              {studentNamesForClass.map((entry) => (
                                <option key={`${entry.id}-${entry.className}`} value={entry.name}>
                                  {modalClass === 'ALL'
                                    ? `${entry.name} (${entry.className})`
                                    : entry.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="modalRollInput"
                              className="block text-xs font-semibold text-[#17211B]"
                            >
                              রোল নম্বর (Roll No)
                            </label>
                            <input
                              id="modalRollInput"
                              type="text"
                              value={modalRoll}
                              onChange={(e) => setModalRoll(e.target.value)}
                              className="mt-1 w-full rounded-md border border-[#CBD5CF] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="modalRegInput"
                              className="block text-xs font-semibold text-[#17211B]"
                            >
                              রেজিস্ট্রেশন নম্বর (Reg No)
                            </label>
                            <input
                              id="modalRegInput"
                              type="text"
                              value={modalRegNo}
                              onChange={(e) => setModalRegNo(e.target.value)}
                              className="mt-1 w-full rounded-md border border-[#CBD5CF] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116A32]"
                          >
                            <Search className="h-4 w-4" />
                            ফলাফল দেখুন
                          </button>
                        </div>
                      </form>
                    </div>

                    {modalResultSearched && !modalMatchedResult && (
                      <div
                        role="alert"
                        className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-center text-sm font-medium text-[#B91C1C]"
                      >
                        দুঃখিত! প্রদত্ত তথ্য অনুযায়ী কোনো ফলাফল পাওয়া যায়নি। সঠিক রোল, নাম অথবা
                        রেজিস্ট্রেশন নম্বর দিয়ে পুনরায় চেষ্টা করুন।
                      </div>
                    )}
                  </>
                ) : (
                  /* Official Education Board-Style Marksheet */
                  <div className="space-y-5">
                    <div className="overflow-hidden rounded-lg border-2 border-[#15803D] bg-white">
                      <div className="flex flex-col items-center border-b-2 border-[#15803D] bg-[#F0FDF4] px-5 py-5 text-center sm:flex-row sm:text-left">
                        <img
                          src={logoSrc}
                          alt={settings.academyName}
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 shrink-0 rounded-full border border-[#15803D]/25 bg-white object-contain p-0.5"
                        />
                        <div className="mt-3 flex-1 sm:ml-4 sm:mt-0">
                          <p className="text-xs font-medium tracking-wide text-[#526258]">
                            অফিসিয়াল ফলাফল শিট · Official Marksheet
                          </p>
                          <h3 className="font-display text-2xl font-bold text-[#15803D]">
                            {settings.academyName}
                          </h3>
                          <p className="text-xs font-semibold text-[#17211B] tabular-nums">
                            {modalMatchedResult.examName ?? 'বার্ষিক পরীক্ষা'} — শিক্ষাবর্ষ{' '}
                            {toBanglaDigits(modalMatchedResult.year ?? settings.academicYear)}
                          </p>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6">
                        {/* Board-style Info Grid */}
                        <table className="w-full border-collapse border border-[#CBD5CF] text-sm">
                          <tbody>
                            <tr>
                              <th className="w-1/4 border border-[#CBD5CF] bg-[#F4F7F5] px-3 py-2 text-left text-xs font-semibold text-[#526258]">
                                রোল নম্বর
                              </th>
                              <td className="w-1/4 border border-[#CBD5CF] px-3 py-2 font-bold text-[#17211B] tabular-nums">
                                {modalMatchedResult.id}
                              </td>
                              <th className="w-1/4 border border-[#CBD5CF] bg-[#F4F7F5] px-3 py-2 text-left text-xs font-semibold text-[#526258]">
                                রেজি. নম্বর
                              </th>
                              <td className="w-1/4 border border-[#CBD5CF] px-3 py-2 font-bold text-[#17211B] tabular-nums">
                                {modalMatchedResult.regNo || '—'}
                              </td>
                            </tr>
                            <tr>
                              <th className="border border-[#CBD5CF] bg-[#F4F7F5] px-3 py-2 text-left text-xs font-semibold text-[#526258]">
                                শিক্ষার্থীর নাম
                              </th>
                              <td
                                colSpan={3}
                                className="border border-[#CBD5CF] px-3 py-2 font-bold text-[#17211B]"
                              >
                                {modalMatchedResult.name}
                              </td>
                            </tr>
                            {modalMatchedResult.fatherName && (
                              <tr>
                                <th className="border border-[#CBD5CF] bg-[#F4F7F5] px-3 py-2 text-left text-xs font-semibold text-[#526258]">
                                  পিতার নাম
                                </th>
                                <td
                                  colSpan={3}
                                  className="border border-[#CBD5CF] px-3 py-2 font-medium text-[#17211B]"
                                >
                                  {modalMatchedResult.fatherName}
                                </td>
                              </tr>
                            )}
                            <tr>
                              <th className="border border-[#CBD5CF] bg-[#F4F7F5] px-3 py-2 text-left text-xs font-semibold text-[#526258]">
                                শ্রেণি
                              </th>
                              <td className="border border-[#CBD5CF] px-3 py-2 font-semibold text-[#17211B]">
                                {modalMatchedResult.class}
                              </td>
                              <th className="border border-[#CBD5CF] bg-[#F4F7F5] px-3 py-2 text-left text-xs font-semibold text-[#526258]">
                                ফলাফল অবস্থা
                              </th>
                              <td className="border border-[#CBD5CF] px-3 py-2 font-bold text-[#15803D]">
                                {modalMatchedResult.status || 'উত্তীর্ণ (PASSED)'}
                              </td>
                            </tr>
                            <tr>
                              <th className="border border-[#CBD5CF] bg-[#F4F7F5] px-3 py-2.5 text-left text-xs font-semibold text-[#526258]">
                                প্রাপ্ত জিপিএ / গ্রেড
                              </th>
                              <td
                                colSpan={3}
                                className="border border-[#CBD5CF] bg-[#FEFCE8] px-3 py-2.5 font-display text-lg font-bold text-[#92400E] tabular-nums"
                              >
                                {modalMatchedResult.grade}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {/* Subject-wise Grade Sheet (if available) */}
                        {modalMatchedResult.subjects && modalMatchedResult.subjects.length > 0 && (
                          <div className="mt-5">
                            <h4 className="mb-2 text-center font-display text-base font-bold text-[#17211B]">
                              বিষয়ভিত্তিক নম্বর ও গ্রেড (Grade Sheet)
                            </h4>
                            <table className="w-full border-collapse border border-[#CBD5CF] text-sm">
                              <thead>
                                <tr className="bg-[#15803D] text-white">
                                  <th className="border border-[#CBD5CF] px-3 py-2 text-left text-xs font-semibold">
                                    বিষয়
                                  </th>
                                  <th className="w-28 border border-[#CBD5CF] px-3 py-2 text-center text-xs font-semibold">
                                    প্রাপ্ত নম্বর
                                  </th>
                                  <th className="w-24 border border-[#CBD5CF] px-3 py-2 text-center text-xs font-semibold">
                                    গ্রেড
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {modalMatchedResult.subjects.map((sub, idx) => (
                                  <tr
                                    key={`${sub.subject}-${idx}`}
                                    className={idx % 2 === 1 ? 'bg-[#FAFBF9]' : 'bg-white'}
                                  >
                                    <td className="border border-[#CBD5CF] px-3 py-2 text-[#17211B]">
                                      {sub.subject}
                                    </td>
                                    <td className="border border-[#CBD5CF] px-3 py-2 text-center font-semibold text-[#17211B] tabular-nums">
                                      {sub.marks}
                                    </td>
                                    <td className="border border-[#CBD5CF] px-3 py-2 text-center font-bold text-[#15803D]">
                                      {sub.grade}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        <p className="mt-4 text-center text-xs text-[#526258]">
                          এটি {settings.academyName}-র অফিসিয়াল অনলাইন ফলাফল বিবরণী।
                        </p>
                      </div>
                    </div>

                    <div className="no-print flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={resetModalSearch}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E8E4] bg-white px-4 py-2 text-sm font-medium text-[#17211B] hover:bg-[#F6F8F6]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        পুনরায় অনুসন্ধান
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#15803D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#116A32]"
                      >
                        <Printer className="h-4 w-4" />
                        ফলাফল শিট প্রিন্ট
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8E4] pt-5">
              {!isResultNotice(selectedNotice) ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedNotice)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E8E4] bg-white px-3.5 py-2 text-xs font-semibold text-[#17211B] transition-colors hover:bg-[#F6F8F6]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    কপি করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E8E4] bg-white px-3.5 py-2 text-xs font-semibold text-[#17211B] transition-colors hover:bg-[#F6F8F6]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    প্রিন্ট
                  </button>
                </div>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                className="cursor-pointer rounded-md border border-[#E2E8E4] bg-white px-4 py-2 text-xs font-semibold text-[#17211B] transition-colors hover:bg-[#F6F8F6]"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
