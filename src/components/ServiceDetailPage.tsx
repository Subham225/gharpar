import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Star,
  Clock,
  Check,
  AlertCircle,
  MessageSquare,
  Bookmark,
  ShoppingBag,
  ShieldCheck,
  Phone,
  ChevronRight,
  ChevronDown,
  UserCheck,
} from 'lucide-react';
import {
  CustomerContactInfo,
  ServiceCategory,
  ServiceEnquiryTarget,
  ServiceItem,
} from '../types';
import {
  WHATSAPP_DISPLAY_PHONE,
  WHATSAPP_PHONE_NUMBER,
} from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

interface ServiceDetailPageProps {
  service: ServiceItem;
  category: ServiceCategory;
  defaultLocality: string;
  defaultPincode?: string;
  savedContact: CustomerContactInfo | null;
  onEditContact: () => void;
  onEnquireService: (target: ServiceEnquiryTarget) => void;
  onBack: () => void;
  onSelectRelatedService: (service: ServiceItem) => void;
  onSaveToCart: (params: {
    service: ServiceItem;
    categoryName: string;
    selectedOptions: string[];
    calculatedPrice: number;
    quantity: number;
    locality: string;
    preferredSlot: string;
    notes: string;
  }) => Promise<void>;
  onOpenCart: () => void;
  isSavedInCart: boolean;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  service,
  category,
  defaultLocality,
  defaultPincode = '',
  savedContact,
  onEditContact,
  onEnquireService,
  onBack,
  onSelectRelatedService,
  onSaveToCart,
  onOpenCart,
  isSavedInCart,
}) => {
  const [savingCart, setSavingCart] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [showMoreAbout, setShowMoreAbout] = useState(false);
  const [showMobileFloatingCta, setShowMobileFloatingCta] = useState(true);

  const enquiryFormRef = useRef<HTMLDivElement | null>(null);
  const enquiryCtaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setJustSaved(false);
    setShowMoreAbout(false);
    setShowMobileFloatingCta(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [service]);

  useEffect(() => {
    let ctaInView = false;

    const updateVisibility = () => {
      const scrolledDown = window.scrollY > 150;
      setShowMobileFloatingCta(!scrolledDown && !ctaInView);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        ctaInView = entries[0]?.isIntersecting ?? false;
        updateVisibility();
      },
      { threshold: 0.1 }
    );

    if (enquiryCtaRef.current) {
      observer.observe(enquiryCtaRef.current);
    }

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateVisibility);
    };
  }, [service.id]);

  const scrollToEnquiryForm = () => {
    if (enquiryFormRef.current) {
      enquiryFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setShowMobileFloatingCta(false);
  };

  const fullLocalityString = `${defaultLocality}${defaultPincode ? ` - ${defaultPincode}` : ''}, Kolkata`;

  const triggerEnquiry = () => {
    onEnquireService({
      serviceTitle: service.title,
      categoryName: category.name,
    });
  };

  const handleSaveForLater = async () => {
    if (savingCart) return;
    setSavingCart(true);
    try {
      await onSaveToCart({
        service,
        categoryName: category.name,
        selectedOptions: [],
        calculatedPrice: 0,
        quantity: 1,
        locality: fullLocalityString,
        preferredSlot: 'Flexible Slot',
        notes: '',
      });
      setJustSaved(true);
    } finally {
      setSavingCart(false);
    }
  };

  const relatedServices = category.services.filter((s) => s.id !== service.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#F6EFE6] min-h-screen pb-20"
    >
      {/* Top Breadcrumb & Back Bar */}
      <div className="bg-white border-b border-[#E5DBD0]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[36px] inline-flex items-center gap-1.5 font-bold text-[#0F172A] hover:text-[#EA7B1E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Services</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span className="hidden sm:inline">{category.name}</span>
            <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#94A3B8]" />
            <span className="font-semibold text-[#0D949E] truncate max-w-[190px] sm:max-w-none">
              {service.title}
            </span>
          </div>

          <div className="text-xs font-medium text-[#64748B]">
            Service Zone: <strong className="text-[#0F172A]">Kolkata</strong>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-5 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-10">
            <div className="relative aspect-16/10 max-h-[220px] sm:max-h-none rounded-xl overflow-hidden border border-[#DFD3C5] bg-[#FAF6F0]">
              <SafeImage
                src={service.image}
                alt={`${service.title} in Kolkata`}
                fallbackLabel={service.title}
                className="w-full h-full object-cover object-center"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 sm:bottom-4 sm:left-5 sm:right-5 flex flex-wrap items-center justify-between gap-2 text-white text-xs">
                <span className="font-semibold text-[#FDB462]">
                  {category.name} · Kolkata
                </span>
                <span className="flex items-center gap-1 font-mono font-semibold">
                  <Star className="w-3.5 h-3.5 fill-[#EA7B1E] text-[#EA7B1E]" />
                  {service.rating.toFixed(2)} ({service.reviewsCount} verified)
                </span>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs text-[#64748B] font-medium">
                <span>City: Kolkata</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#0D949E]" />
                  Duration: {service.duration}
                </span>
                {service.badge && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#EA7B1E] font-bold">{service.badge}</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight text-balance">
                {service.title}
              </h1>

              <p className="text-base sm:text-lg font-tagline font-bold text-[#0D949E]">
                {service.tagline}
              </p>

              {/* Mobile-only "More About" accordion trigger */}
              <div className="lg:hidden pt-1">
                <button
                  type="button"
                  onClick={() => setShowMoreAbout((prev) => !prev)}
                  aria-expanded={showMoreAbout}
                  className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-white border border-[#DFD3C5] text-xs font-bold text-[#0F172A] hover:border-[#EA7B1E] transition-colors cursor-pointer"
                >
                  <span>
                    {showMoreAbout ? `Hide Details About ${service.title}` : `More About ${service.title}`}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#EA7B1E] transition-transform duration-200 ${
                      showMoreAbout ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className={`${showMoreAbout ? 'block' : 'hidden'} lg:block space-y-6 sm:space-y-10`}>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                {service.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E5DBD0]">
                <div className="bg-white p-6 rounded-2xl border border-[#E5DBD0] space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#0D949E]">
                    What Is Included
                  </h2>
                  <ul className="space-y-2.5 text-sm text-[#334155]">
                    {service.included.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#0D949E] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-[#E5DBD0] space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#EA7B1E]">
                    Good To Know / Exclusions
                  </h2>
                  {service.excluded && service.excluded.length > 0 ? (
                    <ul className="space-y-2.5 text-sm text-[#475569]">
                      {service.excluded.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 text-[#EA7B1E] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#475569] leading-relaxed">
                      All standard labor, tools, and safety diagnostics are covered. Any major hardware or replacement spare parts requested on-site are quoted transparently prior to work.
                    </p>
                  )}
                </div>
              </div>

              {service.processSteps && service.processSteps.length > 0 && (
                <div className="pt-6 border-t border-[#E5DBD0] space-y-5">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#EA7B1E]">
                      How Ghar Pe Delivers
                    </div>
                    <h2 className="text-2xl font-bold text-[#0F172A] mt-1">
                      Step-by-Step Execution Standard
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {service.processSteps.map((step, index) => (
                      <div
                        key={index}
                        className="bg-white p-5 rounded-2xl border border-[#E5DBD0] space-y-1.5"
                      >
                        <div className="text-xs font-mono font-bold text-[#0D949E]">
                          0{index + 1}.
                        </div>
                        <h3 className="text-sm font-bold text-[#0F172A]">{step.title}</h3>
                        <p className="text-xs text-[#64748B] leading-relaxed">{step.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {service.faqs && service.faqs.length > 0 && (
                <div className="pt-6 border-t border-[#E5DBD0] space-y-4">
                  <h2 className="text-xl font-bold text-[#0F172A]">
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-3">
                    {service.faqs.map((faq, idx) => (
                      <div key={idx} className="bg-white p-5 rounded-2xl border border-[#E5DBD0] space-y-1.5">
                        <h3 className="text-sm font-bold text-[#0F172A]">{faq.question}</h3>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Direct Enquire Now + Call Now / WhatsApp Now */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div
              id="service-enquiry-form"
              ref={enquiryFormRef}
              className="bg-white rounded-xl border border-[#DFD3C5] p-5 sm:p-7 space-y-5 scroll-mt-20"
            >
              <div className="pb-4 border-b border-[#EFE7DC] space-y-1">
                <div className="text-xs font-bold text-[#0D949E]">
                  {category.name} · Kolkata
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  {service.title}
                </div>
                <div className="text-xs text-[#64748B]">
                  Duration: {service.duration} · Verified GHAR PE Team
                </div>
              </div>

              {savedContact && (
                <div className="p-3 rounded-lg bg-[#FBF7F1] border border-[#E2D6C8] flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#0D949E] shrink-0" />
                    <div className="min-w-0 truncate text-[#334155]">
                      <strong className="text-[#0F172A]">{savedContact.name}</strong> ·{' '}
                      {savedContact.pincode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onEditContact}
                    className="text-xs font-bold text-[#EA7B1E] hover:underline shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              )}

              <div ref={enquiryCtaRef} className="space-y-3">
                <button
                  type="button"
                  onClick={triggerEnquiry}
                  className="w-full min-h-[48px] py-3.5 px-5 rounded-lg font-semibold text-sm bg-[#EA7B1E] hover:bg-[#D4660F] text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:+${WHATSAPP_PHONE_NUMBER}`}
                    className="min-h-[44px] py-3 px-3 rounded-lg font-semibold text-xs sm:text-sm bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border border-[#D8CEC2] hover:border-[#0F172A] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 text-[#0D949E] shrink-0" />
                    <span>Call Now</span>
                  </a>

                  <button
                    type="button"
                    onClick={triggerEnquiry}
                    className="min-h-[44px] py-3 px-3 rounded-lg font-semibold text-xs sm:text-sm bg-white hover:bg-[#FAF6F0] text-[#0F172A] border border-[#D8CEC2] hover:border-[#25D366] transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4 text-[#25D366] shrink-0" />
                    <span>WhatsApp Now</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#EFE7DC] space-y-2">
                  <button
                    type="button"
                    onClick={handleSaveForLater}
                    disabled={savingCart}
                    className={`w-full min-h-[42px] py-2.5 px-4 rounded-lg font-semibold text-xs border transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                      justSaved
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border-[#D8CEC2]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        justSaved || isSavedInCart
                          ? 'fill-[#EA7B1E] text-[#EA7B1E]'
                          : 'text-[#0D949E]'
                      }`}
                    />
                    <span>
                      {savingCart
                        ? 'Saving to Device Cart...'
                        : justSaved
                        ? 'Saved to Device Cart!'
                        : 'Save for Later in Cart'}
                    </span>
                  </button>

                  {(justSaved || isSavedInCart) && (
                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="w-full py-1.5 text-xs font-bold text-[#0D949E] hover:text-[#0F172A] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Open Saved Cart →</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#0D949E] shrink-0" />
                <span>Direct Kolkata Support: {WHATSAPP_DISPLAY_PHONE}</span>
              </div>
            </div>
          </div>
        </div>

        {relatedServices.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#E5DBD0]">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] mb-6">
              More in <span className="text-[#0D949E]">{category.name}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {relatedServices.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectRelatedService(rel)}
                  className="text-left bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DBD0] hover:border-[#EA7B1E] transition-all flex items-center gap-4 cursor-pointer group"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F6EFE6]">
                    <SafeImage
                      src={rel.image}
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#EA7B1E] line-clamp-2">
                      {rel.title}
                    </div>
                    <div className="text-xs text-[#64748B] line-clamp-1 mt-0.5">
                      {rel.tagline}
                    </div>
                    <div className="text-xs font-semibold text-[#0D949E] mt-1.5">
                      {rel.duration} · View Details →
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Floating Bottom Button: "Enquiry for : <service>" (auto-hides on scroll down) */}
      <AnimatePresence>
        {showMobileFloatingCta && (
          <motion.div
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 72, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden fixed bottom-3 inset-x-3 z-40"
          >
            <button
              type="button"
              onClick={scrollToEnquiryForm}
              className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-[#EA7B1E] text-white shadow-lg border border-slate-700 flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0 text-left">
                <MessageSquare className="w-4 h-4 text-[#EA7B1E] shrink-0" />
                <span className="text-xs font-bold truncate">
                  Enquiry for : {service.title}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#FDB462] shrink-0">
                Enquire ↓
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
