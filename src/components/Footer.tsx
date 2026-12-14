import { LOGO_IMAGE_URL } from '../data/catalog';
import type { CategoryFilter } from './CatalogSection';

interface FooterProps {
  orderCount: number;
  onSelectCategory: (cat: CategoryFilter) => void;
  onOpenOrders: () => void;
}

export function Footer({ orderCount, onSelectCategory, onOpenOrders }: FooterProps) {
  return (
    <footer className="bg-gradient-to-b from-[#FBE3EE] to-[#F5D2E3] border-t border-[#ECBDD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E7B3CA]">
          <div className="sm:col-span-2 lg:col-span-4 flex items-start gap-4">
            <img
              src={LOGO_IMAGE_URL}
              alt="tudungs by trisha logo"
              className="w-16 h-16 rounded-full object-cover bg-white border border-[#ECBDD2] shrink-0"
            />
            <div className="space-y-2">
              <p className="font-display text-2xl font-semibold text-[#2D1D24]">
                Tudungs.by.trisha
              </p>
              <p className="text-sm text-[#5C3F4C] max-w-sm leading-relaxed">
                Since 2024 · Built by four high school friends crafting breathable, effortless
                shawls for Malaysia’s warm climate.
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2.5 text-xs">
            <p className="uppercase tracking-[0.12em] text-[#4E868B] font-semibold">Shop</p>
            <ul className="space-y-2 text-[#2D1D24]">
              <li>
                <a
                  href="#catalog"
                  onClick={() => onSelectCategory('Bunga Series')}
                  className="hover:text-[#BA3E75] hover:underline underline-offset-4"
                >
                  Bunga Series
                </a>
              </li>
              <li>
                <a
                  href="#catalog"
                  onClick={() => onSelectCategory('Shimmer & Stripes')}
                  className="hover:text-[#BA3E75] hover:underline underline-offset-4"
                >
                  Shimmer &amp; Stripes
                </a>
              </li>
              <li>
                <a
                  href="#catalog"
                  onClick={() => onSelectCategory('Sequin Pop')}
                  className="hover:text-[#BA3E75] hover:underline underline-offset-4"
                >
                  Sequin Pop
                </a>
              </li>
              <li>
                <a
                  href="#catalog"
                  onClick={() => onSelectCategory('Classics')}
                  className="hover:text-[#BA3E75] hover:underline underline-offset-4"
                >
                  Classics
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5 text-xs">
            <p className="uppercase tracking-[0.12em] text-[#4E868B] font-semibold">
              Community &amp; Orders
            </p>
            <ul className="space-y-2 text-[#2D1D24]">
              <li>
                <a href="#story" className="hover:text-[#BA3E75] hover:underline underline-offset-4">
                  Our Story (Since 2024)
                </a>
              </li>
              <li>
                <a href="#feedback" className="hover:text-[#BA3E75] hover:underline underline-offset-4">
                  Customer Feedback
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOrders}
                  className="hover:text-[#BA3E75] hover:underline underline-offset-4 cursor-pointer tabular-nums font-medium"
                >
                  Track Your Order ({orderCount})
                </button>
              </li>
              <li className="text-[#6B4A58] pt-1">
                Studio enquiries: care@tudungsbytrisha.my
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3 text-xs">
            <p className="uppercase tracking-[0.12em] text-[#4E868B] font-semibold">
              Follow Us
            </p>
            <div className="flex items-center gap-3">
              {/* TikTok Icon Link */}
              <a
                href="https://www.tiktok.com/@tudungs.by.trishaa?_r=1&_t=ZS-9CC4CIrDaBp"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Tudungs by Trisha on TikTok"
                title="TikTok (@tudungs.by.trishaa)"
                className="w-11 h-11 rounded-full bg-white border border-[#ECBDD2] flex items-center justify-center text-[#2D1D24] hover:bg-[#D1568C] hover:text-white hover:border-[#D1568C] transition-colors shadow-xs"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
                </svg>
              </a>

              {/* Instagram Icon Link */}
              <a
                href="https://www.instagram.com/tudungs.by.trisha?gwpx=ZjB6cGV1dmc2cnE0"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Tudungs by Trisha on Instagram"
                title="Instagram (@tudungs.by.trisha)"
                className="w-11 h-11 rounded-full bg-white border border-[#ECBDD2] flex items-center justify-center text-[#2D1D24] hover:bg-[#D1568C] hover:text-white hover:border-[#D1568C] transition-colors shadow-xs"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 fill-none stroke-current"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>

              {/* Threads Icon Link */}
              <a
                href="https://www.threads.com/@knbatrisyiaaa?igshid=NTc4MTIwNjQ2YQ=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow on Threads (@knbatrisyiaaa)"
                title="Threads (@knbatrisyiaaa)"
                className="w-11 h-11 rounded-full bg-white border border-[#ECBDD2] flex items-center justify-center text-[#2D1D24] hover:bg-[#D1568C] hover:text-white hover:border-[#D1568C] transition-colors shadow-xs"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                  <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.563c-1.108-3.98-3.816-6.008-8.305-6.04-2.927.022-5.134.956-6.56 2.774C4.294 6.535 3.605 8.932 3.577 12c.028 3.07.717 5.466 2.047 7.138 1.425 1.817 3.633 2.752 6.56 2.774 2.662-.019 4.58-.67 5.864-1.99 1.416-1.454 1.384-3.285.915-4.38-.335-.78-.987-1.42-1.883-1.85-.225 1.584-.843 2.852-1.842 3.765-1.158 1.059-2.662 1.622-4.349 1.622-1.266 0-2.405-.377-3.293-1.09-.989-.795-1.564-1.919-1.564-3.058 0-2.36 1.988-3.954 4.946-3.964.996-.004 1.926.077 2.78.234-.08-.805-.336-1.424-.762-1.84-.53-.516-1.337-.78-2.398-.787-.979-.007-1.787.256-2.403.782l-1.385-1.596C8.116 6.727 9.42 6.265 10.975 6.276c1.662.011 2.971.498 3.892 1.448.875.903 1.338 2.178 1.376 3.79.64.265 1.21.594 1.698.983 1.156.921 1.958 2.132 2.275 3.45.573 2.382-.014 5.052-1.797 6.883-1.697 1.744-4.15 2.633-7.233 2.656v.514Zm-1.582-7.17c1.148 0 2.135-.372 2.854-1.076.647-.634 1.063-1.56 1.206-2.683-.775-.168-1.608-.25-2.48-.246-1.882.006-2.971.758-2.971 1.964 0 .567.27 1.116.757 1.503.474.38 1.07.538 1.634.538Z" />
                </svg>
              </a>
            </div>
            <p className="text-[11px] text-[#6B4A58]">
              Tap an icon to visit our TikTok, Instagram, or Threads.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B4A58]">
          <p>© {new Date().getFullYear()} Tudungs.by.trisha. All rights reserved.</p>
          <p>Dispatched daily from Kuala Lumpur · Peninsular &amp; East Malaysia</p>
        </div>
      </div>
    </footer>
  );
}
