import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { EMBLEM_IMAGE_URL, PortalSection } from '../types/portal';

interface PortalHeaderProps {
  academyName: string;
  logoUrl?: string;
  activeSection: PortalSection;
  onNavigate: (section: PortalSection) => void;
}

const NAV_ITEMS: { id: PortalSection; label: string }[] = [
  { id: PortalSection.NEWS, label: 'নোটিশ ও রুটিন' },
  { id: PortalSection.ADMISSION, label: 'অনলাইন ভর্তি' },
  { id: PortalSection.ADMIN, label: 'শিক্ষক প্যানেল' },
];

export function PortalHeader({
  academyName,
  logoUrl,
  activeSection,
  onNavigate,
}: PortalHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (section: PortalSection) => {
    onNavigate(section);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E2E8E4] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Crest + Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect(PortalSection.NEWS)}
          className="inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-[#15803D] transition-colors hover:text-[#116A32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D] sm:text-xl"
        >
          <img
            src={logoUrl || EMBLEM_IMAGE_URL}
            alt={academyName}
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-full border border-[#E2E8E4] bg-white object-contain p-0.5"
          />
          <span>{academyName}</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="প্রধান মেনু" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D] ${
                  isActive ? 'text-[#15803D]' : 'text-[#526258] hover:text-[#17211B]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#15803D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => handleSelect(PortalSection.ADMISSION)}
            className="hidden cursor-pointer whitespace-nowrap shrink-0 rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#116A32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] sm:inline-flex"
          >
            আবেদন করুন
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E2E8E4] text-[#17211B] transition-colors hover:bg-[#F6F8F6] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2E8E4] bg-white px-4 py-3 md:hidden">
          <nav aria-label="মোবাইল মেনু" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center rounded-md px-3 text-left text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#15803D]/8 text-[#15803D]'
                      : 'text-[#17211B] hover:bg-[#F6F8F6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
