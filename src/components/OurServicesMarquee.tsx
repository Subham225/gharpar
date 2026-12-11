import React, { useMemo, useState } from 'react';
import { ArrowRight, Star, Clock } from 'lucide-react';
import { ServiceCategory, ServiceItem } from '../types';
import { SafeImage } from './SafeImage';

interface OurServicesMarqueeProps {
  categories: ServiceCategory[];
  onOpenService: (service: ServiceItem) => void;
  onJumpToCatalog: () => void;
}

export const OurServicesMarquee: React.FC<OurServicesMarqueeProps> = ({
  categories,
  onOpenService,
  onJumpToCatalog,
}) => {
  const [activeTab, setActiveTab] = useState<'featured' | 'all'>('featured');

  const shuffledServices = useMemo(() => {
    const flat: { service: ServiceItem; categoryName: string }[] = [];
    const maxLen = categories.length > 0 ? Math.max(...categories.map((c) => c.services.length), 0) : 0;

    for (let i = 0; i < maxLen; i++) {
      for (const cat of categories) {
        if (cat.services[i]) {
          flat.push({ service: cat.services[i], categoryName: cat.name });
        }
      }
    }

    const copy = [...flat];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [categories]);

  const displayedItems =
    activeTab === 'featured' ? shuffledServices.slice(0, 10) : shuffledServices;

  if (displayedItems.length === 0) return null;

  return (
    <section
      id="our-services"
      className="py-8 sm:py-16 bg-white border-b border-[#E5DBD0] overflow-hidden"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mb-5 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#EA7B1E]">
              <span className="inline-block w-6 h-[2px] bg-[#EA7B1E]" aria-hidden="true" />
              <span>Kolkata Curated Catalog</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Our <span className="text-[#0D949E]">Services</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] hidden sm:block">
              Hover to pause or select any service to view full scope, save to cart, or enquire on WhatsApp.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F6EFE6] rounded-lg border border-[#E5DBD0] self-start sm:self-auto overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('featured')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'featured'
                  ? 'bg-[#EA7B1E] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Featured Mix
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'all'
                  ? 'bg-[#EA7B1E] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              All ({shuffledServices.length})
            </button>
            <button
              type="button"
              onClick={onJumpToCatalog}
              className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:text-[#EA7B1E] transition-colors cursor-pointer whitespace-nowrap"
            >
              Directory ↓
            </button>
          </div>
        </div>
      </div>

      {/* Continuous Left-to-Right Marquee Track */}
      <div className="marquee-wrapper w-full overflow-hidden">
        <div className="animate-marquee-ltr gap-3.5 sm:gap-5 px-3 sm:px-4">
          {[...displayedItems, ...displayedItems].map(({ service, categoryName }, index) => (
            <button
              key={`${service.id}-${index}`}
              type="button"
              onClick={() => onOpenService(service)}
              className="w-[215px] sm:w-[305px] shrink-0 text-left bg-[#FBF7F1] hover:bg-white rounded-xl border border-[#E2D6C8] hover:border-[#0F172A] overflow-hidden transition-all duration-200 hover:shadow-sm group cursor-pointer"
            >
              <div className="relative aspect-16/10 w-full overflow-hidden bg-[#F6EFE6]">
                <SafeImage
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>

              <div className="p-3 sm:p-4 space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between text-[11px] sm:text-xs text-[#64748B] font-medium">
                  <span className="text-[#0D949E] font-semibold truncate max-w-[125px] sm:max-w-[165px]">
                    {categoryName}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[#0F172A] shrink-0">
                    <Star className="w-3 h-3 fill-[#EA7B1E] text-[#EA7B1E]" />
                    {service.rating.toFixed(2)}
                  </span>
                </div>

                <h3 className="text-xs sm:text-base font-bold text-[#0F172A] group-hover:text-[#EA7B1E] transition-colors truncate">
                  {service.title}
                </h3>

                <p className="text-[11px] sm:text-xs text-[#64748B] line-clamp-1 hidden sm:block">
                  {service.tagline}
                </p>

                <div className="pt-1.5 sm:pt-2 border-t border-[#E5DBD0]/80 flex items-center justify-between text-[11px] sm:text-xs">
                  <span className="inline-flex items-center gap-1 text-[#64748B] truncate">
                    <Clock className="w-3 h-3 text-[#94A3B8] shrink-0" />
                    <span className="truncate">{service.duration}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] group-hover:text-[#EA7B1E] shrink-0">
                    <span>View</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
