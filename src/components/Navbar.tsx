import React, { useState } from 'react';
import { MessageSquare, ShoppingBag, Menu, X, Phone, UserCheck, ChevronRight } from 'lucide-react';
import { WHATSAPP_DISPLAY_PHONE, WHATSAPP_PHONE_NUMBER, openWhatsAppDirect } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';
import { CustomerContactInfo } from '../types';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigateHome: (sectionId?: string) => void;
  savedContact?: CustomerContactInfo | null;
  onEditContact?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  onNavigateHome,
  savedContact,
  onEditContact,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileNav = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5DBD0]">
      <div className="w-full flex items-center justify-between gap-3 sm:gap-8 px-4 sm:px-8 lg:px-12 xl:px-16 py-2.5 sm:py-3.5">
        {/* Zone 1: Logo + Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleMobileNav();
          }}
          title="GHAR PE — Har Zaroorat, Ab GharPe."
          className="inline-flex items-center gap-2 sm:gap-2.5 text-lg sm:text-2xl font-extrabold tracking-tight text-[#0F172A] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
        >
          <BrandLogo size="sm" tone="light" />
          <span>
            GHAR <span className="text-[#EA7B1E]">PE</span>
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#334155]">
          <button
            type="button"
            onClick={() => onNavigateHome('our-services')}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Our Services
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('services')}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('custom-projects')}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Turnkey
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('reviews')}
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 text-[#0F172A] font-semibold hover:text-[#0D949E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#0D949E]" />
            <span>Saved Cart</span>
            <span className="font-mono tabular-nums text-xs text-[#64748B]">({cartCount})</span>
          </button>
        </nav>

        {/* Zone 3: Primary action + Mobile cart & drawer toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {savedContact && onEditContact && (
            <button
              type="button"
              onClick={onEditContact}
              title={`Contact: ${savedContact.name} (${savedContact.pincode})`}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F172A] bg-[#FBF7F1] hover:bg-[#F3ECE2] border border-[#D8CEC2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#0D949E]" />
              <span className="max-w-[100px] truncate">{savedContact.name.split(' ')[0]}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#FBF7F1] border border-[#D8CEC2] rounded-lg hover:bg-[#F3ECE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open saved cart"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#0D949E]" />
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => openWhatsAppDirect()}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#EA7B1E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#25D366]" />
            <span>Let's Talk</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#D8CEC2] bg-white text-[#0F172A] hover:bg-[#FAF6F0] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5DBD0] bg-white px-4 py-3 space-y-1.5 shadow-sm">
          {[
            { label: 'Our Services', id: 'our-services' },
            { label: 'Browse All Categories', id: 'services' },
            { label: 'Turnkey Estates', id: 'custom-projects' },
            { label: 'Why Ghar Pe', id: 'guarantee' },
            { label: 'Client Reviews', id: 'reviews' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMobileNav(item.id)}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-left text-sm font-semibold text-[#0F172A] hover:bg-[#FAF6F0] flex items-center justify-between cursor-pointer"
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </button>
          ))}

          {onEditContact && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEditContact();
              }}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-left text-sm font-semibold text-[#0D949E] bg-[#FBF7F1] border border-[#E5DBD0] flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                <span>
                  {savedContact ? `Contact: ${savedContact.name}` : 'Add Your Contact Details'}
                </span>
              </span>
              <span className="text-xs font-bold text-[#EA7B1E]">
                {savedContact ? 'Edit' : 'Add'}
              </span>
            </button>
          )}

          <div className="pt-2 border-t border-[#EFE7DC]">
            <a
              href={`tel:+${WHATSAPP_PHONE_NUMBER}`}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-[#0D949E]" />
              <span>Call Kolkata Desk: {WHATSAPP_DISPLAY_PHONE}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
