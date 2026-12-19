import { EMBLEM_IMAGE_URL, PortalSection, SiteSettings } from '../types/portal';

interface PortalFooterProps {
  settings: SiteSettings;
  onNavigate: (section: PortalSection) => void;
}

export function PortalFooter({ settings, onNavigate }: PortalFooterProps) {
  const handleSelect = (section: PortalSection) => {
    onNavigate(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="no-print mt-16 border-t border-[#E2E8E4] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex items-center gap-3.5">
          <img
            src={settings.logoUrl || EMBLEM_IMAGE_URL}
            alt={settings.academyName}
            referrerPolicy="no-referrer"
            className="h-12 w-12 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
          />
          <div>
            <p className="font-display text-base font-bold text-[#15803D]">{settings.academyName}</p>
            <p className="text-xs text-[#526258]">
              {settings.contactAddress} · ফোন: {settings.contactPhone}
            </p>
          </div>
        </div>

        <nav aria-label="ফুটার মেনু" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <button
            type="button"
            onClick={() => handleSelect(PortalSection.NEWS)}
            className="cursor-pointer text-[#526258] transition-colors hover:text-[#15803D]"
          >
            নোটিশ ও রুটিন
          </button>
          <button
            type="button"
            onClick={() => handleSelect(PortalSection.ADMISSION)}
            className="cursor-pointer text-[#526258] transition-colors hover:text-[#15803D]"
          >
            অনলাইন ভর্তি
          </button>
          <button
            type="button"
            onClick={() => handleSelect(PortalSection.ADMIN)}
            className="cursor-pointer text-[#526258] transition-colors hover:text-[#15803D]"
          >
            শিক্ষক প্যানেল
          </button>
        </nav>
      </div>
      <div className="border-t border-[#E2E8E4] bg-[#FAFBF9]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-4 py-4 text-xs text-[#526258] sm:flex-row sm:px-6 lg:px-8">
          <p>© {settings.academicYear} {settings.academyName}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>{settings.classRange} পর্যন্ত প্রাথমিক শিক্ষা প্রতিষ্ঠান।</p>
        </div>
      </div>
    </footer>
  );
}
