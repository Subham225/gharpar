import React from 'react';
import { motion } from 'motion/react';
import { Star, CheckCircle } from 'lucide-react';

export const Reviews: React.FC = () => {
  const reviews = [
    {
      name: 'Indrani Basu',
      location: 'Ballygunge Place, Kolkata',
      serviceUsed: 'House wiring & Light fixture fitting',
      rating: 5,
      date: 'November 2026',
      review:
        'Upgraded our 40-year-old Ballygunge home to concealed FR-LSH copper wiring without breaking a single heritage cornice. The master electrician used digital testers and finished right on schedule.',
    },
    {
      name: 'Subhankar Ghosh',
      location: 'Salt Lake Sector II, Kolkata',
      serviceUsed: 'Lawn and green keepup & Planting',
      rating: 5,
      date: 'October 2026',
      review:
        'Our courtyard garden had severe monsoon weeds. Ghar Pe horticulturists aerated the turf, treated the soil with neem cake, and set up 18 new terracotta hibiscus and bougainvillea pots.',
    },
    {
      name: 'Rupsa & Arnab Sen',
      location: 'New Town Action Area I, Kolkata',
      serviceUsed: 'Complete relocation package (Packers & Movers)',
      rating: 5,
      date: 'November 2026',
      review:
        'Shifted our 3BHK from Lake Gardens to New Town. Five-layer packing protected our teakwood showcase and crystal crockery without a single scratch. Saved the package in cart first and booked via WhatsApp.',
    },
    {
      name: 'Dr. Debanjan Mukherjee',
      location: 'Salt Lake Sector V, Kolkata',
      serviceUsed: 'Homemade Food (Daily Thali Delivery)',
      rating: 5,
      date: 'December 2026',
      review:
        'Being on hospital duty 12 hours a day, Ghar Pe homestyle thalis have been indispensable. Soft phulkas, Bengali muger dal, and light fish curry with zero excess oil.',
    },
    {
      name: 'Sohini Chatterjee',
      location: 'Alipore, Kolkata',
      serviceUsed: 'Consolidated package (House Help)',
      rating: 5,
      date: 'November 2026',
      review:
        'Trained, uniformed, and deeply respectful of Italian marble floors. When our regular helper needed leave during Puja week, Ghar Pe sent a verified substitute within two hours.',
    },
    {
      name: 'Vikramaditya Roy',
      location: 'Southern Avenue, Kolkata',
      serviceUsed: 'Home security & CCTV (Electrician)',
      rating: 5,
      date: 'December 2026',
      review:
        'Installed 8 IP cameras covering our drive, lobby, and rooftop terrace. Clean concealed conduit routing and instant live alerts configured on both our phones.',
    },
  ];

  return (
    <section id="reviews" className="py-10 sm:py-20 bg-white border-b border-[#E5DBD0]">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl mb-6 sm:mb-12 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#EA7B1E]">
            <span className="inline-block w-6 h-[2px] bg-[#EA7B1E]" aria-hidden="true" />
            <span>Kolkata Client Experiences</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Trusted Across <span className="text-[#0D949E]">14,000+</span> Kolkata Homes
          </h2>
          <p className="text-xs sm:text-base text-[#475569] leading-relaxed">
            Real feedback from homeowners across Ballygunge, Salt Lake, New Town, Alipore,
            and Southern Avenue who rely on Ghar Pe.
          </p>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:overflow-visible">
          {reviews.map((r, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.3, delay: (idx % 3) * 0.04 }}
              className="w-[82vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-start p-4 sm:p-6 rounded-xl border border-[#E2D6C8] bg-[#FBF7F1] hover:bg-white flex flex-col justify-between transition-colors"
            >
              <div className="space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <div className="flex items-center gap-1">
                    {[...Array(r.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#EA7B1E] text-[#EA7B1E]" />
                    ))}
                  </div>
                  <span>{r.date}</span>
                </div>

                <div className="text-xs font-bold text-[#0D949E]">
                  {r.serviceUsed}
                </div>

                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  "{r.review}"
                </p>
              </div>

              <div className="pt-3.5 sm:pt-4 mt-3.5 sm:mt-4 border-t border-[#E5DBD0]/80 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#0F172A] flex items-center gap-1">
                    <span>{r.name}</span>
                    <CheckCircle className="w-3.5 h-3.5 text-[#0D949E]" />
                  </div>
                  <div className="text-[#64748B] text-[11px]">{r.location}</div>
                </div>
                <div className="text-[11px] font-semibold text-[#EA7B1E]">
                  Verified Order
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
