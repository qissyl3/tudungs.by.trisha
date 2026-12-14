import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CUSTOMER_REVIEWS, PRODUCTS } from '../data/catalog';
import type { CustomerReview } from '../types/store';

const STORAGE_REVIEWS_KEY = 'tbt_customer_reviews_v1';

export function FeedbackSection() {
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
    <section id="feedback" className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#F1C6D8]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B]">
              Customer Feedback
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-[#2D1D24] mt-1.5">
              Notes from our community
            </h1>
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
              <h2 className="font-display text-2xl font-semibold text-[#2D1D24]">
                Share your feedback
              </h2>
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
  );
}
