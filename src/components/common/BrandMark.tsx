import React from 'react';
import { BUSINESS_CONFIG } from '../../config/business';

interface BrandMarkProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
  subtitle?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'dark',
  compact = false,
  subtitle,
}) => {
  const isLight = variant === 'light';
  const titleColor = isLight ? 'text-white' : 'text-[#101C35]';
  const subColor = isLight ? 'text-white/70' : 'text-[#687386]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 32 : 36}
        height={compact ? 32 : 36}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={isLight ? '#18294A' : '#101C35'}
          stroke={isLight ? 'rgba(255,255,255,0.22)' : 'rgba(16,28,53,0.12)'}
        />
        {/* Horizon road sweep */}
        <path
          d="M8 29C13.5 22.5 21 18.5 32 14"
          stroke="#138A64"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M12 31C18.5 25.5 24.5 22.5 32 20.5"
          stroke="#D6AC60"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="2.5 3.5"
        />
        <circle cx="30" cy="12" r="2.6" fill="#D6AC60" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-[0.12em] uppercase ${
            compact ? 'text-[13px]' : 'text-sm sm:text-[15px]'
          } ${titleColor}`}
        >
          {BUSINESS_CONFIG.brand.name}
        </span>
        {subtitle && (
          <span className={`text-[10px] font-medium tracking-wide mt-1 ${subColor}`}>
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};
