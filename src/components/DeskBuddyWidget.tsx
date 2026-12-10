import React, { useEffect, useState } from 'react';
import {
  DeskBuddyAccessory,
  DeskBuddyId,
  DeskBuddyMood,
} from '../types/keyboard';

export type BuddyActionTrigger =
  | { type: 'none'; id: number; xPct?: number; yPct?: number }
  | { type: 'typing'; id: number; xPct?: number; yPct?: number }
  | { type: 'space'; id: number; xPct?: number; yPct?: number }
  | { type: 'word_select'; id: number; xPct?: number; yPct?: number }
  | { type: 'backspace'; id: number; xPct?: number; yPct?: number };

interface DeskBuddyWidgetProps {
  buddy: DeskBuddyId;
  accessory: DeskBuddyAccessory;
  mood: DeskBuddyMood;
  moodReactive: boolean;
  tapReactions: boolean;
  dynamicMotion?: boolean;
  scale?: number;
  trigger?: BuddyActionTrigger;
  headLookBias?: number; // -1 to 1 horizontal glance
  compact?: boolean;
}

export const BUDDY_META: Record<
  Exclude<DeskBuddyId, 'none'>,
  { name: string; bnName: string; tapQuote: string; subtitle: string }
> = {
  gamer_boy: {
    name: 'Keyboard Boy',
    bnName: 'কিবোর্ড ছেলে (হাত নাড়ে)',
    tapQuote: 'Tip-Tap! ⌨️',
    subtitle: 'কিবোর্ড নিয়ে বসে ও আপনার কী-এর অবস্থান অনুযায়ী হাত দিয়ে টাইপ করে',
  },
  coder_girl: {
    name: 'Keyboard Girl',
    bnName: 'কিবোর্ড মেয়ে (হাত নাড়ে)',
    tapQuote: 'Super Fast! ✨',
    subtitle: 'কিবোর্ড নিয়ে বসে ও আপনার প্রেস করা কী অনুযায়ী ডান-বাম হাত নাড়ে',
  },
  bongo_cat: {
    name: 'Keyboard Cat',
    bnName: 'কিবোর্ড বিড়াল (থাবা মারে)',
    tapQuote: 'Meow Type! 🐾',
    subtitle: 'মিনি কিবোর্ড সামনে নিয়ে আপনার চাপা কী-এর অবস্থানে থাবা দিয়ে টাইপ করে',
  },
  pixel_cat: {
    name: 'Pixel Cat',
    bnName: 'পিক্সেল বিড়াল',
    tapQuote: 'Meow! ✨',
    subtitle: 'হাঁটে, চুপ থাকলে ঘুমায় ও শব্দ নিলে লাফ দেয়',
  },
  mini_robot: {
    name: 'Mini Robot',
    bnName: 'মিনি ফ্লোটিং রোবট',
    tapQuote: 'Beep-Boop! ⚡',
    subtitle: 'ভাসতে থাকে, গতি অনুযায়ী চোখ বদলায় ও স্পার্কল ছড়ায়',
  },
  red_panda: {
    name: 'Red Panda',
    bnName: 'লাল পাণ্ডা',
    tapQuote: 'Hug! 💖',
    subtitle: 'স্পেসবারে গড়িয়ে যায় ও ট্যাপে হার্ট ইমোজি দেখায়',
  },
  baby_dragon: {
    name: 'Baby Dragon',
    bnName: 'ছোট্ট ড্রাগন',
    tapQuote: 'Roar! 🔥',
    subtitle: 'টাইপিংয়ে লেজ নাড়ে ও শব্দ নিলে আগুনের ফুলকি ছাড়ে',
  },
  scholar_owl: {
    name: 'Scholar Owl',
    bnName: 'পড়ুয়া পেঁচা',
    tapQuote: 'Wise! 🦉',
    subtitle: 'চশমা পরে লেখার দিকে তাকায় ও শব্দ নিলে ডানা ঝাপটায়',
  },
  cute_ghost: {
    name: 'Cute Ghost',
    bnName: 'কিউট ভূত',
    tapQuote: 'Boo! 👻',
    subtitle: 'ব্যাকস্পেস চাপলে অবাক হয় ও ট্যাপে "Boo!" বলে',
  },
  boba_tea: {
    name: 'Boba Tea Cup',
    bnName: 'বোবা টি মগ',
    tapQuote: 'Yum! 🧋',
    subtitle: 'টাইপিংয়ে বোবা বল নড়ে, চুপ থাকলে Zzz ধোঁয়া ছাড়ে',
  },
  mini_astronaut: {
    name: 'Mini Astronaut',
    bnName: 'মিনি অ্যাস্ট্রোনট',
    tapQuote: 'Zero-G! 🚀',
    subtitle: 'শূন্য মাধ্যাকর্ষণে বারের ওপর দিয়ে ভেসে বেড়ায়',
  },
};

const AccessoryHatOverlay: React.FC<{ accessory: DeskBuddyAccessory; offsetX?: number; offsetY?: number }> = ({
  accessory,
  offsetX = 11,
  offsetY = -3,
}) => {
  if (accessory === 'none') return null;
  if (accessory === 'crown') {
    return (
      <g transform={`translate(${offsetX}, ${offsetY})`}>
        <path
          d="M1 10L3 3L7 6.5L11 1.5L15 6.5L19 3L21 10Z"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="7" r="1.3" fill="#EC4899" />
        <circle cx="5.5" cy="7.5" r="1" fill="#38BDF8" />
        <circle cx="16.5" cy="7.5" r="1" fill="#38BDF8" />
      </g>
    );
  }
  if (accessory === 'cap') {
    return (
      <g transform={`translate(${offsetX - 1}, ${offsetY + 1})`}>
        <path d="M2 9C2 4.5 6 2 11 2C16 2 19.5 4.5 19.5 9H2Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1" />
        <path d="M17 7.5H24.5C25 9 24 9.8 22 9.8H16.5Z" fill="#0284C7" />
        <circle cx="11" cy="2" r="1.2" fill="#FDE047" />
      </g>
    );
  }
  return (
    <g transform={`translate(${offsetX - 1}, ${offsetY})`}>
      <path d="M3 10C4.5 3.5 9.5 1.5 16.5 2.5C15 5 17 7 18.5 9.8H3Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="0.9" />
      <rect x="2" y="8.8" width="17.5" height="3.2" rx="1.6" fill="#FFFFFF" />
      <circle cx="17.5" cy="3" r="2.2" fill="#FFFFFF" />
    </g>
  );
};

interface ActiveTapState {
  side: 'left' | 'right' | 'both';
  x: number;
  y: number;
  isDown: boolean;
}

const KeyboardTypingBuddySvg: React.FC<{
  buddy: 'gamer_boy' | 'coder_girl' | 'bongo_cat';
  accessory: DeskBuddyAccessory;
  mood: DeskBuddyMood;
  tapState: ActiveTapState;
  compact: boolean;
}> = ({ buddy, accessory, mood, tapState, compact }) => {
  const isSleepy = mood === 'sleepy';
  const isExcited = mood === 'excited' || mood === 'happy';
  const isWorried = mood === 'worried';

  // Map 0..100 coordinates onto the mini keyboard region: x = [13..55], y = [33.5..42]
  const clampedX = Math.max(6, Math.min(94, tapState.x));
  const clampedY = Math.max(8, Math.min(92, tapState.y));
  const keyBedX = 13 + (clampedX / 100) * 42;
  const keyBedY = 33.5 + (clampedY / 100) * 8.2;

  const pressingLeft = tapState.isDown && (tapState.side === 'left' || tapState.side === 'both');
  const pressingRight = tapState.isDown && (tapState.side === 'right' || tapState.side === 'both');

  const leftHandX = pressingLeft ? Math.min(35, keyBedX) : 22;
  const leftHandY = pressingLeft ? keyBedY : 27.2;
  const rightHandX = pressingRight ? Math.max(33, keyBedX) : 46;
  const rightHandY = pressingRight ? keyBedY : 27.2;

  // Subtle head/eye glance toward the tapped key
  const glanceDx = tapState.isDown ? ((clampedX - 50) / 50) * 2.1 : 0;
  const headBobDy = tapState.isDown ? 0.9 : 0;

  return (
    <svg
      viewBox="0 0 68 48"
      className={compact ? 'w-12 h-8 overflow-visible' : 'w-14 h-10 overflow-visible'}
    >
      {/* Subtle Desk Shadow */}
      <ellipse cx="34" cy="45.5" rx="28" ry="2.2" fill="rgba(2, 6, 23, 0.35)" />

      {/* CHARACTER BEHIND MINI KEYBOARD */}
      <g transform={`translate(${glanceDx * 0.45}, ${headBobDy})`}>
        {buddy === 'gamer_boy' && (
          <g>
            {/* Hoodie / Shoulders */}
            <path d="M18 33 C18 24 23 22 34 22 C45 22 50 24 50 33 Z" fill="#0EA5E9" stroke="#0284C7" strokeWidth="1" />
            <path d="M28 24 L34 29 L40 24" fill="none" stroke="#E0F2FE" strokeWidth="1.3" strokeLinecap="round" />
            {/* Head */}
            <circle cx="34" cy="14.5" r="9.2" fill="#FED7AA" stroke="#F59E0B" strokeWidth="0.6" />
            {/* Ears */}
            <circle cx="24.5" cy="15" r="2.1" fill="#FDBA74" />
            <circle cx="43.5" cy="15" r="2.1" fill="#FDBA74" />
            {/* Modern Styled Hair + Spikes */}
            <path
              d="M24 14 C23.5 7.2 28.5 3.6 34.5 3.8 C40.5 4 44.5 7.5 44 14 C42.5 10.5 39.5 9.2 35.5 9.8 L32 7.5 L29.5 10.2 C26.8 10 25 11.4 24 14 Z"
              fill="#1E293B"
            />
            {/* Cool Headphones Band & Cups */}
            <path d="M24 14 C24 6.5 29 3 34 3 C39 3 44 6.5 44 14" fill="none" stroke="#334155" strokeWidth="2.1" />
            <rect x="22" y="12.2" width="3.2" height="5.5" rx="1.4" fill="#38BDF8" stroke="#0F172A" strokeWidth="0.8" />
            <rect x="42.8" y="12.2" width="3.2" height="5.5" rx="1.4" fill="#38BDF8" stroke="#0F172A" strokeWidth="0.8" />
            {/* Eyes + Mouth */}
            <g transform={`translate(${glanceDx * 0.65}, 0)`}>
              {isSleepy ? (
                <>
                  <path d="M29 14.5 H31.8" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M36.2 14.5 H39" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="30.5" cy="14.4" r="1.4" fill="#0F172A" />
                  <circle cx="37.5" cy="14.4" r="1.4" fill="#0F172A" />
                  <circle cx="30.1" cy="13.9" r="0.45" fill="#FFFFFF" />
                  <circle cx="37.1" cy="13.9" r="0.45" fill="#FFFFFF" />
                </>
              )}
              <ellipse cx="28" cy="16.8" rx="1.5" ry="0.8" fill="#FB7185" opacity="0.45" />
              <ellipse cx="40" cy="16.8" rx="1.5" ry="0.8" fill="#FB7185" opacity="0.45" />
              {isWorried ? (
                <path d="M32 18.8 Q34 17.6 36 18.8" stroke="#9A3412" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              ) : isExcited ? (
                <path d="M31.6 17.6 Q34 20.4 36.4 17.6 Z" fill="#F43F5E" />
              ) : (
                <path d="M32 18 Q34 19.6 36 18" stroke="#9A3412" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              )}
            </g>
          </g>
        )}

        {buddy === 'coder_girl' && (
          <g>
            {/* Ponytail / Back Hair */}
            <ellipse cx="22.5" cy="15.5" rx="3.4" ry="5.5" fill="#431407" />
            <ellipse cx="45.5" cy="15.5" rx="3.4" ry="5.5" fill="#431407" />
            {/* Pink Hair Clips */}
            <circle cx="24" cy="11.5" r="1.7" fill="#F43F5E" />
            <circle cx="44" cy="11.5" r="1.7" fill="#F43F5E" />
            {/* Cozy Lavender Sweater */}
            <path d="M18 33 C18 24 23 22 34 22 C45 22 50 24 50 33 Z" fill="#8B5CF6" stroke="#6D28D9" strokeWidth="1" />
            <path d="M29 22.5 Q34 26 39 22.5" fill="#F5F3FF" />
            {/* Head */}
            <circle cx="34" cy="14.5" r="9" fill="#FFEDD5" stroke="#FDBA74" strokeWidth="0.6" />
            {/* Bangs & Crown Hair */}
            <path
              d="M24.2 13.5 C24.5 6.8 29 3.6 34 3.6 C39 3.6 43.5 6.8 43.8 13.5 C42 10 38.5 8.8 35.5 10.6 C34 8.5 32.5 8.5 30.8 10.5 C28 9 25.6 10.2 24.2 13.5 Z"
              fill="#431407"
            />
            {/* Cute Ribbon Bow */}
            <path d="M31 4.2 L34 6.2 L31 8 Z" fill="#EC4899" />
            <path d="M37 4.2 L34 6.2 L37 8 Z" fill="#EC4899" />
            <circle cx="34" cy="6.2" r="1.2" fill="#FDF2F8" />
            {/* Eyes + Rosy Cheeks */}
            <g transform={`translate(${glanceDx * 0.65}, 0)`}>
              {isSleepy ? (
                <>
                  <path d="M29 14.5 Q30.4 15.6 31.8 14.5" stroke="#1E293B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                  <path d="M36.2 14.5 Q37.6 15.6 39 14.5" stroke="#1E293B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="30.5" cy="14.5" r="1.45" fill="#1E1B4B" />
                  <circle cx="37.5" cy="14.5" r="1.45" fill="#1E1B4B" />
                  <circle cx="30" cy="14" r="0.5" fill="#FFFFFF" />
                  <circle cx="37" cy="14" r="0.5" fill="#FFFFFF" />
                </>
              )}
              <ellipse cx="27.8" cy="16.8" rx="1.8" ry="0.95" fill="#FB7185" opacity="0.58" />
              <ellipse cx="40.2" cy="16.8" rx="1.8" ry="0.95" fill="#FB7185" opacity="0.58" />
              {isWorried ? (
                <circle cx="34" cy="18.3" r="1.1" fill="#F43F5E" />
              ) : isExcited ? (
                <path d="M31.6 17.5 Q34 20.5 36.4 17.5 Z" fill="#F43F5E" />
              ) : (
                <path d="M32 18 Q34 19.8 36 18" stroke="#9F1239" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              )}
            </g>
          </g>
        )}

        {buddy === 'bongo_cat' && (
          <g>
            {/* Fluffy Cat Body */}
            <ellipse cx="34" cy="28" rx="14.5" ry="9.5" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="0.9" />
            {/* Ears */}
            <polygon points="22,12 24.5,3 30,9.5" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="0.9" strokeLinejoin="round" />
            <polygon points="24,10.5 25.3,5.2 28.5,9.5" fill="#FDA4AF" />
            <polygon points="46,12 43.5,3 38,9.5" fill="#FB923C" stroke="#EA580C" strokeWidth="0.9" strokeLinejoin="round" />
            <polygon points="44,10.5 42.7,5.2 39.5,9.5" fill="#FDA4AF" />
            {/* Head */}
            <ellipse cx="34" cy="16.5" rx="12" ry="9.5" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="0.9" />
            {/* Cute Orange Forehead Patch */}
            <path d="M35.5 7.4 C41 8 44.5 11.2 44.8 14.5 C41.5 14 38 11.8 35.5 7.4 Z" fill="#FB923C" opacity="0.88" />
            {/* Stripes */}
            <line x1="34" y1="7.5" x2="34" y2="10.2" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
            {/* Face & Glance */}
            <g transform={`translate(${glanceDx * 0.7}, 0)`}>
              {isSleepy ? (
                <>
                  <path d="M27.5 15.5 H30.8" stroke="#431407" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M37.2 15.5 H40.5" stroke="#431407" strokeWidth="1.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="29.2" cy="15.4" r="1.6" fill="#0F172A" />
                  <circle cx="38.8" cy="15.4" r="1.6" fill="#0F172A" />
                  <circle cx="28.7" cy="14.8" r="0.55" fill="#FFFFFF" />
                  <circle cx="38.3" cy="14.8" r="0.55" fill="#FFFFFF" />
                </>
              )}
              <ellipse cx="26.5" cy="17.8" rx="1.7" ry="0.95" fill="#FDA4AF" opacity="0.7" />
              <ellipse cx="41.5" cy="17.8" rx="1.7" ry="0.95" fill="#FDA4AF" opacity="0.7" />
              {/* Nose & ":3" Cat Mouth */}
              <polygon points="33,17.2 35,17.2 34,18.4" fill="#F43F5E" />
              <path
                d="M31.6 19 Q32.8 20.3 34 19 Q35.2 20.3 36.4 19"
                stroke="#431407"
                strokeWidth="1.2"
                fill="none"
                strokeLinecap="round"
              />
              {/* Whiskers */}
              <line x1="20.5" y1="15.5" x2="24" y2="16.2" stroke="#92400E" strokeWidth="0.9" strokeLinecap="round" />
              <line x1="20" y1="18" x2="24" y2="17.8" stroke="#92400E" strokeWidth="0.9" strokeLinecap="round" />
              <line x1="47.5" y1="15.5" x2="44" y2="16.2" stroke="#92400E" strokeWidth="0.9" strokeLinecap="round" />
              <line x1="48" y1="18" x2="44" y2="17.8" stroke="#92400E" strokeWidth="0.9" strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* Accessory Hat Overlay centered cleanly on Character Head */}
        <AccessoryHatOverlay accessory={accessory} offsetX={23} offsetY={-4.5} />
      </g>

      {/* MINI DESK KEYBOARD */}
      <g>
        <polygon
          points="7,31.5 61,31.5 65,44.5 3,44.5"
          fill="#0F172A"
          stroke="#475569"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon points="8.5,32.5 59.5,32.5 62.5,42.5 5.5,42.5" fill="#1E293B" />
        {/* Row 1 mini keys */}
        {Array.from({ length: 8 }).map((_, idx) => (
          <rect
            key={`mk1-${idx}`}
            x={11.5 + idx * 5.8}
            y={33.6}
            width={4.5}
            height={2.2}
            rx={0.7}
            fill="#64748B"
          />
        ))}
        {/* Row 2 mini keys */}
        {Array.from({ length: 7 }).map((_, idx) => (
          <rect
            key={`mk2-${idx}`}
            x={14.2 + idx * 5.8}
            y={36.6}
            width={4.6}
            height={2.2}
            rx={0.7}
            fill="#94A3B8"
          />
        ))}
        {/* Row 3 mini keys + Spacebar */}
        <rect x={12} y={39.6} width={7} height={2.1} rx={0.7} fill="#64748B" />
        <rect x={21} y={39.6} width={26} height={2.1} rx={1} fill="#CBD5E1" />
        <rect x={49} y={39.6} width={7} height={2.1} rx={0.7} fill="#64748B" />

        {/* Live Glowing Target Key Impact Flash exactly at tapped x,y */}
        {tapState.isDown && (
          <g>
            <circle cx={keyBedX} cy={keyBedY} r={3.6} fill="#38BDF8" opacity="0.45" />
            <circle cx={keyBedX} cy={keyBedY} r={1.8} fill="#FDE047" />
          </g>
        )}
      </g>

      {/* ANIMATED LEFT & RIGHT ARMS / HANDS REACHING TO PRESSED KEY */}
      <g>
        {/* Left Arm */}
        <line
          x1={23}
          y1={25.5}
          x2={leftHandX}
          y2={leftHandY}
          stroke={
            buddy === 'gamer_boy'
              ? '#0EA5E9'
              : buddy === 'coder_girl'
              ? '#8B5CF6'
              : '#FFFBEB'
          }
          strokeWidth="3.6"
          strokeLinecap="round"
          style={{ transition: 'all 85ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        {/* Left Hand / Paw */}
        <g
          style={{
            transform: `translate(${leftHandX}px, ${leftHandY}px)`,
            transition: 'transform 85ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <circle
            cx={0}
            cy={0}
            r={pressingLeft ? 2.8 : 2.5}
            fill={buddy === 'bongo_cat' ? '#FFFBEB' : '#FED7AA'}
            stroke={buddy === 'bongo_cat' ? '#F59E0B' : '#EA580C'}
            strokeWidth="0.7"
          />
          {buddy === 'bongo_cat' && (
            <circle cx={0} cy={0.3} r={1} fill="#FDA4AF" />
          )}
        </g>

        {/* Right Arm */}
        <line
          x1={45}
          y1={25.5}
          x2={rightHandX}
          y2={rightHandY}
          stroke={
            buddy === 'gamer_boy'
              ? '#0EA5E9'
              : buddy === 'coder_girl'
              ? '#8B5CF6'
              : '#FFFBEB'
          }
          strokeWidth="3.6"
          strokeLinecap="round"
          style={{ transition: 'all 85ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        {/* Right Hand / Paw */}
        <g
          style={{
            transform: `translate(${rightHandX}px, ${rightHandY}px)`,
            transition: 'transform 85ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <circle
            cx={0}
            cy={0}
            r={pressingRight ? 2.8 : 2.5}
            fill={buddy === 'bongo_cat' ? '#FFFBEB' : '#FED7AA'}
            stroke={buddy === 'bongo_cat' ? '#F59E0B' : '#EA580C'}
            strokeWidth="0.7"
          />
          {buddy === 'bongo_cat' && (
            <circle cx={0} cy={0.3} r={1} fill="#FDA4AF" />
          )}
        </g>
      </g>
    </svg>
  );
};

export const DeskBuddyWidget: React.FC<DeskBuddyWidgetProps> = ({
  buddy,
  accessory,
  mood,
  moodReactive,
  tapReactions,
  dynamicMotion = true,
  scale = 1,
  trigger,
  headLookBias = 0,
  compact = false,
}) => {
  const [tapHearts, setTapHearts] = useState<Array<{ id: number; x: number; emoji: string }>>([]);
  const [typingPops, setTypingPops] = useState<Array<{ id: number; x: number; symbol: string }>>([]);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [jumping, setJumping] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [flameBurst, setFlameBurst] = useState(false);
  const [wingFlap, setWingFlap] = useState(false);
  const [waving, setWaving] = useState(false);
  const [typingBeat, setTypingBeat] = useState(0);
  const [typingMotionIdx, setTypingMotionIdx] = useState(0);
  const [roamX, setRoamX] = useState(0);
  const [isTypingPulse, setIsTypingPulse] = useState(false);

  const [handTapState, setHandTapState] = useState<ActiveTapState>({
    side: 'left',
    x: 50,
    y: 50,
    isDown: false,
  });

  const effectiveMood: DeskBuddyMood = moodReactive ? mood : 'calm';
  const isKeyboardTyperBuddy =
    buddy === 'gamer_boy' || buddy === 'coder_girl' || buddy === 'bongo_cat';

  useEffect(() => {
    if (!trigger || trigger.type === 'none') return;

    // Position-aware typing hand movement for Boy / Girl / Keyboard Cat buddies
    if (isKeyboardTyperBuddy) {
      const nextX =
        trigger.xPct !== undefined
          ? trigger.xPct
          : trigger.type === 'space'
          ? 50
          : trigger.type === 'backspace'
          ? 90
          : (typingBeat % 2 === 0 ? 28 : 72);
      const nextY =
        trigger.yPct !== undefined
          ? trigger.yPct
          : trigger.type === 'space'
          ? 88
          : trigger.type === 'backspace'
          ? 64
          : 44;

      const side: ActiveTapState['side'] =
        trigger.type === 'space'
          ? typingBeat % 2 === 0
            ? 'left'
            : 'right'
          : nextX < 50
          ? 'left'
          : 'right';

      setTypingBeat((b) => b + 1);
      setHandTapState({
        side,
        x: nextX,
        y: nextY,
        isDown: true,
      });
      const releaseT = window.setTimeout(() => {
        setHandTapState((curr) => ({ ...curr, isDown: false }));
      }, 170);
      return () => window.clearTimeout(releaseT);
    }

    if (trigger.type === 'typing' && dynamicMotion) {
      setTypingBeat((b) => {
        const nextBeat = b + 1;
        setTypingMotionIdx(nextBeat % 4);
        if (!compact) {
          const swing = ((nextBeat % 9) - 4) * 3.8;
          setRoamX(Math.max(-18, Math.min(18, swing)));
        }
        if (nextBeat % 4 === 0) {
          const symbols = ['✨', '🎵', '💫', '⚡'];
          const popId = Date.now() + Math.random();
          const symbol = symbols[Math.floor(nextBeat / 4) % symbols.length];
          setTypingPops((prev) => [
            ...prev.slice(-2),
            { id: popId, x: nextBeat % 8 === 0 ? -12 : 12, symbol },
          ]);
          window.setTimeout(() => {
            setTypingPops((prev) => prev.filter((p) => p.id !== popId));
          }, 680);
        }
        return nextBeat;
      });
      setIsTypingPulse(true);
      const t = window.setTimeout(() => setIsTypingPulse(false), 290);
      return () => window.clearTimeout(t);
    }

    if (trigger.type === 'space') {
      if (buddy === 'red_panda' || (dynamicMotion && typingBeat % 2 === 0)) {
        setRolling(true);
        const t = window.setTimeout(() => setRolling(false), 550);
        return () => window.clearTimeout(t);
      }
      if (dynamicMotion) {
        setJumping(true);
        const t = window.setTimeout(() => setJumping(false), 440);
        return () => window.clearTimeout(t);
      }
    }

    if (trigger.type === 'word_select') {
      if (buddy === 'baby_dragon') {
        setFlameBurst(true);
        const t = window.setTimeout(() => setFlameBurst(false), 540);
        return () => window.clearTimeout(t);
      }
      if (buddy === 'scholar_owl') {
        setWingFlap(true);
        const t = window.setTimeout(() => setWingFlap(false), 540);
        return () => window.clearTimeout(t);
      }
      setJumping(true);
      const t = window.setTimeout(() => setJumping(false), 460);
      return () => window.clearTimeout(t);
    }

    if (trigger.type === 'backspace' && dynamicMotion) {
      setTypingMotionIdx(2);
      setIsTypingPulse(true);
      const t = window.setTimeout(() => setIsTypingPulse(false), 260);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [trigger, buddy, dynamicMotion, compact, isKeyboardTyperBuddy]);

  if (buddy === 'none') return null;

  const handleBuddyTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!tapReactions) return;

    setWaving(true);
    window.setTimeout(() => setWaving(false), 450);

    const meta = BUDDY_META[buddy];
    setBubbleText(meta.tapQuote);
    window.setTimeout(() => {
      setBubbleText((curr) => (curr === meta.tapQuote ? null : curr));
    }, 1350);

    const emojis = buddy === 'cute_ghost' ? ['👻', '✨', '💜'] : ['💖', '✨', '💛'];
    const idBase = Date.now() + Math.random();
    const newHearts = emojis.map((em, idx) => ({
      id: idBase + idx,
      x: (idx - 1) * 10,
      emoji: em,
    }));
    setTapHearts((prev) => [...prev.slice(-4), ...newHearts]);
    window.setTimeout(() => {
      setTapHearts((prev) => prev.filter((h) => !newHearts.some((n) => n.id === h.id)));
    }, 950);
  };

  const typingDanceClass =
    typingMotionIdx === 0
      ? 'animate-talgol-buddy-type-bob'
      : typingMotionIdx === 1
      ? 'animate-talgol-buddy-dance-step'
      : typingMotionIdx === 2
      ? 'animate-talgol-buddy-ear-wiggle'
      : 'animate-talgol-buddy-happy-flip';

  const motionClass = isKeyboardTyperBuddy
    ? waving
      ? 'animate-talgol-buddy-jump'
      : ''
    : rolling
    ? 'animate-talgol-buddy-roll'
    : jumping || waving
    ? 'animate-talgol-buddy-jump'
    : isTypingPulse && dynamicMotion
    ? typingDanceClass
    : buddy === 'pixel_cat' && effectiveMood !== 'sleepy' && !compact
    ? 'animate-talgol-buddy-walk'
    : buddy === 'mini_astronaut' && !compact
    ? 'animate-talgol-buddy-astro'
    : buddy === 'mini_robot' || buddy === 'cute_ghost'
    ? 'animate-talgol-buddy-float'
    : '';

  const isWorried = effectiveMood === 'worried';
  const isExcited = effectiveMood === 'excited';
  const isSleepy = effectiveMood === 'sleepy';
  const bobaBounceY = isExcited || isTypingPulse ? -2.4 : trigger?.type === 'typing' ? -1.4 : 0;
  const owlTilt = Math.max(-10, Math.min(10, Math.round(headLookBias * 10 + (isTypingPulse ? (typingBeat % 2 === 0 ? 4 : -4) : 0))));

  return (
    <button
      type="button"
      onClick={handleBuddyTap}
      title={`${BUDDY_META[buddy].bnName} (${BUDDY_META[buddy].name})`}
      style={{
        transform: `translateX(${compact || isKeyboardTyperBuddy ? 0 : roamX}px) scale(${scale})`,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="relative inline-flex items-center justify-center select-none cursor-pointer focus:outline-none group"
    >
      {/* Floating Typing Micro Sparkles / Notes */}
      {typingPops.map((p) => (
        <span
          key={p.id}
          style={{ left: `calc(50% + ${p.x}px)` }}
          className={`absolute ${compact ? 'top-0' : '-top-2'} text-[10px] pointer-events-none animate-talgol-buddy-sparkle-pop z-30`}
        >
          {p.symbol}
        </span>
      ))}
      {/* Floating Tap Hearts / Sparks */}
      {tapHearts.map((h) => (
        <span
          key={h.id}
          style={{ left: `calc(50% + ${h.x}px)` }}
          className={`absolute ${compact ? 'top-0' : '-top-2'} text-[11px] pointer-events-none animate-talgol-heart-rise z-30`}
        >
          {h.emoji}
        </span>
      ))}

      {/* Tap Speech Bubble ("Boo!", "Meow!", etc.) */}
      {bubbleText && (
        <span
          className={`absolute ${
            compact ? 'top-0' : '-top-5'
          } left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-900/95 text-white text-[10px] font-bold whitespace-nowrap shadow-md border border-white/20 pointer-events-none z-30`}
        >
          {bubbleText}
        </span>
      )}

      {/* Idle Zzz badge */}
      {isSleepy && (buddy === 'pixel_cat' || buddy === 'boba_tea' || isKeyboardTyperBuddy) && (
        <span className="absolute -top-2.5 right-0 text-[9px] font-bold text-sky-300 animate-talgol-steam-rise pointer-events-none z-20">
          Zzz
        </span>
      )}

      {/* Baby Dragon Fire Sparkles */}
      {flameBurst && buddy === 'baby_dragon' && (
        <span className="absolute -left-3 top-1.5 text-xs pointer-events-none animate-talgol-flame-burst z-30">
          🔥✨
        </span>
      )}

      {/* Mini Robot Sparkles when excited or word selected */}
      {(isExcited || jumping) && buddy === 'mini_robot' && (
        <span className="absolute -top-2 -right-1 text-[10px] pointer-events-none animate-pulse z-20">
          ⚡
        </span>
      )}

      {isKeyboardTyperBuddy ? (
        <div className={motionClass}>
          <KeyboardTypingBuddySvg
            buddy={buddy}
            accessory={accessory}
            mood={effectiveMood}
            tapState={handTapState}
            compact={compact}
          />
        </div>
      ) : (
        <div key={`${typingBeat}-${motionClass}`} className={motionClass}>
          <svg viewBox="0 0 44 38" className={compact ? 'w-8 h-7 overflow-visible' : 'w-10 h-8 overflow-visible'}>
            {/* 1. PIXEL CAT */}
            {buddy === 'pixel_cat' && (
              <g>
                {/* Tail */}
                <path
                  d={isExcited ? 'M34 25 L39 17 L41 18 L36 27 Z' : 'M33 27 L39 22 L40 24 L34 29 Z'}
                  fill="#F97316"
                />
                {/* Pixel body & head */}
                <rect x="11" y="10" width="20" height="15" rx="3" fill="#FB923C" />
                <polygon points="12,11 14,4 18,10" fill="#EA580C" />
                <polygon points="24,10 28,4 30,11" fill="#EA580C" />
                {/* Stripes */}
                <rect x="19" y="10" width="2.4" height="3.5" fill="#9A3412" />
                {/* Feet */}
                <rect x="13" y="25" width="4" height="5" rx="1" fill="#FED7AA" />
                <rect x="25" y="25" width="4" height="5" rx="1" fill="#FED7AA" />
                {/* Eyes based on mood */}
                {isSleepy ? (
                  <>
                    <path d="M15 17H18" stroke="#431407" strokeWidth="1.6" strokeLinecap="round" />
                    <path d="M24 17H27" stroke="#431407" strokeWidth="1.6" strokeLinecap="round" />
                  </>
                ) : isWorried ? (
                  <>
                    <path d="M15 16L18 18M18 16L15 18" stroke="#431407" strokeWidth="1.4" />
                    <path d="M24 16L27 18M27 16L24 18" stroke="#431407" strokeWidth="1.4" />
                  </>
                ) : (
                  <>
                    <rect x="15.5" y="15.5" width="2.6" height="3" fill="#1E293B" />
                    <rect x="24.5" y="15.5" width="2.6" height="3" fill="#1E293B" />
                    <rect x="16" y="15.8" width="1" height="1" fill="#FFFFFF" />
                    <rect x="25" y="15.8" width="1" height="1" fill="#FFFFFF" />
                  </>
                )}
                <rect x="20" y="19" width="2.2" height="1.6" fill="#F43F5E" />
              </g>
            )}

            {/* 2. MINI ROBOT */}
            {buddy === 'mini_robot' && (
              <g>
                <line x1="22" y1="3" x2="22" y2="8" stroke="#38BDF8" strokeWidth="2" />
                <circle cx="22" cy="3" r="2.2" fill={isExcited ? '#FBBF24' : '#22D3EE'} />
                <rect x="10" y="8" width="24" height="17" rx="5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.4" />
                <rect x="13" y="11" width="18" height="10" rx="3" fill="#0F172A" />
                {/* Visor eyes */}
                {isExcited ? (
                  <>
                    <path d="M16 17L18 14.5L20 17" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                    <path d="M24 17L26 14.5L28 17" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                  </>
                ) : isWorried ? (
                  <>
                    <path d="M16 15L19 16.5L16 18" stroke="#FB7185" strokeWidth="1.7" fill="none" />
                    <path d="M28 15L25 16.5L28 18" stroke="#FB7185" strokeWidth="1.7" fill="none" />
                  </>
                ) : (
                  <>
                    <circle cx="18" cy="16" r="2.1" fill="#38BDF8" />
                    <circle cx="26" cy="16" r="2.1" fill="#38BDF8" />
                  </>
                )}
                {/* Hover thruster glow */}
                <ellipse cx="22" cy="31" rx="7" ry="2.2" fill="#38BDF8" opacity="0.45" />
                <rect x="16" y="25" width="12" height="4" rx="2" fill="#94A3B8" />
              </g>
            )}

            {/* 3. RED PANDA */}
            {buddy === 'red_panda' && (
              <g>
                {/* Striped bushy tail */}
                <path d="M30 25 Q41 22 39 14 Q35 13 31 20 Z" fill="#C2410C" />
                <path d="M35 20 L38 17" stroke="#431407" strokeWidth="2" />
                {/* Body perched on bar */}
                <ellipse cx="21" cy="24" rx="10" ry="7" fill="#EA580C" />
                <circle cx="21" cy="15" r="9" fill="#EA580C" />
                {/* Ears */}
                <circle cx="13" cy="9" r="3.4" fill="#FFF7ED" />
                <circle cx="29" cy="9" r="3.4" fill="#FFF7ED" />
                {/* Cream face cheeks */}
                <ellipse cx="16.5" cy="17.5" rx="3" ry="2.2" fill="#FFF7ED" />
                <ellipse cx="25.5" cy="17.5" rx="3" ry="2.2" fill="#FFF7ED" />
                <ellipse cx="21" cy="19" rx="3.2" ry="2.4" fill="#FFF7ED" />
                {/* Eyes */}
                <circle cx="17.5" cy="15" r={isWorried ? 1.8 : 1.5} fill="#1E293B" />
                <circle cx="24.5" cy="15" r={isWorried ? 1.8 : 1.5} fill="#1E293B" />
                <circle cx="21" cy="18" r="1.3" fill="#1E293B" />
                {/* Little paws resting */}
                <ellipse cx="15" cy="29.5" rx="3" ry="1.8" fill="#431407" />
                <ellipse cx="27" cy="29.5" rx="3" ry="1.8" fill="#431407" />
              </g>
            )}

            {/* 4. BABY DRAGON */}
            {buddy === 'baby_dragon' && (
              <g>
                {/* Tail wag */}
                <path
                  d={isExcited || trigger?.type === 'typing' ? 'M31 25 Q40 19 38 12' : 'M31 26 Q39 24 38 18'}
                  stroke="#10B981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Tiny wings */}
                <path d="M27 16 L36 10 L32 21 Z" fill="#FBBF24" />
                {/* Body */}
                <ellipse cx="21" cy="22" rx="10" ry="8" fill="#10B981" />
                <ellipse cx="20" cy="23" rx="6" ry="5" fill="#A7F3D0" />
                {/* Head + Horns */}
                <circle cx="19" cy="14" r="7.8" fill="#10B981" />
                <polygon points="15,8 13,2 18,7" fill="#F59E0B" />
                <polygon points="22,7 25,2 25,8" fill="#F59E0B" />
                {/* Eyes */}
                <circle cx="15.5" cy="13.5" r="1.7" fill="#064E3B" />
                <circle cx="21.5" cy="13.5" r="1.7" fill="#064E3B" />
                <circle cx="15.1" cy="13" r="0.6" fill="#FFFFFF" />
                <circle cx="21.1" cy="13" r="0.6" fill="#FFFFFF" />
              </g>
            )}

            {/* 5. SCHOLAR OWL */}
            {buddy === 'scholar_owl' && (
              <g>
                {/* Wings (flap on word selection) */}
                <path
                  d={wingFlap ? 'M10 18 L2 11 L11 26 Z' : 'M11 19 Q7 23 11 28 Z'}
                  fill="#92400E"
                />
                <path
                  d={wingFlap ? 'M34 18 L42 11 L33 26 Z' : 'M33 19 Q37 23 33 28 Z'}
                  fill="#92400E"
                />
                {/* Body */}
                <ellipse cx="22" cy="21" rx="11" ry="10.5" fill="#B45309" />
                <ellipse cx="22" cy="23.5" rx="7" ry="6.5" fill="#FEF3C7" />
                {/* Head turns slightly toward text */}
                <g transform={`rotate(${owlTilt} 22 14)`}>
                  <polygon points="13,11 11,6 17,9" fill="#92400E" />
                  <polygon points="31,11 33,6 27,9" fill="#92400E" />
                  {/* Glasses */}
                  <circle cx="17.5" cy="14" r="4" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.5" />
                  <circle cx="26.5" cy="14" r="4" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.5" />
                  <line x1="21.5" y1="14" x2="22.5" y2="14" stroke="#F59E0B" strokeWidth="1.5" />
                  <circle cx="17.5" cy="14" r="1.5" fill="#1E293B" />
                  <circle cx="26.5" cy="14" r="1.5" fill="#1E293B" />
                  <polygon points="20.5,17 23.5,17 22,19.5" fill="#F59E0B" />
                </g>
              </g>
            )}

            {/* 6. CUTE GHOST */}
            {buddy === 'cute_ghost' && (
              <g>
                <path
                  d="M11 28 V16 A11 11 0 0 1 33 16 V28 L29.5 25.5 L26 29 L22 25.5 L18 29 L14.5 25.5 Z"
                  fill="#F8FAFC"
                  stroke="#C4B5FD"
                  strokeWidth="1.3"
                />
                {/* Blush */}
                <ellipse cx="14.5" cy="18.5" rx="2" ry="1.1" fill="#FDA4AF" />
                <ellipse cx="29.5" cy="18.5" rx="2" ry="1.1" fill="#FDA4AF" />
                {/* Eyes + Expression */}
                {isWorried ? (
                  <>
                    <circle cx="17.5" cy="15.5" r="2.2" fill="#1E1B4B" />
                    <circle cx="26.5" cy="15.5" r="2.2" fill="#1E1B4B" />
                    <ellipse cx="22" cy="21" rx="2.2" ry="2.8" fill="#1E1B4B" />
                  </>
                ) : (
                  <>
                    <circle cx="18" cy="15.5" r="1.8" fill="#1E1B4B" />
                    <circle cx="26" cy="15.5" r="1.8" fill="#1E1B4B" />
                    <path d="M20 19 Q22 21 24 19" stroke="#1E1B4B" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  </>
                )}
              </g>
            )}

            {/* 7. BOBA TEA CUP */}
            {buddy === 'boba_tea' && (
              <g>
                {/* Straw */}
                <rect x="23" y="2" width="3.5" height="9" rx="1" fill="#EC4899" transform="rotate(10 23 2)" />
                {/* Lid & Cup */}
                <path d="M13 11 H31 L29 30 H15 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.3" />
                <rect x="11.5" y="9" width="21" height="3.5" rx="1.7" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.2" />
                {/* Boba pearls jiggle on typing */}
                <g transform={`translate(0, ${bobaBounceY})`}>
                  <circle cx="17.5" cy="26.5" r="1.7" fill="#3B2F2F" />
                  <circle cx="22" cy="27.2" r="1.7" fill="#3B2F2F" />
                  <circle cx="26.5" cy="26.4" r="1.7" fill="#3B2F2F" />
                  <circle cx="19.5" cy="24" r="1.5" fill="#3B2F2F" />
                  <circle cx="24.5" cy="24" r="1.5" fill="#3B2F2F" />
                </g>
                {/* Cute face */}
                {isSleepy ? (
                  <>
                    <path d="M17 17H19.5" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" />
                    <path d="M24.5 17H27" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <circle cx="18" cy="17" r="1.3" fill="#451A03" />
                    <circle cx="26" cy="17" r="1.3" fill="#451A03" />
                    <path d="M20.5 18.5 Q22 20 23.5 18.5" stroke="#451A03" strokeWidth="1.2" fill="none" />
                  </>
                )}
              </g>
            )}

            {/* 8. MINI ASTRONAUT */}
            {buddy === 'mini_astronaut' && (
              <g>
                {/* Orbiting star */}
                <circle cx="7" cy="11" r="1.3" fill="#FDE047" className="animate-pulse" />
                <circle cx="37" cy="9" r="1.1" fill="#38BDF8" className="animate-pulse" />
                {/* Jetpack & Suit */}
                <rect x="13" y="21" width="18" height="10" rx="4" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.2" />
                <rect x="18" y="23" width="8" height="4" rx="1" fill="#38BDF8" />
                {/* Helmet */}
                <circle cx="22" cy="14" r="9" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.3" />
                <rect x="15.5" y="10" width="13" height="7.5" rx="3.5" fill="#0F172A" />
                <circle cx="19" cy="13.5" r="1.3" fill="#38BDF8" />
                <circle cx="25" cy="13.5" r="1.3" fill="#38BDF8" />
                <path d="M17 11.5 Q20 10.5 22 11.2" stroke="#FFFFFF" strokeWidth="1" opacity="0.55" fill="none" />
              </g>
            )}

            {/* Optional Accessory Hat */}
            <AccessoryHatOverlay accessory={accessory} />
          </svg>
        </div>
      )}
    </button>
  );
};
