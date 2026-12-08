import React from 'react';
import { KeyboardKey, KeyboardTheme } from '../types/keyboard';

export type CapybaraStickerRole = 'shift' | 'backspace' | 'symbol' | 'space' | 'enter';

export const CapybaraStickerSvg: React.FC<{
  role: CapybaraStickerRole;
  className?: string;
}> = ({ role, className = 'w-8 h-8' }) => {
  if (role === 'space') {
    // Sleeping capybara lying sideways on caramel spacebar
    return (
      <svg viewBox="0 0 64 32" className={className} aria-hidden="true">
        {/* Body */}
        <path
          d="M14 23 C14 14, 24 11, 36 12 C47 12, 54 16, 54 22 C54 25, 50 26, 44 26 L18 26 C15 26, 14 24.5, 14 23 Z"
          fill="#BD825B"
          stroke="#4E2F1B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Head */}
        <path
          d="M12 18 C10 13, 14 8, 21 8 C26 8, 29 12, 28 17 C27 21, 21 23, 15 21 Z"
          fill="#C98E66"
          stroke="#4E2F1B"
          strokeWidth="1.8"
        />
        {/* Ear */}
        <ellipse cx="22" cy="8.5" rx="2.6" ry="2" fill="#A66B47" stroke="#4E2F1B" strokeWidth="1.5" />
        {/* Closed sleepy eye + nose */}
        <path d="M16 14 Q18 15.5 20 14" fill="none" stroke="#4E2F1B" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="13.5" cy="14.5" r="1.2" fill="#4E2F1B" />
        {/* Little sweat drop */}
        <path d="M25.5 10.5 C26.8 12.2, 26.8 13.8, 25.5 13.8 C24.2 13.8, 24.2 12.2, 25.5 10.5 Z" fill="#E0F2FE" stroke="#4E2F1B" strokeWidth="1" />
        {/* Paws */}
        <ellipse cx="23" cy="25.5" rx="3" ry="1.8" fill="#A66B47" stroke="#4E2F1B" strokeWidth="1.4" />
        <ellipse cx="44" cy="25.5" rx="3" ry="1.8" fill="#A66B47" stroke="#4E2F1B" strokeWidth="1.4" />
      </svg>
    );
  }

  if (role === 'shift') {
    // Standing waving capybara with pale blue bib
    return (
      <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
        <ellipse cx="22" cy="26" rx="11" ry="11.5" fill="#C98F67" stroke="#4E2F1B" strokeWidth="1.8" />
        {/* Head */}
        <path
          d="M13 17 C12 10, 17 6, 24 6.5 C30 7, 33 11, 31 16 C30 19.5, 22 21, 15 19 Z"
          fill="#D49B72"
          stroke="#4E2F1B"
          strokeWidth="1.8"
        />
        {/* Ears */}
        <circle cx="26" cy="7.2" r="2.5" fill="#A66B47" stroke="#4E2F1B" strokeWidth="1.5" />
        <circle cx="16.5" cy="8.5" r="2.2" fill="#A66B47" stroke="#4E2F1B" strokeWidth="1.5" />
        {/* Eyes & nose */}
        <circle cx="19" cy="12.5" r="1.15" fill="#3B2314" />
        <circle cx="14.5" cy="13.8" r="1.4" fill="#3B2314" />
        {/* Cute blue bib */}
        <path d="M18 20 Q23 22.5 28 20 Q27 25.5 22.5 26 Q18.5 25 18 20 Z" fill="#BAE6FD" stroke="#4E2F1B" strokeWidth="1.3" />
        {/* Waving arm & legs */}
        <path d="M30 20 Q35 16 33 13" fill="none" stroke="#4E2F1B" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M30 20 Q35 16 33 13" fill="none" stroke="#C98F67" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="17" cy="36.5" rx="3" ry="2" fill="#9E6542" stroke="#4E2F1B" strokeWidth="1.4" />
        <ellipse cx="27" cy="36.5" rx="3" ry="2" fill="#9E6542" stroke="#4E2F1B" strokeWidth="1.4" />
      </svg>
    );
  }

  if (role === 'backspace') {
    // Chef capybara with chef hat & apron
    return (
      <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
        {/* Chef hat */}
        <path
          d="M15 12 C13 8, 16 4, 20 5 C21.5 3, 25 3, 26.5 5 C30 4.5, 32 8, 29.5 12 Z"
          fill="#FFFFFF"
          stroke="#4E2F1B"
          strokeWidth="1.5"
        />
        <rect x="16" y="10.5" width="12.5" height="3.2" rx="1" fill="#FFFFFF" stroke="#4E2F1B" strokeWidth="1.4" />
        {/* Body */}
        <ellipse cx="22" cy="28" rx="10.5" ry="9.5" fill="#C98F67" stroke="#4E2F1B" strokeWidth="1.7" />
        {/* Head */}
        <ellipse cx="22" cy="18.5" rx="9" ry="6.8" fill="#D49B72" stroke="#4E2F1B" strokeWidth="1.7" />
        <circle cx="15" cy="14" r="2.1" fill="#A66B47" stroke="#4E2F1B" strokeWidth="1.4" />
        <circle cx="29" cy="14" r="2.1" fill="#A66B47" stroke="#4E2F1B" strokeWidth="1.4" />
        <circle cx="19" cy="17.5" r="1.1" fill="#3B2314" />
        <circle cx="25" cy="17.5" r="1.1" fill="#3B2314" />
        <ellipse cx="22" cy="19.5" rx="1.6" ry="1.1" fill="#4E2F1B" />
        {/* Apron + Heart */}
        <path d="M16 25 H28 L29.5 35.5 Q22 37.5 14.5 35.5 Z" fill="#FFFDF9" stroke="#4E2F1B" strokeWidth="1.4" />
        <path
          d="M22 33 C20 31.2, 18.5 29.8, 19.6 28.6 C20.4 27.7, 21.6 28.2, 22 29 C22.4 28.2, 23.6 27.7, 24.4 28.6 C25.5 29.8, 24 31.2, 22 33 Z"
          fill="#FDA4AF"
        />
        {/* Spatula */}
        <line x1="10" y1="22" x2="14" y2="28" stroke="#4E2F1B" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="7.5" y="18" width="4.5" height="5" rx="1" transform="rotate(-24 9.5 20.5)" fill="#EF4444" stroke="#4E2F1B" strokeWidth="1.2" />
      </svg>
    );
  }

  if (role === 'symbol') {
    // Music capybara with blue headphones & red apple on head
    return (
      <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
        {/* Headphones band */}
        <path d="M11.5 20 C11.5 10, 32.5 10, 32.5 20" fill="none" stroke="#60A5FA" strokeWidth="3.2" strokeLinecap="round" />
        {/* Body */}
        <ellipse cx="22" cy="29" rx="10" ry="9" fill="#C98F67" stroke="#4E2F1B" strokeWidth="1.7" />
        {/* Head */}
        <ellipse cx="22" cy="19.5" rx="8.8" ry="6.8" fill="#D49B72" stroke="#4E2F1B" strokeWidth="1.7" />
        {/* Apple on head */}
        <circle cx="22" cy="9.5" r="2.8" fill="#F87171" stroke="#4E2F1B" strokeWidth="1.3" />
        <path d="M22 6.8 L23 5" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
        {/* Headphone ear cups */}
        <rect x="9.5" y="16.5" width="4" height="7" rx="2" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.2" />
        <rect x="30.5" y="16.5" width="4" height="7" rx="2" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.2" />
        {/* Face */}
        <circle cx="18.8" cy="18.5" r="1.1" fill="#3B2314" />
        <circle cx="25.2" cy="18.5" r="1.1" fill="#3B2314" />
        <ellipse cx="22" cy="21" rx="1.6" ry="1.1" fill="#4E2F1B" />
        {/* Paws */}
        <ellipse cx="17.5" cy="37" rx="2.6" ry="1.8" fill="#9E6542" stroke="#4E2F1B" strokeWidth="1.3" />
        <ellipse cx="26.5" cy="37" rx="2.6" ry="1.8" fill="#9E6542" stroke="#4E2F1B" strokeWidth="1.3" />
      </svg>
    );
  }

  // Enter: Banana-hat capybara
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
      {/* Body */}
      <ellipse cx="22" cy="27.5" rx="10.5" ry="9.5" fill="#C98F67" stroke="#4E2F1B" strokeWidth="1.7" />
      {/* Head */}
      <ellipse cx="21" cy="18.5" rx="8.8" ry="6.5" fill="#D49B72" stroke="#4E2F1B" strokeWidth="1.7" />
      {/* Yellow banana-peel hat */}
      <path
        d="M12 14 C14 7, 28 7, 31 14 Q26 11.5 21 13 Q16 11.5 12 14 Z"
        fill="#FDE047"
        stroke="#4E2F1B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M20.5 8.5 L22 5.5" stroke="#CA8A04" strokeWidth="2" strokeLinecap="round" />
      {/* Eyes & nose */}
      <circle cx="17.5" cy="17.8" r="1.1" fill="#3B2314" />
      <circle cx="23.5" cy="17.8" r="1.1" fill="#3B2314" />
      <ellipse cx="20" cy="19.8" rx="1.5" ry="1.1" fill="#4E2F1B" />
      {/* Feet */}
      <ellipse cx="17" cy="36.5" rx="2.6" ry="1.8" fill="#9E6542" stroke="#4E2F1B" strokeWidth="1.3" />
      <ellipse cx="27" cy="36.5" rx="2.6" ry="1.8" fill="#9E6542" stroke="#4E2F1B" strokeWidth="1.3" />
    </svg>
  );
};

// Symmetrical RGB neon spectrum matching Screenshot 2 (Blue/Purple edge -> Green -> Gold center -> Cyan -> Blue/Purple edge)
const NEON_STOPS: Array<{ pos: number; hex: string }> = [
  { pos: 0.0, hex: '#4F46E5' },
  { pos: 0.14, hex: '#10B981' },
  { pos: 0.34, hex: '#22C55E' },
  { pos: 0.5, hex: '#EAB308' },
  { pos: 0.66, hex: '#22C55E' },
  { pos: 0.84, hex: '#06B6D4' },
  { pos: 1.0, hex: '#6366F1' },
];

function lerpHexColor(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl
    .toString(16)
    .padStart(2, '0')}`;
}

export function sampleNeonSpectrum(tRaw: number): string {
  const t = Math.max(0, Math.min(1, tRaw));
  for (let i = 0; i < NEON_STOPS.length - 1; i++) {
    const cur = NEON_STOPS[i];
    const next = NEON_STOPS[i + 1];
    if (t >= cur.pos && t <= next.pos) {
      const localT = (t - cur.pos) / Math.max(0.0001, next.pos - cur.pos);
      return lerpHexColor(cur.hex, next.hex, localT);
    }
  }
  return NEON_STOPS[NEON_STOPS.length - 1].hex;
}

export interface ThemeVariantKeyOverride {
  stylePatch: React.CSSProperties;
  capybaraRole?: CapybaraStickerRole;
  isNeonSpacebar?: boolean;
  hideTextLabel?: boolean;
}

export function getThemeVariantKeyOverride(
  theme: KeyboardTheme,
  key: KeyboardKey,
  rowIdx: number,
  keyIdx: number,
  rowLen: number,
  hasCustomKeyImage: boolean,
  isShiftOn: boolean
): ThemeVariantKeyOverride | null {
  if (theme.themeVariant === 'capybara_cream') {
    const isTopDigit =
      key.id.startsWith('numrow-') ||
      (rowIdx === 0 && /^[0-9০-৯]$/.test((key.label || key.singlePress || '').trim()));

    if (key.role === 'space') {
      return {
        stylePatch: {
          backgroundColor: '#CE976E',
          color: '#FFFFFF',
          border: '1.5px solid #855A3C',
          boxShadow: '0 2px 3px rgba(120, 80, 48, 0.22), 0 2px 0 #A8724B',
        },
        capybaraRole: 'space',
        hideTextLabel: true,
      };
    }

    if (
      key.role === 'shift' ||
      key.role === 'backspace' ||
      key.role === 'symbol' ||
      key.role === 'enter'
    ) {
      return {
        stylePatch: {
          backgroundColor: isShiftOn ? 'rgba(206, 151, 110, 0.35)' : 'transparent',
          backgroundImage: 'none',
          border: isShiftOn ? '1.5px solid #855A3C' : 'none',
          boxShadow: 'none',
          color: '#4E2F1B',
        },
        capybaraRole: key.role,
        hideTextLabel: true,
      };
    }

    if (isTopDigit) {
      return {
        stylePatch: {
          backgroundColor: '#CE976E',
          color: '#FFFFFF',
          border: '1.5px solid #855A3C',
          boxShadow: '0 2px 3px rgba(120, 80, 48, 0.22), 0 2px 0 #A8724B',
        },
      };
    }

    return null;
  }

  if (theme.themeVariant === 'neon_rgb_edge' && !hasCustomKeyImage) {
    const safeLen = Math.max(1, rowLen);
    const startT = keyIdx / safeLen;
    const endT = (keyIdx + 1) / safeLen;
    const midT = (startT + endT) / 2;

    const leftColor = sampleNeonSpectrum(startT);
    const midColor = sampleNeonSpectrum(midT);
    const rightColor = sampleNeonSpectrum(endT);

    // Bottom corner accent shifts toward pink/magenta on bottom outer keys
    const bottomOuterPink = rowIdx >= 3 && (keyIdx === 0 || keyIdx === safeLen - 1);
    const edgeA = bottomOuterPink && keyIdx === 0 ? '#C026D3' : leftColor;
    const edgeB = bottomOuterPink && keyIdx === safeLen - 1 ? '#A855F7' : rightColor;

    const borderGradient =
      key.role === 'space'
        ? 'linear-gradient(90deg, #06B6D4 0%, #10B981 30%, #84CC16 52%, #10B981 74%, #3B82F6 100%)'
        : `linear-gradient(115deg, ${edgeA} 0%, ${midColor} 50%, ${edgeB} 100%)`;

    return {
      stylePatch: {
        backgroundColor: '#09090D',
        color: isShiftOn ? '#38BDF8' : '#FFFFFF',
        border: '2px solid transparent',
        backgroundImage: `linear-gradient(#09090D, #09090D), ${borderGradient}`,
        backgroundOrigin: 'border-box',
        backgroundClip: 'padding-box, border-box',
        boxShadow: `0 0 8px ${midColor}66, inset 0 0 5px ${midColor}24`,
      },
      isNeonSpacebar: key.role === 'space',
      hideTextLabel: key.role === 'space',
    };
  }

  return null;
}
