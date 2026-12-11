import React, { useState, useMemo } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  MessageSquare,
  Plus,
  Minus,
  ArrowRight,
  Database,
  MapPin,
  UserCheck,
} from 'lucide-react';
import {
  CartItem,
  CustomerContactInfo,
  ServiceCategory,
  ServiceEnquiryTarget,
} from '../types';
import { WHATSAPP_DISPLAY_PHONE } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: ServiceCategory[];
  items: CartItem[];
  loading: boolean;
  savedContact: CustomerContactInfo | null;
  onEditContact: () => void;
  onEnquireService: (target: ServiceEnquiryTarget) => void;
  onUpdateQty: (itemId: string, newQty: number) => Promise<void>;
  onRemoveItem: (itemId: string) => Promise<void>;
  onClearCart: () => Promise<void>;
  onOpenServiceById: (serviceId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  categories,
  items,
  loading,
  savedContact,
  onEditContact,
  onEnquireService,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenServiceById,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);

  const totalUnits = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  if (!isOpen) return null;

  const findServiceImage = (serviceId: string): string => {
    for (const cat of categories) {
      const found = cat.services.find((s) => s.id === serviceId);
      if (found) return found.image;
    }
    return '';
  };

  const handleEnquireAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    onClose();
    onEnquireService({
      serviceTitle: `${items.length} Saved Home Service${items.length > 1 ? 's' : ''}`,
      categoryName: 'Saved Cart',
      cartItems: items,
    });
  };

  const handleEnquireSingle = (item: CartItem) => {
    onClose();
    onEnquireService({
      serviceTitle: item.serviceTitle,
      categoryName: item.categoryName,
      extraNotes: `Qty: ${item.quantity}${item.notes ? ` · ${item.notes}` : ''}`,
    });
  };

  const handleQtyChange = async (itemId: string, nextQty: number) => {
    setBusyId(itemId);
    try {
      await onUpdateQty(itemId, nextQty);
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId: string) => {
    setBusyId(itemId);
    try {
      await onRemoveItem(itemId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/60 backdrop-blur-xs">
      <div className="w-full max-w-lg h-full bg-[#F6EFE6] shadow-2xl flex flex-col border-l border-[#E5DBD0]">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E5DBD0] bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-white flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#EA7B1E]" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#0F172A] tracking-tight">
                Saved Service Cart
              </h2>
              <p className="text-xs text-[#64748B]">
                Permanently saved to this device · Kolkata
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F6EFE6] transition-colors cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {loading ? (
            <div className="py-16 text-center space-y-2 text-xs text-[#64748B]">
              <div className="w-6 h-6 border-2 border-[#E5DBD0] border-t-[#EA7B1E] rounded-full animate-spin mx-auto" />
              <p>Syncing saved services from Firestore...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-14 px-6 text-center bg-white rounded-2xl border border-[#E5DBD0] space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F6EFE6] flex items-center justify-center mx-auto text-[#EA7B1E]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Your saved cart is empty
                </h3>
                <p className="text-xs text-[#64748B] max-w-xs mx-auto leading-relaxed">
                  Explore our curated home services across Kolkata. Click any service to save it here permanently on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#EA7B1E] hover:bg-[#D4660F] rounded-lg transition-colors cursor-pointer"
              >
                <span>Browse Kolkata Services</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-[#64748B] pb-1">
                <span>
                  {items.length} service{items.length > 1 ? 's' : ''} ({totalUnits} unit{totalUnits > 1 ? 's' : ''})
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-[#64748B] hover:text-red-700 transition-colors cursor-pointer py-1"
                >
                  Clear All
                </button>
              </div>

              {items.map((item) => {
                const imgSrc = findServiceImage(item.serviceId);
                const isBusy = busyId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border border-[#E5DBD0] p-4 space-y-3 transition-opacity ${
                      isBusy ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenServiceById(item.serviceId);
                          onClose();
                        }}
                        className="w-16 h-16 rounded-xl overflow-hidden bg-[#F6EFE6] shrink-0 border border-[#E5DBD0] cursor-pointer"
                      >
                        <SafeImage
                          src={imgSrc}
                          alt={item.serviceTitle}
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onOpenServiceById(item.serviceId);
                              onClose();
                            }}
                            className="text-left text-sm font-bold text-[#0F172A] hover:text-[#EA7B1E] transition-colors cursor-pointer"
                          >
                            {item.serviceTitle}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRemove(item.id)}
                            className="p-1.5 text-[#94A3B8] hover:text-red-600 transition-colors cursor-pointer shrink-0"
                            title="Remove from cart"
                            aria-label={`Remove ${item.serviceTitle}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-[11px] font-bold text-[#0D949E]">
                          {item.categoryName}
                        </div>

                        {item.selectedOptions.length > 0 && (
                          <div className="mt-1.5 text-[11px] text-[#475569] space-y-0.5">
                            {item.selectedOptions.map((opt, idx) => (
                              <div key={idx} className="truncate">
                                • {opt}
                              </div>
                            ))}
                          </div>
                        )}

                        {item.locality && (
                          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-[#64748B]">
                            <MapPin className="w-3 h-3 text-[#EA7B1E] shrink-0" />
                            <span className="truncate">
                              {item.locality} · {item.preferredSlot}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F1EAE0] flex items-center justify-between gap-3">
                      <div className="flex items-center border border-[#E5DBD0] rounded-xl bg-[#FBF7F1]">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                          className="min-w-[34px] min-h-[34px] flex items-center justify-center text-[#0F172A] hover:bg-[#F1EAE0] transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono font-bold text-[#0F172A] tabular-nums">
                          Qty: {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                          className="min-w-[34px] min-h-[34px] flex items-center justify-center text-[#0F172A] hover:bg-[#F1EAE0] transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEnquireSingle(item)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] bg-[#FBF7F1] hover:bg-[#F3ECE2] border border-[#D8CEC2] rounded-lg transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>Enquire Item</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {items.length > 0 && (
          <form
            onSubmit={handleEnquireAll}
            className="p-4 sm:p-6 border-t border-[#E5DBD0] bg-white space-y-3"
          >
            {savedContact && (
              <div className="p-2.5 rounded-lg bg-[#FBF7F1] border border-[#E2D6C8] flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#0D949E] shrink-0" />
                  <span className="truncate text-[#334155]">
                    <strong className="text-[#0F172A]">{savedContact.name}</strong> ·{' '}
                    {savedContact.pincode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditContact();
                  }}
                  className="text-xs font-bold text-[#EA7B1E] hover:underline shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] py-3.5 px-4 rounded-lg font-semibold text-sm bg-[#EA7B1E] hover:bg-[#D4660F] text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-white" />
              <span>Enquire All ({items.length}) on WhatsApp ({WHATSAPP_DISPLAY_PHONE})</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
              <Database className="w-3.5 h-3.5 text-[#0D949E]" />
              <span>Cloud Firestore synced permanently for this device</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
