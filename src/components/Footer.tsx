import React from 'react';
import { MessageSquare, MapPin, ArrowUpRight, Phone } from 'lucide-react';
import { WHATSAPP_DISPLAY_PHONE, WHATSAPP_PHONE_NUMBER, openWhatsAppDirect } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigateHome: (sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateHome }) => {
  return (
    <footer className="bg-white text-[#334155] pt-10 pb-20 sm:pt-14 sm:pb-12 border-t border-[#E5DBD0]">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-10 pb-8 sm:pb-12 border-b border-[#E5DBD0]">
          <div className="col-span-2 lg:col-span-2 space-y-3 sm:space-y-4">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => onNavigateHome()}
                className="text-2xl font-extrabold text-[#0F172A] tracking-tight inline-flex items-center gap-2.5 cursor-pointer"
              >
                <BrandLogo size="md" tone="light" />
                <span className="inline-flex items-center gap-1.5">
                  <span>GHAR</span>
                  <span className="text-[#EA7B1E]">PE</span>
                </span>
              </button>
              <div className="font-tagline font-bold text-sm sm:text-base text-[#0D949E]">
                Har Zaroorat, Ab GharPe.
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] max-w-md leading-relaxed">
              Kolkata’s handcrafted, on-demand home services collective. Certified horticulture,
              master electrical engineering, white-glove shifting, authentic homestyle dining,
              and verified domestic care.
            </p>

            <div className="pt-2 flex flex-col gap-2 text-xs text-[#334155]">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#25D366] shrink-0" />
                <span>
                  WhatsApp Concierge: <strong className="text-[#0F172A]">{WHATSAPP_DISPLAY_PHONE}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#475569]">
                <MapPin className="w-4 h-4 text-[#0D949E] shrink-0" />
                <span>
                  Serving Salt Lake, New Town, Ballygunge, Alipore, Park Street, Behala, Dum Dum & Howrah
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold text-[#0F172A]">
              Green & Electrical
            </div>
            <ul className="space-y-2 text-xs text-[#475569]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#EA7B1E] transition-colors cursor-pointer text-left"
                >
                  Lawn & green keepup
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#EA7B1E] transition-colors cursor-pointer text-left"
                >
                  Indoor & balcony plant care
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#EA7B1E] transition-colors cursor-pointer text-left"
                >
                  House wiring & MCB setup
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#EA7B1E] transition-colors cursor-pointer text-left"
                >
                  Light & fixture fitting
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#EA7B1E] transition-colors cursor-pointer text-left"
                >
                  Home security & CCTV
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold text-[#0F172A]">
              Moving, Food & Care
            </div>
            <ul className="space-y-2 text-xs text-[#475569]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#0D949E] transition-colors cursor-pointer text-left"
                >
                  Complete relocation package
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#0D949E] transition-colors cursor-pointer text-left"
                >
                  Packing & unpacking
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#0D949E] transition-colors cursor-pointer text-left"
                >
                  Homestyle food delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#0D949E] transition-colors cursor-pointer text-left"
                >
                  Event catering
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHome('services')}
                  className="hover:text-[#0D949E] transition-colors cursor-pointer text-left"
                >
                  Consolidated house help
                </button>
              </li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1 space-y-3">
            <div className="text-xs font-bold text-[#0F172A]">
              Kolkata Concierge
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Need a custom turnkey proposal for your Kolkata home, bungalow, or estate?
            </p>
            <button
              type="button"
              onClick={() => onNavigateHome('custom-projects')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA7B1E] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <span>Explore Turnkey Estates</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <div className="pt-2 grid grid-cols-2 lg:grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() =>
                  openWhatsAppDirect(
                    'Hello GHAR PE Kolkata, I would like to speak to a concierge manager.'
                  )
                }
                className="w-full min-h-[40px] py-2 px-3 rounded-lg text-xs font-semibold bg-[#FAF6F0] hover:bg-[#EA7B1E] text-[#0F172A] hover:text-white border border-[#D8CEC2] hover:border-[#EA7B1E] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                <span>WhatsApp Us</span>
              </button>

              <a
                href={`tel:+${WHATSAPP_PHONE_NUMBER}`}
                className="w-full min-h-[40px] py-2 px-3 rounded-lg text-xs font-semibold bg-white hover:bg-[#FAF6F0] text-[#0F172A] border border-[#D8CEC2] transition-colors flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-[#0D949E]" />
                <span>Call {WHATSAPP_DISPLAY_PHONE}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <div>
            © {new Date().getFullYear()} GHAR PE Kolkata Home Services. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>City: Kolkata</span>
            <span aria-hidden="true">·</span>
            <span>30-Day Service Guarantee</span>
            <span aria-hidden="true">·</span>
            <span>Verified Specialists</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
