import React from 'react';
import {
  DeskBuddyAccessory,
  DeskBuddyAction,
  DeskBuddyExtraAccessory,
  DeskBuddyId,
  DeskBuddyMood,
  DeskBuddyOutfit,
} from '../types/keyboard';

export interface BuddyRenderContext {
  buddy: Exclude<DeskBuddyId, 'none'>;
  mood: DeskBuddyMood;
  activeAction?: DeskBuddyAction;
  outfit: DeskBuddyOutfit;
  primaryColor: string;
  hat: DeskBuddyAccessory;
  extraAccessory: DeskBuddyExtraAccessory;
  blinkClosed: boolean;
  wingFlap: boolean;
  clapping: boolean;
  waving: boolean;
  magicSpark: boolean;
  readingGlassesOn: boolean;
  weatherPhase: 'sun' | 'rainbow' | 'rain';
  goofyPhase: boolean;
  headLookBias: number;
}

const EyePair: React.FC<{
  lx: number;
  rx: number;
  y: number;
  r?: number;
  irisColor?: string;
  pupilColor?: string;
  mood: DeskBuddyMood;
  blinkClosed: boolean;
  goofyPhase?: boolean;
  lookX?: number;
}> = ({
  lx,
  rx,
  y,
  r = 3.1,
  irisColor,
  pupilColor = '#111827',
  mood,
  blinkClosed,
  goofyPhase = false,
  lookX = 0,
}) => {
  if (blinkClosed || mood === 'sleepy' || mood === 'tired') {
    return (
      <g>
        <path
          d={`M${lx - r} ${y + 0.3} Q${lx} ${y + (mood === 'tired' ? -0.5 : 2)} ${lx + r} ${y + 0.3}`}
          stroke={pupilColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M${rx - r} ${y + 0.3} Q${rx} ${y + (mood === 'tired' ? -0.5 : 2)} ${rx + r} ${y + 0.3}`}
          stroke={pupilColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  }

  if (mood === 'laughing' || mood === 'happy') {
    return (
      <g>
        <path
          d={`M${lx - r} ${y + 1.2} Q${lx} ${y - r * 0.9} ${lx + r} ${y + 1.2}`}
          stroke={pupilColor}
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M${rx - r} ${y + 1.2} Q${rx} ${y - r * 0.9} ${rx + r} ${y + 1.2}`}
          stroke={pupilColor}
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  }

  const eyeRadius = mood === 'surprised' || mood === 'wake_up' ? r * 1.15 : r;
  return (
    <g>
      <circle cx={lx} cy={y} r={eyeRadius} fill="#FFFFFF" />
      <circle cx={rx} cy={y} r={eyeRadius} fill="#FFFFFF" />
      {irisColor && (
        <>
          <circle cx={lx + lookX} cy={y} r={eyeRadius * 0.84} fill={irisColor} />
          <circle cx={rx + lookX} cy={y} r={eyeRadius * 0.84} fill={irisColor} />
        </>
      )}
      <circle
        cx={lx + lookX}
        cy={y + (goofyPhase ? -0.7 : 0)}
        r={eyeRadius * 0.68}
        fill={pupilColor}
      />
      <circle
        cx={rx + lookX}
        cy={y + (goofyPhase ? 0.7 : 0)}
        r={eyeRadius * 0.68}
        fill={pupilColor}
      />
      <circle cx={lx + lookX - eyeRadius * 0.25} cy={y - eyeRadius * 0.3} r={eyeRadius * 0.28} fill="#FFFFFF" />
      <circle cx={rx + lookX - eyeRadius * 0.25} cy={y - eyeRadius * 0.3} r={eyeRadius * 0.28} fill="#FFFFFF" />
    </g>
  );
};

export const OutfitOverlay: React.FC<{ outfit: DeskBuddyOutfit; color: string; yBase?: number }> = ({
  outfit,
  color,
  yBase = 31,
}) => {
  if (outfit === 'none') return null;
  if (outfit === 'hoodie') {
    return (
      <g>
        <path
          d={`M15 ${yBase + 10} C15 ${yBase} 19 ${yBase - 2} 26 ${yBase - 2} C33 ${yBase - 2} 37 ${yBase} 37 ${yBase + 10} Z`}
          fill={color}
          opacity="0.92"
        />
        <path d={`M22 ${yBase - 1} L26 ${yBase + 3} L30 ${yBase - 1}`} stroke="#FFFFFF" strokeWidth="1.2" fill="none" />
        <line x1="24" y1={yBase + 2} x2="24" y2={yBase + 6} stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
        <line x1="28" y1={yBase + 2} x2="28" y2={yBase + 6} stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
      </g>
    );
  }
  if (outfit === 'sweater') {
    return (
      <g>
        <path
          d={`M15.5 ${yBase + 9} C16 ${yBase} 20 ${yBase - 1} 26 ${yBase - 1} C32 ${yBase - 1} 36 ${yBase} 36.5 ${yBase + 9} Z`}
          fill={color}
          opacity="0.9"
        />
        <line x1="17" y1={yBase + 4} x2="35" y2={yBase + 4} stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="2 2" />
      </g>
    );
  }
  if (outfit === 'cape') {
    return (
      <g>
        <path
          d={`M17 ${yBase - 1} L11 ${yBase + 12} Q26 ${yBase + 10} 41 ${yBase + 12} L35 ${yBase - 1} Z`}
          fill={color}
          opacity="0.88"
        />
        <circle cx="26" cy={yBase} r="2" fill="#FDE047" />
      </g>
    );
  }
  if (outfit === 'scarf') {
    return (
      <g>
        <rect x="17" y={yBase - 3} width="18" height="4.4" rx="2.2" fill={color} />
        <path d={`M29 ${yBase} L33.5 ${yBase + 7.5} L29.5 ${yBase + 8} L26.5 ${yBase + 0.5} Z`} fill={color} />
      </g>
    );
  }
  if (outfit === 'bowtie') {
    return (
      <g transform={`translate(26, ${yBase - 1})`}>
        <polygon points="-5,-2.5 0,0 -5,2.5" fill={color} />
        <polygon points="5,-2.5 0,0 5,2.5" fill={color} />
        <circle cx="0" cy="0" r="1.4" fill="#FFFFFF" />
      </g>
    );
  }
  if (outfit === 'vest') {
    return (
      <g>
        <path d={`M17 ${yBase - 1} H24 V${yBase + 9} H16 Z`} fill={color} opacity="0.92" />
        <path d={`M28 ${yBase - 1} H35 L36 ${yBase + 9} H28 Z`} fill={color} opacity="0.92" />
      </g>
    );
  }
  // kimono
  return (
    <g>
      <path
        d={`M16 ${yBase + 9} L18 ${yBase - 1} L34 ${yBase - 1} L36 ${yBase + 9} Z`}
        fill={color}
        opacity="0.92"
      />
      <path d={`M20 ${yBase - 1} L26 ${yBase + 5} L32 ${yBase - 1}`} stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
      <rect x="17" y={yBase + 4} width="18" height="2.6" fill="#FDE047" />
    </g>
  );
};

export const HatOverlay: React.FC<{ hat: DeskBuddyAccessory; color?: string; y?: number }> = ({
  hat,
  color = '#0EA5E9',
  y = 4,
}) => {
  if (hat === 'none') return null;
  if (hat === 'crown') {
    return (
      <g transform={`translate(15, ${y - 2})`}>
        <path d="M1 10 L3.5 3 L7.5 6.5 L11 1.5 L14.5 6.5 L18.5 3 L21 10 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1" strokeLinejoin="round" />
        <circle cx="11" cy="7.2" r="1.3" fill="#EC4899" />
      </g>
    );
  }
  if (hat === 'cap') {
    return (
      <g transform={`translate(14, ${y - 1})`}>
        <path d="M2 9 C2 4.2 6.5 2 11.5 2 C16.5 2 20 4.2 20 9 Z" fill={color} stroke="#0F172A" strokeWidth="0.8" />
        <path d="M17 7.5 H25 C25.5 9.2 24.5 9.8 22 9.8 H16 Z" fill={color} opacity="0.85" />
      </g>
    );
  }
  if (hat === 'santa_hat') {
    return (
      <g transform={`translate(14, ${y - 3})`}>
        <path d="M3 10 C4.5 3 11 1.5 18 3 C16 5.5 18 7.5 19.5 10 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="0.8" />
        <rect x="2" y="9" width="18" height="3.2" rx="1.6" fill="#FFFFFF" />
        <circle cx="18.5" cy="3" r="2.2" fill="#FFFFFF" />
      </g>
    );
  }
  if (hat === 'wizard_hat') {
    return (
      <g transform={`translate(13, ${y - 6})`}>
        <path d="M3 12 L13 0 L22 12 Z" fill="#7C3AED" stroke="#4C1D95" strokeWidth="0.9" />
        <ellipse cx="12.5" cy="12" rx="12" ry="2.6" fill="#6D28D9" />
        <circle cx="13" cy="6.5" r="1.3" fill="#FDE047" />
      </g>
    );
  }
  if (hat === 'beret') {
    return (
      <g transform={`translate(15, ${y})`}>
        <ellipse cx="11" cy="6" rx="10" ry="4.5" fill={color} stroke="#0F172A" strokeWidth="0.7" />
        <line x1="11" y1="0.8" x2="11" y2="2.6" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    );
  }
  if (hat === 'bunny_ears') {
    return (
      <g transform={`translate(14, ${y - 6})`}>
        <ellipse cx="7" cy="6" rx="2.6" ry="6.2" fill="#FFFFFF" stroke="#F472B6" strokeWidth="0.9" />
        <ellipse cx="7" cy="6.2" rx="1.3" ry="4" fill="#FBCFE8" />
        <ellipse cx="17" cy="6" rx="2.6" ry="6.2" fill="#FFFFFF" stroke="#F472B6" strokeWidth="0.9" />
        <ellipse cx="17" cy="6.2" rx="1.3" ry="4" fill="#FBCFE8" />
      </g>
    );
  }
  // halo
  return (
    <ellipse
      cx="26"
      cy={y + 1.5}
      rx="9"
      ry="2.6"
      fill="none"
      stroke="#FDE047"
      strokeWidth="1.8"
    />
  );
};

export const ExtraAccessoryOverlay: React.FC<{
  extra: DeskBuddyExtraAccessory;
  glassesForce: boolean;
  eyeY?: number;
  wandWave?: boolean;
}> = ({ extra, glassesForce, eyeY = 20, wandWave = false }) => {
  const showReadingGlasses = extra === 'reading_glasses' || glassesForce;

  return (
    <g>
      {showReadingGlasses && (
        <g>
          <circle cx="20.5" cy={eyeY} r="4.3" fill="rgba(255,255,255,0.18)" stroke="#D97706" strokeWidth="1.4" />
          <circle cx="31.5" cy={eyeY} r="4.3" fill="rgba(255,255,255,0.18)" stroke="#D97706" strokeWidth="1.4" />
          <line x1="24.8" y1={eyeY} x2="27.2" y2={eyeY} stroke="#D97706" strokeWidth="1.4" />
        </g>
      )}
      {extra === 'cool_shades' && (
        <g>
          <rect x="15.5" y={eyeY - 3.2} width="9.2" height="6" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="0.9" />
          <rect x="27.3" y={eyeY - 3.2} width="9.2" height="6" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="0.9" />
          <line x1="24.7" y1={eyeY - 1} x2="27.3" y2={eyeY - 1} stroke="#38BDF8" strokeWidth="1.2" />
          <line x1="17" y1={eyeY - 1.5} x2="20" y2={eyeY + 1.2} stroke="#FFFFFF" strokeWidth="0.9" opacity="0.6" />
        </g>
      )}
      {extra === 'star_glasses' && (
        <g>
          <polygon points={`20.5,${eyeY - 4} 22,${eyeY - 1} 25,${eyeY - 1} 22.5,${eyeY + 1} 23.5,${eyeY + 4} 20.5,${eyeY + 2} 17.5,${eyeY + 4} 18.5,${eyeY + 1} 16,${eyeY - 1} 19,${eyeY - 1}`} fill="#FACC15" opacity="0.82" stroke="#EC4899" strokeWidth="0.8" />
          <polygon points={`31.5,${eyeY - 4} 33,${eyeY - 1} 36,${eyeY - 1} 33.5,${eyeY + 1} 34.5,${eyeY + 4} 31.5,${eyeY + 2} 28.5,${eyeY + 4} 29.5,${eyeY + 1} 27,${eyeY - 1} 30,${eyeY - 1}`} fill="#FACC15" opacity="0.82" stroke="#EC4899" strokeWidth="0.8" />
        </g>
      )}
      {extra === 'headphones' && (
        <g>
          <path d="M11 21 C11 10 18 6 26 6 C34 6 41 10 41 21" fill="none" stroke="#38BDF8" strokeWidth="2.4" />
          <rect x="8.5" y="17.5" width="4" height="7" rx="2" fill="#F97316" stroke="#1E293B" strokeWidth="0.8" />
          <rect x="39.5" y="17.5" width="4" height="7" rx="2" fill="#F97316" stroke="#1E293B" strokeWidth="0.8" />
        </g>
      )}
      {extra === 'magic_wand' && (
        <g transform={wandWave ? 'translate(37, 24) rotate(-18)' : 'translate(37, 26) rotate(8)'}>
          <line x1="0" y1="12" x2="6" y2="0" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="6,-4 7.3,-1.2 10.3,-1.2 8,0.8 8.8,3.8 6,2 3.2,3.8 4,0.8 1.7,-1.2 4.7,-1.2" fill="#FDE047" stroke="#F59E0B" strokeWidth="0.6" />
        </g>
      )}
      {extra === 'coffee_mug' && (
        <g transform="translate(36, 31)">
          <rect x="0" y="2" width="7" height="7.5" rx="1.5" fill="#FFFBEB" stroke="#92400E" strokeWidth="0.9" />
          <path d="M7 3.5 C9.2 3.5 9.2 7.5 7 7.5" fill="none" stroke="#92400E" strokeWidth="1" />
          <path d="M2.2 0.8 Q3 -1.2 2.2 -2.4" stroke="#E2E8F0" strokeWidth="1" fill="none" />
        </g>
      )}
      {extra === 'flower_clip' && (
        <g transform="translate(35, 11)">
          <circle cx="0" cy="-2" r="1.7" fill="#F472B6" />
          <circle cx="2" cy="0" r="1.7" fill="#F472B6" />
          <circle cx="0" cy="2" r="1.7" fill="#F472B6" />
          <circle cx="-2" cy="0" r="1.7" fill="#F472B6" />
          <circle cx="0" cy="0" r="1.4" fill="#FACC15" />
        </g>
      )}
    </g>
  );
};

export const BuddyArtworkSvg: React.FC<{ ctx: BuddyRenderContext; sizeClass: string }> = ({
  ctx,
  sizeClass,
}) => {
  const {
    buddy,
    mood,
    activeAction = 'idle',
    outfit,
    primaryColor,
    hat,
    extraAccessory,
    blinkClosed,
    wingFlap,
    clapping,
    waving,
    magicSpark,
    readingGlassesOn,
    weatherPhase,
    goofyPhase,
    headLookBias,
  } = ctx;

  const lookX = Math.max(-1.4, Math.min(1.4, headLookBias * 1.2));
  const isSurprise = mood === 'surprised' || mood === 'wake_up' || activeAction === 'surprised';
  const isHappyOpen = mood === 'happy' || mood === 'laughing' || mood === 'excited' || activeAction === 'laugh';

  // Render tailored SVG for all 24 exact companions + compatible legacy aliases
  return (
    <svg viewBox="0 0 52 48" className={`${sizeClass} overflow-visible select-none`}>
      <defs>
        <radialGradient id="tg-chick-grad" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="65%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EAB308" />
        </radialGradient>
        <radialGradient id="tg-ghost-grad" cx="45%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#FCE7F3" />
          <stop offset="100%" stopColor="#FBCFE8" />
        </radialGradient>
        <linearGradient id="tg-wizard-robe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="26" cy="45" rx="14" ry="2.2" fill="rgba(2, 6, 23, 0.28)" />

      {/* 1. FLUFFY CHICK */}
      {buddy === 'fluffy_chick' && (
        <g>
          {/* Legs */}
          <path d="M21 38 V43 M18 43 H23 M31 38 V43 M29 43 H34" stroke="#EA580C" strokeWidth="1.9" strokeLinecap="round" />
          {/* Wings */}
          <ellipse cx="10.5" cy={wingFlap ? 22 : 27} rx="4" ry="6.5" transform={wingFlap ? 'rotate(-36 10.5 22)' : 'rotate(14 10.5 27)'} fill="#FACC15" />
          <ellipse cx="41.5" cy={wingFlap ? 22 : 27} rx="4" ry="6.5" transform={wingFlap ? 'rotate(36 41.5 22)' : 'rotate(-14 41.5 27)'} fill="#FACC15" />
          {/* Fluffy tuft & round body */}
          <path d="M23 7 Q26 2 29 7 Q31 5 30 9 H22 Q21 5 23 7 Z" fill="#FEF08A" />
          <circle cx="26" cy="24" r="15.5" fill="url(#tg-chick-grad)" />
          {/* Big amber-brown eyes */}
          <EyePair lx={20} rx={32} y={22.5} r={4.2} irisColor="#B45309" mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          {/* Tiny orange beak */}
          <polygon points="23.5,25.5 28.5,25.5 26,29" fill="#F97316" stroke="#C2410C" strokeWidth="0.6" strokeLinejoin="round" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={32} />
        </g>
      )}

      {/* 2. WHITE KITTEN (tealy heart collar) */}
      {(buddy === 'white_kitten' || buddy === 'pixel_cat') && (
        <g>
          {/* Swishing white tail */}
          <path
            d={isHappyOpen || clapping ? 'M36 37 Q46 27 42 19' : 'M36 39 Q45 34 43 26'}
            stroke="#F8FAFC"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Sitting body */}
          <ellipse cx="26" cy="34" rx="10" ry="8.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.9" />
          {/* Ears */}
          <polygon points="15,15 17,5 23,12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
          <polygon points="16.5,14 17.7,7.5 21.5,12" fill="#FBCFE8" />
          <polygon points="37,15 35,5 29,12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
          <polygon points="35.5,14 34.3,7.5 30.5,12" fill="#FBCFE8" />
          {/* Head */}
          <ellipse cx="26" cy="20" rx="12" ry="10.2" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.9" />
          {/* Teal Heart Collar */}
          <rect x="19" y="29" width="14" height="2.4" rx="1.2" fill="#E2E8F0" />
          <path d="M26 33.5 C24 31.8 23.2 30.2 24.6 29.5 C25.5 29.1 26 30 26 30 C26 30 26.5 29.1 27.4 29.5 C28.8 30.2 28 31.8 26 33.5 Z" fill="#5EEAD4" stroke="#0D9488" strokeWidth="0.6" />
          <EyePair lx={20.5} rx={31.5} y={19.5} r={3.6} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <polygon points="25,22.2 27,22.2 26,23.5" fill="#F472B6" />
          <path d="M23.5 24.4 Q24.8 25.8 26 24.4 Q27.2 25.8 28.5 24.4" stroke="#334155" strokeWidth="1" fill="none" />
          {/* Front paws */}
          <ellipse cx="22" cy="41.5" rx="3" ry="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.7" />
          <ellipse cx="30" cy="41.5" rx="3" ry="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.7" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={32} />
        </g>
      )}

      {/* 3. BABY PENGUIN */}
      {buddy === 'baby_penguin' && (
        <g>
          {/* Webbed feet */}
          <ellipse cx="20" cy="42.5" rx="4.2" ry="1.8" fill="#F97316" />
          <ellipse cx="32" cy="42.5" rx="4.2" ry="1.8" fill="#F97316" />
          {/* Flippers */}
          <path d={wingFlap || waving ? 'M13 24 L5 18 L12 31 Z' : 'M13 24 Q8 30 13 36 Z'} fill="#334155" />
          <path d={wingFlap || clapping ? 'M39 24 L47 18 L40 31 Z' : 'M39 24 Q44 30 39 36 Z'} fill="#334155" />
          {/* Chubby dark body & crown */}
          <ellipse cx="26" cy="26" rx="14" ry="16" fill="#334155" />
          {/* White face heart & belly */}
          <path d="M16 18 C16 12 22 12 26 17 C30 12 36 12 36 18 C36 22 39 26 38 33 C37 39 32 41 26 41 C20 41 15 39 14 33 C13 26 16 22 16 18 Z" fill="#FFFFFF" />
          <EyePair lx={21} rx={31} y={19} r={3.3} irisColor="#0284C7" mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          {/* Happy open orange beak */}
          <polygon points="22.5,21.5 29.5,21.5 26,25.5" fill="#F97316" />
          <path d="M23 22.8 Q26 26.5 29 22.8 Z" fill="#9A3412" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 4. PEEKING BABY PANDA */}
      {buddy === 'peeking_panda' && (
        <g>
          {/* Ears */}
          <circle cx="14" cy="14" r="5.5" fill="#1E293B" />
          <circle cx="38" cy="14" r="5.5" fill="#1E293B" />
          {/* Fluffy white head */}
          <ellipse cx="26" cy="25" rx="14.5" ry="12.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.9" />
          {/* Dark eye patches */}
          <ellipse cx="19.5" cy="24" rx="4.4" ry="5.2" transform="rotate(-14 19.5 24)" fill="#1E293B" />
          <ellipse cx="32.5" cy="24" rx="4.4" ry="5.2" transform="rotate(14 32.5 24)" fill="#1E293B" />
          <EyePair lx={19.5} rx={32.5} y={24} r={3} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          {/* Rosy cheeks */}
          <ellipse cx="15" cy="29.5" rx="2.6" ry="1.5" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="37" cy="29.5" rx="2.6" ry="1.5" fill="#FDA4AF" opacity="0.7" />
          {/* Nose & happy mouth */}
          <ellipse cx="26" cy="27.5" rx="2.2" ry="1.4" fill="#1E293B" />
          <path d="M23.5 30 Q26 33 28.5 30" stroke="#1E293B" strokeWidth="1.2" fill="#F43F5E" />
          {/* Peeking chubby paws */}
          <ellipse cx="15" cy="39" rx="5.2" ry="3.8" fill="#1E293B" />
          <ellipse cx="37" cy="39" rx="5.2" ry="3.8" fill="#1E293B" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={35} />
        </g>
      )}

      {/* 5. PASTEL SKY-BLUE ROBOT */}
      {(buddy === 'pastel_robot' || buddy === 'mini_robot') && (
        <g>
          {/* Legs & arms */}
          <rect x="19" y="37" width="4.5" height="6" rx="2" fill="#7DD3FC" />
          <rect x="28.5" y="37" width="4.5" height="6" rx="2" fill="#7DD3FC" />
          <rect x="11" y={waving ? 22 : 28} width="4" height="8" rx="2" fill="#93C5FD" transform={waving ? 'rotate(-35 13 28)' : undefined} />
          <rect x="37" y={clapping ? 24 : 28} width="4" height="8" rx="2" fill="#93C5FD" />
          {/* White/Blue torso with chest LED display */}
          <rect x="16" y="27" width="20" height="12" rx="4.5" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1.2" />
          <rect x="21" y="29" width="10" height="4" rx="1.2" fill="#0F172A" />
          <circle cx="24" cy="31" r="1" fill="#22D3EE" />
          <circle cx="28" cy="31" r="1" fill="#38BDF8" />
          {/* Helmet + face */}
          <circle cx="26" cy="17" r="12.5" fill="#7DD3FC" stroke="#38BDF8" strokeWidth="1" />
          <rect x="11.5" y="13" width="3" height="7" rx="1.4" fill="#CBD5E1" />
          <rect x="37.5" y="13" width="3" height="7" rx="1.4" fill="#CBD5E1" />
          <ellipse cx="26" cy="18" rx="9" ry="7.8" fill="#FFE4CC" />
          <EyePair lx={22} rx={30} y={17.5} r={2.8} irisColor="#0284C7" mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <path d="M23.5 21.5 Q26 24 28.5 21.5" fill="#F43F5E" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={29} />
        </g>
      )}

      {/* 6. WHITE BUNNY */}
      {buddy === 'white_bunny' && (
        <g>
          {/* Fluffy tail */}
          <circle cx="14" cy="36" r="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="0.8" />
          {/* Tall ears */}
          <ellipse cx="19" cy="9" rx="3.8" ry="8.5" transform="rotate(-10 19 9)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
          <ellipse cx="19.3" cy="9.5" rx="2.1" ry="6.2" transform="rotate(-10 19.3 9.5)" fill="#FBCFE8" />
          <ellipse cx="33" cy="9" rx="3.8" ry="8.5" transform="rotate(10 33 9)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
          <ellipse cx="32.7" cy="9.5" rx="2.1" ry="6.2" transform="rotate(10 32.7 9.5)" fill="#FBCFE8" />
          {/* Body */}
          <ellipse cx="26" cy="34" rx="9.5" ry="8.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
          {/* Head */}
          <ellipse cx="26" cy="21" rx="11.5" ry="9.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
          <EyePair lx={21} rx={31} y={20.5} r={3.1} irisColor="#9D174D" mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <ellipse cx="17.5" cy="23.5" rx="2.2" ry="1.2" fill="#FDA4AF" opacity="0.6" />
          <ellipse cx="34.5" cy="23.5" rx="2.2" ry="1.2" fill="#FDA4AF" opacity="0.6" />
          <polygon points="24.8,22.8 27.2,22.8 26,24" fill="#F472B6" />
          <path d="M23.8 24.5 Q26 26.2 28.2 24.5" stroke="#475569" strokeWidth="1" fill="none" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 7. EMBER FOX (Flame tuft) */}
      {buddy === 'ember_fox' && (
        <g>
          {/* Bushy orange & white tail */}
          <path d="M35 37 Q47 30 43 20 Q36 22 33 34 Z" fill="#F97316" />
          <ellipse cx="42" cy="22" rx="2.5" ry="3.2" fill="#FFFFFF" />
          {/* Body */}
          <ellipse cx="26" cy="34" rx="8.5" ry="7.8" fill="#EA580C" />
          <ellipse cx="26" cy="35" rx="5" ry="5.5" fill="#FFFFFF" />
          {/* Ears & Hair flame tuft */}
          <polygon points="13,17 14,6 22,12" fill="#EA580C" stroke="#1E293B" strokeWidth="0.7" />
          <polygon points="15.5,15.5 15.8,9 20,12.5" fill="#FBCFE8" />
          <polygon points="39,17 38,6 30,12" fill="#EA580C" stroke="#1E293B" strokeWidth="0.7" />
          <polygon points="36.5,15.5 36.2,9 32,12.5" fill="#FBCFE8" />
          <path d="M23 12 Q25 3 29 7 Q28 10 29 12 Z" fill="#FB923C" />
          {/* Fox head + white cheeks */}
          <ellipse cx="26" cy="21" rx="12" ry="9.5" fill="#F97316" />
          <path d="M14 22 Q20 20 26 24 Q32 20 38 22 Q37 29.5 26 29.5 Q15 29.5 14 22 Z" fill="#FFFFFF" />
          <EyePair lx={21} rx={31} y={20} r={3.2} irisColor="#0284C7" mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <ellipse cx="26" cy="24.2" rx="1.8" ry="1.2" fill="#0F172A" />
          <path d="M23 26.2 Q26 28.5 29 26.2" stroke="#7C2D12" strokeWidth="1.1" fill="none" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 8. PASTEL KAWAII GHOST */}
      {(buddy === 'pastel_ghost' || buddy === 'cute_ghost') && (
        <g>
          <path
            d="M12 37 V20 A14 14 0 0 1 40 20 V37 Q36 33 32 38 Q29 34 26 39 Q22 34 19 38 Q15 33 12 37 Z"
            fill="url(#tg-ghost-grad)"
            stroke="#F9A8D4"
            strokeWidth="1"
          />
          {/* Little floating arms */}
          <ellipse cx="10.5" cy={waving ? 21 : 24} rx="4" ry="2.5" transform="rotate(-24 10.5 22)" fill="#FFF1F2" />
          <ellipse cx="41.5" cy={clapping ? 21 : 24} rx="4" ry="2.5" transform="rotate(24 41.5 22)" fill="#FFF1F2" />
          <EyePair lx={20.5} rx={31.5} y={19.5} r={3.3} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <ellipse cx="17" cy="23.5" rx="2.5" ry="1.3" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="35" cy="23.5" rx="2.5" ry="1.3" fill="#FDA4AF" opacity="0.7" />
          {isSurprise ? (
            <ellipse cx="26" cy="25.2" rx="2.4" ry="3" fill="#1E1B4B" />
          ) : (
            <path d="M22.5 23 Q26 28.5 29.5 23 Z" fill="#9F1239" />
          )}
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={29} />
        </g>
      )}

      {/* 9. MINT BABY DINO */}
      {buddy === 'mint_dino' && (
        <g>
          {/* Tail & cream spikes */}
          <path d="M34 36 Q44 37 46 31 Q41 32 35 31 Z" fill="#6EE7B7" />
          <polygon points="22,8 25,4 28,8" fill="#FEF3C7" />
          <polygon points="28,9 32,6 33,11" fill="#FEF3C7" />
          {/* Body */}
          <ellipse cx="25" cy="34" rx="10" ry="8.5" fill="#6EE7B7" />
          <ellipse cx="24" cy="35" rx="5.5" ry="6" fill="#FEF3C7" />
          {/* Head */}
          <ellipse cx="26" cy="20" rx="13" ry="10.5" fill="#86EFAC" />
          <EyePair lx={20} rx={32} y={19.5} r={3.3} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          {/* Nose & tiny white fangs */}
          <circle cx="24" cy="21" r="0.9" fill="#065F46" />
          <circle cx="28" cy="21" r="0.9" fill="#065F46" />
          <path d="M20 24 Q26 26.5 32 24" stroke="#065F46" strokeWidth="1.2" fill="none" />
          <polygon points="21.5,24.8 22.8,24.8 22.1,26.8" fill="#FFFFFF" />
          <polygon points="29.2,24.8 30.5,24.8 29.9,26.8" fill="#FFFFFF" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 10. KAWAII STRAWBERRY */}
      {buddy === 'kawaii_strawberry' && (
        <g>
          {/* Leaf crown & stem */}
          <rect x="24.5" y="4" width="3" height="6" rx="1.2" fill="#22C55E" />
          <ellipse cx="19" cy="11" rx="5" ry="2.6" transform="rotate(-15 19 11)" fill="#22C55E" />
          <ellipse cx="33" cy="11" rx="5" ry="2.6" transform="rotate(15 33 11)" fill="#22C55E" />
          <ellipse cx="26" cy="11.5" rx="3.5" ry="2.5" fill="#4ADE80" />
          {/* Strawberry body */}
          <path d="M12 20 C12 12 40 12 40 20 C40 31 32 42 26 42 C20 42 12 31 12 20 Z" fill="#F97316" stroke="#EA580C" strokeWidth="1" />
          {/* Yellow seeds */}
          <ellipse cx="17" cy="18" rx="1" ry="1.7" fill="#FDE047" />
          <ellipse cx="35" cy="18" rx="1" ry="1.7" fill="#FDE047" />
          <ellipse cx="18" cy="30" rx="1" ry="1.7" fill="#FDE047" />
          <ellipse cx="34" cy="30" rx="1" ry="1.7" fill="#FDE047" />
          <ellipse cx="26" cy="36" rx="1" ry="1.7" fill="#FDE047" />
          <EyePair lx={21} rx={31} y={24} r={2.6} mood={mood} blinkClosed={blinkClosed} goofyPhase={goofyPhase} lookX={lookX} />
          <path d="M23.5 27.5 Q26 30.5 28.5 27.5" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={32} />
        </g>
      )}

      {/* 11. RED PANDA */}
      {buddy === 'red_panda' && (
        <g>
          {/* Striped tail */}
          <path d="M35 37 Q46 33 43 22 Q37 22 33 33 Z" fill="#EA580C" />
          <line x1="38" y1="30" x2="43" y2="28" stroke="#7C2D12" strokeWidth="2.2" />
          <line x1="39" y1="26" x2="43" y2="24" stroke="#7C2D12" strokeWidth="2.2" />
          {/* Body & raised cheering arms */}
          <ellipse cx="26" cy="34" rx="9" ry="8" fill="#EA580C" />
          <ellipse cx="26" cy="34.5" rx="5.5" ry="5.8" fill="#FFF7ED" />
          <path d={waving ? 'M18 30 L9 21' : 'M18 30 L12 24'} stroke="#7C2D12" strokeWidth="4" strokeLinecap="round" />
          <path d={clapping ? 'M34 30 L40 23' : 'M34 30 L40 24'} stroke="#7C2D12" strokeWidth="4" strokeLinecap="round" />
          {/* Ears & head */}
          <circle cx="15" cy="11" r="4.2" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.4" />
          <circle cx="37" cy="11" r="4.2" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.4" />
          <ellipse cx="26" cy="20" rx="12" ry="9.5" fill="#EA580C" />
          {/* White brow/cheek markings */}
          <path d="M16 17 Q20 13 24 17 M28 17 Q32 13 36 17" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <ellipse cx="18" cy="22" rx="3.4" ry="2.2" fill="#FFFFFF" />
          <ellipse cx="34" cy="22" rx="3.4" ry="2.2" fill="#FFFFFF" />
          <ellipse cx="26" cy="23.5" rx="4" ry="2.6" fill="#FFFFFF" />
          <EyePair lx={21.5} rx={30.5} y={19.5} r={2.4} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <ellipse cx="26" cy="22.5" rx="1.6" ry="1.1" fill="#1E293B" />
          <path d="M23.5 24.5 Q26 27.5 28.5 24.5 Z" fill="#9F1239" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 12. CARAMEL TEDDY BEAR */}
      {buddy === 'caramel_bear' && (
        <g>
          {/* Round ears */}
          <circle cx="14.5" cy="12" r="5" fill="#F59E0B" />
          <circle cx="14.5" cy="12" r="2.8" fill="#FDBA74" />
          <circle cx="37.5" cy="12" r="5" fill="#F59E0B" />
          <circle cx="37.5" cy="12" r="2.8" fill="#FDBA74" />
          {/* Body + cream belly */}
          <ellipse cx="26" cy="34" rx="9.5" ry="8.5" fill="#F59E0B" />
          <ellipse cx="26" cy="34.5" rx="6" ry="6" fill="#FDE68A" />
          {/* Head */}
          <ellipse cx="26" cy="20" rx="12.5" ry="10.2" fill="#FB923C" />
          <ellipse cx="26" cy="23.5" rx="5.2" ry="3.6" fill="#FEF3C7" />
          <EyePair lx={20} rx={32} y={19.5} r={2.8} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <circle cx="15.5" cy="23" r="2.2" fill="#FDA4AF" />
          <circle cx="36.5" cy="23" r="2.2" fill="#FDA4AF" />
          <ellipse cx="26" cy="22" rx="1.9" ry="1.2" fill="#1E293B" />
          <path d="M23.8 24 Q26 26.5 28.2 24 Z" fill="#9F1239" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 13. BLUE 3-ANTENNA ALIEN */}
      {buddy === 'blue_alien' && (
        <g>
          {/* 3 Antennae */}
          <line x1="26" y1="9" x2="26" y2="3.5" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="26" cy="3" r="2.5" fill="#60A5FA" />
          <line x1="16" y1="12" x2="12" y2="6.5" stroke="#38BDF8" strokeWidth="2.4" />
          <circle cx="11.5" cy="6" r="2.3" fill="#60A5FA" />
          <line x1="36" y1="12" x2="40" y2="6.5" stroke="#38BDF8" strokeWidth="2.4" />
          <circle cx="40.5" cy="6" r="2.3" fill="#60A5FA" />
          {/* Body */}
          <ellipse cx="26" cy="35" rx="9" ry="8" fill="#38BDF8" />
          {/* Thumbs up arms */}
          <path d={waving ? 'M17 31 L10 21' : 'M17 32 L11 25'} stroke="#60A5FA" strokeWidth="4" strokeLinecap="round" />
          <circle cx="10.5" cy={waving ? 20 : 24} r="2.5" fill="#93C5FD" />
          <path d="M35 32 L41 25" stroke="#60A5FA" strokeWidth="4" strokeLinecap="round" />
          <circle cx="41.5" cy="24" r="2.5" fill="#93C5FD" />
          {/* Glossy blue head */}
          <ellipse cx="26" cy="21" rx="12" ry="10.5" fill="#60A5FA" />
          <EyePair lx={20.5} rx={31.5} y={19.5} r={3.2} irisColor="#92400E" mood={mood} blinkClosed={blinkClosed} goofyPhase={goofyPhase} lookX={lookX} />
          <ellipse cx="16.5" cy="23" rx="2.2" ry="1.2" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="35.5" cy="23" rx="2.2" ry="1.2" fill="#FDA4AF" opacity="0.7" />
          <path d="M22 24.5 Q26 29.5 30 24.5 Z" fill="#9F1239" />
          <rect x="25" y="24.5" width="2" height="1.2" fill="#FFFFFF" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 14. GOLDEN DUCKLING */}
      {buddy === 'golden_duckling' && (
        <g>
          {/* Feet */}
          <ellipse cx="20.5" cy="42.5" rx="3.8" ry="1.6" fill="#F97316" />
          <ellipse cx="31.5" cy="42.5" rx="3.8" ry="1.6" fill="#F97316" />
          {/* Flapping wings */}
          <path d={wingFlap || waving ? 'M14 29 L6 21 L12 34 Z' : 'M15 30 L9 26 L14 36 Z'} fill="#FACC15" />
          <path d={wingFlap || clapping ? 'M38 29 L46 21 L40 34 Z' : 'M37 30 L43 26 L38 36 Z'} fill="#FACC15" />
          {/* Duck body & head */}
          <ellipse cx="26" cy="34" rx="11" ry="8.5" fill="#FDE047" />
          <circle cx="26" cy="18.5" r="10.5" fill="#FEF08A" />
          <path d="M23 8 Q26 3.5 29 8 Z" fill="#FACC15" />
          <EyePair lx={21} rx={31} y={17.5} r={2.9} irisColor="#0284C7" mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          {/* Wide duck bill */}
          <ellipse cx="26" cy="22" rx="4.6" ry="2.4" fill="#F97316" />
          <path d="M23 22 Q26 24.8 29 22 Z" fill="#9A3412" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={29} />
        </g>
      )}

      {/* 15. HAPPY FROG */}
      {buddy === 'happy_frog' && (
        <g>
          {/* Sitting legs */}
          <ellipse cx="16" cy="38" rx="5.5" ry="4" fill="#4ADE80" />
          <ellipse cx="36" cy="38" rx="5.5" ry="4" fill="#4ADE80" />
          <ellipse cx="26" cy="34" rx="9" ry="7.5" fill="#86EFAC" />
          {/* Waving arm */}
          <path d={waving || clapping ? 'M17 30 L9 21' : 'M17 31 L11 24'} stroke="#4ADE80" strokeWidth="3.6" strokeLinecap="round" />
          {/* Frog head & protruding eye bumps */}
          <circle cx="18" cy="14" r="5" fill="#4ADE80" />
          <circle cx="34" cy="14" r="5" fill="#4ADE80" />
          <ellipse cx="26" cy="21" rx="13" ry="8.5" fill="#4ADE80" />
          <EyePair lx={18} rx={34} y={14} r={3.1} mood={mood} blinkClosed={blinkClosed} goofyPhase={goofyPhase} lookX={lookX} />
          <path d="M19 22.5 Q26 27 33 22.5 Z" fill="#FB7185" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 16. CHILL CAPYBARA */}
      {buddy === 'chill_capybara' && (
        <g>
          {/* Cute round ears */}
          <circle cx="19" cy="12" r="3" fill="#78350F" />
          <circle cx="34" cy="12" r="3" fill="#78350F" />
          {/* Plump capybara body + head */}
          <ellipse cx="27" cy="34" rx="12" ry="8.5" fill="#D97706" opacity="0.88" />
          <ellipse cx="25" cy="22" rx="12.5" ry="10.2" fill="#EAB308" />
          <ellipse cx="25" cy="22" rx="12.5" ry="10.2" fill="#D97706" opacity="0.55" />
          {/* Snout */}
          <ellipse cx="19.5" cy="24" rx="4.5" ry="3.2" fill="#78350F" />
          <circle cx="18" cy="23.5" r="0.7" fill="#1E293B" />
          <circle cx="21" cy="23.5" r="0.7" fill="#1E293B" />
          <path d="M19.5 27.2 V29 Q17.5 30 16.5 29 M19.5 29 Q21.5 30 22.5 29" stroke="#451A03" strokeWidth="1" fill="none" />
          {/* Calm sleepy/chill eye + rosy cheek */}
          <EyePair lx={27} rx={33.5} y={19.5} r={2.2} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <ellipse cx="30" cy="24" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={32} />
        </g>
      )}

      {/* 17. MINT BABY DRAGON (Lavender horns & wings) */}
      {(buddy === 'mint_dragon' || buddy === 'baby_dragon') && (
        <g>
          {/* Lavender wings */}
          <path d={wingFlap ? 'M14 28 L4 18 L12 34 Z' : 'M15 29 L6 23 L13 35 Z'} fill="#C4B5FD" stroke="#5EEAD4" strokeWidth="1" />
          <path d={wingFlap ? 'M38 28 L48 18 L40 34 Z' : 'M37 29 L46 23 L39 35 Z'} fill="#C4B5FD" stroke="#5EEAD4" strokeWidth="1" />
          {/* Body + lavender belly */}
          <ellipse cx="26" cy="34" rx="9.5" ry="8.5" fill="#5EEAD4" />
          <ellipse cx="26" cy="35" rx="5.5" ry="6" fill="#DDD6FE" />
          {/* Horns & ears */}
          <polygon points="18,12 16,5 22,10" fill="#C4B5FD" />
          <polygon points="34,12 36,5 30,10" fill="#C4B5FD" />
          <ellipse cx="14" cy="15" rx="3" ry="1.6" transform="rotate(-25 14 15)" fill="#5EEAD4" />
          <ellipse cx="38" cy="15" rx="3" ry="1.6" transform="rotate(25 38 15)" fill="#5EEAD4" />
          {/* Head */}
          <ellipse cx="26" cy="20" rx="12" ry="9.5" fill="#5EEAD4" />
          <EyePair lx={21} rx={31} y={19} r={2.8} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <path d="M23 23.5 Q26 25.5 29 23.5" stroke="#0F766E" strokeWidth="1.1" fill="none" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 18. DJ HEADPHONES DINO */}
      {buddy === 'dj_dino' && (
        <g>
          {/* Orange back spikes + tail */}
          <path d="M35 37 Q44 37 45 30 L37 32 Z" fill="#22C55E" />
          <ellipse cx="25" cy="34" rx="9.5" ry="8.5" fill="#22C55E" />
          <ellipse cx="23.5" cy="35" rx="5.5" ry="6" fill="#FDE047" />
          <ellipse cx="25.5" cy="20" rx="11.5" ry="9.5" fill="#4ADE80" />
          {/* Blue-orange-red over-ear headphones */}
          <path d="M13.5 18 C13.5 7.5 38.5 7.5 38.5 18" fill="none" stroke="#38BDF8" strokeWidth="2.8" />
          <rect x="11" y="15" width="4.2" height="7" rx="2" fill="#EF4444" />
          <rect x="36.8" y="15" width="4.2" height="7" rx="2" fill="#F97316" />
          {/* Happy closed-arc eyes & smile */}
          <path d="M18.5 18 Q20.5 15.5 22.5 18" stroke="#052E16" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <path d="M28.5 18 Q30.5 15.5 32.5 18" stroke="#052E16" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <path d="M20 23.5 Q25.5 26.5 31 23" stroke="#14532D" strokeWidth="1.2" fill="none" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 19. FLUFFY CINNAMON OWL */}
      {(buddy === 'fluffy_owl' || buddy === 'scholar_owl') && (
        <g>
          {/* Feet */}
          <path d="M21 39 V43 M18 43 H23 M31 39 V43 M29 43 H34" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
          {/* Wings */}
          <path d={wingFlap ? 'M12 24 L4 15 L12 31 Z' : 'M13 24 Q8 30 13 36 Z'} fill="#B45309" />
          <path d={wingFlap ? 'M40 24 L48 15 L40 31 Z' : 'M39 24 Q44 30 39 36 Z'} fill="#B45309" />
          {/* Round fluffy brown owl body */}
          <ellipse cx="26" cy="25" rx="14.5" ry="15" fill="#D97706" />
          <ellipse cx="26" cy="30" rx="9" ry="7.5" fill="#FDE68A" opacity="0.65" />
          {/* Fluffy brows */}
          <path d="M15 15 Q20 13 24 16" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M37 15 Q32 13 28 16" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <EyePair lx={20.5} rx={31.5} y={19.5} r={4} irisColor="#F59E0B" mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <polygon points="24.2,21.5 27.8,21.5 26,25" fill="#F97316" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={31} />
        </g>
      )}

      {/* 20. HONEY BEE */}
      {buddy === 'honey_bee' && (
        <g>
          {/* Translucent blue wings */}
          <ellipse cx="35" cy="17" rx="8" ry="4.8" transform="rotate(-24 35 17)" fill="#BAE6FD" opacity="0.82" stroke="#7DD3FC" strokeWidth="0.9" />
          <ellipse cx="32" cy="14" rx="6.5" ry="3.8" transform="rotate(-38 32 14)" fill="#E0F2FE" opacity="0.75" stroke="#7DD3FC" strokeWidth="0.8" />
          {/* Striped bee abdomen */}
          <ellipse cx="31" cy="31" rx="11" ry="8" fill="#FACC15" />
          <path d="M29 23.2 Q32 31 29 38.8" stroke="#78350F" strokeWidth="3.2" fill="none" />
          <path d="M35.5 24.5 Q38 31 35.5 37.5" stroke="#78350F" strokeWidth="2.8" fill="none" />
          {/* Antennae */}
          <path d="M18 13 Q16 7 14 6" stroke="#78350F" strokeWidth="1.5" fill="none" />
          <circle cx="14" cy="5.5" r="2" fill="#78350F" />
          <path d="M25 12 Q27 6 29 5" stroke="#78350F" strokeWidth="1.5" fill="none" />
          <circle cx="29" cy="5" r="2" fill="#78350F" />
          {/* Head */}
          <circle cx="21.5" cy="21" r="10.2" fill="#FDE047" />
          <EyePair lx={17.5} rx={25.5} y={20.5} r={2.8} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <ellipse cx="14" cy="23.5" rx="2" ry="1.1" fill="#FDA4AF" opacity="0.75" />
          <path d="M19 24.5 Q21.5 27.5 24 24.5 Z" fill="#9F1239" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 21. MINI ASTRONAUT */}
      {buddy === 'mini_astronaut' && (
        <g>
          {/* Orbit stars */}
          <circle cx="8" cy="12" r="1.5" fill="#FDE047" className="animate-pulse" />
          <circle cx="44" cy="14" r="1.3" fill="#38BDF8" className="animate-pulse" />
          {/* Suit & yellow-blue chest pack */}
          <rect x="17" y="29" width="18" height="12" rx="4.5" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" />
          <rect x="21" y="31" width="10" height="6.5" rx="2" fill="#38BDF8" stroke="#FACC15" strokeWidth="1.2" />
          <circle cx="26" cy="34.2" r="1.7" fill="#FACC15" />
          {/* Helmet */}
          <circle cx="26" cy="18" r="13" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.4" />
          <rect x="10.5" y="15" width="3" height="6.5" rx="1.4" fill="#FACC15" />
          <rect x="38.5" y="15" width="3" height="6.5" rx="1.4" fill="#FACC15" />
          <ellipse cx="26" cy="19.5" rx="9" ry="7.4" fill="#FFE4CC" stroke="#0284C7" strokeWidth="1.8" />
          <EyePair lx={22} rx={30} y={19.5} r={2.4} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <path d="M24 23 Q26 25 28 23" stroke="#1E293B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 22. HAPPY WEATHER CLOUD */}
      {buddy === 'happy_cloud' && (
        <g>
          {/* Dynamic weather effect above/below */}
          {weatherPhase === 'sun' && (
            <circle cx="41" cy="10" r="4.5" fill="#FACC15" />
          )}
          {weatherPhase === 'rainbow' && (
            <path d="M12 15 Q26 2 40 15" stroke="#EC4899" strokeWidth="2.5" fill="none" opacity="0.7" />
          )}
          {weatherPhase === 'rain' && (
            <g>
              <line x1="19" y1="38" x2="17" y2="43" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="26" y1="39" x2="24" y2="44" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="33" y1="38" x2="31" y2="43" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}
          {/* Fluffy white cloud */}
          <path
            d="M14 35 C8.5 35 6 29 10 25 C8 19 14 14 20 16 C22 10 31 10 33 16 C39 14 44 19 42 25 C46 29 43.5 35 38 35 Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
          <EyePair lx={21} rx={31} y={24.5} r={2.5} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <ellipse cx="16.5" cy="27.5" rx="2.3" ry="1.2" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="35.5" cy="27.5" rx="2.3" ry="1.2" fill="#FDA4AF" opacity="0.7" />
          <path d="M23 28 Q26 31.2 29 28" stroke="#334155" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={32} />
        </g>
      )}

      {/* 23. WIZARD SLIME / SPIRIT */}
      {buddy === 'wizard_slime' && (
        <g>
          {/* Wand magic sparkles */}
          {magicSpark && (
            <g>
              <polygon points="8,14 9.5,17 12.5,17 10,19 11,22 8,20 5,22 6,19 3.5,17 6.5,17" fill="#FDE047" />
              <circle cx="44" cy="14" r="2" fill="#38BDF8" />
            </g>
          )}
          {/* Robe & diamond clasp */}
          <path d="M16 41 L19 29 H33 L36 41 Z" fill="url(#tg-wizard-robe)" />
          <path d="M19 29 L26 35 L33 29" stroke="#BAE6FD" strokeWidth="1.6" fill="none" />
          <polygon points="26,31 28.5,34 26,37 23.5,34" fill="#7DD3FC" />
          {/* Cyan spirit face */}
          <ellipse cx="26" cy="22" rx="10" ry="8.5" fill="#7DD3FC" />
          <EyePair lx={22} rx={30} y={21.5} r={2.4} mood={mood} blinkClosed={blinkClosed} lookX={lookX} />
          <path d="M23.5 24.5 Q26 26.8 28.5 24.5" stroke="#0F172A" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          {/* Pointed purple wizard hat */}
          <path d="M13 18 Q26 1 39 18 Z" fill="#A78BFA" stroke="#7C3AED" strokeWidth="0.9" />
          <ellipse cx="26" cy="18" rx="14.5" ry="2.8" fill="#8B5CF6" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* 24. GAMER GIRL (Purple hair + rainbow headphones + controller) */}
      {(buddy === 'gamer_girl' || buddy === 'boba_tea') && (
        <g>
          {/* Shoulders & controller */}
          <ellipse cx="26" cy="36" rx="10.5" ry="6.5" fill="#38BDF8" />
          {/* Purple hair */}
          <ellipse cx="26" cy="19" rx="12.5" ry="11" fill="#A78BFA" />
          {/* Rainbow headphones */}
          <path d="M12.5 20 C12.5 7 39.5 7 39.5 20" fill="none" stroke="#7DD3FC" strokeWidth="2.8" />
          <rect x="10" y="16" width="4" height="7" rx="2" fill="#F472B6" />
          <rect x="38" y="16" width="4" height="7" rx="2" fill="#F472B6" />
          <path d="M39 22 Q34 27 29 27" stroke="#38BDF8" strokeWidth="1.2" fill="none" />
          {/* Face */}
          <ellipse cx="26" cy="21.5" rx="9.5" ry="7.8" fill="#FFE4CC" />
          {/* Purple hair swoop */}
          <path d="M16.5 19 Q22 14 29 17.5 Q33 14.5 35.5 19" fill="#A78BFA" />
          {/* Star eyes */}
          <polygon points="21.5,17.5 22.7,19.8 25,20.2 22.7,21 21.5,23.2 20.3,21 18,20.2 20.3,19.8" fill="#8B5CF6" />
          <polygon points="30.5,17.5 31.7,19.8 34,20.2 31.7,21 30.5,23.2 29.3,21 27,20.2 29.3,19.8" fill="#8B5CF6" />
          <circle cx="18.2" cy="23.5" r="2" fill="#FDA4AF" />
          <circle cx="33.8" cy="23.5" r="2" fill="#FDA4AF" />
          <path d="M23 24 Q26 28 29 24 Z" fill="#E11D48" />
          {/* Purple game controller */}
          <rect x="17" y="34" width="18" height="7" rx="3.2" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="0.9" />
          <circle cx="21" cy="37.5" r="1.2" fill="#FACC15" />
          <circle cx="31" cy="36.5" r="0.9" fill="#4ADE80" />
          <circle cx="33" cy="38.2" r="0.9" fill="#F472B6" />
          <OutfitOverlay outfit={outfit} color={primaryColor} yBase={30} />
        </g>
      )}

      {/* Hat & Extra Accessories */}
      <HatOverlay hat={hat} color={primaryColor} y={3} />
      <ExtraAccessoryOverlay
        extra={extraAccessory}
        glassesForce={readingGlassesOn || activeAction === 'read_book'}
        eyeY={20}
        wandWave={magicSpark || activeAction === 'magic'}
      />

      {/* Active Rich Action Props & Facial Expressions */}
      {activeAction === 'angry' && (
        <g>
          <line x1="16" y1="15" x2="23" y2="18" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="36" y1="15" x2="29" y2="18" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M40 9 L42 6 L44 9 L42 12 Z" fill="#EF4444" />
        </g>
      )}
      {activeAction === 'cry' && (
        <g>
          <path d="M18 23 Q17 27 18.5 30" stroke="#38BDF8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M34 23 Q35 27 33.5 30" stroke="#38BDF8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      )}
      {activeAction === 'eye_roll' && (
        <g>
          <circle cx="20" cy="18" r="1.4" fill="#0F172A" />
          <circle cx="32" cy="18" r="1.4" fill="#0F172A" />
        </g>
      )}
      {activeAction === 'facepalm' && (
        <g>
          <ellipse cx="26" cy="21" rx="4.5" ry="3.2" fill="#FDBA74" stroke="#EA580C" strokeWidth="0.7" />
        </g>
      )}
      {activeAction === 'think' && (
        <g>
          <circle cx="42" cy="14" r="1.4" fill="#E2E8F0" />
          <circle cx="45.5" cy="9.5" r="2.2" fill="#E2E8F0" />
        </g>
      )}
      {activeAction === 'sing_mic' && (
        <g transform="translate(35, 22)">
          <line x1="2" y1="16" x2="6" y2="5" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="6.5" cy="4" r="3.2" fill="#64748B" stroke="#E2E8F0" strokeWidth="0.8" />
        </g>
      )}
      {activeAction === 'play_guitar' && (
        <g transform="translate(10, 27) rotate(-18)">
          <ellipse cx="14" cy="9" rx="7" ry="4.5" fill="#F97316" stroke="#9A3412" strokeWidth="0.9" />
          <circle cx="14" cy="9" r="1.8" fill="#431407" />
          <rect x="20" y="7.8" width="11" height="2.4" rx="1" fill="#78350F" />
        </g>
      )}
      {activeAction === 'play_drums' && (
        <g>
          <rect x="14" y="34" width="24" height="9" rx="2.5" fill="#EF4444" stroke="#FACC15" strokeWidth="1" />
          <ellipse cx="26" cy="34" rx="12" ry="2.2" fill="#FFFBEB" />
          <line x1="12" y1="25" x2="22" y2="33.5" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="40" y1="25" x2="30" y2="33.5" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {activeAction === 'water_plants' && (
        <g transform="translate(34, 24)">
          <rect x="2" y="6" width="9" height="7" rx="2" fill="#38BDF8" stroke="#0284C7" strokeWidth="0.8" />
          <path d="M2 8 L-3 5" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="-4.5" cy="9" r="1" fill="#7DD3FC" />
          <circle cx="-5.5" cy="12" r="1" fill="#7DD3FC" />
          <path d="M-8 17 Q-8 12 -5 12 M-8 17 Q-8 13 -11 13" stroke="#22C55E" strokeWidth="1.6" fill="none" />
        </g>
      )}
      {(activeAction === 'offer_rose' || activeAction === 'smell_flower') && (
        <g transform="translate(36, 23)">
          <line x1="0" y1="15" x2="3" y2="5" stroke="#16A34A" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="3.5" cy="3.5" r="3.4" fill="#F43F5E" />
          <circle cx="3.5" cy="3.5" r="1.4" fill="#FDA4AF" />
        </g>
      )}
      {activeAction === 'read_book' && (
        <g transform="translate(15, 32)">
          <path d="M0 2 Q5.5 0 11 2 V11 Q5.5 9 0 11 Z" fill="#F8FAFC" stroke="#0284C7" strokeWidth="1" />
          <path d="M11 2 Q16.5 0 22 2 V11 Q16.5 9 11 11 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" />
        </g>
      )}
      {activeAction === 'camera_pose' && (
        <g transform="translate(18, 31)">
          <rect x="0" y="2" width="16" height="10" rx="2.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="0.9" />
          <circle cx="8" cy="7" r="3.2" fill="#38BDF8" stroke="#E2E8F0" strokeWidth="0.8" />
          <circle cx="13" cy="4" r="1" fill="#FDE047" />
        </g>
      )}
      {activeAction === 'gift_box' && (
        <g transform="translate(17, 31)">
          <rect x="0" y="3" width="18" height="10" rx="1.8" fill="#EC4899" stroke="#BE185D" strokeWidth="0.8" />
          <rect x="-1" y="1" width="20" height="3.2" rx="1.2" fill="#F472B6" />
          <rect x="7.5" y="1" width="3" height="12" fill="#FACC15" />
        </g>
      )}
      {activeAction === 'cook_pot' && (
        <g transform="translate(15, 32)">
          <rect x="2" y="4" width="18" height="8" rx="3" fill="#475569" stroke="#CBD5E1" strokeWidth="0.8" />
          <path d="M5 1 Q6.5 -2 5 -4 M11 1 Q12.5 -2 11 -4 M16 1 Q17.5 -2 16 -4" stroke="#E2E8F0" strokeWidth="1.1" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
