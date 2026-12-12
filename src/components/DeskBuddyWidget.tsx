import React, { useEffect, useRef, useState } from 'react';
import {
  DeskBuddyAccessory,
  DeskBuddyAction,
  DeskBuddyAnimationPreset,
  DeskBuddyExtraAccessory,
  DeskBuddyId,
  DeskBuddyMood,
  DeskBuddyOutfit,
} from '../types/keyboard';
import { BuddyArtworkSvg, HatOverlay } from './DeskBuddyCharacters';

export type BuddyActionTriggerType =
  | 'none'
  | 'typing'
  | 'wake_up'
  | 'fast_dance'
  | 'tired_sit'
  | 'space'
  | 'enter'
  | 'emoji'
  | 'word_select'
  | 'backspace'
  | 'fly'
  | 'somersault'
  | 'curtain_pull'
  | 'ink_paint'
  | 'rich_action'
  | 'goodbye';

export type BuddyActionTrigger = {
  type: BuddyActionTriggerType;
  id: number;
  xPct?: number;
  yPct?: number;
  action?: DeskBuddyAction;
};

export interface BuddyMetaInfo {
  name: string;
  bnName: string;
  tapQuote: string;
  subtitle: string;
  quirk: string;
  previewImage?: string;
  storePrice: number;
  category: 'featured24' | 'typer' | 'classic';
}

export const FEATURED_24_BUDDY_IDS: Array<Exclude<DeskBuddyId, 'none'>> = [
  'fluffy_chick',
  'white_kitten',
  'baby_penguin',
  'peeking_panda',
  'pastel_robot',
  'white_bunny',
  'ember_fox',
  'pastel_ghost',
  'mint_dino',
  'kawaii_strawberry',
  'red_panda',
  'caramel_bear',
  'blue_alien',
  'golden_duckling',
  'happy_frog',
  'chill_capybara',
  'mint_dragon',
  'dj_dino',
  'fluffy_owl',
  'honey_bee',
  'mini_astronaut',
  'happy_cloud',
  'wizard_slime',
  'gamer_girl',
];

export const BUDDY_META: Record<Exclude<DeskBuddyId, 'none'>, BuddyMetaInfo> = {
  fluffy_chick: {
    name: 'Fluffy Chick',
    bnName: 'ফ্লাফি ছানা',
    tapQuote: 'Cheep! 🐥',
    subtitle: 'কিবোর্ডের পাশে বসে মাথা নাড়ে ও ভুল করলে চমকে ওঠে',
    quirk: 'Head nod · Surprised jump',
    previewImage: '/assets/aistudio/1796915433645_6a5baa74.jpg',
    storePrice: 0,
    category: 'featured24',
  },
  white_kitten: {
    name: 'White Kitten',
    bnName: 'সাদা বিড়ালছানা',
    tapQuote: 'Purr~ 💖',
    subtitle: 'ঘুমায়, চোখ টিপে দেয়, লেজ নাড়ে ও ট্যাপে আদর চায়',
    quirk: 'Wink · Tail wag · Nap',
    previewImage: '/assets/aistudio/1796915431416_09ced2da.jpg',
    storePrice: 0,
    category: 'featured24',
  },
  baby_penguin: {
    name: 'Baby Penguin',
    bnName: 'বেবি পেঙ্গুইন',
    tapQuote: 'Noot! 🐧',
    subtitle: 'ছোট ছোট পায়ে হেঁটে বেড়ায় ও আনন্দে ডানা ঝাপটায়',
    quirk: 'Waddle walk · Wing flap',
    previewImage: '/assets/aistudio/1796915439305_ae313e75.jpg',
    storePrice: 0,
    category: 'featured24',
  },
  peeking_panda: {
    name: 'Peeking Panda',
    bnName: 'কিউট পাণ্ডা',
    tapQuote: 'Bamboo! 🐼',
    subtitle: 'উঁকি দিয়ে বসে থাকে ও পড়া বা দেখার সময় চশমা পরে নেয়',
    quirk: 'Reading glasses · Cozy chill',
    previewImage: '/assets/aistudio/1796915428708_d716f8d2.jpg',
    storePrice: 0,
    category: 'featured24',
  },
  pastel_robot: {
    name: 'Pastel Bot',
    bnName: 'প্যাস্টেল রোবট',
    tapQuote: 'Beep-Boop! 🤖',
    subtitle: 'বুক ও চোখে LED জ্বালে, ভেসে থাকে ও গতি অনুযায়ী রিঅ্যাক্ট করে',
    quirk: 'Float hover · LED signals',
    previewImage: '/assets/aistudio/1796915437593_1e90b481.jpg',
    storePrice: 50,
    category: 'featured24',
  },
  white_bunny: {
    name: 'Fluffy Bunny',
    bnName: 'খরগোশ ছানা',
    tapQuote: 'Hop! 🐰',
    subtitle: 'টাইপ করার সময় আনন্দে লাফায় ও কান নাড়ে',
    quirk: 'Typing hop · Ear bounce',
    previewImage: '/assets/aistudio/1796915443645_d6d67463.jpg',
    storePrice: 50,
    category: 'featured24',
  },
  ember_fox: {
    name: 'Ember Fox',
    bnName: 'ফ্লেম শিয়াল',
    tapQuote: 'Spark! 🦊',
    subtitle: 'ঝোপালো লেজ নাড়ে, হাত মেলে দেয় ও চটপটে মুভমেন্ট করে',
    quirk: 'Tail swish · Alert leap',
    previewImage: '/assets/aistudio/1796915441827_a536d55e.jpg',
    storePrice: 60,
    category: 'featured24',
  },
  pastel_ghost: {
    name: 'Kawaii Ghost',
    bnName: 'কিউট প্যাস্টেল ভূত',
    tapQuote: 'Boo~ 👻',
    subtitle: 'বাতাসে ভেসে বেড়ায়, ব্যাকস্পেসে অবাক হয় ও ট্যাপে মজার মুখ করে',
    quirk: 'Hover glide · Goofy Boo!',
    previewImage: '/assets/aistudio/1796915446030_e07912e7.jpg',
    storePrice: 60,
    category: 'featured24',
  },
  mint_dino: {
    name: 'Mint Baby Dino',
    bnName: 'মিন্ট ডাইনো',
    tapQuote: 'Rawr~ 🦖',
    subtitle: 'ছোট ছোট পদক্ষেপে হাঁটে ও ডাইনো হাসিতে উৎসাহ দেয়',
    quirk: 'Tiny footsteps · Grin bubble',
    previewImage: '/assets/aistudio/1796915435282_5af971c2.jpg',
    storePrice: 70,
    category: 'featured24',
  },
  kawaii_strawberry: {
    name: 'Berry Smile',
    bnName: 'স্ট্রবেরি বাডি',
    tapQuote: 'Sweet! 🍓',
    subtitle: 'মজার মজার মুখ করে ও টাইপের তালে বাউন্স করে',
    quirk: 'Funny face · Sweet bounce',
    previewImage: '/assets/aistudio/1796915447840_cc6ed344.jpg',
    storePrice: 70,
    category: 'featured24',
  },
  red_panda: {
    name: 'Red Panda',
    bnName: 'লাল পাণ্ডা',
    tapQuote: 'Hug! 💖',
    subtitle: 'ফানি ড্যান্স করে, স্পেসে হাততালি দেয় ও গড়িয়ে মজা পায়',
    quirk: 'Funny dance · Joyful roll',
    previewImage: '/assets/aistudio/1796915455817_3b08b1b7.jpg',
    storePrice: 80,
    category: 'featured24',
  },
  caramel_bear: {
    name: 'Teddy Bear',
    bnName: 'ক্যারামেল টেডি',
    tapQuote: 'Cozy! 🧸',
    subtitle: 'শান্তভাবে বসে থাকে ও পড়ার সময় গোল চশমা পরে',
    quirk: 'Calm sit · Cozy hug',
    previewImage: '/assets/aistudio/1796915459502_9d29b990.jpg',
    storePrice: 80,
    category: 'featured24',
  },
  blue_alien: {
    name: 'Space Alien',
    bnName: 'ব্লু অ্যালিয়েন',
    tapQuote: 'Nice! 👽',
    subtitle: 'ডাবল থাম্বস আপ দেখায়, মজার মুখ করে ও তারা ওড়ায়',
    quirk: 'Double thumbs up · Goofy dance',
    previewImage: '/assets/aistudio/1796915458106_40bccab8.jpg',
    storePrice: 90,
    category: 'featured24',
  },
  golden_duckling: {
    name: 'Golden Duck',
    bnName: 'সোনালী হাঁসছানা',
    tapQuote: 'Quack! 🐥',
    subtitle: 'কিবোর্ডের ওপরে হাঁটে, ডানা ঝাপটায় ও স্পেসবারে লাফায়',
    quirk: 'Walk & wing flap',
    previewImage: '/assets/aistudio/1796915454168_c8dae75e.jpg',
    storePrice: 90,
    category: 'featured24',
  },
  happy_frog: {
    name: 'Happy Frog',
    bnName: 'হাসিখুশি ব্যাঙ',
    tapQuote: 'Ribbit! 🐸',
    subtitle: 'হাত নাড়ে, আনন্দে লাফায় ও মাঝে মাঝে ঘুমায়',
    quirk: 'Wave & nap · Frog hop',
    previewImage: '/assets/aistudio/1796915461632_1e5ed79c.jpg',
    storePrice: 100,
    category: 'featured24',
  },
  chill_capybara: {
    name: 'Chill Capybara',
    bnName: 'শান্ত ক্যাপিবারা',
    tapQuote: 'Chill~ 🍊',
    subtitle: 'চোখ পিটপিট করে, আরাম করে বসে ও স্ট্রেস ফ্রি রাখে',
    quirk: 'Slow blink · Zen chill',
    previewImage: '/assets/aistudio/1796915451863_3963e8f3.jpg',
    storePrice: 100,
    category: 'featured24',
  },
  mint_dragon: {
    name: 'Mint Dragon',
    bnName: 'মিন্ট ড্রাগন',
    tapQuote: 'Poof! 🐉',
    subtitle: 'ছোট ডানায় উড়ে বেড়ায় ও শব্দ সিলেক্ট করলে স্পার্কল ছাড়ে',
    quirk: 'Fly around · Wing glide',
    previewImage: '/assets/aistudio/1796915466748_4ffbd67f.jpg',
    storePrice: 120,
    category: 'featured24',
  },
  dj_dino: {
    name: 'DJ Music Dino',
    bnName: 'ডিজে ডাইনো',
    tapQuote: 'Vibe! 🎧',
    subtitle: 'হেডফোন পরে গানের তালে তালে মাথা দোলায়',
    quirk: 'Music head-bob · 🎵 beat',
    previewImage: '/assets/aistudio/1796915474607_0a8c00ac.jpg',
    storePrice: 120,
    category: 'featured24',
  },
  fluffy_owl: {
    name: 'Fluffy Owl',
    bnName: 'গোলগাল পেঁচা',
    tapQuote: 'Hoo-hoo! 🦉',
    subtitle: 'পড়ার সময় চশমা পরে ও মাঝে মাঝে চোখ পিটপিট করে',
    quirk: 'Reading glasses · Wing flap',
    previewImage: '/assets/aistudio/1796915450456_a1598010.jpg',
    storePrice: 120,
    category: 'featured24',
  },
  honey_bee: {
    name: 'Honey Bee',
    bnName: 'মৌমাছি বাডি',
    tapQuote: 'Buzz~ 🐝',
    subtitle: 'স্বচ্ছ নীল ডানা ঝাপটায় ও দ্রুত টাইপিংয়ে উড়ে উৎসাহ দেয়',
    quirk: 'Rapid wing flutter',
    previewImage: '/assets/aistudio/1796915463167_536177c0.jpg',
    storePrice: 130,
    category: 'featured24',
  },
  mini_astronaut: {
    name: 'Mini Astronaut',
    bnName: 'মিনি অ্যাস্ট্রোনট',
    tapQuote: 'Zero-G! 🚀',
    subtitle: 'শূন্য মাধ্যাকর্ষণে ভেসে থাকে ও গ্রহের কক্ষপথে ঘোরে',
    quirk: 'Zero-gravity drift',
    previewImage: '/assets/aistudio/1796915470828_6559c17e.jpg',
    storePrice: 140,
    category: 'featured24',
  },
  happy_cloud: {
    name: 'Weather Cloud',
    bnName: 'মেঘ বন্ধু',
    tapQuote: 'Fluffy! ☁️',
    subtitle: 'ভেসে থাকে ও মুড অনুযায়ী রোদ, রংধনু বা বৃষ্টির আবহাওয়া দেখায়',
    quirk: 'Weather mood expressions',
    previewImage: '/assets/aistudio/1796915465392_6143d480.jpg',
    storePrice: 140,
    category: 'featured24',
  },
  wizard_slime: {
    name: 'Wizard Spirit',
    bnName: 'ম্যাজিক উইজার্ড',
    tapQuote: 'Abracadabra! ✨',
    subtitle: 'জাদুর কাঠি নাড়ে ও কিবোর্ডের ওপরে ঝিকিমিকি তারা ছড়ায়',
    quirk: 'Magic wand · Star scatter',
    previewImage: '/assets/aistudio/1796915472679_d6077832.jpg',
    storePrice: 150,
    category: 'featured24',
  },
  gamer_girl: {
    name: 'Gamer Girl',
    bnName: 'গেমার গার্ল',
    tapQuote: 'GG! 🎮',
    subtitle: 'রেইনবো হেডসেট ও কন্ট্রোলার হাতে নিয়ে দ্রুত টাইপিংয়ে চিয়ার করে',
    quirk: 'Gamer celebration · Music bob',
    previewImage: '/assets/aistudio/1796915476089_b066daa4.jpg',
    storePrice: 150,
    category: 'featured24',
  },
  // Classic Interactive Mini-Keyboard Typers (press keys with hands matching user tap!)
  gamer_boy: {
    name: 'Keyboard Boy',
    bnName: 'কিবোর্ড ছেলে (হাত নাড়ে)',
    tapQuote: 'Tip-Tap! ⌨️',
    subtitle: 'কিবোর্ড নিয়ে বসে ও আপনার কী-এর অবস্থান অনুযায়ী হাত দিয়ে টাইপ করে',
    quirk: 'Hand tracks exact key',
    storePrice: 0,
    category: 'typer',
  },
  coder_girl: {
    name: 'Keyboard Girl',
    bnName: 'কিবোর্ড মেয়ে (হাত নাড়ে)',
    tapQuote: 'Super Fast! ✨',
    subtitle: 'কিবোর্ড নিয়ে বসে ও আপনার প্রেস করা কী অনুযায়ী ডান-বাম হাত নাড়ে',
    quirk: 'Hand tracks exact key',
    storePrice: 0,
    category: 'typer',
  },
  bongo_cat: {
    name: 'Keyboard Cat',
    bnName: 'কিবোর্ড বিড়াল (থাবা মারে)',
    tapQuote: 'Meow Type! 🐾',
    subtitle: 'মিনি কিবোর্ড সামনে নিয়ে আপনার চাপা কী-এর অবস্থানে থাবা দিয়ে টাইপ করে',
    quirk: 'Paws track exact key',
    storePrice: 0,
    category: 'typer',
  },
  // Backward-compatible legacy aliases
  pixel_cat: {
    name: 'Pixel Cat',
    bnName: 'পিক্সেল বিড়াল',
    tapQuote: 'Meow! ✨',
    subtitle: 'হাঁটে, চুপ থাকলে ঘুমায় ও শব্দ নিলে লাফ দেয়',
    quirk: 'Walk & purr',
    storePrice: 0,
    category: 'classic',
  },
  mini_robot: {
    name: 'Mini Robot',
    bnName: 'মিনি ফ্লোটিং রোবট',
    tapQuote: 'Beep-Boop! ⚡',
    subtitle: 'ভাসতে থাকে ও গতি অনুযায়ী চোখ বদলায়',
    quirk: 'Hover glow',
    storePrice: 0,
    category: 'classic',
  },
  baby_dragon: {
    name: 'Baby Dragon',
    bnName: 'ছোট্ট ড্রাগন',
    tapQuote: 'Roar! 🔥',
    subtitle: 'টাইপিংয়ে লেজ নাড়ে ও শব্দ নিলে ফুলকি ছাড়ে',
    quirk: 'Flame burst',
    storePrice: 0,
    category: 'classic',
  },
  scholar_owl: {
    name: 'Scholar Owl',
    bnName: 'পড়ুয়া পেঁচা',
    tapQuote: 'Wise! 🦉',
    subtitle: 'চশমা পরে লেখার দিকে তাকায় ও শব্দ নিলে ডানা ঝাপটায়',
    quirk: 'Reading glasses',
    storePrice: 0,
    category: 'classic',
  },
  cute_ghost: {
    name: 'Cute Ghost',
    bnName: 'কিউট ভূত',
    tapQuote: 'Boo! 👻',
    subtitle: 'ব্যাকস্পেস চাপলে অবাক হয় ও ট্যাপে "Boo!" বলে',
    quirk: 'Float & boo',
    storePrice: 0,
    category: 'classic',
  },
  boba_tea: {
    name: 'Boba Gamer',
    bnName: 'বোবা গেমার',
    tapQuote: 'Yum! 🧋',
    subtitle: 'টাইপিংয়ে উৎসাহ দেয় ও ট্যাপে আনন্দ করে',
    quirk: 'Cheer bounce',
    storePrice: 0,
    category: 'classic',
  },
};

interface DeskBuddyWidgetProps {
  buddy: DeskBuddyId;
  accessory: DeskBuddyAccessory;
  outfit?: DeskBuddyOutfit;
  primaryColor?: string;
  extraAccessory?: DeskBuddyExtraAccessory;
  animationPreset?: DeskBuddyAnimationPreset;
  mood: DeskBuddyMood;
  moodReactive: boolean;
  tapReactions: boolean;
  dynamicMotion?: boolean;
  interactionLevel?: number; // 10..100
  batterySaver?: boolean;
  outsideAlpha?: number; // 0..100
  scale?: number;
  trigger?: BuddyActionTrigger;
  headLookBias?: number;
  compact?: boolean;
  onBuddySound?: (kind: 'tap' | 'jump' | 'surprised' | 'magic' | 'bye') => void;
}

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
  primaryColor: string;
}> = ({ buddy, accessory, mood, tapState, compact, primaryColor }) => {
  const isSleepy = mood === 'sleepy' || mood === 'tired';
  const isExcited = mood === 'excited' || mood === 'happy' || mood === 'laughing';
  const isWorried = mood === 'worried' || mood === 'surprised';

  const clampedX = Math.max(4, Math.min(96, tapState.x));
  const clampedY = Math.max(8, Math.min(92, tapState.y));
  // Extra-wide, horizontally flattened desk keyboard coordinates
  const keyBedX = 7 + (clampedX / 100) * 86;
  const keyBedY = 34.4 + (clampedY / 100) * 3.8;

  const pressingLeft = tapState.isDown && (tapState.side === 'left' || tapState.side === 'both');
  const pressingRight = tapState.isDown && (tapState.side === 'right' || tapState.side === 'both');

  const leftHandX = pressingLeft ? Math.min(50, keyBedX) : 34;
  const leftHandY = pressingLeft ? keyBedY : 28.4;
  const rightHandX = pressingRight ? Math.max(50, keyBedX) : 66;
  const rightHandY = pressingRight ? keyBedY : 28.4;

  const glanceDx = tapState.isDown ? ((clampedX - 50) / 50) * 2.1 : 0;
  const headBobDy = tapState.isDown ? 0.7 : 0;

  const boyColor = primaryColor || '#0EA5E9';
  const girlColor = primaryColor || '#8B5CF6';

  return (
    <svg
      viewBox="0 0 100 42"
      className={compact ? 'w-16 h-7 overflow-visible' : 'w-[86px] h-9 overflow-visible'}
    >
      <ellipse cx="50" cy="40.8" rx="46" ry="1.6" fill="rgba(2, 6, 23, 0.35)" />

      {/* Centered character above wide flat keyboard */}
      <g transform={`translate(${16 + glanceDx * 0.45}, ${headBobDy})`}>
        {buddy === 'gamer_boy' && (
          <g>
            <path d="M18 32 C18 23.5 23 21.5 34 21.5 C45 21.5 50 23.5 50 32 Z" fill={boyColor} stroke="#0284C7" strokeWidth="1" />
            <circle cx="34" cy="14" r="9" fill="#FED7AA" stroke="#F59E0B" strokeWidth="0.6" />
            <path
              d="M24 13.5 C23.5 6.8 28.5 3.4 34.5 3.6 C40.5 3.8 44.5 7.2 44 13.5 C42.5 10 39.5 8.8 35.5 9.4 L32 7.2 L29.5 9.8 C26.8 9.6 25 11 24 13.5 Z"
              fill="#1E293B"
            />
            <path d="M24 13.5 C24 6.2 29 2.8 34 2.8 C39 2.8 44 6.2 44 13.5" fill="none" stroke="#334155" strokeWidth="2.1" />
            <rect x="22" y="11.8" width="3.2" height="5.2" rx="1.4" fill="#38BDF8" />
            <rect x="42.8" y="11.8" width="3.2" height="5.2" rx="1.4" fill="#38BDF8" />
            <g transform={`translate(${glanceDx * 0.65}, 0)`}>
              {isSleepy ? (
                <>
                  <path d="M29 14 H31.8" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M36.2 14 H39" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="30.5" cy="14" r="1.4" fill="#0F172A" />
                  <circle cx="37.5" cy="14" r="1.4" fill="#0F172A" />
                </>
              )}
              <ellipse cx="28" cy="16.4" rx="1.5" ry="0.8" fill="#FB7185" opacity="0.45" />
              <ellipse cx="40" cy="16.4" rx="1.5" ry="0.8" fill="#FB7185" opacity="0.45" />
              {isWorried ? (
                <circle cx="34" cy="18.1" r="1.3" fill="#9A3412" />
              ) : isExcited ? (
                <path d="M31.6 17.2 Q34 20 36.4 17.2 Z" fill="#F43F5E" />
              ) : (
                <path d="M32 17.6 Q34 19.2 36 17.6" stroke="#9A3412" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              )}
            </g>
          </g>
        )}

        {buddy === 'coder_girl' && (
          <g>
            <ellipse cx="22.5" cy="15" rx="3.4" ry="5.5" fill="#431407" />
            <ellipse cx="45.5" cy="15" rx="3.4" ry="5.5" fill="#431407" />
            <path d="M18 32 C18 23.5 23 21.5 34 21.5 C45 21.5 50 23.5 50 32 Z" fill={girlColor} stroke="#6D28D9" strokeWidth="1" />
            <circle cx="34" cy="14" r="8.8" fill="#FFEDD5" stroke="#FDBA74" strokeWidth="0.6" />
            <path
              d="M24.2 13 C24.5 6.4 29 3.4 34 3.4 C39 3.4 43.5 6.4 43.8 13 C42 9.6 38.5 8.4 35.5 10.2 C34 8.1 32.5 8.1 30.8 10.1 C28 8.6 25.6 9.8 24.2 13 Z"
              fill="#431407"
            />
            <path d="M31 3.8 L34 5.8 L31 7.6 Z" fill="#EC4899" />
            <path d="M37 3.8 L34 5.8 L37 7.6 Z" fill="#EC4899" />
            <g transform={`translate(${glanceDx * 0.65}, 0)`}>
              {isSleepy ? (
                <>
                  <path d="M29 14 Q30.4 15.1 31.8 14" stroke="#1E293B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                  <path d="M36.2 14 Q37.6 15.1 39 14" stroke="#1E293B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="30.5" cy="14" r="1.45" fill="#1E1B4B" />
                  <circle cx="37.5" cy="14" r="1.45" fill="#1E1B4B" />
                </>
              )}
              <ellipse cx="27.8" cy="16.4" rx="1.8" ry="0.95" fill="#FB7185" opacity="0.58" />
              <ellipse cx="40.2" cy="16.4" rx="1.8" ry="0.95" fill="#FB7185" opacity="0.58" />
              {isExcited ? (
                <path d="M31.6 17.1 Q34 20.1 36.4 17.1 Z" fill="#F43F5E" />
              ) : (
                <path d="M32 17.6 Q34 19.4 36 17.6" stroke="#9F1239" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              )}
            </g>
          </g>
        )}

        {buddy === 'bongo_cat' && (
          <g>
            <ellipse cx="34" cy="27.5" rx="14.5" ry="9" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="0.9" />
            <polygon points="22,11.5 24.5,2.5 30,9" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="0.9" />
            <polygon points="46,11.5 43.5,2.5 38,9" fill="#FB923C" stroke="#EA580C" strokeWidth="0.9" />
            <ellipse cx="34" cy="16" rx="12" ry="9" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="0.9" />
            <g transform={`translate(${glanceDx * 0.7}, 0)`}>
              {isSleepy ? (
                <>
                  <path d="M27.5 15 H30.8" stroke="#431407" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M37.2 15 H40.5" stroke="#431407" strokeWidth="1.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="29.2" cy="14.9" r="1.6" fill="#0F172A" />
                  <circle cx="38.8" cy="14.9" r="1.6" fill="#0F172A" />
                </>
              )}
              <polygon points="33,16.7 35,16.7 34,17.9" fill="#F43F5E" />
              <path d="M31.6 18.5 Q32.8 19.8 34 18.5 Q35.2 19.8 36.4 18.5" stroke="#431407" strokeWidth="1.2" fill="none" />
            </g>
          </g>
        )}

        <HatOverlay hat={accessory} color={primaryColor} y={-5} />
      </g>

      {/* Extra-Wide & Flattened Horizontal Mini Desk Keyboard */}
      <g>
        <polygon points="4,32.8 96,32.8 99,40.4 1,40.4" fill="#0F172A" stroke="#475569" strokeWidth="1" />
        <polygon points="6,33.5 94,33.5 97,39.4 3,39.4" fill="#1E293B" />
        {Array.from({ length: 12 }).map((_, idx) => (
          <rect key={`mk1-${idx}`} x={7.5 + idx * 7.2} y={34.2} width={5.8} height={1.25} rx={0.45} fill="#64748B" />
        ))}
        {Array.from({ length: 11 }).map((_, idx) => (
          <rect key={`mk2-${idx}`} x={10.8 + idx * 7.2} y={36} width={5.8} height={1.25} rx={0.45} fill="#94A3B8" />
        ))}
        <rect x={24} y={37.7} width={52} height={1.25} rx={0.6} fill="#CBD5E1" />
        {tapState.isDown && (
          <g>
            <circle cx={keyBedX} cy={keyBedY} r={3.2} fill="#38BDF8" opacity="0.45" />
            <circle cx={keyBedX} cy={keyBedY} r={1.6} fill="#FDE047" />
          </g>
        )}
      </g>

      {/* Animated Left & Right Arms */}
      <line
        x1={38}
        y1={25.2}
        x2={leftHandX}
        y2={leftHandY}
        stroke={buddy === 'gamer_boy' ? boyColor : buddy === 'coder_girl' ? girlColor : '#FFFBEB'}
        strokeWidth="3.4"
        strokeLinecap="round"
        style={{ transition: 'all 70ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      <circle cx={leftHandX} cy={leftHandY} r={pressingLeft ? 2.65 : 2.3} fill="#FED7AA" />
      <line
        x1={62}
        y1={25.2}
        x2={rightHandX}
        y2={rightHandY}
        stroke={buddy === 'gamer_boy' ? boyColor : buddy === 'coder_girl' ? girlColor : '#FFFBEB'}
        strokeWidth="3.4"
        strokeLinecap="round"
        style={{ transition: 'all 70ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      <circle cx={rightHandX} cy={rightHandY} r={pressingRight ? 2.65 : 2.3} fill="#FED7AA" />
    </svg>
  );
};

export const DeskBuddyWidget: React.FC<DeskBuddyWidgetProps> = ({
  buddy,
  accessory,
  outfit = 'none',
  primaryColor = '#38BDF8',
  extraAccessory = 'none',
  animationPreset = 'auto_smart',
  mood,
  moodReactive,
  tapReactions,
  dynamicMotion = true,
  interactionLevel = 70,
  batterySaver = false,
  outsideAlpha = 0,
  scale = 1,
  trigger,
  headLookBias = 0,
  compact = false,
  onBuddySound,
}) => {
  const [tapHearts, setTapHearts] = useState<Array<{ id: number; x: number; emoji: string }>>([]);
  const [typingPops, setTypingPops] = useState<Array<{ id: number; x: number; symbol: string }>>([]);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [jumping, setJumping] = useState(false);
  const [clapping, setClapping] = useState(false);
  const [laughing, setLaughing] = useState(false);
  const [waking, setWaking] = useState(false);
  const [surprised, setSurprised] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [flying, setFlying] = useState(false);
  const [somersaulting, setSomersaulting] = useState(false);
  const [pullingCurtain, setPullingCurtain] = useState(false);
  const [paintingInk, setPaintingInk] = useState(false);
  const [inkPaintColor, setInkPaintColor] = useState('#38BDF8');
  const [wingFlap, setWingFlap] = useState(false);
  const [waving, setWaving] = useState(false);
  const [magicSpark, setMagicSpark] = useState(false);
  const [blinkClosed, setBlinkClosed] = useState(false);
  const [readingGlassesAuto, setReadingGlassesAuto] = useState(false);
  const [weatherPhase, setWeatherPhase] = useState<'sun' | 'rainbow' | 'rain'>('sun');
  const [goofyPhase, setGoofyPhase] = useState(false);
  const [dynamicLookBias, setDynamicLookBias] = useState(0);
  const [isTypingPulse, setIsTypingPulse] = useState(false);
  const [activeRichAction, setActiveRichAction] = useState<DeskBuddyAction>('idle');

  const [handTapState, setHandTapState] = useState<ActiveTapState>({
    side: 'left',
    x: 50,
    y: 50,
    isDown: false,
  });

  const typingBeatRef = useRef(0);
  const lastHandledTriggerIdRef = useRef<number>(0);
  const handReleaseTimerRef = useRef<number | null>(null);
  const spaceBurstIntervalRef = useRef<number | null>(null);
  const actionTimerRef = useRef<number | null>(null);
  const richActionTimerRef = useRef<number | null>(null);

  const effectiveMood: DeskBuddyMood = moodReactive ? mood : 'calm';
  const isKeyboardTyperBuddy =
    buddy === 'gamer_boy' || buddy === 'coder_girl' || buddy === 'bongo_cat';

  const pushPop = (symbol: string, xOffset?: number) => {
    const popId = Date.now() + Math.random();
    const x = xOffset ?? (Math.random() > 0.5 ? 10 : -10);
    setTypingPops((prev) => [...prev.slice(-2), { id: popId, x, symbol }]);
    window.setTimeout(() => {
      setTypingPops((prev) => prev.filter((p) => p.id !== popId));
    }, 820);
  };

  useEffect(() => {
    return () => {
      if (handReleaseTimerRef.current) window.clearTimeout(handReleaseTimerRef.current);
      if (spaceBurstIntervalRef.current) window.clearInterval(spaceBurstIntervalRef.current);
      if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
      if (richActionTimerRef.current) window.clearTimeout(richActionTimerRef.current);
    };
  }, []);

  const triggerRichActionAnim = (action: DeskBuddyAction) => {
    if (isKeyboardTyperBuddy) return;
    setActiveRichAction(action);
    if (richActionTimerRef.current) window.clearTimeout(richActionTimerRef.current);

    if (action === 'magic') pushPop('🪄', 0);
    else if (action === 'scatter_flowers') pushPop('🌸', -6);
    else if (action === 'water_plants') pushPop('🌱', 6);
    else if (action === 'sing_mic' || action === 'play_guitar' || action === 'play_drums' || action === 'whistle' || action === 'dj_wave') pushPop('🎵', 0);
    else if (action === 'dance') pushPop('💃', 0);
    else if (action === 'sleep_snore') pushPop('💤', 8);
    else if (action === 'laugh') pushPop('😂', 0);
    else if (action === 'cry') pushPop('😢', 0);
    else if (action === 'angry') pushPop('💢', 8);
    else if (action === 'shy') pushPop('☺️', -6);
    else if (action === 'yawn') pushPop('🥱', 4);
    else if (action === 'sneeze') pushPop('🤧', 4);
    else if (action === 'heart_hands') pushPop('🫶', 0);
    else if (action === 'butterflies') pushPop('🦋', -4);
    else if (action === 'rainbow') pushPop('🌈', 0);
    else if (action === 'confetti') pushPop('🎉', 0);
    else if (action === 'blow_bubbles') pushPop('🫧', 4);
    else if (action === 'rain_dance') pushPop('☔', 0);
    else if (action === 'snowfall') pushPop('❄️', -4);
    else if (action === 'shed_leaves') pushPop('🍂', 4);
    else if (action === 'offer_rose' || action === 'smell_flower') pushPop('🌹', 4);
    else if (action === 'welcome_wave') pushPop('👋', 0);
    else if (action === 'read_book') pushPop('📖', 4);
    else if (action === 'camera_pose') pushPop('📸', 0);
    else if (action === 'gift_box') pushPop('🎁', 0);
    else if (action === 'cook_pot') pushPop('🍲', 0);

    richActionTimerRef.current = window.setTimeout(() => {
      setActiveRichAction('idle');
    }, 1850);
  };

  // Calm blinking + gentle periodic antics for non-typer buddies (never moving left/right across desk)
  useEffect(() => {
    if (buddy === 'none' || compact || batterySaver) return;

    const blinkInterval = window.setInterval(() => {
      setBlinkClosed(true);
      window.setTimeout(() => setBlinkClosed(false), 150);
    }, 4200);

    const periodicActions: DeskBuddyAction[] = [
      'magic',
      'scatter_flowers',
      'water_plants',
      'sing_mic',
      'play_guitar',
      'play_drums',
      'dance',
      'whistle',
      'dj_wave',
      'laugh',
      'shy',
      'yawn',
      'sneeze',
      'think',
      'clap',
      'heart_hands',
      'butterflies',
      'rainbow',
      'confetti',
      'blow_bubbles',
      'rain_dance',
      'smell_flower',
      'snowfall',
      'shed_leaves',
      'offer_rose',
      'welcome_wave',
      'read_book',
      'camera_pose',
      'gift_box',
      'cook_pot',
    ];

    const periodMs = Math.max(4600, 11500 - interactionLevel * 55);
    const gentleCheckInterval = window.setInterval(() => {
      if (effectiveMood === 'sleepy' || effectiveMood === 'tired') return;
      if (buddy === 'happy_cloud') {
        const phases: Array<'sun' | 'rainbow' | 'rain'> = ['sun', 'rainbow', 'rain'];
        setWeatherPhase(phases[Math.floor(Math.random() * phases.length)]);
      } else if (
        buddy === 'fluffy_owl' ||
        buddy === 'scholar_owl' ||
        buddy === 'peeking_panda' ||
        buddy === 'caramel_bear'
      ) {
        setReadingGlassesAuto((v) => !v);
      }
      if (!isKeyboardTyperBuddy && dynamicMotion) {
        const picked = periodicActions[Math.floor(Math.random() * periodicActions.length)];
        triggerRichActionAnim(picked);
      }
    }, periodMs);

    return () => {
      window.clearInterval(blinkInterval);
      window.clearInterval(gentleCheckInterval);
    };
  }, [buddy, compact, batterySaver, effectiveMood, isKeyboardTyperBuddy, dynamicMotion, interactionLevel]);

  // Handle user typing action triggers (STRICTLY once per trigger.id — no horizontal desk roaming!)
  useEffect(() => {
    if (!trigger || trigger.type === 'none') return;
    if (trigger.id === lastHandledTriggerIdRef.current) return;
    lastHandledTriggerIdRef.current = trigger.id;

    const scheduleActionClear = (fn: () => void, ms: number) => {
      if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = window.setTimeout(fn, ms);
    };

    const clearAllSpecialActions = () => {
      setFlying(false);
      setSomersaulting(false);
      setPullingCurtain(false);
      setPaintingInk(false);
      setRolling(false);
      setJumping(false);
      setClapping(false);
      setLaughing(false);
      setSurprised(false);
      setWaking(false);
      setWaving(false);
    };

    // Update gaze toward pressed key X coordinate
    if (trigger.xPct !== undefined) {
      setDynamicLookBias(Math.max(-1, Math.min(1, (trigger.xPct - 50) / 45)));
    }

    if (isKeyboardTyperBuddy) {
      // Clear any previous space burst before new tap
      if (spaceBurstIntervalRef.current) {
        window.clearInterval(spaceBurstIntervalRef.current);
        spaceBurstIntervalRef.current = null;
      }

      const nextBeat = ++typingBeatRef.current;
      const nextX =
        trigger.xPct !== undefined
          ? trigger.xPct
          : trigger.type === 'space'
          ? 50
          : trigger.type === 'backspace'
          ? 90
          : nextBeat % 2 === 0
          ? 28
          : 72;
      const nextY =
        trigger.yPct !== undefined
          ? trigger.yPct
          : trigger.type === 'space'
          ? 88
          : trigger.type === 'backspace'
          ? 64
          : 44;

      if (trigger.type === 'space') {
        // Spacebar triggers lively continuous alternating left/right hand tapping burst
        let pulseStep = nextBeat;
        const stepTap = () => {
          pulseStep += 1;
          setHandTapState({
            side: pulseStep % 2 === 0 ? 'left' : 'right',
            x: pulseStep % 2 === 0 ? 43 : 57,
            y: 88,
            isDown: true,
          });
          if (handReleaseTimerRef.current) window.clearTimeout(handReleaseTimerRef.current);
          handReleaseTimerRef.current = window.setTimeout(() => {
            setHandTapState((curr) => ({ ...curr, isDown: false }));
          }, 95);
        };
        stepTap();
        let beatsRemaining = 4;
        spaceBurstIntervalRef.current = window.setInterval(() => {
          beatsRemaining -= 1;
          if (beatsRemaining <= 0) {
            if (spaceBurstIntervalRef.current) {
              window.clearInterval(spaceBurstIntervalRef.current);
              spaceBurstIntervalRef.current = null;
            }
            return;
          }
          stepTap();
        }, 125);
        return;
      }

      const side: ActiveTapState['side'] = nextX < 50 ? 'left' : 'right';
      setHandTapState({ side, x: nextX, y: nextY, isDown: true });
      if (handReleaseTimerRef.current) {
        window.clearTimeout(handReleaseTimerRef.current);
      }
      handReleaseTimerRef.current = window.setTimeout(() => {
        setHandTapState((curr) => ({ ...curr, isDown: false }));
      }, 135);
      return;
    }

    if (trigger.type === 'rich_action' && trigger.action) {
      clearAllSpecialActions();
      triggerRichActionAnim(trigger.action);
      return;
    }

    if (trigger.type === 'fly') {
      clearAllSpecialActions();
      setFlying(true);
      setWingFlap(true);
      pushPop('🪽', 0);
      scheduleActionClear(() => {
        setFlying(false);
        setWingFlap(false);
      }, 720);
      return;
    }

    if (trigger.type === 'somersault') {
      clearAllSpecialActions();
      setSomersaulting(true);
      pushPop('🌀', 0);
      onBuddySound?.('jump');
      scheduleActionClear(() => setSomersaulting(false), 640);
      return;
    }

    if (trigger.type === 'curtain_pull') {
      clearAllSpecialActions();
      setPullingCurtain(true);
      pushPop('🎭', 0);
      scheduleActionClear(() => setPullingCurtain(false), 860);
      return;
    }

    if (trigger.type === 'ink_paint') {
      clearAllSpecialActions();
      const palette = ['#EC4899', '#38BDF8', '#10B981', '#F59E0B', '#8B5CF6'];
      setInkPaintColor(palette[++typingBeatRef.current % palette.length]);
      setPaintingInk(true);
      pushPop('🎨', 0);
      onBuddySound?.('magic');
      scheduleActionClear(() => setPaintingInk(false), 880);
      return;
    }

    if (trigger.type === 'wake_up') {
      setWaking(true);
      triggerRichActionAnim('welcome_wave');
      scheduleActionClear(() => setWaking(false), 460);
      return;
    }

    if (trigger.type === 'fast_dance') {
      setWingFlap(true);
      triggerRichActionAnim('dance');
      scheduleActionClear(() => setWingFlap(false), 620);
      return;
    }

    if (trigger.type === 'tired_sit') {
      triggerRichActionAnim('tired_sit' as DeskBuddyAction);
      pushPop('💧');
      return;
    }

    if (trigger.type === 'typing' && dynamicMotion) {
      const nextBeat = ++typingBeatRef.current;
      const activityStep = interactionLevel >= 65 ? 9 : interactionLevel >= 35 ? 14 : 20;

      if (nextBeat % (activityStep * 3) === 0 && !compact) {
        clearAllSpecialActions();
        setPullingCurtain(true);
        pushPop('🎭', 0);
        scheduleActionClear(() => setPullingCurtain(false), 850);
      } else if (nextBeat % (activityStep * 2) === 0 && !compact) {
        clearAllSpecialActions();
        const palette = ['#EC4899', '#38BDF8', '#10B981', '#F59E0B', '#A855F7'];
        setInkPaintColor(palette[nextBeat % palette.length]);
        setPaintingInk(true);
        pushPop('🎨', 0);
        scheduleActionClear(() => setPaintingInk(false), 850);
      } else if (nextBeat % activityStep === 0 && !compact) {
        clearAllSpecialActions();
        const funActions: DeskBuddyAction[] = [
          'magic',
          'scatter_flowers',
          'water_plants',
          'butterflies',
          'rainbow',
          'confetti',
          'blow_bubbles',
          'sing_mic',
          'play_guitar',
          'dance',
        ];
        triggerRichActionAnim(funActions[nextBeat % funActions.length]);
      } else if (buddy === 'wizard_slime' && nextBeat % 6 === 0) {
        setMagicSpark(true);
        pushPop('🪄', 0);
        scheduleActionClear(() => setMagicSpark(false), 500);
      }

      setIsTypingPulse(true);
      const t = window.setTimeout(() => setIsTypingPulse(false), 210);
      return () => window.clearTimeout(t);
    }

    if (trigger.type === 'space') {
      setClapping(true);
      pushPop('👍', 0);
      scheduleActionClear(() => setClapping(false), 360);
      return;
    }

    if (trigger.type === 'enter') {
      clearAllSpecialActions();
      setSomersaulting(true);
      pushPop('🎉', 0);
      onBuddySound?.('jump');
      scheduleActionClear(() => setSomersaulting(false), 620);
      return;
    }

    if (trigger.type === 'emoji') {
      clearAllSpecialActions();
      setLaughing(true);
      setInkPaintColor('#F472B6');
      setPaintingInk(true);
      pushPop('😂', 0);
      scheduleActionClear(() => {
        setLaughing(false);
        setPaintingInk(false);
      }, 650);
      return;
    }

    if (trigger.type === 'word_select') {
      clearAllSpecialActions();
      setFlying(true);
      setWingFlap(true);
      pushPop('✨', 0);
      onBuddySound?.('magic');
      scheduleActionClear(() => {
        setFlying(false);
        setWingFlap(false);
      }, 700);
      return;
    }

    if (trigger.type === 'backspace') {
      setSurprised(true);
      pushPop('😮', 8);
      onBuddySound?.('surprised');
      scheduleActionClear(() => setSurprised(false), 380);
      return;
    }

    if (trigger.type === 'goodbye') {
      setWaving(true);
      setBubbleText('Bye! 👋');
      onBuddySound?.('bye');
      scheduleActionClear(() => {
        setWaving(false);
        setBubbleText(null);
      }, 750);
    }
  }, [trigger, buddy, dynamicMotion, compact, isKeyboardTyperBuddy, interactionLevel, onBuddySound]);

  if (buddy === 'none') return null;

  const meta = BUDDY_META[buddy] ?? BUDDY_META.fluffy_chick;

  const handleBuddyTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!tapReactions) return;

    setWaving(true);
    setJumping(true);
    setMagicSpark(true);
    onBuddySound?.(buddy === 'wizard_slime' ? 'magic' : 'tap');
    window.setTimeout(() => {
      setWaving(false);
      setJumping(false);
      setMagicSpark(false);
    }, 500);

    setBubbleText(meta.tapQuote);
    window.setTimeout(() => {
      setBubbleText((curr) => (curr === meta.tapQuote ? null : curr));
    }, 1350);

    const emojis =
      buddy === 'wizard_slime'
        ? ['✨', '🪄', '⭐']
        : buddy === 'dj_dino' || buddy === 'gamer_girl'
        ? ['🎵', '🎧', '💜']
        : buddy === 'pastel_ghost' || buddy === 'cute_ghost'
        ? ['👻', '✨', '🌸']
        : ['💖', '✨', '💛'];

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

  // Resolve active animation class (calm when resting, expressive during events)
  let motionClass = '';
  if (waving && effectiveMood === 'goodbye') {
    motionClass = 'animate-talgol-buddy-goodbye';
  } else if (pullingCurtain && !isKeyboardTyperBuddy) {
    motionClass = 'animate-talgol-buddy-curtain-drag';
  } else if (paintingInk && !isKeyboardTyperBuddy) {
    motionClass = 'animate-talgol-buddy-ink-paint';
  } else if (somersaulting && !isKeyboardTyperBuddy) {
    motionClass = 'animate-talgol-buddy-somersault';
  } else if (flying && !isKeyboardTyperBuddy) {
    motionClass = 'animate-talgol-buddy-fly';
  } else if (activeRichAction !== 'idle' && !isKeyboardTyperBuddy) {
    if (activeRichAction === 'dance' || activeRichAction === 'dj_wave') motionClass = 'animate-talgol-buddy-dance';
    else if (activeRichAction === 'sneeze') motionClass = 'animate-talgol-buddy-sneeze';
    else if (activeRichAction === 'yawn' || activeRichAction === 'sleep_snore') motionClass = 'animate-talgol-buddy-yawn';
    else if (activeRichAction === 'angry') motionClass = 'animate-talgol-buddy-angry';
    else if (activeRichAction === 'shy') motionClass = 'animate-talgol-buddy-shy';
    else if (activeRichAction === 'rain_dance' || activeRichAction === 'sing_mic' || activeRichAction === 'play_guitar' || activeRichAction === 'play_drums') motionClass = 'animate-talgol-buddy-rain';
    else if (activeRichAction === 'magic' || activeRichAction === 'rainbow' || activeRichAction === 'confetti') motionClass = 'animate-talgol-buddy-magic';
    else if (activeRichAction === 'clap') motionClass = 'animate-talgol-buddy-clap';
    else if (activeRichAction === 'laugh') motionClass = 'animate-talgol-buddy-laugh';
  } else if (rolling) {
    motionClass = 'animate-talgol-buddy-roll';
  } else if (clapping) {
    motionClass = 'animate-talgol-buddy-clap';
  } else if (laughing) {
    motionClass = 'animate-talgol-buddy-laugh';
  } else if (surprised) {
    motionClass = 'animate-talgol-buddy-surprised';
  } else if (waking) {
    motionClass = 'animate-talgol-buddy-wake';
  } else if (jumping || waving) {
    motionClass = 'animate-talgol-buddy-jump';
  } else if (effectiveMood === 'tired') {
    motionClass = 'animate-talgol-buddy-tired';
  } else if (isTypingPulse && dynamicMotion && !isKeyboardTyperBuddy) {
    motionClass =
      animationPreset === 'happy_dance'
        ? 'animate-talgol-buddy-dance-step'
        : 'animate-talgol-buddy-type-bob';
  } else if (batterySaver || compact || animationPreset === 'calm_sit' || animationPreset === 'auto_smart' || animationPreset === 'reading_glasses') {
    motionClass = '';
  } else if (animationPreset === 'zero_g') {
    motionClass = 'animate-talgol-buddy-astro';
  } else if (animationPreset === 'music_bob') {
    motionClass = 'animate-talgol-buddy-music';
  } else if (animationPreset === 'idle_float') {
    motionClass = 'animate-talgol-buddy-float';
  }

  const isSleepy = effectiveMood === 'sleepy' || effectiveMood === 'tired' || activeRichAction === 'sleep_snore';
  const forceGlasses =
    animationPreset === 'reading_glasses' || readingGlassesAuto || extraAccessory === 'reading_glasses';

  const outsideAlpha01 = Math.max(0, Math.min(1, outsideAlpha / 100));

  return (
    <button
      type="button"
      onClick={handleBuddyTap}
      title={`${meta.bnName} (${meta.name})`}
      style={{
        transform: `scale(${scale})`,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        backgroundColor:
          outsideAlpha01 > 0.02 ? `rgba(15, 23, 42, ${(outsideAlpha01 * 0.58).toFixed(2)})` : 'transparent',
        boxShadow:
          outsideAlpha01 > 0.05
            ? `0 4px 14px rgba(2, 6, 23, ${(outsideAlpha01 * 0.35).toFixed(2)}), 0 0 0 1px rgba(255,255,255,${(outsideAlpha01 * 0.25).toFixed(2)})`
            : undefined,
      }}
      className="relative inline-flex items-center justify-center rounded-2xl px-1.5 py-0.5 select-none cursor-pointer focus:outline-none group"
    >
      {/* Curtain Pull Mini Stage Drape Overlay */}
      {pullingCurtain && !isKeyboardTyperBuddy && (
        <span
          aria-hidden="true"
          className="absolute -left-5 -right-5 top-0 bottom-0 rounded-xl pointer-events-none z-20 animate-talgol-curtain-sweep"
          style={{
            background:
              'repeating-linear-gradient(90deg, rgba(190,18,60,0.88) 0px, rgba(190,18,60,0.88) 5px, rgba(136,19,55,0.92) 5px, rgba(136,19,55,0.92) 10px)',
            borderTop: '2px solid #FDE047',
            boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
          }}
        />
      )}

      {/* Ink Paint Brush Stroke Floor Trail */}
      {paintingInk && !isKeyboardTyperBuddy && (
        <span
          aria-hidden="true"
          className="absolute -left-6 -right-6 -bottom-0.5 h-1.5 rounded-full pointer-events-none z-10 animate-talgol-ink-stroke"
          style={{
            background: `linear-gradient(90deg, transparent, ${inkPaintColor}, #FDE047, ${inkPaintColor}, transparent)`,
            boxShadow: `0 0 8px ${inkPaintColor}`,
          }}
        />
      )}

      {/* Ambient Rich Action Overlays (Rainbow, Snowfall, Leaves, Rain, Petals, Bubbles) */}
      {!isKeyboardTyperBuddy && activeRichAction === 'rainbow' && (
        <svg viewBox="0 0 48 20" className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-5 pointer-events-none z-10 opacity-90">
          <path d="M4 18 Q24 -2 44 18" stroke="#EF4444" strokeWidth="2.2" fill="none" />
          <path d="M7 18 Q24 2 41 18" stroke="#FACC15" strokeWidth="2" fill="none" />
          <path d="M10 18 Q24 6 38 18" stroke="#38BDF8" strokeWidth="2" fill="none" />
        </svg>
      )}
      {!isKeyboardTyperBuddy && (activeRichAction === 'snowfall' || activeRichAction === 'shed_leaves' || activeRichAction === 'scatter_flowers') && (
        <span className="absolute -inset-x-3 -top-3 bottom-0 pointer-events-none z-20 flex justify-around text-[10px]">
          <span className="animate-talgol-heart-rise">
            {activeRichAction === 'snowfall' ? '❄️' : activeRichAction === 'shed_leaves' ? '🍂' : '🌸'}
          </span>
          <span className="animate-talgol-buddy-sparkle-pop">
            {activeRichAction === 'snowfall' ? '❄️' : activeRichAction === 'shed_leaves' ? '🍁' : '🌺'}
          </span>
        </span>
      )}
      {!isKeyboardTyperBuddy && activeRichAction === 'rain_dance' && (
        <span className="absolute -top-3 inset-x-0 flex justify-center gap-1 text-[10px] text-sky-300 pointer-events-none z-20">
          <span>💧</span><span>☂️</span><span>💧</span>
        </span>
      )}

      {/* Floating Typing Micro Sparkles / Emoji */}
      {typingPops.map((p) => (
        <span
          key={p.id}
          style={{ left: `calc(50% + ${p.x}px)` }}
          className={`absolute ${compact ? 'top-0' : '-top-2'} text-[10px] pointer-events-none animate-talgol-buddy-sparkle-pop z-30`}
        >
          {p.symbol}
        </span>
      ))}

      {/* Tap Hearts / Sparks */}
      {tapHearts.map((h) => (
        <span
          key={h.id}
          style={{ left: `calc(50% + ${h.x}px)` }}
          className={`absolute ${compact ? 'top-0' : '-top-2'} text-[11px] pointer-events-none animate-talgol-heart-rise z-30`}
        >
          {h.emoji}
        </span>
      ))}

      {/* Tap / Goodbye Speech Bubble */}
      {bubbleText && (
        <span
          className={`absolute ${
            compact ? '-top-1' : '-top-5'
          } left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-900/95 text-white text-[10px] font-bold whitespace-nowrap shadow-md border border-white/20 pointer-events-none z-30`}
        >
          {bubbleText}
        </span>
      )}

      {/* Idle Zzz badge */}
      {isSleepy && (
        <span className="absolute -top-2.5 right-0 text-[9px] font-bold text-sky-300 animate-talgol-steam-rise pointer-events-none z-20">
          {effectiveMood === 'tired' ? '😮‍💨' : 'Zzz'}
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
            primaryColor={primaryColor}
          />
        </div>
      ) : (
        <div className={motionClass}>
          <BuddyArtworkSvg
            ctx={{
              buddy,
              mood: effectiveMood,
              activeAction: activeRichAction,
              outfit,
              primaryColor,
              hat: accessory,
              extraAccessory,
              blinkClosed,
              wingFlap,
              clapping: clapping || activeRichAction === 'clap',
              waving: waving || activeRichAction === 'welcome_wave',
              magicSpark: magicSpark || activeRichAction === 'magic',
              readingGlassesOn: forceGlasses,
              weatherPhase,
              goofyPhase,
              headLookBias: Math.max(-1, Math.min(1, dynamicLookBias || headLookBias)),
            }}
            sizeClass={compact ? 'w-9 h-8' : 'w-11 h-10'}
          />
        </div>
      )}
    </button>
  );
};
