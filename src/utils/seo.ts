import { ServiceCategory, ServiceItem, SiteConfigData } from '../types';

function setMetaTag(attrName: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setDynamicJsonLd(payload: Record<string, unknown> | null): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('gharpe-dynamic-schema');
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = 'gharpe-dynamic-schema';
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(payload);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function applyDynamicSeo(params: {
  isAdminView: boolean;
  activeService: { service: ServiceItem; category: ServiceCategory } | null;
  categories: ServiceCategory[];
  siteConfig: SiteConfigData;
}): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const origin = window.location.origin;
  const pathname = window.location.pathname;
  const cleanCanonical = `${origin}${pathname === '/admin' ? '/admin' : '/'}`;

  if (params.isAdminView) {
    document.title = 'GHAR PE Admin';
    setMetaTag('name', 'robots', 'noindex, nofollow');
    setCanonicalLink(cleanCanonical);
    setDynamicJsonLd(null);
    return;
  }

  setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1');

  if (params.activeService) {
    const { service, category } = params.activeService;
    const title = `${service.title} in Kolkata | GHAR PE`;
    const description = `${service.tagline} Book verified ${category.name.toLowerCase()} specialists in Kolkata via GHAR PE. Duration: ${service.duration}.`;
    const serviceUrl = `${origin}/#/service/${service.id}`;

    document.title = title;
    setMetaTag('name', 'description', description.slice(0, 160));
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description.slice(0, 160));
    setMetaTag('property', 'og:url', serviceUrl);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description.slice(0, 160));
    if (service.image && !service.image.startsWith('data:')) {
      const absImage = service.image.startsWith('http') ? service.image : `${origin}${service.image}`;
      setMetaTag('property', 'og:image', absImage);
      setMetaTag('name', 'twitter:image', absImage);
    }
    setCanonicalLink(serviceUrl);

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Service',
        name: service.title,
        serviceType: category.name,
        description: service.description,
        provider: {
          '@type': 'LocalBusiness',
          name: 'GHAR PE Kolkata',
          telephone: '+91-82509-38517',
        },
        areaServed: {
          '@type': 'City',
          name: 'Kolkata',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: service.rating.toFixed(2),
          reviewCount: String(Math.max(1, service.reviewsCount)),
          bestRating: '5',
          worstRating: '1',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'GHAR PE Kolkata', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: category.name, item: `${origin}/#services` },
          { '@type': 'ListItem', position: 3, name: service.title, item: serviceUrl },
        ],
      },
    ];

    if (service.faqs && service.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: service.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    setDynamicJsonLd({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
    return;
  }

  // Home Storefront SEO
  const homeTitle = 'GHAR PE Kolkata — Trusted Home Services';
  const homeDescription = `${params.siteConfig.brandTagline} Book verified electricians, gardeners, packers & movers, homestyle food, and house help in Kolkata via WhatsApp.`;

  document.title = homeTitle;
  setMetaTag('name', 'description', homeDescription.slice(0, 160));
  setMetaTag('property', 'og:title', homeTitle);
  setMetaTag('property', 'og:description', homeDescription.slice(0, 160));
  setMetaTag('property', 'og:url', `${origin}/`);
  setMetaTag('property', 'og:image', `${origin}/banner.jpg`);
  setMetaTag('name', 'twitter:title', homeTitle);
  setMetaTag('name', 'twitter:description', homeDescription.slice(0, 160));
  setMetaTag('name', 'twitter:image', `${origin}/banner.jpg`);
  setCanonicalLink(`${origin}/`);

  setDynamicJsonLd({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'GHAR PE Kolkata Home Service Categories',
    itemListElement: params.categories.map((cat, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: cat.name,
      description: cat.tagline,
    })),
  });
}
