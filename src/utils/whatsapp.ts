import { CartItem, CustomerContactInfo } from '../types';

export const WHATSAPP_PHONE_NUMBER = '918250938517';
export const WHATSAPP_DISPLAY_PHONE = '+91 82509 38517';

export function createWhatsAppLink(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encoded}`;
}

export function launchWhatsAppUrl(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function buildServiceInquiryMessage(params: {
  serviceTitle: string;
  categoryName: string;
  contact?: CustomerContactInfo | null;
  cityOrArea?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  selectedOptions?: Record<string, string>;
  notes?: string;
}): string {
  const lines: string[] = [
    `*GHAR PE Kolkata — Service Enquiry*`,
    `----------------------------------------`,
    `*Service:* ${params.serviceTitle}`,
    `*Category:* ${params.categoryName}`,
    `*City:* Kolkata`,
  ];

  if (params.selectedOptions && Object.keys(params.selectedOptions).length > 0) {
    lines.push(`\n*Selected Preferences:*`);
    for (const [key, val] of Object.entries(params.selectedOptions)) {
      lines.push(`• ${key}: ${val}`);
    }
  }

  if (params.contact) {
    lines.push(`\n*Customer Contact Information:*`);
    lines.push(`• Name: ${params.contact.name}`);
    lines.push(`• Address: ${params.contact.address}`);
    lines.push(`• Pincode: ${params.contact.pincode}`);
    lines.push(`• Nearby Location: ${params.contact.nearbyLocation}`);
    lines.push(`• Phone Number: ${params.contact.phone}`);
    if (params.contact.whatsappNumber?.trim()) {
      lines.push(`• WhatsApp Number: ${params.contact.whatsappNumber.trim()}`);
    }
    if (params.contact.email?.trim()) {
      lines.push(`• Email ID: ${params.contact.email.trim()}`);
    }
  } else if (params.cityOrArea || params.preferredDate || params.preferredTimeSlot) {
    lines.push(`\n*Service Location:*`);
    if (params.cityOrArea) lines.push(`• Locality: ${params.cityOrArea}`);
    if (params.preferredDate) lines.push(`• Preferred Date: ${params.preferredDate}`);
    if (params.preferredTimeSlot) lines.push(`• Time Slot: ${params.preferredTimeSlot}`);
  }

  if (params.notes && params.notes.trim()) {
    lines.push(`\n*Notes:* ${params.notes.trim()}`);
  }

  lines.push(`\n----------------------------------------`);
  lines.push(
    `Hello GHAR PE Kolkata Team, please share availability and confirm this service enquiry. Thank you!`
  );

  return lines.join('\n');
}

export function buildCartWhatsAppMessage(params: {
  items: CartItem[];
  contact?: CustomerContactInfo | null;
  clientName?: string;
  clientPhone?: string;
  locality?: string;
}): string {
  const lines: string[] = [
    `*GHAR PE Kolkata — Saved Cart Enquiry*`,
    `----------------------------------------`,
    `*City:* Kolkata`,
  ];

  if (params.contact) {
    lines.push(`*Name:* ${params.contact.name}`);
    lines.push(`*Address:* ${params.contact.address}`);
    lines.push(`*Pincode:* ${params.contact.pincode}`);
    lines.push(`*Nearby Location:* ${params.contact.nearbyLocation}`);
    lines.push(`*Phone Number:* ${params.contact.phone}`);
    if (params.contact.whatsappNumber?.trim()) {
      lines.push(`*WhatsApp Number:* ${params.contact.whatsappNumber.trim()}`);
    }
    if (params.contact.email?.trim()) {
      lines.push(`*Email ID:* ${params.contact.email.trim()}`);
    }
  } else {
    if (params.clientName) lines.push(`*Name:* ${params.clientName}`);
    if (params.clientPhone) lines.push(`*Phone:* ${params.clientPhone}`);
    if (params.locality) lines.push(`*Locality:* ${params.locality}`);
  }

  lines.push(`\n*Saved Services (${params.items.length}):*`);

  params.items.forEach((item, index) => {
    lines.push(
      `${index + 1}. *${item.serviceTitle}* (${item.categoryName}) — Qty: ${item.quantity}`
    );
    if (item.selectedOptions.length > 0) {
      lines.push(`   Preferences: ${item.selectedOptions.join(', ')}`);
    }
    if (item.notes) {
      lines.push(`   Note: ${item.notes}`);
    }
  });

  lines.push(`\n----------------------------------------`);
  lines.push(
    `Hello GHAR PE Kolkata Concierge, I would like to enquire and confirm availability for these saved services from my cart.`
  );

  return lines.join('\n');
}

export function buildLuxuryCustomProjectMessage(params: {
  clientName: string;
  clientPhone: string;
  propertyType: string;
  cityArea: string;
  targetTimeline: string;
  customRequirements?: string;
}): string {
  const lines: string[] = [
    `*GHAR PE Kolkata — CUSTOM TURNKEY PROJECT ENQUIRY*`,
    `--------------------------------------------------`,
    `*Client:* ${params.clientName || 'Valued Client'}`,
    `*Phone:* ${params.clientPhone || 'Shared via chat'}`,
    `*Property Type:* ${params.propertyType}`,
    `*Kolkata Area:* ${params.cityArea || 'Kolkata'}`,
    `*Target Timeline:* ${params.targetTimeline || 'Immediate'}`,
  ];

  if (params.customRequirements) {
    lines.push(`\n*Project Brief & Requirements:*\n${params.customRequirements}`);
  }

  lines.push(`\n--------------------------------------------------`);
  lines.push(
    `Hello GHAR PE Kolkata Executive Concierge, I would like to schedule an in-person site visit and receive a tailored turnkey proposal.`
  );

  return lines.join('\n');
}

export function openWhatsAppDirect(message?: string): void {
  const defaultMsg = `Hello GHAR PE Kolkata Team! I would like to enquire about your home services in Kolkata. Please connect me with a specialist.`;
  const url = createWhatsAppLink(message || defaultMsg);
  launchWhatsAppUrl(url);
}
