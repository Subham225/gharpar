import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Receipt, RotateCcw, MessageCircle } from 'lucide-react';
import { WHATSAPP_DISPLAY_PHONE, openWhatsAppDirect } from '../utils/whatsapp';

export const WhyGharPe: React.FC = () => {
  const pillars = [
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#0D949E]" />,
      title: 'Verified Specialists',
      description:
        'Every gardener, electrician, mover, and home chef in Kolkata undergoes strict identity verification, past employer checks, and hands-on skill trials.',
    },
    {
      icon: <Receipt className="w-5 h-5 text-[#EA7B1E]" />,
      title: 'Transparent Custom Quotes',
      description:
        'Clear, itemized scope and transparent quotes shared directly on WhatsApp before work begins—with zero hidden convenience fees.',
    },
    {
      icon: <RotateCcw className="w-5 h-5 text-[#0D949E]" />,
      title: '30-Day Ghar Pe Assurance',
      description:
        'If an electrical circuit trips, lawn aeration needs touching up, or packing requires readjustment, our specialist revisits free of charge.',
    },
    {
      icon: <MessageCircle className="w-5 h-5 text-[#25D366]" />,
      title: 'Direct WhatsApp Concierge',
      description: `No automated call centers. Direct human coordination on ${WHATSAPP_DISPLAY_PHONE} across Salt Lake, Ballygunge, New Town & all Kolkata zones.`,
    },
  ];

  return (
    <section id="guarantee" className="py-10 sm:py-20 bg-[#F6EFE6] border-b border-[#E5DBD0]">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-3xl mb-6 sm:mb-12 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#EA7B1E]">
            <span className="inline-block w-6 h-[2px] bg-[#EA7B1E]" aria-hidden="true" />
            <span>The Ghar Pe Standard</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Engineered for <span className="text-[#0D949E]">Reliability</span> & Discretion
          </h2>
          <p className="text-xs sm:text-base text-[#475569] leading-relaxed">
            We treat every Kolkata residence with care. Each service follows a documented
            checklist so quality stays consistent on every visit.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {pillars.map((p, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="bg-white p-3.5 sm:p-6 rounded-xl border border-[#DFD3C5] space-y-2 sm:space-y-3"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#F6EFE6] flex items-center justify-center">
                {p.icon}
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-[#0F172A] tracking-tight leading-snug">
                {p.title}
              </h3>
              <p className="text-[11px] sm:text-sm text-[#64748B] leading-relaxed line-clamp-4 sm:line-clamp-none">
                {p.description}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 sm:mt-10 bg-white rounded-xl border border-[#DFD3C5] p-4 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-base sm:text-xl font-bold text-[#0F172A]">
              Need Same-Day Service or Urgent Repair in Kolkata?
            </h3>
            <p className="text-xs sm:text-sm text-[#475569]">
              Our Kolkata priority dispatch desk is active on WhatsApp right now.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              openWhatsAppDirect(
                'Hello GHAR PE Kolkata, I have an urgent home service request today. Please assist.'
              )
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#EA7B1E] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>Connect on {WHATSAPP_DISPLAY_PHONE}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
