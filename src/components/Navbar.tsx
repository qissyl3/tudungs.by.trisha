import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { LOGO_IMAGE_URL } from '../data/catalog';

interface NavbarProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenTrackOrder: () => void;
  onSelectCategoryLink: (category: 'All') => void;
}

export function Navbar({
  bagCount,
  onOpenBag,
  onOpenTrackOrder,
  onSelectCategoryLink,
}: NavbarProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark with Logo Mark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D1568C]"
          >
            <img
              src={LOGO_IMAGE_URL}
              alt="tudungs by trisha logo"
              className="w-10 h-10 rounded-full object-cover border border-[#F1C6D8] bg-white shrink-0"
            />
            <span className="font-display text-2xl font-semibold tracking-tight text-[#2D1D24]">
              Tudungs.by.trisha
            </span>
          </a>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B4A58]"
          >
            <a
              href="#catalog"
              onClick={() => onSelectCategoryLink('All')}
              className="hover:text-[#BA3E75] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Shop All
            </a>
            <a
              href="#story"
              className="hover:text-[#BA3E75] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Our Story
            </a>
            <a
              href="#feedback"
              className="hover:text-[#BA3E75] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Feedback
            </a>
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="hover:text-[#BA3E75] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track Order
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBag}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#D1568C] hover:bg-[#BA3E75] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D1568C]"
            >
              Bag ({bagCount})
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-[#2D1D24] hover:bg-[#F8DCE9] rounded-md transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#F1C6D8] bg-[#FDF3F8] px-4 py-4 flex flex-col gap-3 text-sm font-medium text-[#2D1D24]"
          >
            <a
              href="#catalog"
              onClick={() => {
                onSelectCategoryLink('All');
                setMobileMenuOpen(false);
              }}
              className="py-1.5"
            >
              Shop All
            </a>
            <a href="#story" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Our Story
            </a>
            <a href="#feedback" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Feedback
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTrackOrder();
              }}
              className="py-1.5 text-left cursor-pointer"
            >
              Track Order
            </button>
          </nav>
        )}
      </header>
    </>
  );
}
