import React from 'react';
import {
  KeyboardKey,
  KeyShapeType,
  KeyVisualStyle,
  PopupEffectType,
  PopupShapeStyle,
} from '../types/keyboard';

export interface KeyShapeMeta {
  id: KeyShapeType;
  label: string;
  desc: string;
  recommendedRadius: number;
}

export const KEY_SHAPE_OPTIONS: KeyShapeMeta[] = [
  { id: 'standard', label: 'সাধারণ', desc: 'মসৃণ ক্লাসিক রাউন্ডেড', recommendedRadius: 8 },
  { id: 'pill_round', label: 'পিল / রাউন্ড', desc: 'ক্যাপসুল ও গোল ফাংশনাল কী', recommendedRadius: 22 },
  { id: 'rectangle', label: 'আয়তক্ষেত্র', desc: 'তীক্ষ্ণ কোণা, ফুল-গ্রিড লুক', recommendedRadius: 2 },
  { id: 'keycap_3d', label: '3D কীক্যাপ', desc: 'গভীর থ্রিডি হার্ডওয়্যার কীক্যাপ', recommendedRadius: 8 },
  { id: 'soft_3d', label: 'সফট ৩ডি', desc: 'পেলব কুশন থ্রিডি ও সফট হাইলাইট', recommendedRadius: 10 },
  { id: 'typewriter', label: 'টাইপরাইটার', desc: 'গোল রেট্রো রিং কী ও পিল স্পেস', recommendedRadius: 24 },
  { id: 'pixel_3d', label: 'পিক্সেল 3D', desc: 'ক্রিস্প ৮-বিট বেভেল পিক্সেল শ্যাডো', recommendedRadius: 0 },
  { id: 'cyber_tab', label: 'সাইবার ট্যাব', desc: 'কাটা-কোণা ফিউচারিস্টিক কী', recommendedRadius: 4 },
  { id: 'squircle_pro', label: 'স্কুইরকল প্রো', desc: 'প্রিমিয়াম স্মুথ আর্চ কর্নার', recommendedRadius: 14 },
  { id: 'chamfer_gem', label: 'ডায়মন্ড বেভেল', desc: 'চার কোণা কাটা রত্ন আকৃতি', recommendedRadius: 2 },
  { id: 'floating_glass', label: 'গ্লাস ফ্লোটিং', desc: 'ভাসমান স্বচ্ছ কাঁচের রিম', recommendedRadius: 13 },
  { id: 'neon_frame', label: 'নিওন ফ্রেম', desc: 'উজ্জ্বল হোলো আউটলাইন ফ্রেম', recommendedRadius: 10 },
];

export interface ResolvedKeyShapeStyles {
  borderRadius: string;
  clipPath?: string;
  borderOverride?: string;
  boxShadowExtra?: string;
  backgroundOverlay?: string;
  extraDepthPx?: number;
}

export function getKeyShapeStylePatch(
  shape: KeyShapeType | undefined,
  keyStyle: KeyVisualStyle,
  accentColor: string,
  key?: KeyboardKey,
  isPressed = false
): ResolvedKeyShapeStyles {
  const s = shape ?? 'standard';
  const r = keyStyle.cornerRadius ?? 8;
  const isSpecial = Boolean(key?.role && key.role !== 'char');
  const isSpace = key?.role === 'space';

  switch (s) {
    case 'rectangle':
      return {
        borderRadius: `${Math.min(4, r)}px`,
      };

    case 'pill_round':
      return {
        borderRadius: '9999px',
        boxShadowExtra: isSpecial ? `inset 0 1px 0 rgba(255,255,255,0.28)` : undefined,
      };

    case 'keycap_3d':
      return {
        borderRadius: `${Math.max(5, Math.min(14, r))}px`,
        extraDepthPx: isPressed ? 1 : 4,
        borderOverride:
          keyStyle.borderWidth && keyStyle.borderWidth > 0
            ? undefined
            : '1px solid rgba(255,255,255,0.22)',
        boxShadowExtra:
          'inset 0 2px 0 rgba(255,255,255,0.34), inset 0 -2px 0 rgba(0,0,0,0.2)',
      };

    case 'soft_3d':
      return {
        borderRadius: `${Math.max(8, r)}px`,
        extraDepthPx: isPressed ? 1 : 3,
        boxShadowExtra:
          'inset 0 2px 4px rgba(255,255,255,0.42), inset 0 -2px 4px rgba(15,23,42,0.16), 0 3px 6px rgba(15,23,42,0.18)',
      };

    case 'typewriter':
      return {
        borderRadius: isSpace ? '9999px' : '9999px',
        borderOverride: `2px solid ${keyStyle.borderColor || 'rgba(226,232,240,0.72)'}`,
        boxShadowExtra:
          'inset 0 1.5px 0 rgba(255,255,255,0.45), 0 2px 0 rgba(15,23,42,0.45)',
      };

    case 'pixel_3d':
      return {
        borderRadius: '0px',
        borderOverride: `2px solid ${keyStyle.borderColor || 'rgba(15,23,42,0.55)'}`,
        boxShadowExtra: isPressed
          ? 'inset 1px 1px 0 rgba(0,0,0,0.35)'
          : 'inset -2px -2px 0 rgba(0,0,0,0.28), inset 2px 2px 0 rgba(255,255,255,0.32), 2px 2px 0 rgba(0,0,0,0.4)',
      };

    case 'cyber_tab':
      return {
        borderRadius: '4px',
        clipPath: isSpace
          ? 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))'
          : 'polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 7px 100%, 0 calc(100% - 7px))',
        boxShadowExtra: `inset 0 0 0 1px ${accentColor}66`,
      };

    case 'squircle_pro':
      return {
        borderRadius: `${Math.max(12, Math.min(20, r + 4))}px`,
        boxShadowExtra: 'inset 0 1px 1px rgba(255,255,255,0.35)',
      };

    case 'chamfer_gem':
      return {
        borderRadius: '2px',
        clipPath:
          'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)',
      };

    case 'floating_glass':
      return {
        borderRadius: `${Math.max(10, r)}px`,
        borderOverride: '1px solid rgba(255,255,255,0.38)',
        boxShadowExtra:
          'inset 0 1px 1px rgba(255,255,255,0.48), 0 6px 14px rgba(15,23,42,0.24)',
      };

    case 'neon_frame':
      return {
        borderRadius: `${Math.max(8, r)}px`,
        borderOverride: `1.5px solid ${accentColor}`,
        boxShadowExtra: `0 0 8px ${accentColor}77, inset 0 0 6px ${accentColor}33`,
      };

    case 'standard':
    default:
      return {
        borderRadius: `${r}px`,
      };
  }
}

export interface PopupShapeMeta {
  id: PopupShapeStyle;
  label: string;
  desc: string;
}

export const POPUP_SHAPE_OPTIONS: PopupShapeMeta[] = [
  { id: 'auto', label: 'অটো (কী অনুযায়ী)', desc: 'এক্টিভ কী-শেপের সাথে মিলিয়ে পপ-আপ দেখাবে' },
  { id: 'rectangle', label: 'আয়তক্ষেত্র', desc: 'ক্লাসিক তীক্ষ্ণ আয়তাকার পপ-আপ' },
  { id: 'large_rectangle', label: 'লার্জ রেক্ট্যাঙ্গেল', desc: 'কী-এর সাথে যুক্ত লম্বা আয়তাকার পপ-আপ' },
  { id: 'large_rounded', label: 'লার্জ রাউন্ডেড', desc: 'কী-এর ওপর লম্বা গোলাকার আর্চ পপ-আপ' },
  { id: 'normal', label: 'সাধারণ', desc: 'স্ট্যান্ডার্ড ভাসমান রাউন্ডেড কার্ড' },
  { id: 'pill_circle', label: 'পিল / গোল', desc: 'গোল বা ক্যাপসুল বাবল পপ-আপ' },
  { id: 'teardrop_3d', label: 'টিয়ারড্রপ ৩ডি', desc: 'ফোঁটা আকৃতির থ্রিডি ক্যাপ' },
  { id: 'glass_pill', label: 'ফ্রস্টেড গ্লাস', desc: 'ব্লার স্বচ্ছ কাঁচের পপ-আপ কার্ড' },
  { id: 'neon_card', label: 'নিওন রিম কার্ড', desc: 'উজ্জ্বল নিয়নের বর্ডার ও গ্লো' },
];

export function resolveEffectivePopupShape(
  popupShapeStyle: PopupShapeStyle | undefined,
  keyShape: KeyShapeType | undefined,
  popupEffect: PopupEffectType
): Exclude<PopupShapeStyle, 'auto'> {
  if (popupShapeStyle && popupShapeStyle !== 'auto') {
    return popupShapeStyle;
  }
  if (keyShape === 'rectangle' || keyShape === 'pixel_3d') return 'rectangle';
  if (keyShape === 'pill_round' || keyShape === 'typewriter') return 'pill_circle';
  if (keyShape === 'floating_glass') return 'glass_pill';
  if (keyShape === 'neon_frame') return 'neon_card';
  if (keyShape === 'soft_3d' || keyShape === 'squircle_pro') return 'large_rounded';
  if (popupEffect === 'teardrop_3d') return 'teardrop_3d';
  if (popupEffect === 'glass_pill') return 'glass_pill';
  if (popupEffect === 'neon_card') return 'neon_card';
  return 'normal';
}

export function getPopupPresentationConfig(
  effectiveShape: Exclude<PopupShapeStyle, 'auto'>,
  popupColor: string,
  popupScale: number,
  accentColor: string,
  hasPopupImage: boolean
): {
  positionClass: string;
  shapeClass: string;
  inlineStyle: React.CSSProperties;
} {
  const baseTransform = `translateX(-50%) scale(${popupScale})`;
  switch (effectiveShape) {
    case 'rectangle':
      return {
        positionClass: '-top-12 left-1/2 min-w-[40px] h-10 px-2.5',
        shapeClass: 'rounded-[3px] shadow-lg border border-white/25',
        inlineStyle: {
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'large_rectangle':
      return {
        positionClass: '-top-14 left-1/2 min-w-[44px] h-14 px-3 pb-3',
        shapeClass: 'rounded-t-[4px] rounded-b-none shadow-xl border border-white/30',
        inlineStyle: {
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'large_rounded':
      return {
        positionClass: '-top-14 left-1/2 min-w-[46px] h-14 px-3 pb-2.5',
        shapeClass: 'rounded-t-2xl rounded-b-lg shadow-xl border border-white/30',
        inlineStyle: {
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'pill_circle':
      return {
        positionClass: '-top-13 left-1/2 min-w-[42px] h-[42px] px-2.5',
        shapeClass: 'rounded-full shadow-xl border border-white/30',
        inlineStyle: {
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'teardrop_3d':
      return {
        positionClass: '-top-13 left-1/2 min-w-[42px] h-11 px-2.5',
        shapeClass: 'rounded-t-full rounded-b-lg shadow-2xl border border-white/35',
        inlineStyle: {
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
    case 'glass_pill':
      return {
        positionClass: '-top-12 left-1/2 min-w-[42px] h-10 px-3',
        shapeClass: 'rounded-2xl backdrop-blur-md border border-white/40 shadow-xl',
        inlineStyle: {
          backgroundColor: hasPopupImage ? 'rgba(15, 23, 42, 0.35)' : 'rgba(15, 23, 42, 0.72)',
          transform: baseTransform,
        },
      };
    case 'neon_card':
      return {
        positionClass: '-top-12 left-1/2 min-w-[42px] h-10 px-3',
        shapeClass: 'rounded-xl shadow-2xl',
        inlineStyle: {
          backgroundColor: hasPopupImage ? '#09090D' : popupColor,
          border: `2px solid ${accentColor}`,
          boxShadow: `0 0 14px ${accentColor}AA`,
          transform: baseTransform,
        },
      };
    case 'normal':
    default:
      return {
        positionClass: '-top-12 left-1/2 min-w-[40px] h-10 px-2.5',
        shapeClass: 'rounded-xl shadow-lg border border-white/20',
        inlineStyle: {
          backgroundColor: popupColor,
          transform: baseTransform,
        },
      };
  }
}
