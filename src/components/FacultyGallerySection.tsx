import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ImagePlus,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Unlock,
  Upload,
  UserCircle2,
  X,
} from 'lucide-react';
import { SchoolPhoto, TEACHER_ROLES, TeacherAccount, TeacherProfile } from '../types/portal';
import { compressImageFile, formatTodayDate } from '../data/portalStorage';

interface FacultyGallerySectionProps {
  teachers: TeacherProfile[];
  gallery: SchoolPhoto[];
  readOnly?: boolean;
  currentTeacher?: TeacherAccount | null;
  onSaveTeacher?: (teacher: TeacherProfile, isNew: boolean) => void;
  onDeleteTeacher?: (id: string) => void;
  onSavePhoto?: (photo: SchoolPhoto, isNew: boolean) => void;
  onDeletePhoto?: (id: string) => void;
  onNotify?: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

export function FacultyGallerySection({
  teachers,
  gallery,
  readOnly = true,
  currentTeacher = null,
  onSaveTeacher,
  onDeleteTeacher,
  onSavePhoto,
  onDeletePhoto,
  onNotify,
}: FacultyGallerySectionProps) {
  // Teacher Editor Modal State
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [tName, setTName] = useState('');
  const [tDesignation, setTDesignation] = useState('');
  const [tSubject, setTSubject] = useState('');
  const [tBio, setTBio] = useState('');
  const [tPhotoUrl, setTPhotoUrl] = useState('');
  const [tLockProfile, setTLockProfile] = useState(true);
  const [tUploading, setTUploading] = useState(false);

  // Confirm delete departed teacher inline state
  const [confirmDeleteTeacherId, setConfirmDeleteTeacherId] = useState<string | null>(null);

  // School Photo Editor Modal State
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pCaption, setPCaption] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pUploading, setPUploading] = useState(false);

  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const canEditProfile = (teacher: TeacherProfile): boolean => {
    if (readOnly || !currentTeacher) return false;
    if (!teacher.isLocked) return true;
    return teacher.ownerUsername?.toLowerCase() === currentTeacher.username.toLowerCase();
  };

  const openNewTeacherModal = () => {
    setEditingTeacherId(null);
    setTName('');
    setTDesignation('সহকারী শিক্ষক');
    setTSubject('');
    setTBio('');
    setTPhotoUrl('');
    setTLockProfile(true);
    setTeacherModalOpen(true);
  };

  const openEditTeacherModal = (teacher: TeacherProfile) => {
    if (!canEditProfile(teacher)) {
      onNotify?.('এই পরিচিতিটি সংশ্লিষ্ট শিক্ষক কর্তৃক লক করা আছে। পরিবর্তন করা যাবে না।', 'error');
      return;
    }
    setEditingTeacherId(teacher.id);
    setTName(teacher.name);
    setTDesignation(teacher.designation);
    setTSubject(teacher.subject);
    setTBio(teacher.bio);
    setTPhotoUrl(teacher.photoUrl);
    setTLockProfile(Boolean(teacher.isLocked));
    setTeacherModalOpen(true);
  };

  const openNewPhotoModal = () => {
    setEditingPhotoId(null);
    setPTitle('');
    setPCaption('');
    setPImageUrl('');
    setPhotoModalOpen(true);
  };

  const openEditPhotoModal = (photo: SchoolPhoto) => {
    setEditingPhotoId(photo.id);
    setPTitle(photo.title);
    setPCaption(photo.caption);
    setPImageUrl(photo.imageUrl);
    setPhotoModalOpen(true);
  };

  const handleTeacherFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 520, 0.78);
      setTPhotoUrl(dataUrl);
      onNotify?.('শিক্ষকের ছবি লোড হয়েছে। সংরক্ষণ করতে বাটনে ক্লিক করুন।', 'info');
    } catch {
      onNotify?.('ছবি প্রক্রিয়াকরণ করা যায়নি। অন্য একটি ছবি চেষ্টা করুন।', 'error');
    } finally {
      setTUploading(false);
    }
  };

  const handlePhotoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 800, 0.78);
      setPImageUrl(dataUrl);
      onNotify?.('প্রতিষ্ঠানের ছবি লোড হয়েছে। সংরক্ষণ করতে বাটনে ক্লিক করুন।', 'info');
    } catch {
      onNotify?.('ছবি প্রক্রিয়াকরণ করা যায়নি। অন্য একটি ছবি চেষ্টা করুন।', 'error');
    } finally {
      setPUploading(false);
    }
  };

  const handleTeacherSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!onSaveTeacher || !currentTeacher) return;
    const cleanName = tName.trim();
    const cleanDesignation = tDesignation.trim();
    if (!cleanName || !cleanDesignation) {
      onNotify?.('শিক্ষকের নাম ও পদবি পূরণ করুন।', 'error');
      return;
    }

    const existing =
      editingTeacherId !== null ? teachers.find((item) => item.id === editingTeacherId) : undefined;

    const payload: TeacherProfile = {
      id: editingTeacherId ?? `teacher-${Date.now()}`,
      name: cleanName,
      designation: cleanDesignation,
      subject: tSubject.trim(),
      bio: tBio.trim(),
      photoUrl: tPhotoUrl.trim(),
      ownerUsername: existing?.ownerUsername ?? currentTeacher.username,
      isLocked: tLockProfile,
      updatedAt: formatTodayDate(),
    };

    onSaveTeacher(payload, editingTeacherId === null);
    setBrokenImages((prev) => ({ ...prev, [payload.id]: false }));
    setTeacherModalOpen(false);
    onNotify?.(
      editingTeacherId !== null
        ? tLockProfile
          ? 'আপনার পরিচিতি হালনাগাদ ও লক করা হয়েছে।'
          : 'শিক্ষকের তথ্য হালনাগাদ করা হয়েছে।'
        : 'নতুন শিক্ষক যুক্ত ও সংরক্ষণ করা হয়েছে।',
      'success',
    );
  };

  const handlePhotoSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!onSavePhoto) return;
    const cleanTitle = pTitle.trim();
    const cleanUrl = pImageUrl.trim();
    if (!cleanTitle || !cleanUrl) {
      onNotify?.('ছবির শিরোনাম এবং একটি ছবি নির্বাচন করুন।', 'error');
      return;
    }

    const payload: SchoolPhoto = {
      id: editingPhotoId ?? `photo-${Date.now()}`,
      title: cleanTitle,
      caption: pCaption.trim(),
      imageUrl: cleanUrl,
      updatedBy: currentTeacher?.displayName,
    };

    onSavePhoto(payload, editingPhotoId === null);
    setBrokenImages((prev) => ({ ...prev, [payload.id]: false }));
    setPhotoModalOpen(false);
    onNotify?.(
      editingPhotoId !== null
        ? 'প্রতিষ্ঠানের ছবি হালনাগাদ হয়েছে।'
        : 'নতুন ছবি গ্যালারিতে যুক্ত হয়েছে।',
      'success',
    );
  };

  return (
    <div className="space-y-12 pt-2">
      {/* Section 1: Teacher Directory */}
      <section aria-labelledby={readOnly ? 'public-faculty-heading' : 'admin-faculty-heading'} className="space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8E4] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#15803D]">আমাদের শিক্ষকমণ্ডলী</p>
            <h2
              id={readOnly ? 'public-faculty-heading' : 'admin-faculty-heading'}
              className="mt-1 font-display text-2xl font-bold text-[#17211B] sm:text-[28px]"
            >
              শিক্ষক পরিচিতি
            </h2>
            <p className="mt-1 text-sm text-[#526258]">
              {readOnly
                ? 'মিছিরা খাতুন একাডেমির সম্মানিত শিক্ষকবৃন্দের পরিচিতি'
                : 'প্রত্যেক শিক্ষক নিজের পরিচিতি সেট করে লক রাখতে পারবেন; অন্য শিক্ষক সেটি এডিট করতে পারবেন না। কোনো শিক্ষক চলে গেলে মুছে দিয়ে নতুন শিক্ষক যুক্ত করা যাবে।'}
            </p>
          </div>

          {!readOnly && onSaveTeacher && (
            <button
              type="button"
              onClick={openNewTeacherModal}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#116A32]"
            >
              <Plus className="h-4 w-4" />
              নতুন শিক্ষক যুক্ত করুন
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher) => {
            const imgFailed = !teacher.photoUrl || brokenImages[teacher.id];
            const editable = canEditProfile(teacher);
            const isLockedByOther = Boolean(teacher.isLocked) && !editable && !readOnly;
            const isConfirmingDelete = confirmDeleteTeacherId === teacher.id;

            return (
              <article
                key={teacher.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8E4] bg-white p-5"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E2E8E4] bg-[#F6F8F6]">
                      {!imgFailed ? (
                        <img
                          src={teacher.photoUrl}
                          alt={teacher.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [teacher.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#15803D]">
                          <UserCircle2 className="h-10 w-10" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-bold leading-snug text-[#17211B]">
                        {teacher.name}
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-[#15803D]">
                        {teacher.designation}
                      </p>
                      {teacher.subject && (
                        <p className="mt-0.5 text-xs text-[#526258]">{teacher.subject}</p>
                      )}
                    </div>
                  </div>

                  {teacher.bio && (
                    <p className="mt-4 text-sm leading-relaxed text-[#526258]">{teacher.bio}</p>
                  )}
                </div>

                {!readOnly && (
                  <div className="mt-5 space-y-2.5 border-t border-[#E2E8E4] pt-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#526258]">
                      <span className="inline-flex items-center gap-1">
                        {teacher.isLocked ? (
                          <>
                            <Lock className="h-3.5 w-3.5 text-[#15803D]" />
                            {editable ? 'লক করা (আপনার প্রোফাইল)' : 'লক করা (অন্য শিক্ষকের)'}
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3.5 w-3.5" />
                            আনলক করা
                          </>
                        )}
                      </span>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="rounded-md border border-[#DC2626]/25 bg-[#FEF2F2] p-3">
                        <p className="text-xs font-medium text-[#B91C1C]">
                          এই শিক্ষক কি প্রতিষ্ঠান ত্যাগ করেছেন? মুছে ফেললে পুনরায় নতুন শিক্ষক যুক্ত
                          করতে পারবেন।
                        </p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTeacher?.(teacher.id);
                              setConfirmDeleteTeacherId(null);
                              onNotify?.('শিক্ষকের পরিচিতি মুছে ফেলা হয়েছে।', 'info');
                            }}
                            className="cursor-pointer rounded bg-[#DC2626] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                          >
                            নিশ্চিত মুছুন
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTeacherId(null)}
                            className="cursor-pointer rounded border border-[#E2E8E4] bg-white px-2.5 py-1 text-xs font-medium text-[#17211B]"
                          >
                            বাতিল
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        {editable ? (
                          <button
                            type="button"
                            onClick={() => openEditTeacherModal(teacher)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-1.5 text-xs font-semibold text-[#17211B] transition-colors hover:border-[#15803D]/40 hover:bg-white hover:text-[#15803D]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            নিজের তথ্য আপডেট
                          </button>
                        ) : isLockedByOther ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8E4] bg-[#F6F8F6] px-3 py-1.5 text-xs font-medium text-[#78887E]">
                            <Lock className="h-3.5 w-3.5" />
                            সম্পাদনা লক করা
                          </span>
                        ) : null}

                        {onDeleteTeacher && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTeacherId(teacher.id)}
                            aria-label={`${teacher.name} মুছে ফেলুন`}
                            title="শিক্ষক চলে গেলে মুছে ফেলুন"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E2E8E4] px-2.5 py-1.5 text-xs font-medium text-[#526258] transition-colors hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            মুছুন
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: School Campus Gallery */}
      <section aria-labelledby={readOnly ? 'public-gallery-heading' : 'admin-gallery-heading'} className="space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8E4] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#15803D]">ক্যাম্পাস গ্যালারি</p>
            <h2
              id={readOnly ? 'public-gallery-heading' : 'admin-gallery-heading'}
              className="mt-1 font-display text-2xl font-bold text-[#17211B] sm:text-[28px]"
            >
              স্কুল প্রতিষ্ঠানের ছবি
            </h2>
            <p className="mt-1 text-sm text-[#526258]">
              {readOnly
                ? 'একাডেমির ভবন, শ্রেণিকক্ষ ও ক্যাম্পাস প্রাঙ্গণের স্থিরচিত্র'
                : 'যেকোনো শিক্ষক যেকোনো সময় স্কুলের নতুন ছবি যুক্ত বা পরিবর্তন করতে পারবেন'}
            </p>
          </div>

          {!readOnly && onSavePhoto && (
            <button
              type="button"
              onClick={openNewPhotoModal}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[#15803D] bg-white px-4 py-2 text-sm font-semibold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
            >
              <ImagePlus className="h-4 w-4" />
              নতুন ছবি যোগ করুন
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((photo) => {
            const imgFailed = brokenImages[photo.id];
            return (
              <figure
                key={photo.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#E2E8E4] bg-white"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8EFEA]">
                  {!imgFailed ? (
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [photo.id]: true }))}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#526258]">
                      <ImagePlus className="h-8 w-8" />
                    </div>
                  )}
                </div>

                <figcaption className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#17211B]">
                      {photo.title}
                    </h3>
                    {photo.caption && (
                      <p className="mt-1 text-sm leading-relaxed text-[#526258]">{photo.caption}</p>
                    )}
                    {!readOnly && photo.updatedBy && (
                      <p className="mt-2 text-xs text-[#78887E]">আপডেট: {photo.updatedBy}</p>
                    )}
                  </div>

                  {!readOnly && (
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2E8E4] pt-3.5">
                      <button
                        type="button"
                        onClick={() => openEditPhotoModal(photo)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        ছবি ও বিবরণ বদলান
                      </button>

                      {onDeletePhoto && gallery.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePhoto(photo.id);
                            onNotify?.('ছবি গ্যালারি থেকে সরানো হয়েছে।', 'info');
                          }}
                          aria-label={`${photo.title} মুছে ফেলুন`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] transition-colors hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      {/* Teacher Editor Modal (Admin only) */}
      {!readOnly && teacherModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-editor-title"
          onClick={() => setTeacherModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/50 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handleTeacherSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-xl border border-[#E2E8E4] bg-white p-6 shadow-lg sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8E4] pb-3.5">
              <div>
                <h2
                  id="teacher-editor-title"
                  className="font-display text-xl font-bold text-[#17211B]"
                >
                  {editingTeacherId !== null
                    ? 'নিজের পরিচিতি ও ছবি আপডেট'
                    : 'নতুন শিক্ষক যুক্ত করুন'}
                </h2>
                <p className="mt-0.5 text-xs text-[#526258]">
                  সংরক্ষণের পর লক চালু রাখলে অন্য কোনো শিক্ষক আপনার পরিচিতি পরিবর্তন করতে পারবেন না
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTeacherModalOpen(false)}
                aria-label="বন্ধ করুন"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:bg-[#F6F8F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E2E8E4] bg-[#F6F8F6]">
                {tPhotoUrl ? (
                  <img
                    src={tPhotoUrl}
                    alt="প্রিভিউ"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#15803D]">
                    <UserCircle2 className="h-10 w-10" />
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#15803D] bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  {tUploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড করুন'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleTeacherFileChange}
                    className="sr-only"
                  />
                </label>
                <div>
                  <label htmlFor="tPhotoUrl" className="block text-xs font-medium text-[#526258]">
                    অথবা ছবির লিঙ্ক
                  </label>
                  <input
                    id="tPhotoUrl"
                    type="url"
                    value={tPhotoUrl.startsWith('data:') ? '' : tPhotoUrl}
                    onChange={(e) => setTPhotoUrl(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-1.5 text-xs text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="tName" className="block text-sm font-semibold text-[#17211B]">
                শিক্ষকের পূর্ণ নাম *
              </label>
              <input
                id="tName"
                type="text"
                required
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tDesig" className="block text-sm font-semibold text-[#17211B]">
                  পদবি *
                </label>
                <select
                  id="tDesig"
                  required
                  value={tDesignation}
                  onChange={(e) => setTDesignation(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                >
                  {TEACHER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                  {tDesignation && !(TEACHER_ROLES as readonly string[]).includes(tDesignation) && (
                    <option value={tDesignation}>{tDesignation}</option>
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="tSubject" className="block text-sm font-semibold text-[#17211B]">
                  পাঠদানের বিষয়
                </label>
                <input
                  id="tSubject"
                  type="text"
                  value={tSubject}
                  onChange={(e) => setTSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="tBio" className="block text-sm font-semibold text-[#17211B]">
                সংক্ষিপ্ত পরিচিতি / বিবরণ
              </label>
              <textarea
                id="tBio"
                rows={3}
                value={tBio}
                onChange={(e) => setTBio(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2.5 text-sm text-[#17211B]">
              <input
                type="checkbox"
                checked={tLockProfile}
                onChange={(e) => setTLockProfile(e.target.checked)}
                className="h-4 w-4 rounded border-[#E2E8E4] accent-[#15803D]"
              />
              <span>
                প্রোফাইল লক করুন (শুধুমাত্র আপনি <strong>{currentTeacher?.displayName}</strong> পরে এডিট করতে পারবেন)
              </span>
            </label>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8E4] pt-4">
              <button
                type="button"
                onClick={() => setTeacherModalOpen(false)}
                className="cursor-pointer rounded-md border border-[#E2E8E4] bg-white px-4 py-2 text-sm font-medium text-[#17211B] hover:bg-[#F6F8F6]"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={tUploading}
                className="cursor-pointer rounded-md bg-[#15803D] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#116A32] disabled:opacity-60"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* School Photo Editor Modal (Admin only) */}
      {!readOnly && photoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="photo-editor-title"
          onClick={() => setPhotoModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17211B]/50 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handlePhotoSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-xl border border-[#E2E8E4] bg-white p-6 shadow-lg sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8E4] pb-3.5">
              <div>
                <h2
                  id="photo-editor-title"
                  className="font-display text-xl font-bold text-[#17211B]"
                >
                  {editingPhotoId !== null
                    ? 'স্কুল প্রতিষ্ঠানের ছবি আপডেট'
                    : 'স্কুলের নতুন ছবি যোগ করুন'}
                </h2>
                <p className="mt-0.5 text-xs text-[#526258]">
                  ফোন বা কম্পিউটার থেকে ছবি নির্বাচন করুন অথবা ছবির লিঙ্ক দিন
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                aria-label="বন্ধ করুন"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#526258] hover:bg-[#F6F8F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {pImageUrl && (
                <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#E2E8E4] bg-[#F6F8F6]">
                  <img
                    src={pImageUrl}
                    alt="নির্বাচিত ছবি"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#15803D] bg-white px-3.5 py-2 text-xs font-semibold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  {pUploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড করুন'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileChange}
                    className="sr-only"
                  />
                </label>
                <div className="min-w-[200px] flex-1">
                  <label htmlFor="pImageUrl" className="block text-xs font-medium text-[#526258]">
                    অথবা ছবির লিঙ্ক
                  </label>
                  <input
                    id="pImageUrl"
                    type="url"
                    value={pImageUrl.startsWith('data:') ? '' : pImageUrl}
                    onChange={(e) => setPImageUrl(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3 py-2 text-xs text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="pTitle" className="block text-sm font-semibold text-[#17211B]">
                ছবির শিরোনাম *
              </label>
              <input
                id="pTitle"
                type="text"
                required
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pCaption" className="block text-sm font-semibold text-[#17211B]">
                সংক্ষিপ্ত বিবরণ
              </label>
              <textarea
                id="pCaption"
                rows={3}
                value={pCaption}
                onChange={(e) => setPCaption(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8E4] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#17211B] focus:border-[#15803D] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8E4] pt-4">
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="cursor-pointer rounded-md border border-[#E2E8E4] bg-white px-4 py-2 text-sm font-medium text-[#17211B] hover:bg-[#F6F8F6]"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={pUploading}
                className="cursor-pointer rounded-md bg-[#15803D] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#116A32] disabled:opacity-60"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
