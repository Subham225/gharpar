import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MessageSquare, Check } from 'lucide-react';
import { ServiceCategory, ServiceItem, CategoryId, SiteConfigData, ServiceEnquiryTarget } from '../types';
import { SafeImage } from './SafeImage';

interface SpotlightBannersProps {
  categories: ServiceCategory[];
  siteConfig: SiteConfigData;
  onOpenService: (service: ServiceItem) => void;
  onFilterCategory: (catId: CategoryId) => void;
  onEnquireService: (target: ServiceEnquiryTarget) => void;
}

function renderSplitHeadline(text: string) {
  const words = text.trim().split(/\s+/);
  if (words.length <= 1) return text;
  const last = words.pop();
  return (
    <>
      {words.join(' ')} <span className="text-[#EA7B1E]">{last}</span>
    </>
  );
}

export const SpotlightBanners: React.FC<SpotlightBannersProps> = ({
  categories,
  siteConfig,
  onOpenService,
  onFilterCategory,
  onEnquireService,
}) => {
  const electricianCategory = categories.find((c) => c.id === 'electrician');
  const moversCategory = categories.find((c) => c.id === 'movers');

  if (!electricianCategory && !moversCategory) return null;

  return (
    <section className="py-8 sm:py-16 bg-[#F6EFE6] border-b border-[#E5DBD0]">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6 sm:space-y-12">
        {/* Spotlight 1: Electrician */}
        {electricianCategory && electricianCategory.services.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-xl border border-[#DFD3C5] overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 relative h-48 sm:h-64 lg:h-auto lg:min-h-[340px] bg-[#FAF6F0] border-b lg:border-b-0 lg:border-r border-[#E5DBD0]">
                <SafeImage
                  src={
                    siteConfig.electricianImage ||
                    electricianCategory.services[1]?.image ||
                    electricianCategory.heroImage
                  }
                  alt="Licensed Electrician working cleanly inside a Kolkata residence"
                  className="w-full h-full object-cover object-center"
                  fallbackLabel="Licensed Kolkata Electricians"
                  loading="lazy"
                />
              </div>

              <div className="lg:col-span-7 p-4 sm:p-8 lg:p-10 flex flex-col justify-between space-y-4 sm:space-y-6 bg-white">
                <div className="space-y-3.5 sm:space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 pb-3 sm:pb-4 border-b border-[#EFE7DC]">
                    <div className="space-y-1">
                      <div className="text-[11px] sm:text-xs font-bold text-[#0D949E]">
                        Licensed Electrical Team · Kolkata
                      </div>
                      <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                        {renderSplitHeadline(siteConfig.electricianTitle)}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#475569] max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {siteConfig.electricianDescription}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onFilterCategory('electrician')}
                      className="text-xs font-semibold text-[#0F172A] hover:text-[#EA7B1E] underline underline-offset-4 cursor-pointer whitespace-nowrap self-start sm:self-end py-1"
                    >
                      Browse All Electrical Services
                    </button>
                  </div>

                  {/* Compact 2-column grid on mobile */}
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                    {electricianCategory.services.map((srv) => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => onOpenService(srv)}
                        className="min-h-[48px] text-left p-2.5 sm:p-3.5 rounded-lg border border-[#E5DBD0] hover:border-[#0F172A] bg-[#FBF7F1] hover:bg-white transition-colors group cursor-pointer flex items-center justify-between gap-1.5 sm:gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#0F172A] group-hover:text-[#EA7B1E] truncate">
                            {srv.title}
                          </div>
                          <div className="text-[11px] sm:text-xs text-[#64748B] truncate mt-0.5">
                            {srv.duration}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#94A3B8] group-hover:text-[#0F172A] transition-all shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 sm:pt-4 border-t border-[#EFE7DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onEnquireService({
                          serviceTitle: 'Licensed Electrician Consultation',
                          categoryName: electricianCategory.name,
                        })
                      }
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#EA7B1E] hover:bg-[#D4660F] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                      <span>Enquire Electrician</span>
                    </button>

                    {electricianCategory.services[0] && (
                      <button
                        type="button"
                        onClick={() => onOpenService(electricianCategory.services[0])}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] bg-white hover:bg-[#FAF6F0] border border-[#D8CEC2] hover:border-[#0F172A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Wiring Scope</span>
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0D949E]" />
                      </button>
                    )}
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                    <Check className="w-4 h-4 text-[#0D949E]" />
                    <span>IS-Standard Load & Safety Testing</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Spotlight 2: Packers & Movers */}
        {moversCategory && moversCategory.services.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-xl border border-[#DFD3C5] overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-4 sm:p-8 lg:p-10 flex flex-col justify-between space-y-4 sm:space-y-6 order-2 lg:order-1 bg-white">
                <div className="space-y-3.5 sm:space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3 pb-3 sm:pb-4 border-b border-[#EFE7DC]">
                    <div className="space-y-1">
                      <div className="text-[11px] sm:text-xs font-bold text-[#0D949E]">
                        Packers & Movers · Kolkata
                      </div>
                      <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                        {renderSplitHeadline(siteConfig.moversTitle)}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#475569] max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {siteConfig.moversDescription}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onFilterCategory('movers')}
                      className="text-xs font-semibold text-[#0F172A] hover:text-[#EA7B1E] underline underline-offset-4 cursor-pointer whitespace-nowrap self-start sm:self-end py-1"
                    >
                      Browse Shifting Packages
                    </button>
                  </div>

                  {/* Compact 2-column grid on mobile */}
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                    {moversCategory.services.map((srv) => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => onOpenService(srv)}
                        className="min-h-[48px] text-left p-2.5 sm:p-3.5 rounded-lg border border-[#E5DBD0] hover:border-[#0F172A] bg-[#FBF7F1] hover:bg-white transition-colors group cursor-pointer flex items-center justify-between gap-1.5 sm:gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#0F172A] group-hover:text-[#EA7B1E] truncate">
                            {srv.title}
                          </div>
                          <div className="text-[11px] sm:text-xs text-[#64748B] truncate mt-0.5">
                            {srv.duration}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#94A3B8] group-hover:text-[#0F172A] transition-all shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 sm:pt-4 border-t border-[#EFE7DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onEnquireService({
                          serviceTitle: 'Home Relocation & Shifting Package',
                          categoryName: moversCategory.name,
                        })
                      }
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#25D366]" />
                      <span>Enquire Shifting</span>
                    </button>

                    {moversCategory.services[0] && (
                      <button
                        type="button"
                        onClick={() => onOpenService(moversCategory.services[0])}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] bg-white hover:bg-[#FAF6F0] border border-[#D8CEC2] hover:border-[#0F172A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Full Package</span>
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#EA7B1E]" />
                      </button>
                    )}
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                    <Check className="w-4 h-4 text-[#0D949E]" />
                    <span>5-Layer Fragile Wrapping</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 relative h-48 sm:h-64 lg:h-auto lg:min-h-[340px] bg-[#FAF6F0] border-b lg:border-b-0 lg:border-l border-[#E5DBD0] order-1 lg:order-2">
                <SafeImage
                  src={siteConfig.moversImage || moversCategory.heroImage}
                  alt="Trained Kolkata packers wrapping delicate residence furniture"
                  className="w-full h-full object-cover object-center"
                  fallbackLabel="White-Glove Kolkata Shifting"
                  loading="lazy"
                />
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
