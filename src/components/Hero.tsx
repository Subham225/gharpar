import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ArrowRight, MessageCircle } from 'lucide-react';
import {
  TRUST_METRICS,
  WEBSITE_BANNER_IMAGE,
} from '../data/servicesData';
import { ServiceCategory, ServiceEnquiryTarget, ServiceItem, SiteConfigData } from '../types';
import { SafeImage } from './SafeImage';

interface HeroProps {
  categories: ServiceCategory[];
  siteConfig: SiteConfigData;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onTriggerSearchScroll: () => void;
  onOpenService: (service: ServiceItem) => void;
  onEnquireService: (target: ServiceEnquiryTarget) => void;
  selectedLocality: string;
}

const TYPEWRITER_PHRASES = [
  'Across Kolkata.',
  'In Salt Lake & New Town.',
  'In Ballygunge & Alipore.',
  'Delivered To Your Door.',
];

export const Hero: React.FC<HeroProps> = ({
  categories,
  siteConfig,
  searchQuery,
  onSearchChange,
  onTriggerSearchScroll,
  onOpenService,
  onEnquireService,
  selectedLocality,
}) => {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = useMemo(() => {
    if (siteConfig.heroSlides && siteConfig.heroSlides.length > 0) {
      return siteConfig.heroSlides;
    }
    return [
      {
        src: WEBSITE_BANNER_IMAGE,
        caption: 'Har Zaroorat, Ab GharPe. · Luxury Home Care Across Kolkata',
        tag: 'GHAR PE Kolkata',
      },
    ];
  }, [siteConfig.heroSlides]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setCharCount(TYPEWRITER_PHRASES[0].length);
      return;
    }

    const currentPhrase = TYPEWRITER_PHRASES[phraseIdx];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && charCount < currentPhrase.length) {
      timeout = setTimeout(() => setCharCount((c) => c + 1), 65);
    } else if (!isDeleting && charCount === currentPhrase.length) {
      timeout = setTimeout(() => setIsDeleting(true), 1900);
    } else if (isDeleting && charCount > 0) {
      timeout = setTimeout(() => setCharCount((c) => c - 1), 35);
    } else if (isDeleting && charCount === 0) {
      setIsDeleting(false);
      setPhraseIdx((idx) => (idx + 1) % TYPEWRITER_PHRASES.length);
    }

    return () => clearTimeout(timeout);
  }, [charCount, isDeleting, phraseIdx]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [slides.length]);

  const liveSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { service: ServiceItem; categoryName: string }[] = [];
    for (const cat of categories) {
      for (const s of cat.services) {
        if (
          s.title.toLowerCase().includes(q) ||
          s.tagline.toLowerCase().includes(q) ||
          cat.name.toLowerCase().includes(q)
        ) {
          results.push({ service: s, categoryName: cat.name });
        }
      }
    }
    return results.slice(0, 5);
  }, [searchQuery, categories]);

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTriggerSearchScroll();
  };

  const typedText = TYPEWRITER_PHRASES[phraseIdx].slice(0, charCount);
  const safeSlideIdx = slideIndex % slides.length;
  const currentSlide = slides[safeSlideIdx];

  const taglineParts = siteConfig.brandTagline.split(',');
  const taglineLead = taglineParts[0];
  const taglineAccent = taglineParts.slice(1).join(',');

  return (
    <section className="relative pt-5 pb-8 sm:pt-12 sm:pb-16 border-b border-[#E5DBD0] overflow-hidden bg-[#F6EFE6]">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-3.5 sm:space-y-5">
            <h1 className="text-[1.75rem] sm:text-4xl lg:text-[3.35rem] font-extrabold text-[#0F172A] tracking-tight leading-[1.12] min-h-[3.9rem] sm:min-h-[5.5rem] lg:min-h-[7rem] text-balance">
              <span>Handcrafted </span>
              <span className="text-[#EA7B1E]">Home </span>
              <span className="text-[#0D949E]">Care </span>
              <span className="text-[#EA7B1E] block sm:inline">
                {typedText}
                <span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-[0.86em] bg-[#EA7B1E] ml-1 align-middle"
                />
              </span>
            </h1>

            <p className="font-tagline text-base sm:text-xl font-bold tracking-tight text-[#0F172A]">
              {taglineAccent ? (
                <>
                  {taglineLead}, <span className="text-[#EA7B1E]">{taglineAccent.trim()}</span>
                </>
              ) : (
                siteConfig.brandTagline
              )}
            </p>

            <p className="text-xs sm:text-base lg:text-lg text-[#475569] max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-none">
              {siteConfig.heroSubtitle}
            </p>

            {/* Single Clean Search Box with placeholder "Electrician.." */}
            <div className="pt-0.5 max-w-xl">
              <form onSubmit={handleSearchFormSubmit} className="relative">
                <div className="flex items-center bg-white rounded-xl border border-[#D8CEC2] focus-within:border-[#0F172A] transition-colors">
                  <Search className="w-4 h-4 text-[#64748B] ml-3.5 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Electrician.."
                    aria-label="Search home services in Kolkata"
                    className="w-full min-h-[44px] px-2.5 sm:px-3 py-2.5 text-sm text-[#0F172A] bg-transparent placeholder-[#94A3B8] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      className="mr-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A] px-2.5 py-2 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="submit"
                    className="m-1 min-h-[38px] px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg shrink-0 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Search
                  </button>
                </div>

                {liveSuggestions.length > 0 && (
                  <div className="mt-2 bg-white rounded-xl border border-[#D8CEC2] shadow-sm p-2 space-y-1">
                    <div className="px-2.5 py-1 text-[11px] font-semibold text-[#0D949E]">
                      Suggested Services
                    </div>
                    {liveSuggestions.map(({ service, categoryName }) => (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => onOpenService(service)}
                        className="w-full min-h-[42px] text-left px-2.5 py-2 rounded-lg hover:bg-[#F6EFE6] flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer"
                      >
                        <div className="min-w-0 truncate">
                          <span className="font-semibold text-[#0F172A]">{service.title}</span>
                          <span className="text-[#94A3B8] mx-1.5">·</span>
                          <span className="text-[#64748B]">{categoryName}</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#EA7B1E] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </form>
            </div>

            {/* Responsive Action Buttons */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-0.5">
              <a
                href="#our-services"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-white bg-[#EA7B1E] hover:bg-[#D4660F] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>

              <button
                type="button"
                onClick={() =>
                  onEnquireService({
                    serviceTitle: 'General Kolkata Home Service Consultation',
                    categoryName: 'GHAR PE Concierge',
                    extraNotes: `Preferred Zone: ${selectedLocality}, Kolkata`,
                  })
                }
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-[#0F172A] bg-white hover:bg-[#FAF6F0] border border-[#D8CEC2] hover:border-[#0F172A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#25D366]" />
                <span>Enquire Now</span>
              </button>
            </div>
          </div>

          {/* Right Column: Compact on mobile, full-height on desktop */}
          <div className="lg:col-span-6">
            <div className="relative rounded-xl overflow-hidden border border-[#E2D6C8] bg-[#FAF6F0] aspect-16/10 max-h-[220px] sm:max-h-[340px] lg:max-h-none lg:aspect-auto lg:h-full lg:min-h-[420px]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={slideIndex}
                  initial={{ x: '-100%', opacity: 0.6 }}
                  animate={{ x: '0%', opacity: 1 }}
                  exit={{ x: '100%', opacity: 0.6 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 w-full h-full"
                >
                  <SafeImage
                    src={currentSlide.src}
                    alt={currentSlide.caption}
                    className="w-full h-full object-cover object-center"
                    fallbackLabel="GHAR PE Kolkata Home Care"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                </motion.div>
              </AnimatePresence>

              <div className="absolute bottom-3 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 z-10 flex items-end justify-between gap-3 text-white">
                <div className="min-w-0">
                  <div className="text-[11px] sm:text-xs font-semibold text-[#FDB462] mb-0.5">
                    {currentSlide.tag} · Kolkata
                  </div>
                  <div className="text-xs sm:text-base font-semibold leading-snug line-clamp-1 sm:line-clamp-none">
                    {currentSlide.caption}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
                  {slides.map((s, idx) => (
                    <button
                      key={`${s.tag}-${idx}`}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Show slide ${idx + 1}: ${s.tag}`}
                      className={`h-1.5 rounded-sm transition-all cursor-pointer ${
                        idx === safeSlideIdx
                          ? 'w-6 sm:w-7 bg-[#EA7B1E]'
                          : 'w-2 sm:w-2.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Proof / KPI Strip */}
        <div className="mt-6 sm:mt-14 pt-5 sm:pt-8 border-t border-[#E5DBD0] grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          {TRUST_METRICS.map((item, idx) => (
            <div key={idx} className="space-y-0.5 sm:space-y-1">
              <div
                className={`text-xl sm:text-3xl font-extrabold font-mono tabular-nums ${
                  idx % 2 === 0 ? 'text-[#EA7B1E]' : 'text-[#0D949E]'
                }`}
              >
                {item.value}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#0F172A]">{item.label}</div>
              <div className="text-[11px] sm:text-xs text-[#64748B] leading-snug">{item.description}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
