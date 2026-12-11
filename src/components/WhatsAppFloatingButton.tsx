import React from 'react';
import { MessageSquare } from 'lucide-react';
import { WHATSAPP_DISPLAY_PHONE, openWhatsAppDirect } from '../utils/whatsapp';

interface WhatsAppFloatingButtonProps {
  hideOnMobile?: boolean;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  hideOnMobile = false,
}) => {
  return (
    <div className={`fixed bottom-4 right-4 z-40 ${hideOnMobile ? 'hidden lg:block' : ''}`}>
      <button
        type="button"
        onClick={() =>
          openWhatsAppDirect(
            'Hello GHAR PE Kolkata, I would like to enquire about your home services.'
          )
        }
        className="flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2.5 rounded-lg shadow-md transition-colors cursor-pointer"
        aria-label={`Chat on WhatsApp ${WHATSAPP_DISPLAY_PHONE}`}
      >
        <MessageSquare className="w-4 h-4 text-white" />
        <span className="text-xs font-semibold whitespace-nowrap">
          <span className="hidden sm:inline">WhatsApp: </span>
          {WHATSAPP_DISPLAY_PHONE}
        </span>
      </button>
    </div>
  );
};
