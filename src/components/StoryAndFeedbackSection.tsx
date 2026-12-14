import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CUSTOMER_REVIEWS,
  FOUNDERS,
  LOGO_IMAGE_URL,
  PRODUCTS,
  STORY_PHOTO_PRIMARY,
  STORY_PHOTO_SECONDARY,
} from '../data/catalog';
import type { CustomerReview } from '../types/store';

const STORAGE_REVIEWS_KEY = 'tbt_customer_reviews_v1';

export function StoryAndFeedbackSection() {
  const [reviews, setReviews] = useState<CustomerReview[]>(() => {
    if (typeof window === 'undefined') return CUSTOMER_REVIEWS;
    try {
      const saved = window.localStorage.getItem(STORAGE_REVIEWS_KEY);
      if (!saved) return CUSTOMER_REVIEWS;
      const parsed = JSON.parse(saved) as CustomerReview[];
      return [...parsed, ...CUSTOMER_REVIEWS];
    } catch {
      return CUSTOMER_REVIEWS;
    }
  });

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [productPurchased, setProductPurchased] = useState(PRODUCTS[0].name);
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    try {
      const customOnly = reviews.filter((r) => r.id.startsWith('cust-'));
      window.localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(customOnly));
    } catch {
      // ignore storage errors
    }
  }, [reviews]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !quote.trim()) return;
    const nextReview: CustomerReview = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      location: location.trim() || 'Malaysia',
      productPurchased,
      rating,
      quote: quote.trim(),
    };
    setReviews((prev) => [nextReview, ...prev]);
    setName('');
    setLocation('');
    setQuote('');
    setRating(5);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 3500);
  };

  return (
    <>
      {/* Section 3: Our Story & Four Co-Founders */}
      <section id="story" className="py-16 lg:py-20 bg-white/50 border-b border-[#F1C6D8]">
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
                    Our Story · Since 2024
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#2D1D24] mt-1 text-balance">
                    Built by four best friends since high school.
                  </h2>
                </div>
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#5C3F4C]">
                <p>
                  Founded in 2024 in Malaysia, Tudungs by Trisha began as a home-based business
                  built by four best friends since high school who shared a dream of creating an
                  effortless, everyday modest fashion brand together. Combining their strengths in
                  curation, creative direction, styling, and digital marketing, the four friends
                  started right from home, carefully selecting lightweight and breathable fabrics
                  suited for Malaysia’s warm climate and busy daily routines. What started as a
                  close-knit passion project among high school friends has grown into a dedicated
                  online storefront celebrating friendship, confidence, and individuality.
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
                    <h3 className="font-display text-xl font-semibold text-[#2D1D24]">
                      {founder.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#6B4A58]">{founder.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Customer Feedback & Live Review Submission */}
      <section id="feedback" className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#F1C6D8]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B]">
                Customer Feedback
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#2D1D24] mt-1.5">
                Notes from our community
              </h2>
            </div>
            <p className="text-sm text-[#6B4A58] tabular-nums">
              {reviews.length} verified reflections
            </p>
          </div>

          <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Customer Reviews List */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {reviews.map((review) => (
                <blockquote
                  key={review.id}
                  className="bg-white/95 border border-[#F1C6D8] rounded-xl p-6 flex flex-col justify-between gap-5 shadow-xs"
                >
                  <div className="space-y-3">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`Rated ${review.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= review.rating
                              ? 'fill-[#D1568C] text-[#D1568C]'
                              : 'text-[#EBD0DC]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-[#2D1D24]">“{review.quote}”</p>
                  </div>

                  <footer className="pt-4 border-t border-[#F7DCE7]">
                    <p className="text-sm font-semibold text-[#2D1D24]">{review.name}</p>
                    <p className="text-xs text-[#6B4A58] mt-0.5">
                      {review.location} · {review.productPurchased}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>

            {/* Interactive Leave Feedback Form */}
            <form
              onSubmit={handleSubmitReview}
              className="lg:col-span-5 bg-white border border-[#F1C6D8] rounded-xl p-6 sm:p-7 space-y-4 shadow-xs"
            >
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#2D1D24]">
                  Share your feedback
                </h3>
                <p className="text-xs text-[#6B4A58] mt-1">
                  Tell us how your favourite shawl drapes and feels.
                </p>
              </div>

              {submittedNotice && (
                <div
                  role="status"
                  className="p-3 bg-[#E9F5F5] border border-[#B5DADD] rounded-md text-xs font-medium text-[#2E5D61]"
                >
                  Thank you! Your feedback has been added to our community notes.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="fb-name" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    Your Name
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nadia Farhana"
                    className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>
                <div>
                  <label htmlFor="fb-loc" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    City / State
                  </label>
                  <input
                    id="fb-loc"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Petaling Jaya"
                    className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="fb-product" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                  Shawl Worn
                </label>
                <select
                  id="fb-product"
                  value={productPurchased}
                  onChange={(e) => setProductPurchased(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                >
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#2D1D24] mb-1.5">Rating</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          star <= rating
                            ? 'fill-[#D1568C] text-[#D1568C]'
                            : 'text-[#EBD0DC] hover:text-[#D1568C]'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-[#6B4A58] tabular-nums">{rating} / 5</span>
                </div>
              </div>

              <div>
                <label htmlFor="fb-quote" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                  Your Review
                </label>
                <textarea
                  id="fb-quote"
                  rows={3}
                  required
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Share how you styled it or how the fabric felt..."
                  className="w-full px-3 py-2 text-xs bg-[#FDF8FA] border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[#D1568C] hover:bg-[#BA3E75] text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
              >
                Submit Feedback
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
