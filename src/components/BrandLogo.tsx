import React from 'react';

export function BrandLogo({ showText = true }: { showText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="9" width="3.5" height="10" rx="1.75" fill="#165DFF" />
        <rect x="7.5" y="4" width="3.5" height="18" rx="1.75" fill="#165DFF" />
        <rect x="13" y="7" width="3.5" height="14" rx="1.75" fill="#0F766E" />
        <rect x="18.5" y="11" width="3.5" height="8" rx="1.75" fill="#F59E0B" />
      </svg>
      {showText && (
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
          CC Akıllı Stok
        </span>
      )}
    </span>
  );
}
