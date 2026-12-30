import React from 'react';
import kovaiGrowthLogoImg from '../../../assets/images/kovai-growth-logo.jpg';

export function BrandLogo({ light = false, size = 'md', className = '' }) {
  return (
    <span
      className={`brand-full-logo brand-full-logo-${size} ${light ? 'brand-full-logo-light' : ''} ${className}`.trim()}
    >
      <img
        src={kovaiGrowthLogoImg}
        alt="Ko-Y Growth — Coimbatore's Online Business Directory & Local Search Engine"
        className="brand-full-logo-img"
      />
    </span>
  );
}

export function BrandMark({ size = 26, light = false }) {
  return (
    <span className={`brand-mark ${light ? 'brand-mark-light' : ''}`} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Growth Bars matching the visiting card emblem */}
        <rect x="6" y="16" width="3.4" height="6.5" rx="1" fill="#004AAD" />
        <rect x="11" y="13" width="3.4" height="9.5" rx="1" fill="#004AAD" />
        <rect x="16" y="10" width="3.4" height="12.5" rx="1" fill="#E31E24" />
        {/* Red Location Pin + Rising Growth Arrow */}
        <path
          d="M23.5 7.5C21.2 7.5 19.3 9.35 19.3 11.65C19.3 14.85 23.5 18.8 23.5 18.8C23.5 18.8 27.7 14.85 27.7 11.65C27.7 9.35 25.8 7.5 23.5 7.5Z"
          fill="#E31E24"
        />
        <circle cx="23.5" cy="11.5" r="1.6" fill="#FFFFFF" />
        <path
          d="M5.5 24.5C11.2 25.4 18.2 23.2 25.2 19.2"
          stroke="#004AAD"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M22.2 18.4L26.2 18.6L25 22.4"
          stroke="#E31E24"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
