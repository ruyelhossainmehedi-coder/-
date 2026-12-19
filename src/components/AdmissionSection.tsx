import { ChangeEvent, FormEvent, useState } from 'react';
import { CheckCircle2, Printer, Upload, UserCircle2 } from 'lucide-react';
import {
  ACADEMY_CLASSES,
  AdmissionApplication,
  AdmissionCustomField,
  AdmissionStatus,
  CustomFieldType,
  EMBLEM_IMAGE_URL,
  SiteSettings,
} from '../types/portal';
import {
  compressImageFile,
  formatTodayDate,
  generateAdmissionRef,
  toBanglaDigits,
} from '../data/portalStorage';

interface AdmissionSectionProps {
  settings: SiteSettings;
  customFields: AdmissionCustomField[];
  existingCount: number;
  onSubmitApplication: (application: AdmissionApplication) => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

export function AdmissionSection({
  settings,
  customFields,
  existingCount,
  onSubmitApplication,
  onNotify,
}: AdmissionSectionProps) {
  const [name, setName] = useState('');
  const [father, setFather] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>(ACADEMY_CLASSES[0]);
  const [phone, setPhone] = useState('');
  const [upazila, setUpazila] = useState('');
  const [village, setVillage] = useState('');
  const [ward, setWard] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<AdmissionApplication | null>(null);

  const logoSrc = settings.logoUrl || EMBLEM_IMAGE_URL;

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 420, 0.76);
      setPhotoUrl(compressed);
      onNotify('শিক্ষার্থীর ছবি সংযুক্ত হয়েছে।', 'info');
    } catch {
      onNotify('সঠিক ছবির ফাইল নির্বাচন করুন।', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCustomChange = (fieldId: string, value: string) => {
    setCustomValues((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanFather = father.trim();
    const cleanPhone = phone.trim();
    const cleanUpazila = upazila.trim();
    const cleanVillage = village.trim();
    const cleanWard = ward.trim();

    if (!cleanName || !cleanFather || !cleanPhone || !cleanUpazila || !cleanVillage || !cleanWard) {
      setErrorMsg('অনুগ্রহ করে শিক্ষার্থীর নাম, পিতার নাম, মোবাইল ও সম্পূর্ণ স্থানীয় ঠিকানা পূরণ করুন।');
      return;
    }

    if (cleanPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('সঠিক মোবাইল নম্বর লিখুন (ন্যূনতম ১০–১১ সংখ্যা)।');
      return;
    }

    for (const field of customFields) {
      if (field.required && !(customValues[field.id] ?? '').trim()) {
        setErrorMsg(`অনুগ্রহ করে "${field.label}" তথ্যটি পূরণ করুন।`);
        return;
      }
    }

    const application: AdmissionApplication = {
      id: generateAdmissionRef(existingCount),
      name: cleanName,
      father: cleanFather,
      class: selectedClass,
      phone: cleanPhone,
      upazila: cleanUpazila,
      village: cleanVillage,
      ward: cleanWard,
      addressDetail: addressDetail.trim() || undefined,
      photoUrl: photoUrl || undefined,
      customValues: { ...customValues },
      date: formatTodayDate(),
      status: AdmissionStatus.PENDING,
    };

    onSubmitApplication(application);
    setSubmittedRecord(application);
    setErrorMsg('');
    setName('');
    setFather('');
    setPhone('');
    setUpazila('');
    setVillage('');
    setWard('');
    setAddressDetail('');
    setPhotoUrl('');
    setCustomValues({});
    setSelectedClass(ACADEMY_CLASSES[0]);
    onNotify('আপনার ভর্তির আবেদনটি সফলভাবে গৃহীত হয়েছে।', 'success');
  };

  return (
    <section aria-labelledby="admission-heading" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <div className="flex items-start gap-3.5">
          <img
            src={logoSrc}
            alt={settings.academyName}
            referrerPolicy="no-referrer"
            className="h-14 w-14 shrink-0 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
          />
          <div>
            <p className="text-xs font-medium text-[#15803D]">শিক্ষাবর্ষ {settings.academicYear}</p>
            <h1
              id="admission-heading"
              className="mt-1 font-display text-3xl font-bold leading-tight text-[#17211B]"
            >
              অনলাইন ভর্তি কার্যক্রম
            </h1>
          </div>
        </div>

        <p className="text-[15px] leading-relaxed text-[#526258]">
          {settings.classRange} পর্যন্ত নতুন শিক্ষার্থী ভর্তির জন্য নিচের ফর্মটি পূরণ করে আবেদন
          জমা দিন। আবেদন জমার পর একটি রেফারেন্স নম্বর ও প্রিন্ট কপি পাবেন।
        </p>

        <div className="divide-y divide-[#E2E8E4] rounded-xl border border-[#E2E8E4] bg-white px-6">
          <div className="py-4">
            <h2 className="font-display text-base font-bold text-[#17211B]">
              ভর্তির জন্য প্রয়োজনীয় কাগজপত্র
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-[#526258]">
              {settings.requiredDocuments.map((doc, idx) => (
                <li key={`${doc}-${idx}`}>· {doc}</li>
              ))}
            </ul>
          </div>
          <div className="py-4">
            <h2 className="font-display text-base font-bold text-[#17211B]">
              গুরুত্বপূর্ণ নির্দেশনা
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#17211B]">
              {settings.admissionInstructions}
            </p>
          </div>
          <div className="py-4">
            <h2 className="font-display text-base font-bold text-[#17211B]">অফিস সময়সূচি</h2>
            <p className="mt-1.5 text-sm text-[#526258] tabular-nums">
              রবিবার থেকে বৃহস্পতিবার · {settings.schoolHours}
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        {submittedRecord ? (
          <div className="rounded-xl border border-[#E2E8E4] bg-white p-6 sm:p-10">
            <div className="flex flex-col items-center border-b border-[#E2E8E4] pb-5 text-center sm:flex-row sm:text-left">
              <img
                src={logoSrc}
                alt={settings.academyName}
                referrerPolicy="no-referrer"
                className="h-14 w-14 shrink-0 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
              />
              <div className="mt-3 sm:ml-4 sm:mt-0">
                <div className="flex items-center justify-center gap-2 sm:justify-start">
                  <CheckCircle2 className="h-5 w-5 text-[#15803D]" />
                  <h2 className="font-display text-xl font-bold text-[#17211B]">
                    ভর্তির আবেদন সফলভাবে গৃহীত হয়েছে
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-[#526258]">
                  {settings.academyName} · অনলাইন আবেদন কপি
                </p>
              </div>
            </div>

            {/* Mandatory Physical Submission Instruction Banner */}
            <div className="mt-5 rounded-lg border border-[#D97706]/40 bg-[#FFFBEB] p-4">
              <p className="text-sm font-bold text-[#92400E]">পরবর্তী করণীয় নির্দেশনা:</p>
              <p className="mt-1 text-sm leading-relaxed text-[#78350F]">
                অনলাইন আবেদনের পর পরবর্তীতে সশরীরে স্কুলে এসে শিক্ষার্থীর{' '}
                <strong>জন্ম নিবন্ধন কার্ড</strong> এবং পিতামাতার{' '}
                <strong>এনআইডি (NID) কার্ড</strong> জমা দিতে হবে।
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
              {submittedRecord.photoUrl && (
                <img
                  src={submittedRecord.photoUrl}
                  alt={submittedRecord.name}
                  className="h-28 w-24 shrink-0 rounded-md border border-[#E2E8E4] object-cover"
                />
              )}

              <dl className="flex-1 divide-y divide-[#E2E8E4] rounded-lg border border-[#E2E8E4] bg-[#FAFBF9] px-5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="text-[#526258]">আবেদন নম্বর</dt>
                  <dd className="font-bold text-[#15803D] tabular-nums">{submittedRecord.id}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="text-[#526258]">শিক্ষার্থীর নাম</dt>
                  <dd className="font-semibold text-[#17211B]">{submittedRecord.name}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="text-[#526258]">পিতার নাম</dt>
                  <dd className="font-medium text-[#17211B]">{submittedRecord.father}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="text-[#526258]">আবেদনের শ্রেণি</dt>
                  <dd className="font-medium text-[#17211B]">{submittedRecord.class}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="text-[#526258]">মোবাইল নম্বর</dt>
                  <dd className="font-medium text-[#17211B] tabular-nums">
                    {submittedRecord.phone}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="text-[#526258]">স্থানীয় ঠিকানা</dt>
                  <dd className="text-right font-medium text-[#17211B]">
                    গ্রাম: {submittedRecord.village}, ওয়ার্ড: {submittedRecord.ward}, উপজেলা:{' '}
                    {submittedRecord.upazila}
                    {submittedRecord.addressDetail ? ` (${submittedRecord.addressDetail})` : ''}
                  </dd>
                </div>
                {customFields.map((field) => {
                  const val = submittedRecord.customValues?.[field.id];
                  if (!val) return null;
                  return (
                    <div
                      key={field.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                    >
                      <dt className="text-[#526258]">{field.label}</dt>
                      <dd className="font-medium text-[#17211B]">{val}</dd>
                    </div>
                  );
                })}
                <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <dt className="text-[#526258]">আবেদনের তারিখ</dt>
                  <dd className="font-medium text-[#17211B] tabular-nums">
                    {toBanglaDigits(submittedRecord.date)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="no-print mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116A32]"
              >
                <Printer className="h-4 w-4" />
                আবেদন কপি প্রিন্ট করুন
              </button>
              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="cursor-pointer rounded-md border border-[#E2E8E4] bg-white px-5 py-2.5 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F6F8F6]"
              >
                নতুন আবেদন করুন
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-xl border border-[#E2E8E4] bg-white p-6 sm:p-8"
          >
            <h2 className="font-display text-xl font-bold text-[#17211B]">শিক্ষার্থীর ভর্তি ফর্ম</h2>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-md border border-[#DC2626]/25 bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
              >
                {errorMsg}
              </div>
            )}

            {/* Student Photo Upload */}
            <div className="flex flex-wrap items-center gap-4 rounded-lg border border-[#E2E8E4] bg-[#FAFBF9] p-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md border border-[#E2E8E4] bg-white">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="শিক্ষার্থীর ছবি"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#78887E]">
                    <UserCircle2 className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#17211B]">শিক্ষার্থীর পাসপোর্ট সাইজ ছবি</p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#15803D] bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingPhoto ? 'আপলোড হচ্ছে...' : 'ছবি নির্বাচন করুন'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl('')}
                      className="cursor-pointer text-xs font-medium text-[#B91C1C] hover:underline"
                    >
                      মুছুন
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="admName" className="block text-sm font-semibold text-[#17211B]">
                  শিক্ষার্থীর পূর্ণ নাম *
                </label>
                <input
                  id="admName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2.5 text-[15px] text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admFather" className="block text-sm font-semibold text-[#17211B]">
                  পিতার নাম *
                </label>
                <input
                  id="admFather"
                  type="text"
                  required
                  value={father}
                  onChange={(e) => setFather(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2.5 text-[15px] text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="admClass" className="block text-sm font-semibold text-[#17211B]">
                  শ্রেণি (যে শ্রেণিতে ভর্তি হতে ইচ্ছুক) *
                </label>
                <select
                  id="admClass"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2.5 text-[15px] text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                >
                  {ACADEMY_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="admPhone" className="block text-sm font-semibold text-[#17211B]">
                  অভিভাবকের মোবাইল নম্বর *
                </label>
                <input
                  id="admPhone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2.5 text-[15px] text-[#17211B] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Local Address Block: Upazila, Village, Ward */}
            <div className="space-y-4 border-t border-[#E2E8E4] pt-5">
              <h3 className="font-display text-base font-bold text-[#17211B]">স্থানীয় ঠিকানা</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="admUpazila"
                    className="block text-sm font-semibold text-[#17211B]"
                  >
                    উপজেলা *
                  </label>
                  <input
                    id="admUpazila"
                    type="text"
                    required
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admVillage"
                    className="block text-sm font-semibold text-[#17211B]"
                  >
                    গ্রাম / মহল্লা *
                  </label>
                  <input
                    id="admVillage"
                    type="text"
                    required
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admWard" className="block text-sm font-semibold text-[#17211B]">
                    ওয়ার্ড নম্বর *
                  </label>
                  <input
                    id="admWard"
                    type="text"
                    required
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-sm text-[#17211B] tabular-nums focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="admAddressDetail"
                  className="block text-sm font-semibold text-[#17211B]"
                >
                  বিস্তারিত ঠিকানা / বাড়ি বা ডাকঘর (ঐচ্ছিক)
                </label>
                <input
                  id="admAddressDetail"
                  type="text"
                  value={addressDetail}
                  onChange={(e) => setAddressDetail(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Dynamic Teacher-Defined Custom Criteria Fields */}
            {customFields.length > 0 && (
              <div className="space-y-4 border-t border-[#E2E8E4] pt-5">
                <h3 className="font-display text-base font-bold text-[#17211B]">অতিরিক্ত তথ্য</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {customFields.map((field) => {
                    const value = customValues[field.id] ?? '';
                    const isWide = field.type === CustomFieldType.TEXTAREA;

                    return (
                      <div key={field.id} className={isWide ? 'sm:col-span-2' : ''}>
                        <label
                          htmlFor={`custom-${field.id}`}
                          className="block text-sm font-semibold text-[#17211B]"
                        >
                          {field.label} {field.required ? '*' : ''}
                        </label>

                        {field.type === CustomFieldType.TEXTAREA ? (
                          <textarea
                            id={`custom-${field.id}`}
                            rows={2}
                            required={field.required}
                            value={value}
                            onChange={(e) => handleCustomChange(field.id, e.target.value)}
                            className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                          />
                        ) : field.type === CustomFieldType.SELECT ? (
                          <select
                            id={`custom-${field.id}`}
                            required={field.required}
                            value={value}
                            onChange={(e) => handleCustomChange(field.id, e.target.value)}
                            className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                          >
                            <option value="">নির্বাচন করুন</option>
                            {(field.options ?? []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id={`custom-${field.id}`}
                            type={field.type}
                            required={field.required}
                            value={value}
                            onChange={(e) => handleCustomChange(field.id, e.target.value)}
                            className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-4 py-3 text-xs leading-relaxed text-[#526258]">
              অনলাইন আবেদনের পর পরবর্তীতে সশরীরে স্কুলে এসে শিক্ষার্থীর{' '}
              <strong className="text-[#17211B]">জন্ম নিবন্ধন কার্ড</strong> এবং পিতামাতার{' '}
              <strong className="text-[#17211B]">এনআইডি কার্ড</strong> জমা দিতে হবে।
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={uploadingPhoto}
                className="w-full cursor-pointer rounded-md bg-[#15803D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#116A32] disabled:opacity-60 sm:w-auto"
              >
                আবেদন জমা দিন
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
