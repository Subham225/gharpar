import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, ShieldCheck } from 'lucide-react';
import { ESTATE_TURNKEY_IMAGE, KOLKATA_LOCALITIES } from '../data/servicesData';
import { SiteConfigData } from '../types';
import { buildLuxuryCustomProjectMessage, createWhatsAppLink, launchWhatsAppUrl } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

interface CustomLuxuryConfiguratorProps {
  siteConfig: SiteConfigData;
}

export const CustomLuxuryConfigurator: React.FC<CustomLuxuryConfiguratorProps> = ({ siteConfig }) => {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [propertyType, setPropertyType] = useState('Heritage Bungalow / Villa');
  const [cityArea, setCityArea] = useState(KOLKATA_LOCALITIES[2]);
  const [targetTimeline, setTargetTimeline] = useState('Within 2 to 4 weeks');
  const [customNotes, setCustomNotes] = useState('');

  const handleSendCustomProposal = (e: React.FormEvent) => {
    e.preventDefault();

    const message = buildLuxuryCustomProjectMessage({
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      propertyType,
      cityArea: `${cityArea}, Kolkata`,
      targetTimeline,
      customRequirements: customNotes.trim(),
    });

    const url = createWhatsAppLink(message);
    launchWhatsAppUrl(url);
  };

  const titleWords = (siteConfig.turnkeyTitle || 'Custom Home & Turnkey Upkeep').trim().split(/\s+/);
  const lastTwo = titleWords.length > 2 ? titleWords.splice(-2).join(' ') : '';
  const leadTitle = titleWords.join(' ');

  return (
    <section
      id="custom-projects"
      className="py-10 sm:py-20 bg-white border-y border-[#E5DBD0]"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-3.5 sm:space-y-6"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0D949E]">
              <span className="inline-block w-6 h-[2px] bg-[#EA7B1E]" aria-hidden="true" />
              <span>Kolkata Turnkey Estates · Dedicated Management</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight text-balance">
              {leadTitle}{' '}
              {lastTwo && <span className="text-[#EA7B1E]">{lastTwo}</span>}
            </h2>

            <p className="text-xs sm:text-base text-[#475569] leading-relaxed max-w-xl">
              {siteConfig.turnkeyDescription}
            </p>

            <div className="relative aspect-16/10 max-h-[200px] sm:max-h-none rounded-xl overflow-hidden border border-[#E2D6C8] bg-[#FAF6F0]">
              <SafeImage
                src={siteConfig.turnkeyImage || ESTATE_TURNKEY_IMAGE}
                alt="Luxury Kolkata heritage bungalow veranda and manicured green lawn"
                fallbackLabel="Kolkata Estate Care"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="bg-[#FBF7F1] rounded-xl border border-[#DFD3C5] p-4 sm:p-8 space-y-4 sm:space-y-5">
              <div>
                <div className="text-xs font-bold text-[#0D949E] mb-1">
                  Executive Concierge
                </div>
                <h3 className="text-lg sm:text-2xl font-extrabold text-[#0F172A]">
                  Request a Custom Turnkey Proposal
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Tell us about your property and requirements—our senior project manager will connect with you on WhatsApp.
                </p>
              </div>

              <form onSubmit={handleSendCustomProposal} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[#334155] font-semibold mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Soumyajit Chatterjee"
                      className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#D8CEC2] text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#334155] font-semibold mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#D8CEC2] text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[#334155] font-semibold mb-1">
                      Property Type
                    </label>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#D8CEC2] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                    >
                      <option value="Heritage Bungalow / Villa">Bungalow / Villa</option>
                      <option value="4-5 BHK Penthouse">4-5 BHK Penthouse</option>
                      <option value="Independent Residence">Independent House</option>
                      <option value="3 BHK Premium Apartment">3 BHK Apartment</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#334155] font-semibold mb-1">
                      Target Timeline
                    </label>
                    <select
                      value={targetTimeline}
                      onChange={(e) => setTargetTimeline(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#D8CEC2] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                    >
                      <option value="Immediate (This Week)">Immediate (This Week)</option>
                      <option value="Within 2 to 4 weeks">Within 2 to 4 weeks</option>
                      <option value="Next 1 - 2 months">Next 1 - 2 months</option>
                      <option value="Ongoing Annual Care">Ongoing Annual Care</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[#334155] font-semibold mb-1">
                    Kolkata Neighborhood
                  </label>
                  <select
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#D8CEC2] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                  >
                    {KOLKATA_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}, Kolkata
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#334155] font-semibold mb-1">
                    Custom Requirements & Project Notes
                  </label>
                  <textarea
                    rows={3}
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="Describe your rewiring, landscaping, relocation, culinary, or domestic care needs in Kolkata..."
                    className="w-full px-3 py-2.5 text-[#0F172A] bg-white border border-[#D8CEC2] rounded-lg focus:outline-none focus:border-[#0F172A]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-lg font-semibold text-sm bg-[#EA7B1E] hover:bg-[#D4660F] text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-white" />
                  <span>Request Custom Proposal on WhatsApp</span>
                </button>
              </form>

              <div className="pt-1 text-xs text-[#64748B] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0D949E] shrink-0" />
                <span>Direct WhatsApp link to Kolkata Chief Project Manager</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
