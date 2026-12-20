import React from 'react';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'dark', compact = false }) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#0A1628]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="4"
          fill={variant === 'light' ? '#11223D' : '#0A1628'}
          stroke="#C9A227"
          strokeWidth="1.5"
        />
        <circle cx="18" cy="18" r="9.5" stroke="#C9A227" strokeWidth="1.25" />
        <ellipse cx="18" cy="18" rx="4.5" ry="9.5" stroke="#DFBE52" strokeWidth="1.1" />
        <line x1="8.5" y1="18" x2="27.5" y2="18" stroke="#C9A227" strokeWidth="1.1" />
        <path d="M13 13H23V15.4H15.8V17.4H21.2V19.6H15.8V23H13V13Z" fill="#FFFFFF" />
      </svg>
      <span className={`font-editorial text-lg font-semibold tracking-tight ${textColor}`}>
        FILS CORP
      </span>
    </span>
  );
};
