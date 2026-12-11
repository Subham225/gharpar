import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Search, MessageSquare, CheckCircle2, ExternalLink } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { OurServicesMarquee } from './components/OurServicesMarquee';
import { SpotlightBanners } from './components/SpotlightBanners';
import { CategoryNav } from './components/CategoryNav';
import { ServiceCard } from './components/ServiceCard';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import { CartDrawer } from './components/CartDrawer';
import { CustomLuxuryConfigurator } from './components/CustomLuxuryConfigurator';
import { WhyGharPe } from './components/WhyGharPe';
import { Reviews } from './components/Reviews';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { Footer } from './components/Footer';
import { SafeImage } from './components/SafeImage';
import { AdminPanel } from './components/AdminPanel';
import { EnquiryContactFlow } from './components/EnquiryContactFlow';
import { KOLKATA_LOCALITIES } from './data/servicesData';
import {
  CartItem,
  CategoryId,
  CustomerContactInfo,
  ServiceCategory,
  ServiceEnquiryTarget,
  ServiceItem,
  SiteConfigData,
} from './types';
import { getOrCreateDeviceId } from './lib/firebase';
import {
  subscribeDeviceCartItems,
  saveServiceToCart,
  updateCartItemQty,
  removeCartItem,
  clearCart,
} from './lib/cartService';
import {
  DEFAULT_SITE_CONFIG,
  EMPTY_SERVER_CMS_STATE,
  FirestoreCategoryRecord,
  FirestoreServiceRecord,
  ServerCmsState,
  fetchServerCmsState,
  mergeLiveCatalog,
  siteConfigFromStored,
  subscribePublicCategories,
  subscribePublicServices,
  subscribeSiteConfig,
} from './lib/catalogService';
import {
  buildCartWhatsAppMessage,
  buildServiceInquiryMessage,
  createWhatsAppLink,
  launchWhatsAppUrl,
} from './utils/whatsapp';
import { applyDynamicSeo } from './utils/seo';

const CONTACT_STORAGE_KEY = 'gharpe_customer_contact_v1';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  return cleanPath === '/admin' || window.location.hash === '#/admin';
}

function getServiceIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (hash.startsWith('#/service/')) {
    return hash.replace('#/service/', '').trim() || null;
  }
  return null;
}

function loadSavedContact(): CustomerContactInfo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CustomerContactInfo>;
    if (
      typeof parsed.name === 'string' &&
      typeof parsed.address === 'string' &&
      typeof parsed.pincode === 'string' &&
      typeof parsed.nearbyLocation === 'string' &&
      typeof parsed.phone === 'string'
    ) {
      return {
        name: parsed.name,
        address: parsed.address,
        pincode: parsed.pincode,
        nearbyLocation: parsed.nearbyLocation,
        phone: parsed.phone,
        whatsappNumber: typeof parsed.whatsappNumber === 'string' ? parsed.whatsappNumber : undefined,
        email: typeof parsed.email === 'string' ? parsed.email : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function isContactComplete(c: CustomerContactInfo | null): c is CustomerContactInfo {
  if (!c) return false;
  return (
    c.name.trim().length >= 2 &&
    c.address.trim().length >= 4 &&
    /^\d{6}$/.test(c.pincode.trim()) &&
    c.nearbyLocation.trim().length >= 2 &&
    c.phone.replace(/\D/g, '').length >= 10
  );
}

function findServiceAndCategory(categories: ServiceCategory[], serviceId: string) {
  for (const cat of categories) {
    const found = cat.services.find((s) => s.id === serviceId);
    if (found) return { service: found, category: cat };
  }
  return null;
}

function getCardBentoLayout(
  idx: number,
  total: number
): { featured: boolean; className: string } {
  if (total === 1) {
    return { featured: true, className: 'md:col-span-2 lg:col-span-6' };
  }
  if (total === 2) {
    return { featured: false, className: 'md:col-span-1 lg:col-span-3' };
  }
  if (idx === 0) {
    return { featured: true, className: 'md:col-span-2 lg:col-span-6' };
  }
  const remaining = total - 1;
  if (remaining % 3 === 0) {
    const isLastOddOnMd = remaining % 2 === 1 && idx === total - 1;
    return {
      featured: false,
      className: isLastOddOnMd
        ? 'md:col-span-2 lg:col-span-2'
        : 'md:col-span-1 lg:col-span-2',
    };
  }
  if (remaining % 2 === 0) {
    return { featured: false, className: 'md:col-span-1 lg:col-span-3' };
  }
  // E.g. remaining === 4, 7, 10: last 2 cards fill 3+3 cols, earlier cards fill 2+2+2
  if (idx >= total - 2) {
    return { featured: false, className: 'md:col-span-1 lg:col-span-3' };
  }
  return { featured: false, className: 'md:col-span-1 lg:col-span-2' };
}

export default function App() {
  const [deviceId] = useState<string>(() => getOrCreateDeviceId());
  const [selectedLocality] = useState<string>(KOLKATA_LOCALITIES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [isAdminView, setIsAdminView] = useState<boolean>(() => isAdminRoute());
  const [activeServiceId, setActiveServiceId] = useState<string | null>(() =>
    getServiceIdFromHash()
  );

  // Live Server + Firestore public CMS state (shared across all visitors and devices)
  const [serverCms, setServerCms] = useState<ServerCmsState>(EMPTY_SERVER_CMS_STATE);
  const [fsCategories, setFsCategories] = useState<FirestoreCategoryRecord[]>([]);
  const [fsServices, setFsServices] = useState<FirestoreServiceRecord[]>([]);
  const [fsSiteConfig, setFsSiteConfig] = useState<SiteConfigData | null>(null);

  // Customer Contact Details & Animated WhatsApp Enquiry Flow
  const [savedContact, setSavedContact] = useState<CustomerContactInfo | null>(() =>
    loadSavedContact()
  );
  const [enquiryStage, setEnquiryStage] = useState<'closed' | 'notice' | 'form'>('closed');
  const [enquiryTarget, setEnquiryTarget] = useState<ServiceEnquiryTarget | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState<boolean>(true);
  const [cartError, setCartError] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{
    message: string;
    actionLabel?: string;
    actionHref?: string;
    onAction?: () => void;
  } | null>(null);
  const searchScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshServerCms = useCallback(async () => {
    const nextState = await fetchServerCmsState();
    setServerCms(nextState);
  }, []);

  useEffect(() => {
    refreshServerCms();

    const handleFocus = () => {
      refreshServerCms();
    };
    window.addEventListener('focus', handleFocus);

    const unsubCats = subscribePublicCategories(
      (cats) => setFsCategories(cats),
      () => {}
    );
    const unsubSrvs = subscribePublicServices(
      (srvs) => setFsServices(srvs),
      () => {}
    );
    const unsubCfg = subscribeSiteConfig(
      (cfg) => setFsSiteConfig(cfg),
      () => {}
    );

    return () => {
      window.removeEventListener('focus', handleFocus);
      unsubCats();
      unsubSrvs();
      unsubCfg();
    };
  }, [refreshServerCms]);

  const siteConfig = useMemo(() => {
    if (serverCms.siteConfig) {
      return siteConfigFromStored(serverCms.siteConfig);
    }
    if (fsSiteConfig) {
      return fsSiteConfig;
    }
    return DEFAULT_SITE_CONFIG;
  }, [serverCms.siteConfig, fsSiteConfig]);

  const liveCategories = useMemo(
    () => mergeLiveCatalog(fsCategories, fsServices, siteConfig.catalogSeeded, serverCms),
    [fsCategories, fsServices, siteConfig.catalogSeeded, serverCms]
  );

  useEffect(() => {
    const syncRouteFromLocation = () => {
      if (isAdminRoute()) {
        setIsAdminView(true);
        setActiveServiceId(null);
        return;
      }
      setIsAdminView(false);
      setActiveServiceId(getServiceIdFromHash());
    };
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, []);

  useEffect(() => {
    setCartLoading(true);
    const unsubscribe = subscribeDeviceCartItems(
      deviceId,
      (items) => {
        setCartItems(items);
        setCartLoading(false);
        setCartError(null);
      },
      (err) => {
        setCartLoading(false);
        setCartError(err.message);
      }
    );
    return () => unsubscribe();
  }, [deviceId]);

  const scrollToServicesCatalog = useCallback(() => {
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSearchChange = useCallback(
    (q: string) => {
      setSearchQuery(q);
      if (searchScrollTimerRef.current) {
        clearTimeout(searchScrollTimerRef.current);
      }
      if (q.trim().length >= 2) {
        setSelectedCategory('all');
        searchScrollTimerRef.current = setTimeout(() => {
          scrollToServicesCatalog();
        }, 700);
      }
    },
    [scrollToServicesCatalog]
  );

  useEffect(() => {
    return () => {
      if (searchScrollTimerRef.current) clearTimeout(searchScrollTimerRef.current);
    };
  }, []);

  const showToast = useCallback(
    (params: {
      message: string;
      actionLabel?: string;
      actionHref?: string;
      onAction?: () => void;
    }) => {
      setToast(params);
      setTimeout(() => {
        setToast((prev) => (prev?.message === params.message ? null : prev));
      }, 4500);
    },
    []
  );

  const openServicePage = useCallback((service: ServiceItem) => {
    setIsAdminView(false);
    setActiveServiceId(service.id);
    if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
      window.history.pushState(null, '', `/#/service/${service.id}`);
    } else {
      window.location.hash = `#/service/${service.id}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openServiceById = useCallback(
    (serviceId: string) => {
      const match = findServiceAndCategory(liveCategories, serviceId);
      if (match) {
        openServicePage(match.service);
      }
    },
    [liveCategories, openServicePage]
  );

  const navigateHome = useCallback((sectionId?: string) => {
    setIsAdminView(false);
    setActiveServiceId(null);
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (
      cleanPath === '/admin' ||
      window.location.hash.startsWith('#/service/') ||
      window.location.hash === '#/admin'
    ) {
      window.history.pushState(null, '', '/');
    }
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const dispatchEnquiryToWhatsApp = useCallback(
    (target: ServiceEnquiryTarget, contact: CustomerContactInfo) => {
      const msg =
        target.cartItems && target.cartItems.length > 0
          ? buildCartWhatsAppMessage({
              items: target.cartItems,
              contact,
            })
          : buildServiceInquiryMessage({
              serviceTitle: target.serviceTitle,
              categoryName: target.categoryName,
              contact,
              notes: target.extraNotes,
            });
      const url = createWhatsAppLink(msg);
      launchWhatsAppUrl(url);
      showToast({
        message: `Enquiry drafted for ${target.serviceTitle}`,
        actionLabel: 'Open WhatsApp',
        actionHref: url,
      });
    },
    [showToast]
  );

  const handleEnquireService = useCallback(
    (target: ServiceEnquiryTarget) => {
      if (isContactComplete(savedContact)) {
        dispatchEnquiryToWhatsApp(target, savedContact);
        return;
      }
      setEnquiryTarget(target);
      setEnquiryStage('notice');
    },
    [savedContact, dispatchEnquiryToWhatsApp]
  );

  const handleEditContact = useCallback(() => {
    setEnquiryTarget(null);
    setEnquiryStage('form');
  }, []);

  const handleSubmitContact = useCallback(
    (contact: CustomerContactInfo) => {
      try {
        window.localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact));
      } catch {
        // Ignore storage quota errors
      }
      setSavedContact(contact);
      setEnquiryStage('closed');

      if (enquiryTarget) {
        const currentTarget = enquiryTarget;
        setEnquiryTarget(null);
        dispatchEnquiryToWhatsApp(currentTarget, contact);
      } else {
        showToast({
          message: 'Contact details saved for instant WhatsApp enquiries',
        });
      }
    },
    [enquiryTarget, dispatchEnquiryToWhatsApp, showToast]
  );

  const handleQuickSaveCard = useCallback(
    async (service: ServiceItem, categoryName: string) => {
      const defaultOptions: string[] = [];
      if (service.optionGroups) {
        service.optionGroups.forEach((g) => {
          if (g.options[0]) {
            defaultOptions.push(`${g.name}: ${g.options[0].label}`);
          }
        });
      }

      const locString = isContactComplete(savedContact)
        ? `${savedContact.nearbyLocation} - ${savedContact.pincode}, Kolkata`
        : `${selectedLocality}, Kolkata`;

      await saveServiceToCart(deviceId, {
        serviceId: service.id,
        serviceTitle: service.title,
        categoryId: service.categoryId,
        categoryName,
        basePrice: 0,
        calculatedPrice: 0,
        priceSuffix: service.priceSuffix,
        quantity: 1,
        selectedOptions: defaultOptions,
        locality: locString,
        preferredSlot: 'Morning (9 AM - 12 PM)',
        notes: '',
        city: 'Kolkata',
      });
      showToast({
        message: `Saved "${service.title}" to your device cart`,
        actionLabel: 'View Cart',
        onAction: () => setIsCartOpen(true),
      });
    },
    [deviceId, savedContact, selectedLocality, showToast]
  );

  const handleDetailedSaveToCart = useCallback(
    async (params: {
      service: ServiceItem;
      categoryName: string;
      selectedOptions: string[];
      calculatedPrice: number;
      quantity: number;
      locality: string;
      preferredSlot: string;
      notes: string;
    }) => {
      await saveServiceToCart(deviceId, {
        serviceId: params.service.id,
        serviceTitle: params.service.title,
        categoryId: params.service.categoryId,
        categoryName: params.categoryName,
        basePrice: 0,
        calculatedPrice: 0,
        priceSuffix: params.service.priceSuffix,
        quantity: params.quantity,
        selectedOptions: params.selectedOptions,
        locality: params.locality,
        preferredSlot: params.preferredSlot,
        notes: params.notes,
        city: 'Kolkata',
      });
      showToast({
        message: `Saved "${params.service.title}" to your device cart`,
        actionLabel: 'View Cart',
        onAction: () => setIsCartOpen(true),
      });
    },
    [deviceId, showToast]
  );

  const totalCartUnits = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const savedServiceIdSet = useMemo(
    () => new Set(cartItems.map((i) => i.serviceId)),
    [cartItems]
  );

  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    let total = 0;
    liveCategories.forEach((cat) => {
      counts[cat.id] = cat.services.length;
      total += cat.services.length;
    });
    counts.all = total;
    return counts;
  }, [liveCategories]);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return liveCategories
      .map((cat) => {
        if (selectedCategory !== 'all' && cat.id !== selectedCategory) {
          return null;
        }

        const matchedServices = cat.services.filter((s) => {
          if (!query) return true;
          return (
            s.title.toLowerCase().includes(query) ||
            s.tagline.toLowerCase().includes(query) ||
            s.description.toLowerCase().includes(query) ||
            cat.name.toLowerCase().includes(query) ||
            s.included.some((inc) => inc.toLowerCase().includes(query))
          );
        });

        if (matchedServices.length === 0) return null;

        return {
          ...cat,
          services: matchedServices,
        };
      })
      .filter(Boolean) as ServiceCategory[];
  }, [liveCategories, searchQuery, selectedCategory]);

  const totalMatchedServices = useMemo(() => {
    return filteredCategories.reduce((sum, cat) => sum + cat.services.length, 0);
  }, [filteredCategories]);

  const activeDetailMatch = useMemo(() => {
    if (!activeServiceId) return null;
    return findServiceAndCategory(liveCategories, activeServiceId);
  }, [liveCategories, activeServiceId]);

  useEffect(() => {
    applyDynamicSeo({
      isAdminView,
      activeService: activeDetailMatch,
      categories: liveCategories,
      siteConfig,
    });
  }, [isAdminView, activeDetailMatch, liveCategories, siteConfig]);

  return (
    <div id="top" className="min-h-screen bg-[#F6EFE6] text-[#0F172A] flex flex-col font-sans">
      <Navbar
        cartCount={totalCartUnits}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateHome={navigateHome}
        savedContact={savedContact}
        onEditContact={handleEditContact}
      />

      {cartError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-900">
          Cloud cart sync notice: {cartError}
        </div>
      )}

      <main className="flex-1 w-full">
        {isAdminView ? (
          <AdminPanel
            categories={liveCategories}
            siteConfig={siteConfig}
            adminToken={adminToken}
            onAdminTokenChange={setAdminToken}
            onCmsUpdated={refreshServerCms}
            onExitAdmin={() => navigateHome()}
          />
        ) : activeDetailMatch ? (
          <ServiceDetailPage
            service={activeDetailMatch.service}
            category={activeDetailMatch.category}
            defaultLocality={selectedLocality}
            savedContact={savedContact}
            onEditContact={handleEditContact}
            onEnquireService={handleEnquireService}
            onBack={() => navigateHome('services')}
            onSelectRelatedService={openServicePage}
            onSaveToCart={handleDetailedSaveToCart}
            onOpenCart={() => setIsCartOpen(true)}
            isSavedInCart={savedServiceIdSet.has(activeDetailMatch.service.id)}
          />
        ) : (
          <>
            <Hero
              categories={liveCategories}
              siteConfig={siteConfig}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              onTriggerSearchScroll={() => {
                setSelectedCategory('all');
                scrollToServicesCatalog();
              }}
              onOpenService={openServicePage}
              onEnquireService={handleEnquireService}
              selectedLocality={selectedLocality}
            />

            <OurServicesMarquee
              categories={liveCategories}
              onOpenService={openServicePage}
              onJumpToCatalog={scrollToServicesCatalog}
            />

            <SpotlightBanners
              categories={liveCategories}
              siteConfig={siteConfig}
              onOpenService={openServicePage}
              onFilterCategory={(catId) => {
                setSelectedCategory(catId);
                scrollToServicesCatalog();
              }}
              onEnquireService={handleEnquireService}
            />

            <CategoryNav
              categories={liveCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
              serviceCounts={serviceCounts}
            />

            <section id="services" className="py-8 sm:py-16 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10 pb-4 sm:pb-6 border-b border-[#E5DBD0]">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#EA7B1E] mb-1">
                    <span className="inline-block w-6 h-[2px] bg-[#EA7B1E]" aria-hidden="true" />
                    <span>Kolkata Service Directory</span>
                  </div>
                  <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                    {selectedCategory === 'all'
                      ? `All ${liveCategories.length} Curated Home Service Disciplines`
                      : liveCategories.find((c) => c.id === selectedCategory)?.name || 'Services'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-1">
                    {searchQuery.trim()
                      ? `Showing matching services for "${searchQuery.trim()}" — select any service for scope or instant WhatsApp enquiry`
                      : 'Select any service to read full specifications, save to cart, or enquire on WhatsApp'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#64748B] font-medium font-mono tabular-nums">
                    Showing {totalMatchedServices} of {serviceCounts.all} services
                  </span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs font-semibold text-[#EA7B1E] underline hover:text-[#0F172A] cursor-pointer"
                    >
                      Reset Search
                    </button>
                  )}
                </div>
              </div>

              {filteredCategories.length === 0 ? (
                <div className="text-center py-12 sm:py-16 px-4 bg-white rounded-2xl border border-[#DFD3C5] space-y-4 max-w-lg mx-auto">
                  <div className="w-12 h-12 rounded-xl bg-[#F6EFE6] flex items-center justify-center mx-auto text-[#EA7B1E]">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]">
                    No services found matching "{searchQuery}"
                  </h3>
                  <p className="text-xs text-[#64748B] max-w-xs mx-auto">
                    Need a custom home service in Kolkata not listed here? Enquire directly and our concierge team will arrange it.
                  </p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                      }}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#FBF7F1] hover:bg-[#F3ECE2] border border-[#D8CEC2] rounded-lg transition-colors cursor-pointer"
                    >
                      View All Services
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleEnquireService({
                          serviceTitle: searchQuery.trim() || 'Custom Home Service Request',
                          categoryName: 'Custom Request',
                        })
                      }
                      className="min-h-[40px] px-5 py-2 text-xs font-semibold text-white bg-[#EA7B1E] hover:bg-[#D4660F] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-white" />
                      <span>Ask on WhatsApp</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-10 sm:space-y-16">
                  {filteredCategories.map((cat, catIdx) => (
                    <div key={cat.id} className="space-y-4 sm:space-y-6">
                      {/* Architectural Split Editorial Category Header */}
                      <div className="bg-white rounded-2xl border border-[#DFD3C5] overflow-hidden">
                        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                          <div className="lg:col-span-7 p-4 sm:p-8 lg:p-10 flex flex-col justify-between gap-4 order-2 lg:order-1">
                            <div className="space-y-2 sm:space-y-3">
                              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                                <span className="text-[#EA7B1E] font-mono tabular-nums">
                                  {String(catIdx + 1).padStart(2, '0')}.
                                </span>
                                <span className="text-[#0D949E]">{cat.name}</span>
                                <span aria-hidden="true" className="text-[#CBD5E1]">
                                  ·
                                </span>
                                <span className="text-[#64748B] font-medium tabular-nums">
                                  {cat.services.length}{' '}
                                  {cat.services.length === 1 ? 'Service' : 'Services'}
                                </span>
                              </div>

                              <h3 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight text-balance">
                                {cat.tagline}
                              </h3>

                              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-2 sm:line-clamp-none max-w-2xl">
                                {cat.description}
                              </p>
                            </div>

                            <div className="pt-1 flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleEnquireService({
                                    serviceTitle: `${cat.name} Consultation`,
                                    categoryName: cat.name,
                                  })
                                }
                                className="min-h-[42px] inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold bg-[#EA7B1E] text-white hover:bg-[#D4660F] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-white" />
                                <span>Enquire {cat.name}</span>
                              </button>
                            </div>
                          </div>

                          <div className="lg:col-span-5 relative h-44 sm:h-56 lg:h-auto lg:min-h-[240px] bg-[#FAF6F0] border-b lg:border-b-0 lg:border-l border-[#E5DBD0] order-1 lg:order-2">
                            <SafeImage
                              src={cat.heroImage}
                              alt={`${cat.name} in Kolkata`}
                              fallbackLabel={cat.name}
                              className="w-full h-full object-cover object-center"
                              loading="lazy"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Responsive Architectural Bento Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-6">
                        {cat.services.map((service, srvIdx) => {
                          const layout = getCardBentoLayout(srvIdx, cat.services.length);
                          return (
                            <ServiceCard
                              key={service.id}
                              service={service}
                              categoryName={cat.name}
                              featured={layout.featured}
                              className={layout.className}
                              onOpenPage={openServicePage}
                              onEnquireService={handleEnquireService}
                              onSaveToCart={handleQuickSaveCard}
                              isInCart={savedServiceIdSet.has(service.id)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <CustomLuxuryConfigurator siteConfig={siteConfig} />
            <WhyGharPe />
            <Reviews />
          </>
        )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        categories={liveCategories}
        items={cartItems}
        loading={cartLoading}
        savedContact={savedContact}
        onEditContact={handleEditContact}
        onEnquireService={handleEnquireService}
        onUpdateQty={(itemId, newQty) => updateCartItemQty(deviceId, itemId, newQty)}
        onRemoveItem={(itemId) => removeCartItem(deviceId, itemId)}
        onClearCart={() => clearCart(deviceId, cartItems)}
        onOpenServiceById={openServiceById}
      />

      <EnquiryContactFlow
        stage={enquiryStage}
        target={enquiryTarget}
        initialContact={savedContact}
        onProceedToForm={() => setEnquiryStage('form')}
        onClose={() => {
          setEnquiryStage('closed');
          setEnquiryTarget(null);
        }}
        onSubmitContact={handleSubmitContact}
      />

      {toast && (
        <div className="fixed bottom-16 right-4 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-lg border border-slate-700 flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#0D949E] shrink-0" />
          <span>{toast.message}</span>
          {toast.actionHref ? (
            <a
              href={toast.actionHref}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 inline-flex items-center gap-1 text-[#EA7B1E] hover:text-amber-400 underline"
            >
              <span>{toast.actionLabel || 'Open'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : toast.actionLabel && toast.onAction ? (
            <button
              type="button"
              onClick={toast.onAction}
              className="ml-2 text-[#EA7B1E] hover:text-amber-400 underline cursor-pointer"
            >
              {toast.actionLabel}
            </button>
          ) : null}
        </div>
      )}

      {!isAdminView && <WhatsAppFloatingButton hideOnMobile={Boolean(activeDetailMatch)} />}
      <Footer onNavigateHome={navigateHome} />
    </div>
  );
}
