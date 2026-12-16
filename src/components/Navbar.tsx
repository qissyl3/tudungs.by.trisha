import { X } from 'lucide-react';
import { useState } from 'react';
import { LOGO_IMAGE_URL } from '../data/catalog';
import type { PageView } from '../types/store';

interface NavbarProps {
  activePage: PageView;
  bagCount: number;
  isEmployeeSignedIn?: boolean;
  onNavigate: (page: PageView) => void;
  onOpenBag: () => void;
  onOpenTrackOrder: () => void;
}

export function Navbar({
  activePage,
  bagCount,
  isEmployeeSignedIn = false,
  onNavigate,
  onOpenBag,
  onOpenTrackOrder,
}: NavbarProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const navPages: { id: PageView; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop All' },
    { id: 'story', label: 'About Us' },
    { id: 'feedback', label: 'Feedback' },
    { id: 'portal', label: isEmployeeSignedIn ? 'Staff Hub' : 'Staff Login' },
  ];

  const navItemClass = (page: PageView) =>
    `underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      activePage === page
        ? 'text-[#BA3E75] font-semibold underline'
        : 'text-[#6B4A58] hover:text-[#BA3E75] hover:underline'
    }`;

  return (
    <>
      {!bannerDismissed && (
        <div className="bg-gradient-to-r from-[#D1568C] via-[#DF6E9F] to-[#5E9599] text-white text-xs py-2 px-4 flex items-center justify-between">
          <div className="w-5 shrink-0" aria-hidden="true" />
          <p className="text-center tracking-wide truncate font-medium">
            Complimentary Malaysia-wide shipping above RM 100 · Use code{' '}
            <span className="font-semibold underline underline-offset-2">TRISHA10</span> for 10% off
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="text-white/80 hover:text-white transition-colors p-0.5 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FDF3F8]/95 backdrop-blur-md border-b border-[#F1C6D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark with Logo Mark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D1568C]"
          >
            <img
              src={LOGO_IMAGE_URL}
              alt="tudungs by trisha logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-[#F1C6D8] bg-white shrink-0"
            />
            <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#2D1D24]">
              Tudungs.by.trisha
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navPages.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.id === 'portal' && isEmployeeSignedIn ? 'Signed in to Staff Portal' : undefined}
                onClick={() => onNavigate(item.id)}
                className={navItemClass(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="text-[#6B4A58] hover:text-[#BA3E75] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track Order
            </button>
          </nav>

          {/* Zone 3: Primary Bag Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenBag}
              className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-[#D1568C] hover:bg-[#BA3E75] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D1568C]"
            >
              Bag ({bagCount})
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Always-Visible Top Page Tabs */}
      <nav
        aria-label="Mobile page tabs"
        className="md:hidden bg-[#FDF3F8]/95 border-b border-[#F1C6D8] px-4 py-2.5 overflow-x-auto"
      >
        <div className="flex items-center gap-2 min-w-max">
          {navPages.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D1568C] text-white shadow-xs'
                    : 'bg-white text-[#2D1D24] border border-[#F1C6D8] hover:border-[#D1568C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenTrackOrder}
            className="px-3.5 py-2 text-xs font-semibold rounded-md bg-white text-[#4E868B] border border-[#BCE0E2] hover:border-[#4E868B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Track Order
          </button>
        </div>
      </nav>
    </>
  );
}
