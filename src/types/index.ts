export type CategoryId = string;

export interface ServiceOptionGroup {
  name: string;
  options: {
    label: string;
    priceDelta: number;
  }[];
}

export interface ServiceProcessStep {
  title: string;
  detail: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  categoryId: CategoryId;
  title: string;
  tagline: string;
  description: string;
  image: string;
  basePrice: number;
  priceSuffix: string;
  duration: string;
  rating: number;
  reviewsCount: number;
  included: string[];
  excluded?: string[];
  badge?: string;
  sortOrder?: number;
  optionGroups?: ServiceOptionGroup[];
  processSteps?: ServiceProcessStep[];
  faqs?: ServiceFaq[];
}

export interface ServiceCategory {
  id: CategoryId;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  sortOrder?: number;
  services: ServiceItem[];
}

export interface HeroSlide {
  src: string;
  caption: string;
  tag: string;
}

export interface SiteConfigData {
  catalogSeeded: boolean;
  brandTagline: string;
  heroSubtitle: string;
  heroSlides: HeroSlide[];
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

export interface CartItem {
  id: string;
  serviceId: string;
  serviceTitle: string;
  categoryId: CategoryId;
  categoryName: string;
  basePrice: number;
  calculatedPrice: number;
  priceSuffix: string;
  quantity: number;
  selectedOptions: string[];
  locality: string;
  preferredSlot: string;
  notes: string;
}

export interface CustomerContactInfo {
  name: string;
  address: string;
  pincode: string;
  nearbyLocation: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
}

export interface ServiceEnquiryTarget {
  serviceTitle: string;
  categoryName: string;
  extraNotes?: string;
  cartItems?: CartItem[];
}
