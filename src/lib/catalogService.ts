import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  limit,
  serverTimestamp,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  SERVICE_CATEGORIES,
  HERO_IMAGE,
  ESTATE_TURNKEY_IMAGE,
  WEBSITE_BANNER_IMAGE,
} from '../data/servicesData';
import {
  ServiceCategory,
  ServiceItem,
  SiteConfigData,
} from '../types';

function cleanStr(val: string, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

export function slugifyId(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_\-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned.length >= 2 ? cleaned : `item-${Date.now().toString(36)}`;
}

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  catalogSeeded: false,
  brandTagline: 'Har Zaroorat, Ab GharPe.',
  heroSubtitle:
    'Verified horticulturists, licensed electricians, white-glove movers, authentic homestyle chefs, and trained house help—crafted exclusively for Kolkata residences.',
  heroSlides: [
    {
      src: WEBSITE_BANNER_IMAGE,
      caption: 'Har Zaroorat, Ab GharPe. · Luxury Home Care Across Kolkata',
      tag: 'GHAR PE Kolkata',
    },
    {
      src: HERO_IMAGE,
      caption: 'Bespoke Residential Upkeep · Ballygunge & Alipore',
      tag: 'Kolkata Living',
    },
    {
      src: SERVICE_CATEGORIES[0].heroImage,
      caption: 'Terrace & Balcony Horticulture · Salt Lake & New Town',
      tag: 'Gardening',
    },
    {
      src: SERVICE_CATEGORIES[1].heroImage,
      caption: 'Certified Wiring, MCB & Smart Security · Greater Kolkata',
      tag: 'Electrician',
    },
    {
      src: SERVICE_CATEGORIES[4].heroImage,
      caption: 'Spotless Housekeeping & Culinary Care · South Kolkata',
      tag: 'House Help & Food',
    },
  ],
  electricianTitle: 'Want an Electrician?',
  electricianDescription:
    'Certified residential electricians for concealed copper wiring, MCB safety upgrades, chandelier & fixture fitting, and CCTV installation across Kolkata.',
  electricianImage:
    SERVICE_CATEGORIES[1]?.services[1]?.image || SERVICE_CATEGORIES[1]?.heroImage || HERO_IMAGE,
  moversTitle: 'Want to Shift?',
  moversDescription:
    'End-to-end home relocation with 5-layer fragile wrapping, closed container transport, and systematic room-by-room unpacking across Kolkata.',
  moversImage: SERVICE_CATEGORIES[2]?.heroImage || HERO_IMAGE,
  turnkeyTitle: 'Custom Home & Turnkey Upkeep',
  turnkeyDescription:
    'Curated for Alipore villas, Ballygunge residences, and New Town penthouses. Share your residential requirements and schedule an executive site walkthrough directly on WhatsApp.',
  turnkeyImage: ESTATE_TURNKEY_IMAGE,
};

export interface FirestoreCategoryRecord {
  id: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  sortOrder: number;
}

export interface FirestoreServiceRecord {
  id: string;
  categoryId: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  priceSuffix: string;
  duration: string;
  rating: number;
  reviewsCount: number;
  badge: string;
  included: string[];
  excluded: string[];
  sortOrder: number;
}

export interface ServerStoredSiteConfig {
  catalogSeeded: boolean;
  brandTagline: string;
  heroSubtitle: string;
  heroSlideImages: string[];
  heroSlideCaptions: string[];
  heroSlideTags: string[];
  electricianTitle: string;
  electricianDescription: string;
  electricianImage: string;
  moversTitle: string;
  moversDescription: string;
  moversImage: string;
  turnkeyTitle: string;
  turnkeyDescription: string;
  turnkeyImage: string;
}

export interface ServerCmsState {
  categories: FirestoreCategoryRecord[];
  services: FirestoreServiceRecord[];
  deletedCategoryIds: string[];
  deletedServiceIds: string[];
  siteConfig: ServerStoredSiteConfig | null;
  updatedAt: number;
}

export const EMPTY_SERVER_CMS_STATE: ServerCmsState = {
  categories: [],
  services: [],
  deletedCategoryIds: [],
  deletedServiceIds: [],
  siteConfig: null,
  updatedAt: 0,
};

export function siteConfigFromStored(stored: ServerStoredSiteConfig): SiteConfigData {
  const imgs = Array.isArray(stored.heroSlideImages) ? stored.heroSlideImages : [];
  const caps = Array.isArray(stored.heroSlideCaptions) ? stored.heroSlideCaptions : [];
  const tags = Array.isArray(stored.heroSlideTags) ? stored.heroSlideTags : [];

  const slides =
    imgs.length > 0
      ? imgs.map((src, i) => ({
          src,
          caption: caps[i] || DEFAULT_SITE_CONFIG.heroSlides[i % 4].caption,
          tag: tags[i] || DEFAULT_SITE_CONFIG.heroSlides[i % 4].tag,
        }))
      : [];

  return {
    catalogSeeded: Boolean(stored.catalogSeeded),
    brandTagline: stored.brandTagline || DEFAULT_SITE_CONFIG.brandTagline,
    heroSubtitle: stored.heroSubtitle || DEFAULT_SITE_CONFIG.heroSubtitle,
    heroSlides: slides.length > 0 ? slides : DEFAULT_SITE_CONFIG.heroSlides,
    electricianTitle: stored.electricianTitle || DEFAULT_SITE_CONFIG.electricianTitle,
    electricianDescription:
      stored.electricianDescription || DEFAULT_SITE_CONFIG.electricianDescription,
    electricianImage: stored.electricianImage ?? DEFAULT_SITE_CONFIG.electricianImage,
    moversTitle: stored.moversTitle || DEFAULT_SITE_CONFIG.moversTitle,
    moversDescription: stored.moversDescription || DEFAULT_SITE_CONFIG.moversDescription,
    moversImage: stored.moversImage ?? DEFAULT_SITE_CONFIG.moversImage,
    turnkeyTitle: stored.turnkeyTitle || DEFAULT_SITE_CONFIG.turnkeyTitle,
    turnkeyDescription: stored.turnkeyDescription || DEFAULT_SITE_CONFIG.turnkeyDescription,
    turnkeyImage: stored.turnkeyImage ?? DEFAULT_SITE_CONFIG.turnkeyImage,
  };
}

export async function fetchServerCmsState(): Promise<ServerCmsState> {
  try {
    const res = await fetch('/api/cms/state', { cache: 'no-store' });
    if (!res.ok) return EMPTY_SERVER_CMS_STATE;
    const data = (await res.json()) as Partial<ServerCmsState>;
    return {
      categories: Array.isArray(data.categories) ? data.categories : [],
      services: Array.isArray(data.services) ? data.services : [],
      deletedCategoryIds: Array.isArray(data.deletedCategoryIds) ? data.deletedCategoryIds : [],
      deletedServiceIds: Array.isArray(data.deletedServiceIds) ? data.deletedServiceIds : [],
      siteConfig: data.siteConfig || null,
      updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
    };
  } catch {
    return EMPTY_SERVER_CMS_STATE;
  }
}

export function subscribePublicCategories(
  onData: (cats: FirestoreCategoryRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'categories'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items: FirestoreCategoryRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          name: String(data.name || ''),
          tagline: String(data.tagline || ''),
          description: String(data.description || ''),
          heroImage: String(data.heroImage ?? ''),
          sortOrder: Number(data.sortOrder ?? 0),
        };
      });
      items.sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribePublicServices(
  onData: (services: FirestoreServiceRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'services'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const items: FirestoreServiceRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          categoryId: String(data.categoryId || 'gardening'),
          title: String(data.title || ''),
          tagline: String(data.tagline || ''),
          description: String(data.description || ''),
          image: String(data.image ?? ''),
          priceSuffix: String(data.priceSuffix || 'session'),
          duration: String(data.duration || '1 - 2 hours'),
          rating: Number(data.rating || 4.85),
          reviewsCount: Number(data.reviewsCount || 50),
          badge: String(data.badge || ''),
          included: Array.isArray(data.included) ? data.included.map(String) : [],
          excluded: Array.isArray(data.excluded) ? data.excluded.map(String) : [],
          sortOrder: Number(data.sortOrder ?? 0),
        };
      });
      items.sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'services');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribeSiteConfig(
  onData: (cfg: SiteConfigData | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const ref = doc(db, 'siteConfig', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      const imgs: string[] = Array.isArray(data.heroSlideImages) ? data.heroSlideImages.map(String) : [];
      const caps: string[] = Array.isArray(data.heroSlideCaptions) ? data.heroSlideCaptions.map(String) : [];
      const tags: string[] = Array.isArray(data.heroSlideTags) ? data.heroSlideTags.map(String) : [];

      const slides =
        imgs.length > 0
          ? imgs.map((src, i) => ({
              src,
              caption: caps[i] || DEFAULT_SITE_CONFIG.heroSlides[i % 4].caption,
              tag: tags[i] || DEFAULT_SITE_CONFIG.heroSlides[i % 4].tag,
            }))
          : DEFAULT_SITE_CONFIG.heroSlides;

      onData({
        catalogSeeded: Boolean(data.catalogSeeded),
        brandTagline: String(data.brandTagline || DEFAULT_SITE_CONFIG.brandTagline),
        heroSubtitle: String(data.heroSubtitle || DEFAULT_SITE_CONFIG.heroSubtitle),
        heroSlides: slides,
        electricianTitle: String(data.electricianTitle || DEFAULT_SITE_CONFIG.electricianTitle),
        electricianDescription: String(
          data.electricianDescription || DEFAULT_SITE_CONFIG.electricianDescription
        ),
        electricianImage: String(data.electricianImage ?? DEFAULT_SITE_CONFIG.electricianImage),
        moversTitle: String(data.moversTitle || DEFAULT_SITE_CONFIG.moversTitle),
        moversDescription: String(
          data.moversDescription || DEFAULT_SITE_CONFIG.moversDescription
        ),
        moversImage: String(data.moversImage ?? DEFAULT_SITE_CONFIG.moversImage),
        turnkeyTitle: String(data.turnkeyTitle || DEFAULT_SITE_CONFIG.turnkeyTitle),
        turnkeyDescription: String(
          data.turnkeyDescription || DEFAULT_SITE_CONFIG.turnkeyDescription
        ),
        turnkeyImage: String(data.turnkeyImage ?? DEFAULT_SITE_CONFIG.turnkeyImage),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'siteConfig/main');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

// Merge Firestore catalog, server CMS overrides, and starter defaults cleanly
export function mergeLiveCatalog(
  fsCategories: FirestoreCategoryRecord[],
  fsServices: FirestoreServiceRecord[],
  catalogSeeded: boolean,
  serverCms: ServerCmsState = EMPTY_SERVER_CMS_STATE
): ServiceCategory[] {
  const defaultServiceLookup = new Map<string, ServiceItem>();
  SERVICE_CATEGORIES.forEach((c) => {
    c.services.forEach((s) => defaultServiceLookup.set(s.id, s));
  });

  const deletedCats = new Set(serverCms.deletedCategoryIds);
  const deletedSrvs = new Set(serverCms.deletedServiceIds);

  const catMap = new Map<string, ServiceCategory>();

  if (catalogSeeded) {
    fsCategories.forEach((c) => {
      if (deletedCats.has(c.id)) return;
      catMap.set(c.id, {
        id: c.id,
        name: c.name,
        tagline: c.tagline,
        description: c.description,
        heroImage: c.heroImage,
        sortOrder: c.sortOrder,
        services: [],
      });
    });

    fsServices.forEach((s) => {
      if (deletedSrvs.has(s.id) || deletedCats.has(s.categoryId)) return;
      const targetCat = catMap.get(s.categoryId);
      if (!targetCat) return;
      const def = defaultServiceLookup.get(s.id);
      targetCat.services.push({
        id: s.id,
        categoryId: s.categoryId,
        title: s.title,
        tagline: s.tagline,
        description: s.description,
        image: s.image,
        basePrice: 0,
        priceSuffix: s.priceSuffix,
        duration: s.duration,
        rating: s.rating,
        reviewsCount: s.reviewsCount,
        badge: s.badge || undefined,
        included: s.included,
        excluded: s.excluded.length > 0 ? s.excluded : undefined,
        sortOrder: s.sortOrder,
        optionGroups: def?.optionGroups,
        processSteps: def?.processSteps,
        faqs: def?.faqs,
      });
    });
  } else {
    SERVICE_CATEGORIES.forEach((c, idx) => {
      if (deletedCats.has(c.id)) return;
      catMap.set(c.id, {
        ...c,
        sortOrder: idx,
        services: c.services
          .filter((s) => !deletedSrvs.has(s.id))
          .map((s, sIdx) => ({ ...s, sortOrder: sIdx })),
      });
    });

    fsCategories.forEach((fc) => {
      if (deletedCats.has(fc.id)) return;
      const existing = catMap.get(fc.id);
      catMap.set(fc.id, {
        id: fc.id,
        name: fc.name,
        tagline: fc.tagline,
        description: fc.description,
        heroImage: fc.heroImage,
        sortOrder: fc.sortOrder,
        services: existing ? existing.services : [],
      });
    });

    fsServices.forEach((fs) => {
      if (deletedSrvs.has(fs.id) || deletedCats.has(fs.categoryId)) return;
      const targetCat = catMap.get(fs.categoryId);
      if (!targetCat) return;
      const def = defaultServiceLookup.get(fs.id);
      const mergedItem: ServiceItem = {
        id: fs.id,
        categoryId: fs.categoryId,
        title: fs.title,
        tagline: fs.tagline,
        description: fs.description,
        image: fs.image,
        basePrice: 0,
        priceSuffix: fs.priceSuffix,
        duration: fs.duration,
        rating: fs.rating,
        reviewsCount: fs.reviewsCount,
        badge: fs.badge || undefined,
        included: fs.included,
        excluded: fs.excluded.length > 0 ? fs.excluded : undefined,
        sortOrder: fs.sortOrder,
        optionGroups: def?.optionGroups,
        processSteps: def?.processSteps,
        faqs: def?.faqs,
      };
      const idx = targetCat.services.findIndex((s) => s.id === fs.id);
      if (idx >= 0) {
        targetCat.services[idx] = mergedItem;
      } else {
        targetCat.services.push(mergedItem);
      }
    });
  }

  // Apply Server CMS Overrides on top so Password-Only Admin edits reflect immediately across all devices
  serverCms.categories.forEach((sc) => {
    if (deletedCats.has(sc.id)) return;
    const existing = catMap.get(sc.id);
    catMap.set(sc.id, {
      id: sc.id,
      name: sc.name,
      tagline: sc.tagline,
      description: sc.description,
      heroImage: sc.heroImage,
      sortOrder: sc.sortOrder,
      services: existing ? existing.services : [],
    });
  });

  serverCms.services.forEach((ss) => {
    if (deletedSrvs.has(ss.id) || deletedCats.has(ss.categoryId)) return;
    const targetCat = catMap.get(ss.categoryId);
    if (!targetCat) return;
    const def = defaultServiceLookup.get(ss.id);
    const mergedItem: ServiceItem = {
      id: ss.id,
      categoryId: ss.categoryId,
      title: ss.title,
      tagline: ss.tagline,
      description: ss.description,
      image: ss.image,
      basePrice: 0,
      priceSuffix: ss.priceSuffix,
      duration: ss.duration,
      rating: ss.rating,
      reviewsCount: ss.reviewsCount,
      badge: ss.badge || undefined,
      included: ss.included,
      excluded: ss.excluded.length > 0 ? ss.excluded : undefined,
      sortOrder: ss.sortOrder,
      optionGroups: def?.optionGroups,
      processSteps: def?.processSteps,
      faqs: def?.faqs,
    };

    // Also remove from any old category if service moved category
    catMap.forEach((cat, catKey) => {
      if (catKey !== ss.categoryId) {
        cat.services = cat.services.filter((s) => s.id !== ss.id);
      }
    });

    const idx = targetCat.services.findIndex((s) => s.id === ss.id);
    if (idx >= 0) {
      targetCat.services[idx] = mergedItem;
    } else {
      targetCat.services.push(mergedItem);
    }
  });

  return Array.from(catMap.values())
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((c) => ({
      ...c,
      services: [...c.services].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    }));
}

// Server Media Upload & Delete Helpers (Protected by Admin Bearer Token)
export async function uploadImageViaServer(dataUrl: string, adminToken: string): Promise<string> {
  const res = await fetch('/api/cms/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ dataUrl }),
  });
  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Failed to upload photo.');
  }
  return data.url;
}

export async function deleteUploadedImageViaServer(url: string, adminToken: string): Promise<void> {
  if (!url.startsWith('/cms-uploads/')) return;
  const filename = url.replace('/cms-uploads/', '').trim();
  if (!filename) return;
  await fetch(`/api/cms/upload-image/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  });
}

// Dual-Save (Immediate Server CMS + Optional Firestore Cloud Sync)
export async function saveCategoryToCms(
  cat: {
    id: string;
    name: string;
    tagline: string;
    description: string;
    heroImage: string;
    sortOrder: number;
  },
  adminToken: string,
  syncFirestore: boolean
): Promise<void> {
  const res = await fetch(`/api/cms/category/${encodeURIComponent(cat.id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(cat),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to save category.');
  }
  if (syncFirestore) {
    await saveCategoryToFirestore(cat);
  }
}

export async function deleteCategoryFromCms(
  categoryId: string,
  adminToken: string,
  syncFirestore: boolean
): Promise<void> {
  const res = await fetch(`/api/cms/category/${encodeURIComponent(categoryId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to delete category.');
  }
  if (syncFirestore) {
    await deleteCategoryFromFirestore(categoryId);
  }
}

export async function saveServiceToCms(
  srv: {
    id: string;
    categoryId: string;
    title: string;
    tagline: string;
    description: string;
    image: string;
    priceSuffix: string;
    duration: string;
    rating: number;
    reviewsCount: number;
    badge: string;
    included: string[];
    excluded: string[];
    sortOrder: number;
  },
  adminToken: string,
  syncFirestore: boolean
): Promise<void> {
  const res = await fetch(`/api/cms/service/${encodeURIComponent(srv.id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(srv),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to save service.');
  }
  if (syncFirestore) {
    await saveServiceToFirestore(srv);
  }
}

export async function deleteServiceFromCms(
  serviceId: string,
  adminToken: string,
  syncFirestore: boolean
): Promise<void> {
  const res = await fetch(`/api/cms/service/${encodeURIComponent(serviceId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to delete service.');
  }
  if (syncFirestore) {
    await deleteServiceFromFirestore(serviceId);
  }
}

export async function saveSiteConfigToCms(
  cfg: SiteConfigData,
  adminToken: string,
  syncFirestore: boolean
): Promise<void> {
  const slides = cfg.heroSlides.slice(0, 6);
  const payload = {
    catalogSeeded: Boolean(cfg.catalogSeeded),
    brandTagline: cleanStr(cfg.brandTagline, 120) || DEFAULT_SITE_CONFIG.brandTagline,
    heroSubtitle: cleanStr(cfg.heroSubtitle, 400) || DEFAULT_SITE_CONFIG.heroSubtitle,
    heroSlideImages: slides.map((s) => cleanStr(s.src, 300000)),
    heroSlideCaptions: slides.map((s) => cleanStr(s.caption, 160) || 'Kolkata Care'),
    heroSlideTags: slides.map((s) => cleanStr(s.tag, 60) || 'Kolkata'),
    electricianTitle: cleanStr(cfg.electricianTitle, 100) || DEFAULT_SITE_CONFIG.electricianTitle,
    electricianDescription:
      cleanStr(cfg.electricianDescription, 400) || DEFAULT_SITE_CONFIG.electricianDescription,
    electricianImage: cleanStr(cfg.electricianImage, 300000),
    moversTitle: cleanStr(cfg.moversTitle, 100) || DEFAULT_SITE_CONFIG.moversTitle,
    moversDescription:
      cleanStr(cfg.moversDescription, 400) || DEFAULT_SITE_CONFIG.moversDescription,
    moversImage: cleanStr(cfg.moversImage, 300000),
    turnkeyTitle: cleanStr(cfg.turnkeyTitle, 100) || DEFAULT_SITE_CONFIG.turnkeyTitle,
    turnkeyDescription:
      cleanStr(cfg.turnkeyDescription, 500) || DEFAULT_SITE_CONFIG.turnkeyDescription,
    turnkeyImage: cleanStr(cfg.turnkeyImage, 300000),
  };

  const res = await fetch('/api/cms/site-config', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to save site settings.');
  }
  if (syncFirestore) {
    await saveSiteConfigToFirestore(cfg);
  }
}

// Direct Firestore Write Helpers
export async function seedCatalogToFirestore(
  categories: ServiceCategory[],
  currentSiteConfig: SiteConfigData
): Promise<void> {
  try {
    const batch = writeBatch(db);

    categories.forEach((cat, catIdx) => {
      const catRef = doc(db, 'categories', cat.id);
      batch.set(catRef, {
        id: cat.id,
        name: cleanStr(cat.name, 80) || 'Category',
        tagline: cleanStr(cat.tagline, 160) || cat.name,
        description: cleanStr(cat.description, 600) || cat.name,
        heroImage: cleanStr(cat.heroImage, 300000),
        sortOrder: cat.sortOrder ?? catIdx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      cat.services.forEach((srv, srvIdx) => {
        const srvRef = doc(db, 'services', srv.id);
        const inc = (srv.included || []).slice(0, 12).map((s) => cleanStr(s, 200)).filter(Boolean);
        const exc = (srv.excluded || []).slice(0, 12).map((s) => cleanStr(s, 200)).filter(Boolean);
        batch.set(srvRef, {
          id: srv.id,
          categoryId: cat.id,
          title: cleanStr(srv.title, 120) || 'Service',
          tagline: cleanStr(srv.tagline, 180) || srv.title,
          description: cleanStr(srv.description, 1000) || srv.title,
          image: cleanStr(srv.image, 300000),
          priceSuffix: cleanStr(srv.priceSuffix || 'session', 80),
          duration: cleanStr(srv.duration || '1 - 2 hours', 80),
          rating: Math.min(5, Math.max(1, Number(srv.rating) || 4.85)),
          reviewsCount: Math.min(1000000, Math.max(0, Math.round(Number(srv.reviewsCount) || 50))),
          badge: cleanStr(srv.badge || '', 60),
          included: inc,
          excluded: exc,
          sortOrder: srv.sortOrder ?? srvIdx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    });

    const configRef = doc(db, 'siteConfig', 'main');
    batch.set(configRef, {
      catalogSeeded: true,
      brandTagline: cleanStr(currentSiteConfig.brandTagline, 120) || DEFAULT_SITE_CONFIG.brandTagline,
      heroSubtitle: cleanStr(currentSiteConfig.heroSubtitle, 400) || DEFAULT_SITE_CONFIG.heroSubtitle,
      heroSlideImages: currentSiteConfig.heroSlides.slice(0, 6).map((s) => cleanStr(s.src, 300000)),
      heroSlideCaptions: currentSiteConfig.heroSlides.slice(0, 6).map((s) => cleanStr(s.caption, 160)),
      heroSlideTags: currentSiteConfig.heroSlides.slice(0, 6).map((s) => cleanStr(s.tag, 60)),
      electricianTitle: cleanStr(currentSiteConfig.electricianTitle, 100),
      electricianDescription: cleanStr(currentSiteConfig.electricianDescription, 400),
      electricianImage: cleanStr(currentSiteConfig.electricianImage, 300000),
      moversTitle: cleanStr(currentSiteConfig.moversTitle, 100),
      moversDescription: cleanStr(currentSiteConfig.moversDescription, 400),
      moversImage: cleanStr(currentSiteConfig.moversImage, 300000),
      turnkeyTitle: cleanStr(currentSiteConfig.turnkeyTitle, 100),
      turnkeyDescription: cleanStr(currentSiteConfig.turnkeyDescription, 500),
      turnkeyImage: cleanStr(currentSiteConfig.turnkeyImage, 300000),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog/seed');
  }
}

export async function saveCategoryToFirestore(cat: {
  id: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  sortOrder: number;
}): Promise<void> {
  const path = `categories/${cat.id}`;
  const ref = doc(db, 'categories', cat.id);
  try {
    const existingSnap = await getDoc(ref);
    const payloadFields = {
      name: cleanStr(cat.name, 80) || 'New Category',
      tagline: cleanStr(cat.tagline, 160) || cleanStr(cat.name, 80),
      description: cleanStr(cat.description, 600) || cleanStr(cat.name, 80),
      heroImage: cleanStr(cat.heroImage, 300000),
      sortOrder: Math.min(1000, Math.max(0, Math.round(cat.sortOrder))),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, payloadFields);
    } else {
      await setDoc(ref, {
        id: cat.id,
        ...payloadFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryFromFirestore(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveServiceToFirestore(srv: {
  id: string;
  categoryId: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  priceSuffix: string;
  duration: string;
  rating: number;
  reviewsCount: number;
  badge: string;
  included: string[];
  excluded: string[];
  sortOrder: number;
}): Promise<void> {
  const path = `services/${srv.id}`;
  const ref = doc(db, 'services', srv.id);
  try {
    const existingSnap = await getDoc(ref);
    const safeIncluded = (srv.included || [])
      .slice(0, 12)
      .map((s) => cleanStr(s, 200))
      .filter(Boolean);
    const safeExcluded = (srv.excluded || [])
      .slice(0, 12)
      .map((s) => cleanStr(s, 200))
      .filter(Boolean);

    const payloadFields = {
      categoryId: cleanStr(srv.categoryId, 64),
      title: cleanStr(srv.title, 120) || 'New Service',
      tagline: cleanStr(srv.tagline, 180) || cleanStr(srv.title, 120),
      description: cleanStr(srv.description, 1000) || cleanStr(srv.title, 120),
      image: cleanStr(srv.image, 300000),
      priceSuffix: cleanStr(srv.priceSuffix || 'session', 80),
      duration: cleanStr(srv.duration || '1 - 2 hours', 80),
      rating: Math.min(5, Math.max(1, Number(srv.rating) || 4.85)),
      reviewsCount: Math.min(1000000, Math.max(0, Math.round(Number(srv.reviewsCount) || 50))),
      badge: cleanStr(srv.badge || '', 60),
      included: safeIncluded,
      excluded: safeExcluded,
      sortOrder: Math.min(1000, Math.max(0, Math.round(srv.sortOrder))),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, payloadFields);
    } else {
      await setDoc(ref, {
        id: srv.id,
        ...payloadFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceFromFirestore(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteConfigToFirestore(cfg: SiteConfigData): Promise<void> {
  const path = 'siteConfig/main';
  const ref = doc(db, 'siteConfig', 'main');
  try {
    const existingSnap = await getDoc(ref);
    const slides = cfg.heroSlides.slice(0, 6);
    const payload = {
      catalogSeeded: Boolean(cfg.catalogSeeded),
      brandTagline: cleanStr(cfg.brandTagline, 120) || DEFAULT_SITE_CONFIG.brandTagline,
      heroSubtitle: cleanStr(cfg.heroSubtitle, 400) || DEFAULT_SITE_CONFIG.heroSubtitle,
      heroSlideImages: slides.map((s) => cleanStr(s.src, 300000)),
      heroSlideCaptions: slides.map((s) => cleanStr(s.caption, 160) || 'Kolkata Care'),
      heroSlideTags: slides.map((s) => cleanStr(s.tag, 60) || 'Kolkata'),
      electricianTitle: cleanStr(cfg.electricianTitle, 100) || DEFAULT_SITE_CONFIG.electricianTitle,
      electricianDescription:
        cleanStr(cfg.electricianDescription, 400) || DEFAULT_SITE_CONFIG.electricianDescription,
      electricianImage: cleanStr(cfg.electricianImage, 300000),
      moversTitle: cleanStr(cfg.moversTitle, 100) || DEFAULT_SITE_CONFIG.moversTitle,
      moversDescription:
        cleanStr(cfg.moversDescription, 400) || DEFAULT_SITE_CONFIG.moversDescription,
      moversImage: cleanStr(cfg.moversImage, 300000),
      turnkeyTitle: cleanStr(cfg.turnkeyTitle, 100) || DEFAULT_SITE_CONFIG.turnkeyTitle,
      turnkeyDescription:
        cleanStr(cfg.turnkeyDescription, 500) || DEFAULT_SITE_CONFIG.turnkeyDescription,
      turnkeyImage: cleanStr(cfg.turnkeyImage, 300000),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
