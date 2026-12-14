import React from 'react';
import {
  DeskBuddyAccessory,
  DeskBuddyAction,
  DeskBuddyGlassesStyle,
  DeskBuddyId,
  DeskBuddyOutfit,
} from '../types/keyboard';

export interface DeskBuddyCatalogItem {
  id: Exclude<DeskBuddyId, 'none'>;
  name: string;
  bnTitle: string;
  bnDesc: string;
  badge: string;
  defaultPrimaryColor: string;
  defaultOutfitColor: string;
  defaultHasSunglasses?: boolean;
}

export const DESK_BUDDY_CATALOG: DeskBuddyCatalogItem[] = [
  {
    id: 'talgol_photo_boy',
    name: 'TalGol Red Shirt Buddy',
    bnTitle: 'লাল পোশাকের TalGol বয়',
    bnDesc: 'লাল শার্ট, TalGol পেন কাপ, হাসিখুশি গাছ, 10:25 ঘড়ি ও কমপ্যাক্ট RGB কীবোর্ডে বাম-ডান হাতে টাইপিং',
    badge: 'লাল পোশাক',
    defaultPrimaryColor: '#38BDF8',
    defaultOutfitColor: '#DC2626',
  },
  {
    id: 'talgol_3d_boy',
    name: 'TalGol White Shirt Buddy',
    bnTitle: 'সাদা পোশাকের TalGol বয়',
    bnDesc: 'সাদা শার্ট, TalGol পেন কাপ, হাসিখুশি গাছ, 10:25 ঘড়ি ও ফুল-সাইজ RGB নিয়ন ডেস্কে বাম-ডান হাতে টাইপিং',
    badge: 'সাদা পোশাক',
    defaultPrimaryColor: '#06B6D4',
    defaultOutfitColor: '#F8FAFC',
  },
];

export interface DeskBuddyActivityMeta {
  id: DeskBuddyAction;
  bnLabel: string;
  emoji: string;
}

export const DESK_BUDDY_EXTRA_ACTIVITIES: DeskBuddyActivityMeta[] = [
  { id: 'magic', bnLabel: 'হাত দিয়ে ম্যাজিক দেখানো', emoji: '🪄' },
  { id: 'scatter_flowers', bnLabel: 'ফুল ছড়িয়ে দেওয়া', emoji: '🌸' },
  { id: 'water_plants', bnLabel: 'পানি ঢালা', emoji: '🚿' },
  { id: 'sing_song', bnLabel: 'গান গাওয়া', emoji: '🎶' },
  { id: 'cry', bnLabel: 'চোখে পানি নিয়ে কাঁদা', emoji: '😭' },
  { id: 'laugh', bnLabel: 'প্রাণ খুলে হাসা', emoji: '🤣' },
  { id: 'rainbow', bnLabel: 'রংধনু তৈরি করা', emoji: '🌈' },
  { id: 'confetti', bnLabel: 'চারদিকে রঙিন কাগজ ছড়ানো', emoji: '🎊' },
  { id: 'mouth_bubbles', bnLabel: 'মুখ দিয়ে বুদবুদ ছাড়া', emoji: '🫧' },
  { id: 'heart_hands', bnLabel: 'হাত দিয়ে হার্ট তৈরি করা', emoji: '🫶' },
  { id: 'butterflies', bnLabel: 'হাত থেকে প্রজাপতি উড়িয়ে দেওয়া', emoji: '🦋' },
  { id: 'sleep_snore', bnLabel: 'ঘুমিয়ে পড়বে, নাক ডাকবে', emoji: '😴' },
  { id: 'surprised', bnLabel: 'অবাক হয়ে তাকাবে', emoji: '😲' },
  { id: 'angry', bnLabel: 'রাগ করে মুখ লাল করা', emoji: '😡' },
  { id: 'shy', bnLabel: 'লজ্জা পেয়ে মুখ ঢাকবে', emoji: '🙈' },
  { id: 'yawn_sneeze', bnLabel: 'হাই তুলবে ও হাঁচি দেবে', emoji: '🤧' },
  { id: 'dance', bnLabel: 'নিজের জায়গায় দাঁড়িয়ে নাচবে', emoji: '🕺' },
  { id: 'clap', bnLabel: 'হাততালি দেবে', emoji: '👏' },
  { id: 'facepalm', bnLabel: 'নিজের কপালে হাত মারবে', emoji: '🤦' },
  { id: 'eye_roll', bnLabel: 'চোখ ঘুরিয়ে তাকাবে', emoji: '🙄' },
  { id: 'sing_mic', bnLabel: 'মাইক্রোফোন হাতে গান গাইবে', emoji: '🎤' },
  { id: 'play_guitar', bnLabel: 'গিটার বাজাবে', emoji: '🎸' },
  { id: 'play_drums', bnLabel: 'ড্রাম বাজাবে', emoji: '🥁' },
  { id: 'music_dance', bnLabel: 'গানের তালে নাচবে', emoji: '💃' },
  { id: 'whistle', bnLabel: 'শিস দেবে', emoji: '😗' },
  { id: 'dj_wave', bnLabel: 'DJ-এর মতো হাত নাড়াবে', emoji: '🎧' },
  { id: 'blow_bubbles', bnLabel: 'চারদিকে বুদবুদ ছড়াবে', emoji: '🫧' },
  { id: 'rain_dance', bnLabel: 'বৃষ্টিতে নাচবে', emoji: '🌧️' },
  { id: 'smell_flower', bnLabel: 'ফুলের ঘ্রাণ নেবে', emoji: '🌷' },
  { id: 'snowfall', bnLabel: 'চারদিকে তুষার পড়বে', emoji: '❄️' },
  { id: 'shed_leaves', bnLabel: 'গাছের পাতা ঝরাবে', emoji: '🍂' },
  { id: 'offer_rose', bnLabel: 'ব্যবহারকারীর দিকে গোলাপ এগিয়ে দেবে', emoji: '🌹' },
  { id: 'welcome_wave', bnLabel: 'হাত নেড়ে স্বাগত জানাবে', emoji: '👋' },
  { id: 'think', bnLabel: 'মাথায় হাত দিয়ে চিন্তা করবে', emoji: '🤔' },
  { id: 'read_book', bnLabel: 'হাতে বই নিয়ে পড়বে', emoji: '📖' },
  { id: 'camera_pose', bnLabel: 'ক্যামেরা দিয়ে ছবি তুলবে', emoji: '📸' },
  { id: 'gift_box', bnLabel: 'একটি গিফট বক্স খুলে চমক দেখাবে', emoji: '🎁' },
];

export type BuddyFunctionalReaction =
  | 'none'
  | 'enter'
  | 'space'
  | 'backspace'
  | 'shift'
  | 'numpad'
  | 'edit'
  | 'symbol';

export type BuddyIdleSubState = 'calm' | 'coffee' | 'music';

export interface DeskBuddyRendererProps {
  buddyId: DeskBuddyId;
  sizePx?: number;
  widthPx?: number;
  primaryColor?: string;
  outfit?: DeskBuddyOutfit;
  outfitColor?: string;
  hatEnabled?: boolean;
  hat?: DeskBuddyAccessory;
  hatColor?: string;
  glassesEnabled?: boolean;
  glassesStyle?: DeskBuddyGlassesStyle;
  glassesColor?: string;
  isTyping?: boolean;
  typingSpeedCps?: number;
  typingZone?: 'left' | 'center' | 'right';
  idleSubState?: BuddyIdleSubState;
  functionalReaction?: BuddyFunctionalReaction;
  activeActivity?: DeskBuddyAction;
  animationSpeed?: number;
  className?: string;
}

function normalizeBuddyId(id: DeskBuddyId): 'talgol_photo_boy' | 'talgol_3d_boy' {
  if (id === 'talgol_3d_boy' || id === 'white_shirt_boy' || id === 'coder_girl') {
    return 'talgol_3d_boy';
  }
  return 'talgol_photo_boy';
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 190;
}

export const DeskBuddyRenderer: React.FC<DeskBuddyRendererProps> = ({
  buddyId,
  sizePx = 56,
  widthPx,
  primaryColor = '#38BDF8',
  outfit = 'none',
  outfitColor,
  hatEnabled = false,
  hat = 'cap',
  hatColor = '#F59E0B',
  glassesEnabled = false,
  glassesStyle = 'cool_shades',
  glassesColor = '#0F172A',
  isTyping = false,
  typingSpeedCps = 3,
  typingZone = 'center',
  idleSubState = 'calm',
  functionalReaction = 'none',
  activeActivity = 'idle',
  animationSpeed = 1,
  className = '',
}) => {
  if (buddyId === 'none') return null;
  const kind = normalizeBuddyId(buddyId);
  const isWhiteBuddy = kind === 'talgol_3d_boy';
  const speedScale = Math.max(0.45, Math.min(2.4, animationSpeed || 1));
  const tapSpeedMs = Math.max(
    110,
    Math.round((isTyping ? Math.max(145, 430 - typingSpeedCps * 28) : 900) / speedScale)
  );

  // Position-aware left & right typing logic
  const leftHandTyping = isTyping && (typingZone === 'left' || typingZone === 'center');
  const rightHandTyping = isTyping && (typingZone === 'right' || typingZone === 'center');
  const gazeShiftX = typingZone === 'left' ? -3.4 : typingZone === 'right' ? 3.4 : 0;
  const bodyLeanDeg = isTyping
    ? typingZone === 'left'
      ? -2.2
      : typingZone === 'right'
      ? 2.2
      : 0
    : 0;

  // Gesture categorization across all 37 activities & reactions
  const isDancing =
    activeActivity === 'dance' ||
    activeActivity === 'music_dance' ||
    activeActivity === 'rain_dance' ||
    activeActivity === 'dj_wave';
  const isSleeping = activeActivity === 'sleep_snore' || activeActivity === 'tired_lie';
  const isAngry = activeActivity === 'angry';
  const isCrying = activeActivity === 'cry';
  const isLaughing = activeActivity === 'laugh';
  const isSurprised = activeActivity === 'surprised';
  const isShy = activeActivity === 'shy';
  const isMusicIdle = !isTyping && activeActivity === 'idle' && idleSubState === 'music';
  const isCoffeeIdle = !isTyping && activeActivity === 'idle' && idleSubState === 'coffee';

  const isRightArmWaveGesture =
    activeActivity === 'welcome_wave' ||
    activeActivity === 'offer_rose' ||
    activeActivity === 'sing_mic' ||
    activeActivity === 'magic' ||
    activeActivity === 'gift_box' ||
    activeActivity === 'smell_flower' ||
    activeActivity === 'camera_pose' ||
    activeActivity === 'water_plants';

  const isBothArmsUpGesture =
    activeActivity === 'heart_hands' ||
    activeActivity === 'clap' ||
    isDancing ||
    activeActivity === 'confetti' ||
    activeActivity === 'scatter_flowers' ||
    activeActivity === 'butterflies' ||
    activeActivity === 'rainbow';

  const isThinkGesture = activeActivity === 'think';
  const isFacepalmGesture = activeActivity === 'facepalm';
  const isGuitarOrBook =
    activeActivity === 'play_guitar' ||
    activeActivity === 'play_drums' ||
    activeActivity === 'read_book';

  const bodyAnimClass = isDancing
    ? 'animate-talgol-buddy-dance'
    : functionalReaction === 'enter' || functionalReaction === 'shift'
    ? 'animate-talgol-buddy-hop'
    : isSleeping
    ? 'animate-talgol-buddy-sleep'
    : isTyping
    ? 'animate-talgol-buddy-breathe'
    : '';

  const effectiveHat = hatEnabled && hat !== 'none' ? hat : 'none';
  const effectiveGlasses: DeskBuddyGlassesStyle | 'none' = glassesEnabled ? glassesStyle : 'none';

  const aspectW = 192;
  const aspectH = 96;
  const renderedWidth =
    typeof widthPx === 'number' && widthPx > 0
      ? Math.round(widthPx)
      : Math.round((sizePx * aspectW) / aspectH);

  // Explicit Red (#DC2626) for Red Buddy, White (#F8FAFC) for White Buddy (respecting custom outfitColor override if changed)
  const resolvedOutfitColor =
    outfitColor && outfitColor !== '#7C3AED'
      ? outfitColor
      : isWhiteBuddy
      ? '#F8FAFC'
      : '#DC2626';

  const shirtColor = resolvedOutfitColor;
  const isWhiteShirtVisual = isLightHex(shirtColor);
  const shirtStroke = isWhiteShirtVisual ? '#94A3B8' : 'rgba(15, 23, 42, 0.45)';
  const shirtSeamColor = isWhiteShirtVisual ? '#CBD5E1' : '#991B1B';
  const shirtButtonColor = isWhiteShirtVisual ? '#475569' : '#FDE68A';

  const skinColor = isWhiteBuddy ? '#F8CAA8' : '#EFC09E';
  const skinShade = '#D99E79';

  // Articulated arm transforms & reach targets
  const leftArmGestureTransform = isBothArmsUpGesture
    ? 'translate(7, -14) rotate(36 42 54)'
    : isShy
    ? 'translate(8, -22) rotate(48 42 54)'
    : isGuitarOrBook
    ? 'translate(10, -4) rotate(-14 42 54)'
    : isTyping
    ? typingZone === 'left'
      ? 'translate(-13, 0) rotate(8 42 54)'
      : typingZone === 'center'
      ? 'translate(4, 1) rotate(-6 42 54)'
      : 'translate(-2, 0)'
    : '';

  const rightArmGestureTransform = isRightArmWaveGesture
    ? 'translate(5, -18) rotate(-42 84 54)'
    : isBothArmsUpGesture
    ? 'translate(-7, -14) rotate(-36 84 54)'
    : isShy
    ? 'translate(-8, -22) rotate(-48 84 54)'
    : isThinkGesture || isFacepalmGesture
    ? 'translate(-12, -26) rotate(-56 84 54)'
    : isGuitarOrBook
    ? 'translate(-10, -4) rotate(14 84 54)'
    : isTyping
    ? typingZone === 'right'
      ? 'translate(13, 0) rotate(-8 84 54)'
      : typingZone === 'center'
      ? 'translate(-4, 1) rotate(6 84 54)'
      : 'translate(2, 0)'
    : '';

  const leftArmAnimClass = isBothArmsUpGesture
    ? activeActivity === 'clap' || activeActivity === 'heart_hands'
      ? 'animate-talgol-buddy-arm-clap'
      : 'animate-talgol-buddy-arm-cheer'
    : leftHandTyping
    ? 'animate-talgol-buddy-hand-left'
    : '';

  const rightArmAnimClass = isRightArmWaveGesture
    ? 'animate-talgol-buddy-arm-wave'
    : isBothArmsUpGesture
    ? activeActivity === 'clap' || activeActivity === 'heart_hands'
      ? 'animate-talgol-buddy-arm-clap'
      : 'animate-talgol-buddy-arm-cheer'
    : rightHandTyping
    ? 'animate-talgol-buddy-hand-right'
    : '';

  const headTiltDeg = isThinkGesture
    ? -6
    : isSleeping
    ? 8
    : isLaughing
    ? -4
    : isTyping
    ? typingZone === 'left'
      ? -3.5
      : typingZone === 'right'
      ? 3.5
      : 0
    : 0;

  const hasCustomOutfit = outfit !== 'none';

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none pointer-events-none ${className}`}
      style={
        {
          width: `${renderedWidth}px`,
          height: `${sizePx}px`,
          '--talgol-buddy-tap-ms': `${tapSpeedMs}ms`,
          '--talgol-buddy-speed': `${(1 / speedScale).toFixed(2)}s`,
        } as React.CSSProperties
      }
      aria-label={kind}
    >
      <svg
        viewBox={`0 0 ${aspectW} ${aspectH}`}
        className="w-full h-full overflow-visible drop-shadow-[0_3px_8px_rgba(2,6,23,0.42)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`rgbKb_${kind}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="22%" stopColor="#F59E0B" />
            <stop offset="45%" stopColor="#22C55E" />
            <stop offset="68%" stopColor="#06B6D4" />
            <stop offset="86%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
          <linearGradient id={`deskNeon_${kind}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="50%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <pattern id={`redPlaid_${kind}`} width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill={shirtColor} />
            <line x1="0" y1="2" x2="8" y2="2" stroke="#7F1D1D" strokeWidth="1.2" opacity="0.5" />
            <line x1="0" y1="6" x2="8" y2="6" stroke="#FCA5A5" strokeWidth="0.6" opacity="0.4" />
            <line x1="2" y1="0" x2="2" y2="8" stroke="#1E1B4B" strokeWidth="1.1" opacity="0.38" />
            <line x1="6" y1="0" x2="6" y2="8" stroke="#FFFFFF" strokeWidth="0.5" opacity="0.32" />
          </pattern>
        </defs>

        {/* === CHARACTER & DESK GROUP (Centered cleanly in 192x96) === */}
        <g transform={`translate(${aspectW / 2 - 63}, 2)`}>
          {/* 1. Gaming Chair Behind Character */}
          <g className={bodyAnimClass}>
            <path
              d="M40,72 L42,34 Q43,23 63,23 Q83,23 84,34 L86,72 Z"
              fill="#0F172A"
              stroke="#0EA5E9"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M45,35 Q47,28 63,28 Q79,28 81,35 L79,53 L47,53 Z"
              fill="#1E293B"
            />
          </g>

          {/* 2. Desk Surface & Left/Right Props (Both Buddies Share Authentic TalGol Desk) */}
          <g>
            {/* Desk Base Bar */}
            <rect
              x="-30"
              y="75"
              width="186"
              height="13"
              rx="6"
              fill={isWhiteBuddy ? '#0F172A' : '#78350F'}
              stroke="#38BDF8"
              strokeWidth="1.3"
            />
            {/* Glowing Cyan Neon Rim */}
            <rect
              x="-28"
              y="81"
              width="182"
              height="3.2"
              rx="1.6"
              fill={`url(#deskNeon_${kind})`}
            />
            {/* Front TalGol Keyboard Desk Badge */}
            <rect x="33" y="81" width="60" height="8" rx="3" fill="#1E293B" stroke="#38BDF8" strokeWidth="0.8" />
            <text
              x="63"
              y="86.8"
              textAnchor="middle"
              fontSize="5.2"
              fontWeight="800"
              fill="#FFFFFF"
            >
              TalGol Keyboard
            </text>

            {/* Left TalGol Pen Holder Cup */}
            <rect
              x="-24"
              y="55"
              width="14.5"
              height="20"
              rx="3.5"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              strokeWidth="0.9"
            />
            <line x1="-20.5" y1="55" x2="-22" y2="45" stroke="#0F172A" strokeWidth="1.9" strokeLinecap="round" />
            <line x1="-17.5" y1="55" x2="-17.5" y2="44" stroke="#2563EB" strokeWidth="1.9" strokeLinecap="round" />
            <line x1="-14.5" y1="55" x2="-13" y2="46" stroke="#EF4444" strokeWidth="1.7" strokeLinecap="round" />
            <line x1="-12" y1="55" x2="-10" y2="47" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
            <text x="-16.8" y="65.5" textAnchor="middle" fontSize="3.8" fontWeight="900" fill="#1D4ED8">
              TalGol
            </text>
            <text x="-16.8" y="69.5" textAnchor="middle" fontSize="2.7" fontWeight="800" fill="#0F172A">
              Keyboard
            </text>

            {/* Smiling Potted Plant */}
            <rect
              x="-7"
              y="62"
              width="13"
              height="13"
              rx="3.5"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="0.9"
            />
            <circle cx="-3" cy="67.5" r="0.95" fill="#0F172A" />
            <circle cx="2" cy="67.5" r="0.95" fill="#0F172A" />
            <circle cx="-4.3" cy="69" r="0.8" fill="#FDA4AF" />
            <circle cx="3.3" cy="69" r="0.8" fill="#FDA4AF" />
            <path d="M-2.2,70 Q-0.5,72 1.2,70" fill="none" stroke="#0F172A" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M-0.5,62 Q-7.5,52 -4,47.5 Q1,52 -0.5,62 Z" fill="#22C55E" />
            <path d="M-0.5,62 Q-0.5,48.5 3.5,47.5 Q6,54 -0.5,62 Z" fill="#16A34A" />
            <path d="M-0.5,62 Q7,53 8.5,50 Q6,59 -0.5,62 Z" fill="#4ADE80" />

            {/* Right Digital Clock 10:25 :) */}
            <rect
              x="120"
              y="59.5"
              width="31"
              height="15.5"
              rx="5"
              fill="#E2E8F0"
              stroke="#38BDF8"
              strokeWidth="1.1"
            />
            <rect x="122.5" y="62" width="26" height="10.5" rx="3.2" fill="#060913" />
            <text
              x="132"
              y="69.2"
              textAnchor="middle"
              fontSize="6.1"
              fontWeight="800"
              fill="#22D3EE"
              fontFamily="monospace"
            >
              10:25
            </text>
            <circle cx="143" cy="65.8" r="0.7" fill="#22D3EE" />
            <circle cx="145.5" cy="65.8" r="0.7" fill="#22D3EE" />
            <path d="M142.5,68.2 Q144.2,70.2 146,68.2" fill="none" stroke="#22D3EE" strokeWidth="0.8" strokeLinecap="round" />
          </g>

          {/* 3. Torso, Collared Shirt & Head */}
          <g
            className={bodyAnimClass}
            transform={`rotate(${bodyLeanDeg} 63 64)`}
            style={{ transition: 'transform 120ms ease-out' }}
          >
            {/* Shoulders & Shirt */}
            <path
              d="M36,75 Q37,49 52,47 L74,47 Q89,49 90,75 Z"
              fill={!isWhiteShirtVisual && resolvedOutfitColor === '#DC2626' ? `url(#redPlaid_${kind})` : shirtColor}
              stroke={shirtStroke}
              strokeWidth="1.1"
            />
            {/* Shirt Collar, Placket, Pocket & Buttons */}
            <path d="M53,47 L63,54 L73,47" fill="none" stroke={shirtSeamColor} strokeWidth="1.3" strokeLinejoin="round" />
            <line x1="63" y1="54" x2="63" y2="73" stroke={shirtSeamColor} strokeWidth="1" />
            <circle cx="63" cy="58.5" r="0.95" fill={shirtButtonColor} />
            <circle cx="63" cy="64" r="0.95" fill={shirtButtonColor} />
            <circle cx="63" cy="69.5" r="0.95" fill={shirtButtonColor} />
            <rect x="69" y="57.5" width="9" height="9" rx="1.2" fill="none" stroke={shirtSeamColor} strokeWidth="0.85" />

            {/* Optional Custom Outfit Extras */}
            {hasCustomOutfit && outfit === 'hoodie' && (
              <>
                <path d="M51,48 Q63,56 75,48" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.45" />
                <line x1="57" y1="52" x2="56.5" y2="63" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="69" y1="52" x2="69.5" y2="63" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
              </>
            )}
            {outfit === 'cape' && (
              <path d="M35,51 L27,76 L99,76 L91,51 Q63,56 35,51 Z" fill={shirtColor} opacity="0.85" />
            )}
            {outfit === 'scarf' && (
              <>
                <path d="M50,47 Q63,55 76,47 L77,53 Q63,59 49,53 Z" fill={primaryColor} />
                <path d="M65,52 L69,67 L62,67 Z" fill={primaryColor} />
              </>
            )}
            {outfit === 'bowtie' && (
              <g transform="translate(63,51)">
                <polygon points="-7,-3.5 0,0 -7,3.5" fill={primaryColor} />
                <polygon points="7,-3.5 0,0 7,3.5" fill={primaryColor} />
                <circle cx="0" cy="0" r="1.8" fill="#F8FAFC" />
              </g>
            )}
            {outfit === 'vest' && (
              <path d="M51,47 L57,74 L44,74 Z M75,47 L69,74 L82,74 Z" fill="#0F172A" opacity="0.55" />
            )}
            {outfit === 'kimono' && (
              <path d="M52,47 L69,74 M74,47 L57,74" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
            )}

            {/* Neck */}
            <rect x="58.5" y="40" width="9" height="9" rx="3" fill={skinShade} />

            {/* Head, Hair, Groomed Beard & Expressions */}
            <g
              transform={`translate(${gazeShiftX}, 0) rotate(${headTiltDeg} 63 32)`}
              className={activeActivity === 'sing_song' || activeActivity === 'sing_mic' ? 'animate-talgol-buddy-head-nod' : ''}
              style={{ transition: 'transform 130ms ease-out' }}
            >
              {/* Ears */}
              <ellipse cx="47" cy="30.5" rx="2.8" ry="4" fill={skinShade} />
              <ellipse cx="79" cy="30.5" rx="2.8" ry="4" fill={skinShade} />

              {/* Head Silhouette */}
              <ellipse
                cx="63"
                cy="29.5"
                rx={15.2}
                ry={16.5}
                fill={isAngry ? '#FCA5A5' : skinColor}
              />

              {/* Styled Voluminous Dark Hair matching Reference */}
              <path
                d="M46.5,27 Q45,10 63,8.5 Q81,10 79.5,27 Q76,18 69,19.5 Q62.5,14 55.5,19.5 Q50,18 46.5,27 Z"
                fill="#1C1412"
              />
              <path
                d="M52,14 Q60,9 71,13"
                fill="none"
                stroke="#4A352E"
                strokeWidth="1.2"
                strokeLinecap="round"
              />

              {/* Stylish Groomed Beard & Mustache matching Reference */}
              <path
                d="M48.5,31 Q49,44 63,46 Q77,44 77.5,31 Q74.5,38.5 63,40.5 Q51.5,38.5 48.5,31 Z"
                fill="#241917"
                opacity="0.88"
              />
              <path
                d="M57,35.8 Q63,34.2 69,35.8"
                fill="none"
                stroke="#241917"
                strokeWidth="1.8"
                strokeLinecap="round"
              />

              {/* Cheeks / Blush */}
              <ellipse
                cx="53"
                cy="33.5"
                rx="3"
                ry="1.7"
                fill={isAngry ? '#EF4444' : '#FB7185'}
                opacity={isShy || isLaughing || isAngry ? 0.78 : 0.32}
              />
              <ellipse
                cx="73"
                cy="33.5"
                rx="3"
                ry="1.7"
                fill={isAngry ? '#EF4444' : '#FB7185'}
                opacity={isShy || isLaughing || isAngry ? 0.78 : 0.32}
              />

              {/* Eyes */}
              {isSleeping ? (
                <g stroke="#1E293B" strokeWidth="1.6" fill="none" strokeLinecap="round">
                  <path d="M53,28.5 Q56,31 59,28.5" />
                  <path d="M67,28.5 Q70,31 73,28.5" />
                </g>
              ) : isLaughing ? (
                <g stroke="#1E293B" strokeWidth="1.8" fill="none" strokeLinecap="round">
                  <path d="M53,28.5 Q56,25.5 59,28.5" />
                  <path d="M67,28.5 Q70,25.5 73,28.5" />
                </g>
              ) : (
                <g>
                  <ellipse cx="56" cy="28" rx="3" ry={isSurprised ? 3.2 : 2.3} fill="#FFFFFF" />
                  <ellipse cx="70" cy="28" rx="3" ry={isSurprised ? 3.2 : 2.3} fill="#FFFFFF" />
                  <circle
                    cx={56 + gazeShiftX * 0.28}
                    cy={activeActivity === 'eye_roll' ? 26.8 : 28}
                    r="1.9"
                    fill="#1C1412"
                  />
                  <circle
                    cx={70 + gazeShiftX * 0.28}
                    cy={activeActivity === 'eye_roll' ? 26.8 : 28}
                    r="1.9"
                    fill="#1C1412"
                  />
                  <circle cx={55.3 + gazeShiftX * 0.28} cy={27.3} r="0.7" fill="#FFFFFF" />
                  <circle cx={69.3 + gazeShiftX * 0.28} cy={27.3} r="0.7" fill="#FFFFFF" />
                </g>
              )}

              {/* Eyebrows */}
              <g stroke="#1C1412" strokeWidth="1.45" strokeLinecap="round">
                <line x1="52.2" y1={isAngry ? 25 : 23.8} x2="59.2" y2={isAngry ? 26.5 : 23.4} />
                <line x1="66.8" y1={isAngry ? 26.5 : 23.4} x2="73.8" y2={isAngry ? 25 : 23.8} />
              </g>

              {/* Crying Animated Tears */}
              {isCrying && (
                <g fill="#38BDF8">
                  <path d="M54.5,31 Q52.5,36 54.5,39 Q56.5,36 54.5,31 Z" className="animate-talgol-buddy-tear" />
                  <path d="M71.5,31 Q69.5,36 71.5,39 Q73.5,36 71.5,31 Z" className="animate-talgol-buddy-tear" />
                </g>
              )}

              {/* Mouth */}
              {isSurprised ? (
                <ellipse cx="63" cy="38.2" rx="2.4" ry="3.1" fill="#991B1B" />
              ) : isLaughing || activeActivity === 'sing_mic' || activeActivity === 'sing_song' ? (
                <path d="M58.5,36.8 Q63,43 67.5,36.8 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.9" />
              ) : isCrying || isAngry ? (
                <path d="M59,39.8 Q63,36.8 67,39.8" fill="none" stroke="#FCA5A5" strokeWidth="1.4" strokeLinecap="round" />
              ) : activeActivity === 'whistle' ? (
                <circle cx="63" cy="38.5" r="1.7" fill="#FDA4AF" />
              ) : (
                <path
                  d="M59.2,37.8 Q63,40.4 66.8,37.8"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              )}

              {/* Optional Glasses Overlay (Only when user turns on Glasses) */}
              {effectiveGlasses !== 'none' && (
                <g>
                  {effectiveGlasses === 'cool_shades' && (
                    <g>
                      <rect x="49.5" y="25" width="11.5" height="6.8" rx="2.4" fill={glassesColor} stroke="#E2E8F0" strokeWidth="0.8" />
                      <rect x="65" y="25" width="11.5" height="6.8" rx="2.4" fill={glassesColor} stroke="#E2E8F0" strokeWidth="0.8" />
                      <line x1="61" y1="27.2" x2="65" y2="27.2" stroke="#E2E8F0" strokeWidth="1.2" />
                    </g>
                  )}
                  {effectiveGlasses === 'reading_glasses' && (
                    <g fill="rgba(224,242,254,0.28)" stroke={glassesColor} strokeWidth="1.4">
                      <circle cx="56" cy="28" r="5" />
                      <circle cx="70" cy="28" r="5" />
                      <line x1="61" y1="28" x2="65" y2="28" />
                    </g>
                  )}
                  {effectiveGlasses === 'star_glasses' && (
                    <g fill={glassesColor} stroke="#FDE047" strokeWidth="1">
                      <polygon points="55,22 57,26.5 61.5,27 58,30 59,34.5 55,32 51,34.5 52,30 48.5,27 53,26.5" />
                      <polygon points="71,22 73,26.5 77.5,27 74,30 75,34.5 71,32 67,34.5 68,30 64.5,27 69,26.5" />
                    </g>
                  )}
                </g>
              )}

              {/* Headphones on Music Idle or DJ Wave */}
              {(isMusicIdle || activeActivity === 'dj_wave') && (
                <g>
                  <path d="M45,29 Q45,10 63,10 Q81,10 81,29" fill="none" stroke={primaryColor} strokeWidth="3.2" strokeLinecap="round" />
                  <rect x="42.5" y="24" width="5.5" height="10" rx="2.5" fill="#0F172A" stroke={primaryColor} strokeWidth="1.2" />
                  <rect x="78" y="24" width="5.5" height="10" rx="2.5" fill="#0F172A" stroke={primaryColor} strokeWidth="1.2" />
                </g>
              )}

              {/* Hats */}
              {effectiveHat !== 'none' && (
                <g>
                  {effectiveHat === 'cap' && (
                    <g>
                      <path d="M46,20 Q48,7 63,7 Q78,7 80,20 Z" fill={hatColor} />
                      <path d="M45,19 Q64,16 85,21 Q68,23 45,19 Z" fill="#0F172A" opacity="0.82" />
                    </g>
                  )}
                  {effectiveHat === 'crown' && (
                    <polygon
                      points="51,15 53,5 59,11 63,3 67,11 73,5 75,15"
                      fill={hatColor}
                      stroke="#FEF08A"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  )}
                  {effectiveHat === 'wizard_hat' && (
                    <g>
                      <ellipse cx="63" cy="16" rx="18" ry="3.5" fill={hatColor} />
                      <polygon points="52,16 63,0 74,16" fill={hatColor} />
                      <text x="63" y="12" textAnchor="middle" fontSize="5" fill="#FEF08A">★</text>
                    </g>
                  )}
                  {effectiveHat === 'santa_hat' && (
                    <g>
                      <path d="M48,17 Q60,2 77,12 L75,17 Z" fill={hatColor} />
                      <rect x="47" y="14.5" width="30" height="4.2" rx="2" fill="#FFFFFF" />
                      <circle cx="78" cy="12" r="3" fill="#FFFFFF" />
                    </g>
                  )}
                  {effectiveHat === 'beret' && (
                    <g>
                      <ellipse cx="61" cy="13" rx="15" ry="6" transform="rotate(-8 61 13)" fill={hatColor} />
                      <line x1="61" y1="7" x2="62" y2="4.5" stroke={hatColor} strokeWidth="1.8" strokeLinecap="round" />
                    </g>
                  )}
                  {effectiveHat === 'bunny_ears' && (
                    <g fill="#FFFFFF" stroke={hatColor} strokeWidth="1.4">
                      <ellipse cx="55" cy="6" rx="3.2" ry="9" transform="rotate(-8 55 6)" />
                      <ellipse cx="71" cy="6" rx="3.2" ry="9" transform="rotate(8 71 6)" />
                    </g>
                  )}
                  {effectiveHat === 'halo' && (
                    <ellipse cx="63" cy="5.5" rx="12" ry="2.8" fill="none" stroke={hatColor} strokeWidth="2.4" />
                  )}
                </g>
              )}
            </g>
          </g>

          {/* 4. Illuminated RGB Mechanical Keyboard (Compact Mat for Red Buddy, Full Width for White Buddy) */}
          <g transform={isWhiteBuddy ? 'translate(8, 69)' : 'translate(18, 69)'}>
            {!isWhiteBuddy && (
              <rect x="-5" y="2" width="100" height="12" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="0.9" />
            )}
            <rect
              x="0"
              y="0"
              width={isWhiteBuddy ? 110 : 90}
              height="13.5"
              rx="3"
              fill="#090D16"
              stroke={`url(#rgbKb_${kind})`}
              strokeWidth="1.5"
            />
            {/* RGB Keys Matrix */}
            <g fill={`url(#rgbKb_${kind})`} opacity="0.85">
              {Array.from({ length: isWhiteBuddy ? 13 : 10 }).map((_, idx) => (
                <rect key={`r1-${idx}`} x={4 + idx * 8.1} y="2.2" width="6" height="2.8" rx="0.7" />
              ))}
              {Array.from({ length: isWhiteBuddy ? 12 : 9 }).map((_, idx) => (
                <rect key={`r2-${idx}`} x={6 + idx * 8.1} y="5.8" width="6" height="2.8" rx="0.7" />
              ))}
              <rect x={isWhiteBuddy ? 28 : 24} y="9.4" width={isWhiteBuddy ? 54 : 42} height="2.3" rx="1" />
            </g>
            {/* Active Left/Center/Right Press Glow */}
            {isTyping && (
              <circle
                cx={
                  typingZone === 'left'
                    ? isWhiteBuddy
                      ? 22
                      : 18
                    : typingZone === 'right'
                    ? isWhiteBuddy
                      ? 88
                      : 72
                    : isWhiteBuddy
                    ? 55
                    : 45
                }
                cy="7"
                r="7.5"
                fill={typingZone === 'left' ? '#22D3EE' : typingZone === 'right' ? '#F472B6' : '#A855F7'}
                opacity="0.65"
              />
            )}
          </g>

          {/* 5. Articulated Left & Right Arms + Hands (Position-Aware Typing & Expressive Gestures) */}
          <g>
            {/* LEFT ARM + HAND */}
            <g
              transform={leftArmGestureTransform}
              style={{ transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            >
              <g className={leftArmAnimClass}>
                {/* Forearm */}
                <path
                  d="M40,56 Q33,66 43,72"
                  fill="none"
                  stroke={skinColor}
                  strokeWidth="7.4"
                  strokeLinecap="round"
                />
                {/* Rolled Sleeve */}
                <path
                  d="M41,51 Q37,59 38,63"
                  fill="none"
                  stroke={!isWhiteShirtVisual && resolvedOutfitColor === '#DC2626' ? '#DC2626' : shirtColor}
                  strokeWidth="9.5"
                  strokeLinecap="round"
                />
                {/* Hand + Fingers */}
                <ellipse cx="45" cy="72.5" rx="5.5" ry="3.6" fill={skinColor} stroke={skinShade} strokeWidth="0.9" />
                <line x1="42" y1="74.5" x2="42" y2="76" stroke={skinShade} strokeWidth="0.8" />
                <line x1="45" y1="74.8" x2="45" y2="76.3" stroke={skinShade} strokeWidth="0.8" />
                <line x1="48" y1="74.5" x2="48" y2="76" stroke={skinShade} strokeWidth="0.8" />
              </g>
            </g>

            {/* RIGHT ARM + SMARTWATCH + HAND */}
            <g
              transform={rightArmGestureTransform}
              style={{ transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            >
              <g className={rightArmAnimClass}>
                {/* Forearm */}
                <path
                  d="M86,56 Q93,66 83,72"
                  fill="none"
                  stroke={skinColor}
                  strokeWidth="7.4"
                  strokeLinecap="round"
                />
                {/* Rolled Sleeve */}
                <path
                  d="M85,51 Q89,59 88,63"
                  fill="none"
                  stroke={!isWhiteShirtVisual && resolvedOutfitColor === '#DC2626' ? '#DC2626' : shirtColor}
                  strokeWidth="9.5"
                  strokeLinecap="round"
                />
                {/* Smartwatch on Wrist */}
                <rect x="82.5" y="66.5" width="5.6" height="3.4" rx="1.1" fill="#0F172A" stroke="#38BDF8" strokeWidth="0.55" />
                {/* Hand + Fingers */}
                <ellipse cx="81" cy="72.5" rx="5.5" ry="3.6" fill={skinColor} stroke={skinShade} strokeWidth="0.9" />
                <line x1="78" y1="74.5" x2="78" y2="76" stroke={skinShade} strokeWidth="0.8" />
                <line x1="81" y1="74.8" x2="81" y2="76.3" stroke={skinShade} strokeWidth="0.8" />
                <line x1="84" y1="74.5" x2="84" y2="76" stroke={skinShade} strokeWidth="0.8" />
              </g>
            </g>
          </g>

          {/* 6. Idle States (Coffee Sip / Music Notes) */}
          {isCoffeeIdle && (
            <g transform="translate(88, 52)">
              <rect x="0" y="6" width="11" height="12" rx="2.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
              <path d="M11,9 Q14.5,9 14.5,12 Q14.5,15 11,15" fill="none" stroke="#94A3B8" strokeWidth="1.4" />
              <rect x="1.5" y="7" width="8" height="2.2" rx="1" fill="#78350F" />
              <path d="M4,4 Q3,1 5,-2 M8,4 Q7,1 9,-2" fill="none" stroke="#CBD5E1" strokeWidth="1.2" strokeLinecap="round" className="animate-pulse" />
            </g>
          )}
          {isMusicIdle && (
            <g fill={primaryColor} fontSize="11" fontWeight="700">
              <text x="26" y="20" className="animate-bounce">♪</text>
              <text x="90" y="17" className="animate-bounce">♫</text>
            </g>
          )}

          {/* 7. Functional Key Feedback Overlay */}
          {functionalReaction !== 'none' && activeActivity === 'idle' && (
            <g>
              {functionalReaction === 'enter' && (
                <g transform="translate(89, 14)">
                  <rect x="0" y="0" width="24" height="16" rx="6" fill="#10B981" />
                  <text x="12" y="11" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FFFFFF">✓ ↵</text>
                </g>
              )}
              {functionalReaction === 'space' && (
                <g transform="translate(46, 3)">
                  <rect x="0" y="0" width="34" height="11" rx="5" fill="#0EA5E9" opacity="0.92" />
                  <text x="17" y="8" textAnchor="middle" fontSize="7" fontWeight="800" fill="#FFFFFF">SPACE ⎵</text>
                </g>
              )}
              {functionalReaction === 'backspace' && (
                <g transform="translate(85, 16)">
                  <rect x="0" y="0" width="24" height="15" rx="6" fill="#F43F5E" />
                  <text x="12" y="10.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">⌫ Oops</text>
                </g>
              )}
              {functionalReaction === 'shift' && (
                <g transform="translate(15, 14)">
                  <rect x="0" y="0" width="24" height="15" rx="6" fill="#F59E0B" />
                  <text x="12" y="10.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">⇧ UP</text>
                </g>
              )}
              {functionalReaction === 'numpad' && (
                <g transform="translate(86, 16)">
                  <rect x="0" y="0" width="24" height="15" rx="6" fill="#8B5CF6" />
                  <text x="12" y="10.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">123</text>
                </g>
              )}
              {functionalReaction === 'edit' && (
                <g transform="translate(86, 16)">
                  <rect x="0" y="0" width="24" height="15" rx="6" fill="#0D9488" />
                  <text x="12" y="10.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">✎ Edit</text>
                </g>
              )}
              {functionalReaction === 'symbol' && (
                <g transform="translate(86, 16)">
                  <rect x="0" y="0" width="24" height="15" rx="6" fill="#EC4899" />
                  <text x="12" y="10.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">★ #+=</text>
                </g>
              )}
            </g>
          )}

          {/* 8. All 37 Extra Activities Rich SVG Stage */}
          {activeActivity !== 'idle' && (
            <g>
              {activeActivity === 'magic' && (
                <g>
                  <line x1="92" y1="54" x2="108" y2="28" stroke="#1E1B4B" strokeWidth="2.6" strokeLinecap="round" />
                  <circle cx="108" cy="28" r="3" fill="#FACC15" />
                  <text x="98" y="20" fontSize="11">✨</text>
                  <text x="19" y="26" fontSize="10">🪄</text>
                  <text x="56" y="9" fontSize="9">⭐</text>
                </g>
              )}
              {activeActivity === 'scatter_flowers' && (
                <g className="animate-talgol-buddy-float">
                  <text x="10" y="25" fontSize="12">🌸</text>
                  <text x="34" y="12" fontSize="10">🌺</text>
                  <text x="86" y="18" fontSize="12">🌼</text>
                  <text x="102" y="42" fontSize="11">🌷</text>
                  <text x="18" y="49" fontSize="10">🌸</text>
                </g>
              )}
              {activeActivity === 'water_plants' && (
                <g>
                  <text x="4" y="34" fontSize="15">🚿</text>
                  <circle cx="22" cy="42" r="1.8" fill="#38BDF8" />
                  <circle cx="26" cy="48" r="2" fill="#0EA5E9" />
                  <circle cx="19" cy="51" r="1.6" fill="#7DD3FC" />
                  <text x="88" y="32" fontSize="13">🌱</text>
                </g>
              )}
              {(activeActivity === 'sing_song' || activeActivity === 'sing_mic') && (
                <g>
                  {activeActivity === 'sing_mic' && <text x="85" y="48" fontSize="15">🎤</text>}
                  <text x="20" y="22" fontSize="12" fill="#EC4899">🎵</text>
                  <text x="88" y="19" fontSize="13" fill="#8B5CF6">🎶</text>
                  <text x="58" y="9" fontSize="10" fill="#06B6D4">♪</text>
                </g>
              )}
              {activeActivity === 'play_guitar' && (
                <g>
                  <text x="54" y="65" fontSize="22">🎸</text>
                  <text x="22" y="24" fontSize="11">🎶</text>
                </g>
              )}
              {activeActivity === 'play_drums' && (
                <g>
                  <text x="54" y="66" fontSize="19">🥁</text>
                  <line x1="42" y1="68" x2="55" y2="57" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="84" y1="68" x2="71" y2="57" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                </g>
              )}
              {(activeActivity === 'dance' || activeActivity === 'music_dance') && (
                <g>
                  <text x="14" y="25" fontSize="12">🎶</text>
                  <text x="92" y="25" fontSize="12">✨</text>
                  <text x="95" y="48" fontSize="11">💃</text>
                </g>
              )}
              {activeActivity === 'whistle' && (
                <g>
                  <text x="76" y="34" fontSize="11">🎵</text>
                  <text x="90" y="23" fontSize="10">♪</text>
                </g>
              )}
              {activeActivity === 'dj_wave' && (
                <g>
                  <rect x="35" y="68" width="56" height="12" rx="3" fill="#0F172A" stroke="#EC4899" strokeWidth="1.2" />
                  <circle cx="48" cy="74" r="4" fill="#38BDF8" />
                  <circle cx="78" cy="74" r="4" fill="#A855F7" />
                  <text x="14" y="24" fontSize="12">🎧</text>
                  <text x="92" y="24" fontSize="12">🎚️</text>
                </g>
              )}
              {(activeActivity === 'blow_bubbles' || activeActivity === 'mouth_bubbles') && (
                <g className="animate-talgol-buddy-float">
                  <circle cx="75" cy="36" r="4.5" fill="rgba(125,211,252,0.45)" stroke="#38BDF8" strokeWidth="1" />
                  <circle cx="88" cy="24" r="6" fill="rgba(244,114,182,0.35)" stroke="#F472B6" strokeWidth="1" />
                  <circle cx="24" cy="22" r="5" fill="rgba(167,243,208,0.4)" stroke="#34D399" strokeWidth="1" />
                  <circle cx="100" cy="40" r="4" fill="rgba(196,181,253,0.45)" stroke="#A78BFA" strokeWidth="1" />
                </g>
              )}
              {activeActivity === 'heart_hands' && (
                <g>
                  <text x="53" y="54" fontSize="16">🫶</text>
                  <text x="20" y="25" fontSize="11">💖</text>
                  <text x="90" y="23" fontSize="11">💗</text>
                </g>
              )}
              {activeActivity === 'butterflies' && (
                <g className="animate-talgol-buddy-float">
                  <text x="14" y="34" fontSize="13">🦋</text>
                  <text x="86" y="20" fontSize="13">🦋</text>
                  <text x="98" y="45" fontSize="11">🦋</text>
                </g>
              )}
              {activeActivity === 'rainbow' && (
                <g opacity="0.88">
                  <path d="M8,36 Q63,-10 118,36" fill="none" stroke="#EF4444" strokeWidth="3" />
                  <path d="M12,38 Q63,-4 114,38" fill="none" stroke="#F59E0B" strokeWidth="3" />
                  <path d="M16,40 Q63,2 110,40" fill="none" stroke="#22C55E" strokeWidth="3" />
                  <path d="M20,42 Q63,8 106,42" fill="none" stroke="#3B82F6" strokeWidth="3" />
                </g>
              )}
              {activeActivity === 'confetti' && (
                <g className="animate-talgol-buddy-float">
                  <rect x="14" y="18" width="5" height="3" fill="#EC4899" transform="rotate(20 14 18)" />
                  <rect x="30" y="9" width="5" height="3" fill="#FACC15" transform="rotate(-35 30 9)" />
                  <rect x="88" y="14" width="5" height="3" fill="#22D3EE" transform="rotate(40 88 14)" />
                  <rect x="102" y="32" width="5" height="3" fill="#22C55E" transform="rotate(-15 102 32)" />
                  <circle cx="22" cy="40" r="2.2" fill="#A855F7" />
                  <circle cx="96" cy="50" r="2.2" fill="#F97316" />
                </g>
              )}
              {activeActivity === 'sleep_snore' && (
                <g fill="#38BDF8" fontWeight="800">
                  <text x="80" y="22" fontSize="10">Z</text>
                  <text x="89" y="15" fontSize="13">z</text>
                  <text x="98" y="10" fontSize="9">z</text>
                </g>
              )}
              {activeActivity === 'surprised' && (
                <text x="84" y="24" fontSize="14" fontWeight="900" fill="#EF4444">!?</text>
              )}
              {activeActivity === 'angry' && (
                <g>
                  <text x="84" y="24" fontSize="13">💢</text>
                  <text x="24" y="24" fontSize="11">😤</text>
                </g>
              )}
              {activeActivity === 'shy' && (
                <text x="86" y="25" fontSize="11">💗</text>
              )}
              {(activeActivity === 'yawn_sneeze' || activeActivity === 'yawn' || activeActivity === 'sneeze') && (
                <g>
                  <text x="80" y="24" fontSize="12">🤧</text>
                  <text x="94" y="34" fontSize="9" fontWeight="700" fill="#38BDF8">Achoo!</text>
                </g>
              )}
              {activeActivity === 'clap' && (
                <g>
                  <text x="53" y="54" fontSize="16">👏</text>
                  <text x="24" y="25" fontSize="10">✨</text>
                  <text x="90" y="25" fontSize="10">✨</text>
                </g>
              )}
              {activeActivity === 'eye_roll' && (
                <text x="86" y="24" fontSize="11">🙄</text>
              )}
              {activeActivity === 'rain_dance' && (
                <g stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round">
                  <line x1="16" y1="12" x2="13" y2="23" />
                  <line x1="34" y1="8" x2="31" y2="19" />
                  <line x1="88" y1="10" x2="85" y2="21" />
                  <line x1="104" y1="16" x2="101" y2="27" />
                  <line x1="24" y1="36" x2="21" y2="47" />
                </g>
              )}
              {activeActivity === 'smell_flower' && (
                <g>
                  <text x="80" y="42" fontSize="14">🌷</text>
                  <text x="92" y="28" fontSize="10">✨</text>
                </g>
              )}
              {activeActivity === 'snowfall' && (
                <g fill="#FFFFFF" fontSize="11" className="animate-talgol-buddy-float">
                  <text x="12" y="22">❄️</text>
                  <text x="34" y="11">❄️</text>
                  <text x="86" y="16">❄️</text>
                  <text x="102" y="38">❄️</text>
                  <text x="20" y="46">❄️</text>
                </g>
              )}
              {activeActivity === 'shed_leaves' && (
                <g fontSize="12" className="animate-talgol-buddy-float">
                  <text x="12" y="22">🍂</text>
                  <text x="36" y="12">🍁</text>
                  <text x="88" y="18">🍂</text>
                  <text x="100" y="42">🍁</text>
                </g>
              )}
              {activeActivity === 'offer_rose' && (
                <g>
                  <text x="86" y="48" fontSize="19">🌹</text>
                  <text x="96" y="30" fontSize="11">💖</text>
                </g>
              )}
              {activeActivity === 'welcome_wave' && (
                <text x="92" y="30" fontSize="16" className="animate-bounce">👋</text>
              )}
              {activeActivity === 'think' && (
                <g>
                  <text x="84" y="24" fontSize="15">💭</text>
                  <text x="90" y="22" fontSize="9">💡</text>
                </g>
              )}
              {activeActivity === 'read_book' && (
                <text x="53" y="64" fontSize="18">📖</text>
              )}
              {activeActivity === 'camera_pose' && (
                <g>
                  <text x="82" y="45" fontSize="16">📸</text>
                  <circle cx="98" cy="28" r="6" fill="#FEF08A" opacity="0.7" />
                </g>
              )}
              {activeActivity === 'gift_box' && (
                <g>
                  <text x="82" y="54" fontSize="18">🎁</text>
                  <text x="92" y="30" fontSize="12">✨</text>
                  <text x="76" y="28" fontSize="11">🎉</text>
                </g>
              )}
              {activeActivity === 'laugh' && (
                <text x="86" y="24" fontSize="12">🤣</text>
              )}
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
