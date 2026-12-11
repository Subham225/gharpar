import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  MessageSquare,
  Mail,
  User,
  Navigation,
  Hash,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CustomerContactInfo, ServiceEnquiryTarget } from '../types';
import { WHATSAPP_DISPLAY_PHONE } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

interface EnquiryContactFlowProps {
  stage: 'closed' | 'notice' | 'form';
  target: ServiceEnquiryTarget | null;
  initialContact: CustomerContactInfo | null;
  onProceedToForm: () => void;
  onClose: () => void;
  onSubmitContact: (contact: CustomerContactInfo) => void;
}

export const EnquiryContactFlow: React.FC<EnquiryContactFlowProps> = ({
  stage,
  target,
  initialContact,
  onProceedToForm,
  onClose,
  onSubmitContact,
}) => {
  const [name, setName] = useState(initialContact?.name || '');
  const [address, setAddress] = useState(initialContact?.address || '');
  const [pincode, setPincode] = useState(initialContact?.pincode || '');
  const [nearbyLocation, setNearbyLocation] = useState(initialContact?.nearbyLocation || '');
  const [phone, setPhone] = useState(initialContact?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(initialContact?.whatsappNumber || '');
  const [email, setEmail] = useState(initialContact?.email || '');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (stage === 'form') {
      setName(initialContact?.name || '');
      setAddress(initialContact?.address || '');
      setPincode(initialContact?.pincode || '');
      setNearbyLocation(initialContact?.nearbyLocation || '');
      setPhone(initialContact?.phone || '');
      setWhatsappNumber(initialContact?.whatsappNumber || '');
      setEmail(initialContact?.email || '');
      setFormError(null);
    }
  }, [stage, initialContact]);

  // Automatically transition from the animated notice popup to the full-screen contact page
  useEffect(() => {
    if (stage !== 'notice') return;
    const timer = setTimeout(() => {
      onProceedToForm();
    }, 1500);
    return () => clearTimeout(timer);
  }, [stage, onProceedToForm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const trimmedPin = pincode.trim();
    const trimmedNearby = nearbyLocation.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (trimmedAddress.length < 4) {
      setFormError('Please enter your house/flat and street address.');
      return;
    }
    if (!/^\d{6}$/.test(trimmedPin)) {
      setFormError('Please enter a valid 6-digit Kolkata pincode.');
      return;
    }
    if (trimmedNearby.length < 2) {
      setFormError('Please enter a nearby landmark or locality.');
      return;
    }
    const cleanPhoneDigits = trimmedPhone.replace(/\D/g, '');
    if (cleanPhoneDigits.length < 10) {
      setFormError('Please enter a valid 10-digit phone number.');
      return;
    }

    onSubmitContact({
      name: trimmedName,
      address: trimmedAddress,
      pincode: trimmedPin,
      nearbyLocation: trimmedNearby,
      phone: trimmedPhone,
      whatsappNumber: whatsappNumber.trim() || undefined,
      email: email.trim() || undefined,
    });
  };

  return (
    <AnimatePresence>
      {stage === 'notice' && (
        <motion.div
          key="contact-notice-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-md bg-white rounded-2xl border border-[#DFD3C5] shadow-2xl p-6 sm:p-8 text-center space-y-4 relative overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close popup"
              className="absolute top-3.5 right-3.5 p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6EFE6] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <motion.div
              initial={{ scale: 0.75, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 20, delay: 0.05 }}
              className="w-14 h-14 rounded-2xl bg-[#FFF4E8] border border-[#F5D3AE] flex items-center justify-center mx-auto text-[#EA7B1E]"
            >
              <AlertCircle className="w-7 h-7" />
            </motion.div>

            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight text-balance">
                Oops! Looks like you haven’t yet filled the contact information
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Opening the quick contact details screen so we can draft your enquiry for{' '}
                <strong className="text-[#0F172A]">
                  {target?.serviceTitle || 'your selected service'}
                </strong>{' '}
                to WhatsApp.
              </p>
            </div>

            <div className="w-full h-1.5 bg-[#F1EAE0] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.45, ease: 'easeInOut' }}
                className="h-full bg-[#EA7B1E] rounded-full"
              />
            </div>

            <button
              type="button"
              onClick={onProceedToForm}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-[#EA7B1E] text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Fill Contact Details Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </motion.div>
      )}

      {stage === 'form' && (
        <motion.div
          key="contact-fullscreen-page"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[#F6EFE6] overflow-y-auto flex flex-col"
        >
          {/* Sticky Top Navigation Bar */}
          <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-[#E5DBD0]">
            <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-[#0F172A] bg-[#FBF7F1] hover:bg-[#F3ECE2] border border-[#D8CEC2] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="inline-flex items-center gap-2 text-base sm:text-lg font-extrabold text-[#0F172A]">
                <BrandLogo size="sm" tone="light" />
                <span>
                  GHAR <span className="text-[#EA7B1E]">PE</span>
                </span>
              </div>

              <div className="text-[11px] sm:text-xs font-semibold text-[#0D949E] hidden sm:block">
                Kolkata Dispatch
              </div>
            </div>
          </header>

          {/* Main Full-Screen Contact Form Body */}
          <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
            <div className="bg-white rounded-2xl border border-[#DFD3C5] p-5 sm:p-8 space-y-6 shadow-xs">
              <div className="space-y-2 pb-4 border-b border-[#EFE7DC]">
                {target && (
                  <div className="text-xs font-bold text-[#0D949E]">
                    {target.categoryName} · {target.serviceTitle}
                  </div>
                )}
                <h1 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                  Enter Your Contact Details
                </h1>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Fill in your Kolkata address and contact number once. Clicking{' '}
                  <strong className="text-[#0F172A]">Enquire</strong> will automatically draft all
                  of these details to WhatsApp ({WHATSAPP_DISPLAY_PHONE}).
                </p>
              </div>

              {formError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-bold text-[#334155] mb-1.5">
                    Full Name <span className="text-[#EA7B1E]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEC2] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-address" className="block text-xs font-bold text-[#334155] mb-1.5">
                    Full Address <span className="text-[#EA7B1E]">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5 pointer-events-none" />
                    <textarea
                      id="contact-address"
                      rows={2}
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / House No., Building, Street, Locality in Kolkata"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEC2] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-pincode" className="block text-xs font-bold text-[#334155] mb-1.5">
                      Pincode <span className="text-[#EA7B1E]">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Hash className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
                      <input
                        id="contact-pincode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        autoComplete="postal-code"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="e.g. 700091"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEC2] bg-white text-sm font-mono text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-nearby" className="block text-xs font-bold text-[#334155] mb-1.5">
                      Nearby Location / Landmark <span className="text-[#EA7B1E]">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Navigation className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
                      <input
                        id="contact-nearby"
                        type="text"
                        required
                        value={nearbyLocation}
                        onChange={(e) => setNearbyLocation(e.target.value)}
                        placeholder="e.g. Near City Centre 1, Salt Lake"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEC2] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-bold text-[#334155] mb-1.5">
                    Phone Number <span className="text-[#EA7B1E]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Phone className="w-4 h-4 text-[#0D949E] absolute left-3.5 pointer-events-none" />
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEC2] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label htmlFor="contact-whatsapp" className="block text-xs font-bold text-[#334155] mb-1.5">
                      WhatsApp Number <span className="font-normal text-[#64748B]">(Optional)</span>
                    </label>
                    <div className="relative flex items-center">
                      <MessageSquare className="w-4 h-4 text-[#25D366] absolute left-3.5 pointer-events-none" />
                      <input
                        id="contact-whatsapp"
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="If different from phone"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEC2] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-bold text-[#334155] mb-1.5">
                      Email ID <span className="font-normal text-[#64748B]">(Optional)</span>
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEC2] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 space-y-2.5">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] py-3.5 px-5 rounded-xl bg-[#EA7B1E] hover:bg-[#D4660F] text-white font-semibold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-white" />
                    <span>Enquire on WhatsApp</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B] pt-1">
                    <ShieldCheck className="w-4 h-4 text-[#0D949E] shrink-0" />
                    <span>
                      Your details are drafted straight to WhatsApp ({WHATSAPP_DISPLAY_PHONE})
                    </span>
                  </div>
                </div>
              </form>
            </div>
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
