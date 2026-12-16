import { ArrowRight } from 'lucide-react';
import {
  HERO_PRIMARY_IMAGE,
  HERO_SECONDARY_IMAGE,
  HERO_TERTIARY_IMAGE,
  HERO_VIDEO_URL,
  LOGO_IMAGE_URL,
} from '../data/catalog';
import type { PageView } from '../types/store';

interface HeroSectionProps {
  onNavigate: (page: PageView) => void;
  onOpenTrackOrder: () => void;
}

export function HeroSection({ onNavigate, onOpenTrackOrder }: HeroSectionProps) {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* Subtle decorative stars inspired by the Tudungs by Trisha logo */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none hidden lg:block absolute top-10 right-12 w-16 h-16 text-[#F29DC0]/45"
      >
        <path
          d="M60 10 L73 43 L108 46 L81 69 L89 104 L60 85 L31 104 L39 69 L12 46 L47 43 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none hidden lg:block absolute bottom-12 left-8 w-12 h-12 text-[#5E9599]/30"
      >
        <path
          d="M60 10 L73 43 L108 46 L81 69 L89 104 L60 85 L31 104 L39 69 L12 46 L47 43 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial + Brand Logo Column */}
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-white border-2 border-[#F3B5CF] shadow-sm overflow-hidden shrink-0">
                  <img
                    src={LOGO_IMAGE_URL}
                    alt="tudungs by trisha since 2024"
                    className="w-full h-full object-cover scale-110"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#4E868B]">
                    Since 2024 · Kuala Lumpur
                  </p>
                  <p className="text-sm text-[#6B4A58] mt-0.5">
                    Playful colour, effortless drape.
                  </p>
                </div>
              </div>

              <h1 className="font-display text-[clamp(2.5rem,4.4vw,3.9rem)] leading-[1.06] tracking-tight text-[#2D1D24] text-balance max-w-xl">
                Colourful shawls made to brighten your everyday drape.
              </h1>

              <p className="text-base sm:text-[17px] leading-relaxed text-[#5C3F4C] max-w-lg">
                Lightweight, breathable shawls crafted in joyful hues for effortless everyday style.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#D1568C] hover:bg-[#BA3E75] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D1568C]"
                >
                  <span>Shop the Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenTrackOrder}
                  className="text-sm font-semibold text-[#4E868B] hover:text-[#3A6A6E] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Track Your Order
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('portal')}
                  className="text-sm font-semibold text-[#6B4A58] hover:text-[#BA3E75] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Staff Login
                </button>
              </div>
            </div>
          </div>

          {/* Right: Homepage Video Showcase + Best Seller Shawls */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-stretch">
            <div className="col-span-7 flex flex-col">
              <div className="relative flex-1 aspect-[9/16] max-h-[520px] w-full bg-[#2D1D24] rounded-xl overflow-hidden border-2 border-[#F5C7DA] shadow-sm">
                <video
                  src={HERO_VIDEO_URL}
                  poster={HERO_PRIMARY_IMAGE}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  aria-label="Welcome to Tudungs by Trisha showcase reel"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs text-[#6B4A58] pt-2 font-medium">
                Welcome to Tudungs by Trisha · Collection Reel
              </p>
            </div>

            <div className="col-span-5 flex flex-col gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4E868B]">
                Best Seller Shawls
              </p>

              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="group flex-1 flex flex-col text-left cursor-pointer"
              >
                <div className="flex-1 aspect-square bg-white rounded-xl overflow-hidden border-2 border-[#BCE0E2] shadow-sm w-full">
                  <img
                    src={HERO_SECONDARY_IMAGE}
                    alt="Best seller Bunga Electric cobalt floral shawl"
                    className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </div>
                <p className="text-xs text-[#2D1D24] group-hover:text-[#BA3E75] pt-1.5 font-medium truncate transition-colors">
                  Bunga Electric
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="group flex-1 flex flex-col text-left cursor-pointer"
              >
                <div className="flex-1 aspect-square bg-white rounded-xl overflow-hidden border-2 border-[#F3D8A8] shadow-sm w-full">
                  <img
                    src={HERO_TERTIARY_IMAGE}
                    alt="Best seller Bunga Maisarah pastel pink shawl"
                    className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </div>
                <p className="text-xs text-[#2D1D24] group-hover:text-[#BA3E75] pt-1.5 font-medium truncate transition-colors">
                  Bunga Maisarah
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
