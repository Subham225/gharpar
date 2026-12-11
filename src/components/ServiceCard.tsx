import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Star,
  Clock,
  Check,
  Bookmark,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { ServiceEnquiryTarget, ServiceItem } from '../types';
import { SafeImage } from './SafeImage';

interface ServiceCardProps {
  service: ServiceItem;
  categoryName: string;
  featured?: boolean;
  className?: string;
  onOpenPage: (service: ServiceItem) => void;
  onEnquireService: (target: ServiceEnquiryTarget) => void;
  onSaveToCart: (service: ServiceItem, categoryName: string) => Promise<void>;
  isInCart: boolean;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  categoryName,
  featured = false,
  className = '',
  onOpenPage,
  onEnquireService,
  onSaveToCart,
  isInCart,
}) => {
  const [saving, setSaving] = useState(false);

  const handleQuickSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      await onSaveToCart(service, categoryName);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickEnquire = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEnquireService({
      serviceTitle: service.title,
      categoryName,
    });
  };

  if (featured) {
    return (
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        onClick={() => onOpenPage(service)}
        className={`group flex flex-row sm:flex-col md:flex-row items-stretch justify-between bg-white rounded-2xl border border-[#DFD3C5] hover:border-[#0F172A] overflow-hidden transition-all duration-200 hover:shadow-sm cursor-pointer ${className}`}
      >
        {/* Mobile compact left thumbnail / Desktop architectural left visual pane */}
        <div className="relative w-28 sm:w-full md:w-[44%] min-h-[132px] sm:min-h-[240px] md:min-h-[300px] shrink-0 overflow-hidden bg-[#FAF6F0] border-r sm:border-r-0 sm:border-b md:border-b-0 md:border-r border-[#EFE7DC]">
          <SafeImage
            src={service.image}
            alt={`${service.title} service in Kolkata`}
            fallbackLabel={service.title}
            className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
            loading="lazy"
          />
          <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

          <div className="hidden sm:flex absolute bottom-4 left-4 right-4 items-end justify-between gap-2 text-white">
            <div className="space-y-0.5">
              <div className="text-[11px] font-bold text-[#FDB462]">
                {service.badge || 'Featured Service'}
              </div>
              <div className="text-xs font-medium text-white/90">
                {service.reviewsCount.toLocaleString('en-IN')} verified Kolkata visits
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickSave}
              disabled={saving}
              title={isInCart ? 'Saved in Cart (click to add another)' : 'Save for later in Cart'}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                isInCart
                  ? 'bg-[#0D949E] text-white'
                  : 'bg-white hover:bg-[#FAF6F0] text-[#0F172A] border border-[#D8CEC2]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isInCart ? 'fill-white' : 'text-[#EA7B1E]'}`} />
              <span>{saving ? 'Saving...' : isInCart ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* Content & Controls */}
        <div className="p-3 sm:p-6 lg:p-8 flex-1 min-w-0 flex flex-col justify-between">
          <div className="space-y-1.5 sm:space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-[#64748B]">
              <div className="flex items-center gap-1.5 font-medium truncate">
                <span className="text-[#0D949E] font-semibold truncate">{categoryName}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#0F172A] font-bold shrink-0">
                  <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#EA7B1E] text-[#EA7B1E]" />
                  <span className="font-mono tabular-nums">{service.rating.toFixed(2)}</span>
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 text-[#475569] text-xs shrink-0 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#0D949E]" />
                <span>{service.duration}</span>
              </div>
            </div>

            <h3 className="text-sm sm:text-2xl font-extrabold text-[#0F172A] group-hover:text-[#EA7B1E] transition-colors tracking-tight line-clamp-2 leading-snug">
              {service.title}
            </h3>

            <p className="text-xs sm:text-base font-medium text-[#334155] line-clamp-1 sm:line-clamp-2">
              {service.tagline}
            </p>

            <p className="hidden sm:block text-xs sm:text-sm text-[#64748B] leading-relaxed line-clamp-2">
              {service.description}
            </p>

            <div className="hidden sm:grid sm:grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[#EFE7DC]">
              {service.included.slice(0, 4).map((inc, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-[#334155]">
                  <Check className="w-3.5 h-3.5 text-[#0D949E] shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{inc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile compact actions */}
          <div className="flex sm:hidden items-center justify-between gap-2 pt-2 mt-2 border-t border-[#F2ECE3]">
            <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] truncate">
              <Clock className="w-3 h-3 text-[#94A3B8] shrink-0" />
              <span className="truncate">{service.duration}</span>
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleQuickSave}
                disabled={saving}
                aria-label={isInCart ? 'Saved in Cart' : 'Save to Cart'}
                className={`min-h-[36px] inline-flex items-center justify-center px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  isInCart
                    ? 'bg-[#0D949E] text-white'
                    : 'bg-[#FBF7F1] text-[#0F172A] border border-[#D8CEC2]'
                }`}
              >
                <Bookmark className={`w-3 h-3 ${isInCart ? 'fill-white' : 'text-[#EA7B1E]'}`} />
              </button>

              <button
                type="button"
                onClick={handleQuickEnquire}
                className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#EA7B1E] rounded-md cursor-pointer"
              >
                <span>Enquire</span>
              </button>

              <span className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0F172A] rounded-md">
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Desktop action rail */}
          <div className="hidden sm:flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[#EFE7DC]">
            <span className="text-xs font-medium text-[#64748B]">
              {service.badge ? `${service.badge} · ` : ''}Verified Kolkata Team
            </span>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleQuickEnquire}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#EA7B1E] hover:bg-[#D4660F] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-white" />
                <span>Enquire Now</span>
              </button>

              <span className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#FBF7F1] group-hover:bg-[#0F172A] group-hover:text-white border border-[#D8CEC2] group-hover:border-[#0F172A] rounded-lg transition-colors whitespace-nowrap">
                <span>View Scope</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onOpenPage(service)}
      className={`group flex flex-row sm:flex-col justify-between bg-white rounded-2xl border border-[#DFD3C5] hover:border-[#0F172A] overflow-hidden transition-all duration-200 hover:shadow-sm cursor-pointer ${className}`}
    >
      {/* Mobile compact thumbnail | Desktop gallery card frame */}
      <div className="flex flex-row sm:flex-col flex-1 min-w-0">
        <div className="relative w-28 sm:w-full min-h-[132px] sm:min-h-0 sm:aspect-16/10 shrink-0 overflow-hidden bg-[#FAF6F0] border-r sm:border-r-0 sm:border-b border-[#EFE7DC]">
          <SafeImage
            src={service.image}
            alt={`${service.title} service in Kolkata`}
            fallbackLabel={service.title}
            className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
            loading="lazy"
          />
          <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

          <div className="hidden sm:flex absolute bottom-3 left-3.5 right-3.5 items-center justify-between gap-2 text-white">
            <span className="text-[11px] font-semibold text-[#FDB462]">
              {service.duration}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold">
              <Star className="w-3.5 h-3.5 fill-[#EA7B1E] text-[#EA7B1E]" />
              {service.rating.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickSave}
            disabled={saving}
            title={isInCart ? 'Saved in Cart (click to add another)' : 'Save for later in Cart'}
            className={`hidden sm:inline-flex absolute top-3 right-3 items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              isInCart
                ? 'bg-[#0D949E] text-white'
                : 'bg-white hover:bg-[#FAF6F0] text-[#0F172A] border border-[#D8CEC2]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isInCart ? 'fill-white' : 'text-[#EA7B1E]'}`} />
            <span>{saving ? 'Saving...' : isInCart ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <div className="p-3 sm:p-5 lg:p-6 flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#64748B] mb-1 sm:mb-2">
              <div className="flex items-center gap-1 sm:gap-1.5 font-medium truncate">
                <span className="text-[#0D949E] font-semibold truncate">{categoryName}</span>
                <span className="sm:hidden" aria-hidden="true">
                  ·
                </span>
                <span className="flex sm:hidden items-center gap-0.5 text-[#EA7B1E] font-bold shrink-0">
                  <Star className="w-3 h-3 fill-[#EA7B1E] text-[#EA7B1E]" />
                  <span className="font-mono tabular-nums">{service.rating.toFixed(2)}</span>
                </span>
              </div>

              {service.badge && (
                <span className="hidden sm:inline text-[11px] font-semibold text-[#EA7B1E] shrink-0">
                  {service.badge}
                </span>
              )}
            </div>

            <h3 className="text-sm sm:text-lg font-extrabold text-[#0F172A] group-hover:text-[#EA7B1E] transition-colors tracking-tight line-clamp-2 leading-snug">
              {service.title}
            </h3>

            <p className="text-xs sm:text-sm font-medium text-[#475569] mt-0.5 sm:mt-1.5 sm:mb-3 line-clamp-1 sm:line-clamp-2">
              {service.tagline}
            </p>

            <div className="hidden sm:block pt-3 border-t border-[#EFE7DC] space-y-1.5">
              {service.included.slice(0, 2).map((inc, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-[#475569]">
                  <Check className="w-3.5 h-3.5 text-[#0D949E] shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{inc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile compact action row */}
          <div className="flex sm:hidden items-center justify-between gap-2 pt-2 mt-2 border-t border-[#F2ECE3]">
            <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] truncate">
              <Clock className="w-3 h-3 text-[#94A3B8] shrink-0" />
              <span className="truncate">{service.duration}</span>
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleQuickSave}
                disabled={saving}
                aria-label={isInCart ? 'Saved in Cart' : 'Save to Cart'}
                className={`min-h-[36px] inline-flex items-center justify-center px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  isInCart
                    ? 'bg-[#0D949E] text-white'
                    : 'bg-[#FBF7F1] text-[#0F172A] border border-[#D8CEC2]'
                }`}
              >
                <Bookmark className={`w-3 h-3 ${isInCart ? 'fill-white' : 'text-[#EA7B1E]'}`} />
              </button>

              <button
                type="button"
                onClick={handleQuickEnquire}
                className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#EA7B1E] rounded-md cursor-pointer"
              >
                <span>Enquire</span>
              </button>

              <span className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0F172A] rounded-md">
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop footer bar */}
      <div className="hidden sm:flex px-5 pb-4 pt-3.5 border-t border-[#EFE7DC] items-center justify-between gap-2 bg-[#FBF7F1]">
        <button
          type="button"
          onClick={handleQuickEnquire}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#EA7B1E] hover:bg-[#D4660F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-white" />
          <span>Enquire</span>
        </button>

        <span className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] group-hover:text-[#EA7B1E] transition-colors whitespace-nowrap shrink-0">
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </motion.article>
  );
};
