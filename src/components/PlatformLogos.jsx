import React, { useState } from 'react';

export function SoltechLogo({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="soltechGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="#0B1120" stroke="url(#soltechGrad)" strokeWidth="2.5" />
      <path d="M19 15.5L33 24L19 32.5V15.5Z" fill="url(#soltechGrad)" />
      <circle cx="35.5" cy="12.5" r="2.5" fill="#22D3EE" />
    </svg>
  );
}

const FALLBACK_BADGES = {
  netflix: { label: 'N', sub: '4K' },
  max: { label: 'max', sub: 'HBO' },
  disney: { label: 'D+', sub: 'ESPN' },
  prime: { label: 'prime', sub: 'TV' },
  universal: { label: 'U+', sub: 'TV' },
  paramount: { label: 'P+', sub: 'CINE' },
  plex: { label: 'plex', sub: 'VOD' },
  vix: { label: 'ViX', sub: 'PREM' },
  crunchyroll: { label: 'CR', sub: 'ANIME' },
  spotify: { label: 'SP', sub: 'HI-FI' },
  youtube: { label: 'YT', sub: 'PREM' },
  appletv: { label: 'tv+', sub: '4K' },
  winsports: { label: 'WIN+', sub: 'LIGA' },
  directvgo: { label: 'DGO', sub: 'LIVE' },
  iptv: { label: 'IPTV', sub: 'FULL' },
  canva: { label: 'Cv', sub: 'PRO' },
  office365: { label: '365', sub: '1 AÑO' },
  expressvpn: { label: 'VPN', sub: 'FAST' },
};

export function PlatformMark({
  platformId,
  platformName = '',
  logoFile,
  accentColor = '#06B6D4',
  className = 'w-12 h-12',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const logoSrc = logoFile && !imgFailed ? `${import.meta.env.BASE_URL}logos/${logoFile}` : null;
  const isSvg = logoFile?.endsWith('.svg');
  const fallback = FALLBACK_BADGES[platformId] || { label: 'ST', sub: 'PRO' };

  return (
    <div
      className={`${className} relative rounded-2xl border flex flex-col items-center justify-center shadow-lg shrink-0 overflow-hidden`}
      style={{
        background: `linear-gradient(145deg, ${accentColor}30, #090d16 85%)`,
        borderColor: `${accentColor}66`,
        boxShadow: `0 0 22px -6px ${accentColor}66`,
      }}
    >
      {logoSrc ? (
        <img
          src={logoSrc}
          alt={platformName ? `Logo de ${platformName}` : platformId}
          onError={() => setImgFailed(true)}
          className={
            isSvg
              ? 'h-6 w-6 object-contain drop-shadow'
              : 'h-8 w-8 rounded-lg object-contain'
          }
          loading="lazy"
        />
      ) : (
        <>
          <span
            className={`font-display font-bold tracking-tight leading-none text-white ${
              fallback.label.length > 2 ? 'text-xs' : 'text-lg'
            }`}
          >
            {fallback.label}
          </span>
          <span className="font-mono-num text-[9px] tracking-widest text-slate-300/80 mt-0.5">
            {fallback.sub}
          </span>
        </>
      )}
    </div>
  );
}
