import React, { useState } from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md';
  tone?: 'light' | 'dark';
}

const LOGO_CANDIDATES = [
  '/logo.jpeg',
  encodeURI('/WhatsApp Image 2026-12-11 at 3.13.11 PM.jpeg'),
  '/logo.png',
  '/logo.svg',
  '/logo.jpg',
  '/logo.webp',
];

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  tone = 'light',
}) => {
  const [candidateIdx, setCandidateIdx] = useState(0);

  const dimClass = size === 'sm' ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-10 h-10';
  const showFallbackSvg = candidateIdx >= LOGO_CANDIDATES.length;

  if (showFallbackSvg) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-lg shrink-0 ${dimClass} ${
          tone === 'dark' ? 'bg-slate-800 border border-slate-700' : 'bg-[#FBF7F1] border border-[#E2D6C8]'
        } ${className}`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
        >
          <path
            d="M5 14.5L16 5L27 14.5V26C27 26.5523 26.5523 27 26 27H6C5.44772 27 5 26.5523 5 26V14.5Z"
            stroke={tone === 'dark' ? '#FFFFFF' : '#0F172A'}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M12 27V18.5C12 17.9477 12.4477 17.5 13 17.5H19C19.5523 17.5 20 17.9477 20 18.5V27"
            stroke="#EA7B1E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="16" cy="12.5" r="1.6" fill="#0D949E" />
        </svg>
      </span>
    );
  }

  return (
    <img
      src={LOGO_CANDIDATES[candidateIdx]}
      alt="GHAR PE Logo"
      referrerPolicy="no-referrer"
      onError={() => setCandidateIdx((idx) => idx + 1)}
      className={`${dimClass} object-cover rounded-lg border border-[#E2D6C8] shrink-0 ${className}`}
    />
  );
};
