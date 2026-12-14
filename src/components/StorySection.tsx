import {
  FOUNDERS,
  LOGO_IMAGE_URL,
  STORY_PHOTO_PRIMARY,
  STORY_PHOTO_SECONDARY,
} from '../data/catalog';

export function StorySection() {
  return (
    <section id="story" className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-[#F1C6D8] items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white border-2 border-[#F1C6D8] overflow-hidden shrink-0 shadow-xs">
                <img
                  src={LOGO_IMAGE_URL}
                  alt="tudungs by trisha since 2024"
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B]">
                  About Us · Since 2024
                </p>
                <h1 className="font-display text-3xl sm:text-4xl text-[#2D1D24] mt-1 text-balance">
                  Built by four best friends since high school.
                </h1>
              </div>
            </div>

            <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#5C3F4C]">
              <p>
                Founded in 2024 in Malaysia, Tudungs by Trisha began as a home-based business built
                by four best friends since high school who shared a dream of creating an effortless,
                everyday modest fashion brand together. Combining their strengths in curation,
                creative direction, styling, and digital marketing, the four friends started right
                from home, carefully selecting lightweight and breathable fabrics suited for
                Malaysia’s warm climate and busy daily routines. What started as a close-knit
                passion project among high school friends has grown into a dedicated online
                storefront celebrating friendship, confidence, and individuality.
              </p>
              <p>
                At Tudungs by Trisha, every collection is designed with versatility and subtle
                elegance in mind. From breathable everyday plains like Sofea Plain to delicate,
                shimmer-infused weaves like the Pop and Bunga series, our shawls are crafted to
                drape effortlessly while remaining gentle on the budget. Whether styled for casual
                errands, the office, or special occasions, each piece reflects our commitment to
                quality, affordability, and helping every woman feel her best.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-stretch">
            <div className="flex flex-col">
              <div className="aspect-[3/4] w-full bg-white rounded-xl overflow-hidden border-2 border-[#F5C7DA] shadow-sm">
                <img
                  src={STORY_PHOTO_PRIMARY}
                  alt="The four co-founders of Tudungs by Trisha together"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="flex flex-col pt-6 sm:pt-8">
              <div className="aspect-[3/4] w-full bg-white rounded-xl overflow-hidden border-2 border-[#BCE0E2] shadow-sm">
                <img
                  src={STORY_PHOTO_SECONDARY}
                  alt="Ku Nur Batrisyia, Najla Arisya, Amelia Fazli, and Deena Batrisyia"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B] mb-5">
            The Team Behind Tudungs by Trisha
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FOUNDERS.map((founder) => (
              <div
                key={founder.name}
                className="bg-white/95 border border-[#F1C6D8] rounded-xl overflow-hidden shadow-xs flex flex-col"
              >
                <div className="aspect-[3/4] w-full bg-[#FDF3F8] overflow-hidden border-b border-[#F7DCE7]">
                  <img
                    src={founder.imageUrl}
                    alt={`${founder.name} — ${founder.role}`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <p className="text-xs font-semibold text-[#BA3E75] tabular-nums">
                    {founder.index}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-[#2D1D24]">
                    {founder.name}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#6B4A58]">{founder.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
