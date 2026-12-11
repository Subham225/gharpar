import React, { useRef, useState } from 'react';
import { Upload, Link as LinkIcon, Image as ImageIcon, Loader2, Trash2 } from 'lucide-react';
import { compressImageFileToDataUrl } from '../lib/imageHelper';
import {
  deleteUploadedImageViaServer,
  uploadImageViaServer,
} from '../lib/catalogService';
import {
  HERO_IMAGE,
  ESTATE_TURNKEY_IMAGE,
  WEBSITE_BANNER_IMAGE,
  SERVICE_CATEGORIES,
} from '../data/servicesData';
import { SafeImage } from './SafeImage';

interface ImagePickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  adminToken?: string | null;
}

const PRESET_GALLERY = [
  { label: 'Website Banner', url: WEBSITE_BANNER_IMAGE },
  { label: 'Kolkata Living Hero', url: HERO_IMAGE },
  { label: 'Gardening Hero', url: SERVICE_CATEGORIES[0].heroImage },
  { label: 'Balcony Plants', url: SERVICE_CATEGORIES[0].services[1]?.image || HERO_IMAGE },
  { label: 'Electrician Wiring', url: SERVICE_CATEGORIES[1].heroImage },
  { label: 'Light Fitting', url: SERVICE_CATEGORIES[1].services[1]?.image || HERO_IMAGE },
  { label: 'Packers & Movers', url: SERVICE_CATEGORIES[2].heroImage },
  { label: 'Fragile Packing', url: SERVICE_CATEGORIES[2].services[2]?.image || HERO_IMAGE },
  { label: 'Homemade Food', url: SERVICE_CATEGORIES[3].heroImage },
  { label: 'Bengali Catering', url: SERVICE_CATEGORIES[3].services[2]?.image || HERO_IMAGE },
  { label: 'House Help', url: SERVICE_CATEGORIES[4].heroImage },
  { label: 'Estate Turnkey', url: ESTATE_TURNKEY_IMAGE },
];

export const ImagePickerField: React.FC<ImagePickerFieldProps> = ({
  label,
  value,
  onChange,
  adminToken,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      if (adminToken) {
        try {
          const uploadedUrl = await uploadImageViaServer(dataUrl, adminToken);
          onChange(uploadedUrl);
          return;
        } catch {
          // Fallback to clean compressed dataUrl if upload route unavailable
        }
      }
      onChange(dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async () => {
    if (!value || deleting) return;
    setErrorMsg(null);
    setDeleting(true);
    try {
      if (adminToken && value.startsWith('/cms-uploads/')) {
        await deleteUploadedImageViaServer(value, adminToken).catch(() => {});
      }
      onChange('');
    } finally {
      setDeleting(false);
    }
  };

  const isCustomOrUpload = Boolean(value && value.trim().length > 0);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-[#0F172A]">{label}</label>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-full sm:w-36 aspect-16/10 sm:aspect-4/3 rounded-lg overflow-hidden border border-[#D8CEC2] bg-[#FAF6F0] shrink-0">
          <SafeImage
            src={value}
            alt={label}
            className="w-full h-full object-cover"
            fallbackLabel={isCustomOrUpload ? 'Preview' : 'No Photo'}
          />
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#0F172A] hover:bg-[#EA7B1E] text-white rounded-lg transition-colors cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPresets((s) => !s)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#FBF7F1] hover:bg-[#F3ECE2] text-[#0F172A] border border-[#D8CEC2] rounded-lg transition-colors cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#0D949E]" />
              <span>{showPresets ? 'Hide Gallery' : 'Pick From Gallery'}</span>
            </button>

            {isCustomOrUpload && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeletePhoto}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white hover:bg-red-50 text-red-700 border border-red-200 rounded-lg transition-colors cursor-pointer"
              >
                {deleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Delete Photo</span>
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <LinkIcon className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3" />
            <input
              type="text"
              value={value.startsWith('data:image/') ? '' : value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                value.startsWith('data:image/')
                  ? 'Uploaded photo ready (paste URL here to replace)'
                  : 'Or paste image URL (https://... or /cms-uploads/...)'
              }
              className="w-full min-h-[38px] pl-8 pr-3 py-2 text-xs border border-[#D8CEC2] rounded-lg bg-white text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            />
          </div>

          {errorMsg && <p className="text-[11px] font-medium text-red-600">{errorMsg}</p>}
        </div>
      </div>

      {showPresets && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 p-2.5 bg-[#FBF7F1] rounded-lg border border-[#E2D6C8]">
          {PRESET_GALLERY.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onChange(preset.url);
                setShowPresets(false);
              }}
              className="text-left group cursor-pointer space-y-1"
            >
              <div className="aspect-4/3 rounded-md overflow-hidden border border-[#D8CEC2] group-hover:border-[#EA7B1E]">
                <SafeImage
                  src={preset.url}
                  alt={preset.label}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-[10px] font-medium text-[#475569] truncate group-hover:text-[#0F172A]">
                {preset.label}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
