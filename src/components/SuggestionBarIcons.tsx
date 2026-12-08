import React from 'react';

interface IconProps {
  className?: string;
  active?: boolean;
}

export const MagicWandSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110 group-active:scale-90`}
  >
    <defs>
      <linearGradient id="tg-wand" x1="3" y1="21" x2="18" y2="6" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="60%" stopColor="#EC4899" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
    <path
      d="M4 20L15.5 8.5"
      stroke="url(#tg-wand)"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M17.5 3L18.4 5.6L21 6.5L18.4 7.4L17.5 10L16.6 7.4L14 6.5L16.6 5.6L17.5 3Z"
      fill="#FBBF24"
    />
    <circle cx="8" cy="5.5" r="1.3" fill="#38BDF8" className="animate-pulse" />
    <circle cx="19.5" cy="14" r="1.2" fill="#F472B6" className="animate-pulse" />
  </svg>
);

export const VibrantClipboardSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110 group-active:scale-90`}
  >
    <rect x="5" y="4.5" width="14" height="16.5" rx="3" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.6" />
    <rect x="8.5" y="2.5" width="7" height="3.6" rx="1.6" fill="#0EA5E9" />
    <path d="M8.5 10.5H15.5" stroke="#FB7185" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M8.5 14H14" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M8.5 17.5H12.5" stroke="#6366F1" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ColorfulEmojiGifSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:scale-115 group-hover:rotate-6 group-active:scale-90`}
  >
    <defs>
      <linearGradient id="tg-emoji" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9.5" fill="url(#tg-emoji)" stroke="#EA580C" strokeWidth="1.2" />
    <circle cx="8.8" cy="10" r="1.35" fill="#7C2D12" />
    <circle cx="15.2" cy="10" r="1.35" fill="#7C2D12" />
    <path
      d="M8 14C8.9 16 10.3 17 12 17C13.7 17 15.1 16 16 14"
      stroke="#7C2D12"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <circle cx="19" cy="5" r="2.2" fill="#EC4899" />
  </svg>
);

export const VoiceWaveSvg: React.FC<IconProps> = ({ className = 'w-4 h-4', active = false }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:scale-110 group-active:scale-90`}
  >
    <defs>
      <linearGradient id="tg-voice" x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22D3EE" />
        <stop offset="50%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#EC4899" />
      </linearGradient>
    </defs>
    <rect
      x="3"
      y="9"
      width="2.4"
      height="6"
      rx="1.2"
      fill="#22D3EE"
      className={active ? 'animate-pulse' : ''}
    />
    <rect x="7.2" y="5.5" width="2.4" height="13" rx="1.2" fill="url(#tg-voice)" />
    <rect x="11.4" y="3" width="2.6" height="18" rx="1.3" fill="#EC4899" />
    <rect x="15.8" y="6.5" width="2.4" height="11" rx="1.2" fill="#A855F7" />
    <rect x="20" y="9.5" width="2.2" height="5" rx="1.1" fill="#38BDF8" />
  </svg>
);

export const ThemePaletteSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110`}
  >
    <path
      d="M12 3C6.8 3 3 6.8 3 11.7C3 16 6.2 19 9.5 19C10.9 19 11.4 18 11.4 17.2C11.4 16.4 11.9 15.8 12.8 15.8H15.2C18.5 15.8 21 13.5 21 10.4C21 6 17 3 12 3Z"
      fill="#FDF4FF"
      stroke="#C026D3"
      strokeWidth="1.5"
    />
    <circle cx="7.8" cy="10.2" r="1.6" fill="#EF4444" />
    <circle cx="11.5" cy="7.2" r="1.6" fill="#F59E0B" />
    <circle cx="15.8" cy="8.2" r="1.6" fill="#10B981" />
    <circle cx="16.4" cy="12" r="1.6" fill="#3B82F6" />
  </svg>
);

export const NumpadGridSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:scale-110`}
  >
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" fill="#38BDF8" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" fill="#A855F7" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" fill="#10B981" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" fill="#F59E0B" />
  </svg>
);

export const CalcGemSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:scale-110`}
  >
    <rect x="4" y="3" width="16" height="18" rx="3.2" fill="#0F172A" stroke="#2DD4BF" strokeWidth="1.6" />
    <rect x="7" y="5.8" width="10" height="3.2" rx="1" fill="#38BDF8" />
    <circle cx="8.5" cy="12.5" r="1.3" fill="#FBBF24" />
    <circle cx="12" cy="12.5" r="1.3" fill="#34D399" />
    <circle cx="15.5" cy="12.5" r="1.3" fill="#F472B6" />
    <rect x="7.5" y="15.5" width="9" height="2.4" rx="1.2" fill="#2DD4BF" />
  </svg>
);

export const EditNibSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110`}
  >
    <path d="M4 20L8.5 18.8L19.2 8.1L15.9 4.8L5.2 15.5L4 20Z" fill="#34D399" stroke="#059669" strokeWidth="1.4" />
    <path d="M14.5 6.2L17.8 9.5" stroke="#ECFDF5" strokeWidth="1.8" />
  </svg>
);

export const LayoutBlocksSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:scale-110`}
  >
    <rect x="3.5" y="4.5" width="17" height="5" rx="1.8" fill="#60A5FA" />
    <rect x="3.5" y="11" width="8" height="8.5" rx="2" fill="#F472B6" />
    <rect x="13" y="11" width="7.5" height="8.5" rx="2" fill="#FBBF24" />
  </svg>
);

export const AppGearSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110`}
  >
    <defs>
      <linearGradient id="tg-gear" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#818CF8" />
      </linearGradient>
    </defs>
    <path
      d="M12 8.2A3.8 3.8 0 1 0 12 15.8A3.8 3.8 0 1 0 12 8.2ZM19.4 13.5L21 12L19.4 10.5L19.7 8.3L17.6 7.4L16.9 5.3L14.7 5.6L13.3 3.9L12 5L10.7 3.9L9.3 5.6L7.1 5.3L6.4 7.4L4.3 8.3L4.6 10.5L3 12L4.6 13.5L4.3 15.7L6.4 16.6L7.1 18.7L9.3 18.4L10.7 20.1L12 19L13.3 20.1L14.7 18.4L16.9 18.7L17.6 16.6L19.7 15.7L19.4 13.5Z"
      fill="url(#tg-gear)"
    />
    <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
  </svg>
);

export const EraserSparkSvg: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`${className} transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110`}
  >
    <path d="M5 15.5L13.5 7L19.5 13L13 19.5H7.5L5 15.5Z" fill="#FDA4AF" stroke="#E11D48" strokeWidth="1.6" />
    <path d="M9.5 11L15.5 17" stroke="#FFF1F2" strokeWidth="1.6" />
    <path d="M6 19.5H19" stroke="#FB7185" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
