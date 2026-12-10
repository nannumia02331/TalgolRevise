import React from 'react';
import {
  KeyboardTopShape,
  PressEffectType,
  ToolbarOutlineConfig,
  ToolbarOutlineStyle,
} from '../types/keyboard';

export interface ToolbarOutlinePresetMeta {
  id: ToolbarOutlineStyle;
  title: string;
  subtitle: string;
  dotColor: string;
  defaultPrimary: string;
  defaultSecondary: string;
}

export const TOOLBAR_OUTLINE_PRESETS: ToolbarOutlinePresetMeta[] = [
  {
    id: 'aurora_silk',
    title: 'অরোরা সিল্ক রিম',
    subtitle: 'টুলবারের উপরের প্রান্ত জুড়ে প্রবাহিত নরম অরোরা আলো ও ক্রিস্টাল শিমার',
    dotColor: '#00F5D4',
    defaultPrimary: '#00F5D4',
    defaultSecondary: '#FF3D9A',
  },
  {
    id: 'liquid_fountain',
    title: 'তরল ঝরনা ও ঢেউ',
    subtitle: 'উপর থেকে ছিটকে পড়া নীল জলধারা ও ঢেউয়ের মতো প্রবাহিত বর্ডার',
    dotColor: '#00FF9C',
    defaultPrimary: '#00D9FF',
    defaultSecondary: '#00FFA3',
  },
  {
    id: 'molten_lava',
    title: 'গলিত লাভা ও শিখা',
    subtitle: 'উত্তপ্ত সোনালি-কমলা আগুনের শিখা ও ভাসমান ফুলকির বর্ডার',
    dotColor: '#FF6B00',
    defaultPrimary: '#FFB800',
    defaultSecondary: '#FF2E00',
  },
  {
    id: 'desk_buddy_rim',
    title: 'ডেস্ক বাডি',
    subtitle: 'গ্লোয়িং নিয়ন রিমের ওপর হাঁটাচলা ও লাফানো কিউট ডেস্ক বাডি',
    dotColor: '#00E5FF',
    defaultPrimary: '#00E5FF',
    defaultSecondary: '#C026D3',
  },
  {
    id: 'electric_lightning',
    title: 'ইলেকট্রিক লাইটনিং',
    subtitle: 'বজ্রবিদ্যুতের নীল-বেগুনি ঝলকানি ও প্লাজমা স্পার্ক',
    dotColor: '#38BDF8',
    defaultPrimary: '#2563EB',
    defaultSecondary: '#E879F9',
  },
  {
    id: 'starlight_meteors',
    title: 'উল্কা ও স্টারলাইট',
    subtitle: 'রাতের আকাশের মতো চলমান উল্কা ও জ্বলজ্বলে তারার শিমার',
    dotColor: '#A855F7',
    defaultPrimary: '#6366F1',
    defaultSecondary: '#FDE047',
  },
  {
    id: 'cyber_pulse_rim',
    title: 'সাইবার নিয়ন পালস',
    subtitle: 'দ্রুতগতির ডুয়াল লেজার ট্রেস ও নিয়ন-পিসিবির আলো',
    dotColor: '#FF2E93',
    defaultPrimary: '#FF2E93',
    defaultSecondary: '#00F0FF',
  },
  {
    id: 'royal_gold_rim',
    title: 'রয়্যাল গোল্ড শিমার',
    subtitle: 'রাজকীয় তরল সোনা ও ক্রিস্টাল শাইন বর্ডার',
    dotColor: '#FACC15',
    defaultPrimary: '#F59E0B',
    defaultSecondary: '#FEF08A',
  },
];

interface LiveTopOutlineProps {
  config: ToolbarOutlineConfig;
  topShape: KeyboardTopShape;
}

export const KeyboardTopOutlineEffect: React.FC<LiveTopOutlineProps> = ({
  config,
  topShape,
}) => {
  if (!config.enabled) return null;

  const preset =
    TOOLBAR_OUTLINE_PRESETS.find((p) => p.id === config.style) ??
    TOOLBAR_OUTLINE_PRESETS[0];

  const c1 = config.useCustomColors ? config.primaryColor : preset.defaultPrimary;
  const c2 = config.useCustomColors ? config.secondaryColor : preset.defaultSecondary;
  const thickness = Math.max(2, Math.min(8, config.thicknessPx || 3));
  const glowRatio = Math.max(0, Math.min(1, (config.glowIntensity ?? 78) / 100));
  const hasGlow = glowRatio > 0.01;
  const speedDur = Math.max(0.9, 4.2 / Math.max(0.4, config.speed || 1.2));

  const radiusClass =
    topShape === 'pill_gap' || topShape === 'notch_island'
      ? 'rounded-full'
      : topShape === 'floating_bar' || topShape === 'split_deck'
      ? 'rounded-2xl'
      : topShape === 'curved_wave'
      ? 'rounded-t-[32px]'
      : topShape === 'chamfer_cyber'
      ? 'rounded-none'
      : topShape === 'rounded'
      ? 'rounded-t-[26px]'
      : 'rounded-t-md';

  const gradientStr =
    config.style === 'aurora_silk' && !config.useCustomColors
      ? 'linear-gradient(90deg, #00F5D4, #00BBF9, #7C3AED, #FF2E93, #FFE600, #00FF87, #00F5D4)'
      : config.style === 'molten_lava' && !config.useCustomColors
      ? 'linear-gradient(90deg, #FF3D00, #FF9100, #FFEE00, #FF6D00, #FF1744, #FF9100)'
      : config.style === 'liquid_fountain' && !config.useCustomColors
      ? 'linear-gradient(90deg, #0099FF, #00E5FF, #72F7FF, #00FFA3, #00B4D8, #00E5FF)'
      : config.style === 'royal_gold_rim' && !config.useCustomColors
      ? 'linear-gradient(90deg, #D97706, #FFB800, #FFF3B0, #FACC15, #B45309, #FFF3B0)'
      : config.style === 'cyber_pulse_rim' && !config.useCustomColors
      ? 'linear-gradient(90deg, #FF007F, #FF55B8, #00F0FF, #7000FF, #FF007F)'
      : `linear-gradient(90deg, ${c1}, ${c2}, ${c1}, ${c2})`;

  const glowSpread = Math.round((8 + thickness * 2.4) * glowRatio);

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 z-30 overflow-visible ${radiusClass}`}
      style={{ height: `${Math.max(26, thickness + 20)}px` }}
      aria-hidden="true"
    >
      {/* Main Top Rim Strip (Crisp & Vivid Contour) */}
      <div
        className={`absolute inset-x-0 top-0 overflow-hidden ${radiusClass}`}
        style={{ height: `${Math.max(18, thickness + 12)}px` }}
      >
        <div
          className="w-full"
          style={{
            height: `${thickness}px`,
            backgroundImage: gradientStr,
            backgroundSize: '240% 100%',
            animation: `talgol-border-flow ${speedDur.toFixed(2)}s linear infinite`,
            boxShadow: hasGlow
              ? `0 0 ${glowSpread}px ${c1}, 0 2px ${Math.round(glowSpread * 0.85)}px ${c2}`
              : 'none',
            filter: 'saturate(1.22) contrast(1.12)',
            opacity: 1,
          }}
        />
        {/* Soft Downward Light Wash (0 opacity when Glow is 0%) */}
        {hasGlow && (
          <div
            className="w-full h-3.5"
            style={{
              background: `linear-gradient(180deg, ${c1}52 0%, transparent 100%)`,
              opacity: glowRatio,
            }}
          />
        )}

        {/* Cyber / Starlight Racing Streak */}
        {(config.style === 'starlight_meteors' ||
          config.style === 'cyber_pulse_rim' ||
          config.style === 'royal_gold_rim') && (
          <div
            className="absolute top-0 left-0 h-[3px] w-16 rounded-full"
            style={{
              height: `${thickness}px`,
              background: `linear-gradient(90deg, transparent, #FFFFFF, ${c2}, transparent)`,
              filter: hasGlow ? `drop-shadow(0 0 ${Math.max(2, Math.round(7 * glowRatio))}px ${c2})` : undefined,
              animation: `talgol-meteor-streak ${(speedDur * 0.85).toFixed(2)}s ease-in-out infinite`,
            }}
          />
        )}

        {/* Electric Lightning Crackle */}
        {config.style === 'electric_lightning' && (
          <svg
            viewBox="0 0 320 18"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 w-full h-4"
            style={{
              animation: `talgol-lightning-flash ${(speedDur * 0.65).toFixed(2)}s infinite`,
            }}
          >
            <polyline
              points="0,2 34,2 42,6 54,1 74,2 112,2 122,7 132,1 168,2 208,2 218,6 229,1 264,2 276,5 288,1 320,2"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {/* Liquid Fountain Center Spout + Spraying Droplets */}
      {config.style === 'liquid_fountain' && (
        <div className="absolute left-1/2 -top-1 -translate-x-1/2 flex items-center justify-center">
          {hasGlow && (
            <span
              className="w-4 h-2.5 rounded-full blur-[2px]"
              style={{ backgroundColor: c2, opacity: glowRatio }}
            />
          )}
          {[
            { fx: '-18px', fy: '-12px', d: '0ms', col: c1 },
            { fx: '-10px', fy: '-15px', d: '160ms', col: '#E0F2FE' },
            { fx: '0px', fy: '-17px', d: '80ms', col: c2 },
            { fx: '10px', fy: '-15px', d: '240ms', col: '#E0F2FE' },
            { fx: '18px', fy: '-12px', d: '320ms', col: c1 },
            { fx: '-26px', fy: '-8px', d: '420ms', col: c2 },
            { fx: '26px', fy: '-8px', d: '500ms', col: c2 },
          ].map((drop, i) => (
            <span
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full"
              style={
                {
                  backgroundColor: drop.col,
                  boxShadow: hasGlow ? `0 0 ${Math.round(7 * glowRatio)}px ${drop.col}` : 'none',
                  '--fx': drop.fx,
                  '--fy': drop.fy,
                  animation: `talgol-fountain-spray ${Math.max(0.75, speedDur * 0.42).toFixed(2)}s ease-out infinite`,
                  animationDelay: drop.d,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Molten Lava Rising Flames & Embers Along Top Rim */}
      {config.style === 'molten_lava' && (
        <div className="absolute inset-x-3 -top-2 flex items-end justify-between">
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="relative flex items-end justify-center">
              <svg
                viewBox="0 0 20 14"
                className="w-5 h-3.5"
                style={{
                  transformOrigin: 'bottom center',
                  animation: `talgol-lava-flame-tongue ${(0.75 + (idx % 3) * 0.18).toFixed(2)}s ease-in-out infinite`,
                  animationDelay: `${idx * 110}ms`,
                  filter: hasGlow ? `drop-shadow(0 0 ${Math.round(6 * glowRatio)}px ${c1})` : undefined,
                }}
              >
                <path
                  d="M2,14 Q5,5 10,1 Q15,6 18,14 Z"
                  fill={c1}
                  opacity={0.96}
                />
                <path
                  d="M6,14 Q8,8 10,4 Q12,8 14,14 Z"
                  fill="#FFF066"
                  opacity={0.98}
                />
              </svg>
              {idx % 2 === 0 && (
                <span
                  className="absolute -top-1 w-1 h-1 rounded-full"
                  style={
                    {
                      backgroundColor: '#FFF066',
                      boxShadow: hasGlow ? `0 0 ${Math.round(6 * glowRatio)}px ${c2}` : 'none',
                      '--ex': idx % 4 === 0 ? '-6px' : '6px',
                      animation: `talgol-lava-ember ${Math.max(0.8, speedDur * 0.48).toFixed(2)}s ease-out infinite`,
                      animationDelay: `${idx * 140}ms`,
                    } as React.CSSProperties
                  }
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Starlight Twinkles */}
      {config.style === 'starlight_meteors' && (
        <div className="absolute inset-x-4 -top-1 flex items-center justify-around">
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              className="w-1.5 h-1.5 rounded-full bg-amber-200 animate-pulse"
              style={{
                boxShadow: hasGlow ? `0 0 ${Math.round(7 * glowRatio)}px ${c2}` : 'none',
                animationDelay: `${idx * 240}ms`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const KeyPressEffectThumbnail: React.FC<{ type: PressEffectType }> = ({
  type,
}) => {
  const isWave = type === 'color_wave' || type === 'aurora_prism';
  const isMech = type === 'mech_glow';
  const isCircuit = type === 'circuit_pulse' || type === 'matrix_flash';
  const isBurst =
    type === 'particle_burst' ||
    type === 'confetti_burst' ||
    type === 'spark' ||
    type === 'frost_crystal' ||
    type === 'heart_pop';
  const isBlaze = type === 'key_blaze';

  return (
    <svg
      viewBox="0 0 132 76"
      className="w-full h-16 rounded-xl bg-slate-100/90 border border-slate-200/80 overflow-hidden"
    >
      {/* Background wave for color_wave / aurora_prism */}
      {isWave && (
        <>
          <circle
            cx="64"
            cy="36"
            r="46"
            fill={type === 'aurora_prism' ? '#2DD4BF' : '#A855F7'}
            opacity="0.22"
          />
          <circle
            cx="64"
            cy="36"
            r="30"
            fill={type === 'aurora_prism' ? '#38BDF8' : '#7C3AED'}
            opacity="0.25"
          />
          <circle
            cx="64"
            cy="36"
            r="16"
            fill={type === 'aurora_prism' ? '#F472B6' : '#C084FC'}
            opacity="0.28"
          />
        </>
      )}

      {/* Key silhouettes row 1: q w e */}
      {[
        { x: 12, label: 'q' },
        { x: 48, label: 'w' },
        { x: 84, label: 'e' },
      ].map((item, idx) => {
        const keyGlow =
          (isMech && idx === 2) ||
          (isBlaze && idx === 0) ||
          (type === 'frost_crystal' && idx === 1) ||
          (type === 'glow' && idx === 1);
        const strokeCol =
          isMech && idx === 2
            ? '#38BDF8'
            : isMech && idx === 1
            ? '#BAE6FD'
            : isBlaze && idx === 0
            ? '#F97316'
            : type === 'frost_crystal' && idx === 1
            ? '#38BDF8'
            : '#E2E8F0';
        return (
          <g key={item.label}>
            {keyGlow && (
              <rect
                x={item.x - 2}
                y={14}
                width={32}
                height={32}
                rx={8}
                fill={isBlaze ? '#FB923C' : '#38BDF8'}
                opacity="0.32"
              />
            )}
            <rect
              x={item.x}
              y={16}
              width={28}
              height={28}
              rx={7}
              fill={isWave ? 'rgba(255,255,255,0.68)' : '#FFFFFF'}
              stroke={strokeCol}
              strokeWidth={keyGlow ? 2 : 1}
            />
            <text
              x={item.x + 14}
              y={34}
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="#0F172A"
            >
              {item.label}
            </text>
          </g>
        );
      })}

      {/* Row 2 partial keys */}
      {[2, 38, 74, 110].map((xPos, i) => (
        <rect
          key={i}
          x={xPos}
          y={52}
          width={28}
          height={22}
          rx={6}
          fill={isWave ? 'rgba(255,255,255,0.6)' : '#FFFFFF'}
          stroke={isMech && i >= 2 ? '#38BDF8' : '#E2E8F0'}
          strokeWidth={isMech && i >= 2 ? 1.5 : 1}
        />
      ))}

      {/* Circuit Pulse PCB Lines */}
      {isCircuit && (
        <g
          stroke={type === 'matrix_flash' ? '#10B981' : '#22C55E'}
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <line x1="14" y1="48" x2="118" y2="48" />
          <line x1="44" y1="16" x2="44" y2="48" />
          <line x1="70" y1="48" x2="70" y2="68" />
          <line x1="88" y1="10" x2="122" y2="10" />
          <circle cx="14" cy="48" r="2.5" fill="#22C55E" />
          <circle cx="70" cy="68" r="2.5" fill="#22C55E" />
          <circle cx="118" cy="48" r="2.5" fill="#22C55E" />
        </g>
      )}

      {/* Particle / Frost / Heart Burst */}
      {isBurst && (
        <g>
          <circle
            cx="14"
            cy="14"
            r="3.5"
            fill={type === 'heart_pop' ? '#F43F5E' : type === 'confetti_burst' ? '#F59E0B' : '#38BDF8'}
          />
          <circle
            cx="32"
            cy="8"
            r="4.2"
            fill={type === 'heart_pop' ? '#EC4899' : '#06B6D4'}
          />
          <circle
            cx="45"
            cy="24"
            r="2.8"
            fill={type === 'confetti_burst' ? '#10B981' : '#7DD3FC'}
          />
          <circle
            cx="10"
            cy="44"
            r="3.6"
            fill={type === 'heart_pop' ? '#FB7185' : '#0EA5E9'}
          />
          <circle
            cx="42"
            cy="48"
            r="3"
            fill={type === 'confetti_burst' ? '#EC4899' : '#22D3EE'}
          />
        </g>
      )}

      {/* Key Blaze Flames */}
      {isBlaze && (
        <g>
          <path d="M12,18 Q18,4 24,14 Q29,2 34,15 Q38,6 42,18 Z" fill="#F97316" opacity="0.92" />
          <path d="M17,18 Q22,7 27,15 Q31,7 36,18 Z" fill="#FACC15" opacity="0.95" />
        </g>
      )}

      {/* Ripple / Shockwave / Laser Cross */}
      {(type === 'ripple' || type === 'shockwave_ring') && (
        <circle
          cx="62"
          cy="30"
          r="20"
          fill="none"
          stroke={type === 'shockwave_ring' ? '#8B5CF6' : '#0D9488'}
          strokeWidth={type === 'shockwave_ring' ? 2.5 : 2}
          opacity="0.75"
        />
      )}
      {type === 'laser_cross' && (
        <g stroke="#06B6D4" strokeWidth="2" opacity="0.8">
          <line x1="48" y1="30" x2="76" y2="30" />
          <line x1="62" y1="16" x2="62" y2="44" />
        </g>
      )}
      {type === 'ink' && (
        <circle cx="62" cy="30" r="15" fill="#0F172A" opacity="0.32" />
      )}
    </svg>
  );
};

export const TopShapeThumbnail: React.FC<{ shape: KeyboardTopShape }> = ({
  shape,
}) => {
  const renderKeyGrid = (yOffset: number) => (
    <g fill="#CBD5E1">
      {Array.from({ length: 10 }).map((_, idx) => (
        <rect key={`r1-${idx}`} x={13 + idx * 10.6} y={yOffset} width={8.6} height={8} rx={2} />
      ))}
      {Array.from({ length: 9 }).map((_, idx) => (
        <rect key={`r2-${idx}`} x={18 + idx * 10.6} y={yOffset + 10.5} width={8.6} height={8} rx={2} />
      ))}
      <rect x={13} y={yOffset + 21} width={13} height={8} rx={2} />
      {Array.from({ length: 7 }).map((_, idx) => (
        <rect key={`r3-${idx}`} x={28.5 + idx * 10.4} y={yOffset + 21} width={8.6} height={8} rx={2} />
      ))}
      <rect x={103} y={yOffset + 21} width={15} height={8} rx={2} />
      <rect x={13} y={yOffset + 31.5} width={12} height={8} rx={2} />
      <rect x={27} y={yOffset + 31.5} width={9} height={8} rx={2} />
      <rect x={38} y={yOffset + 31.5} width={48} height={8} rx={2.5} />
      <rect x={88} y={yOffset + 31.5} width={11} height={8} rx={2} />
      <rect x={101} y={yOffset + 31.5} width={17} height={8} rx={2} />
    </g>
  );

  if (shape === 'pill_gap') {
    return (
      <svg viewBox="0 0 132 82" className="w-full h-20">
        {/* Elevated Accent-Rimmed Capsule Toolbar */}
        <rect x={10} y={6} width={112} height={15} rx={7.5} fill="#0F172A" stroke="#14B8A6" strokeWidth="1.6" />
        {[22, 44, 66, 88, 110].map((cx, i) => (
          <circle key={cx} cx={cx} cy={13.5} r={1.9} fill={i === 2 ? '#2DD4BF' : '#94A3B8'} />
        ))}
        {/* Separated Elevated Key Matrix */}
        <rect x={8} y={26} width={116} height={50} rx={12} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        {renderKeyGrid(31)}
      </svg>
    );
  }

  if (shape === 'notch_island') {
    return (
      <svg viewBox="0 0 132 82" className="w-full h-20">
        {/* Compact Centered Dynamic Island Pill */}
        <rect x={22} y={6} width={88} height={14} rx={7} fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        {[34, 50, 66, 82, 98].map((cx) => (
          <circle key={cx} cx={cx} cy={13} r={1.6} fill="#E0F2FE" />
        ))}
        {/* Sleek Key Deck Below */}
        <rect x={8} y={25} width={116} height={51} rx={13} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        {renderKeyGrid(31)}
      </svg>
    );
  }

  if (shape === 'curved_wave') {
    return (
      <svg viewBox="0 0 132 82" className="w-full h-20">
        <path
          d="M8,76 L8,18 Q66,2 124,18 L124,76 Z"
          fill="#FFFFFF"
          stroke="#6366F1"
          strokeWidth="1.5"
        />
        {[24, 45, 66, 87, 108].map((cx) => (
          <circle key={cx} cx={cx} cy={16} r={1.8} fill="#6366F1" />
        ))}
        <path d="M12,24 Q66,18 120,24" fill="none" stroke="#E2E8F0" strokeWidth="1.2" />
        {renderKeyGrid(29)}
      </svg>
    );
  }

  if (shape === 'chamfer_cyber') {
    return (
      <svg viewBox="0 0 132 82" className="w-full h-20">
        <polygon
          points="19,7 113,7 124,18 124,76 8,76 8,18"
          fill="#0F172A"
          stroke="#22D3EE"
          strokeWidth="1.5"
        />
        {[24, 45, 66, 87, 108].map((cx) => (
          <circle key={cx} cx={cx} cy={15.5} r={1.7} fill="#22D3EE" />
        ))}
        <line x1="14" y1="23" x2="118" y2="23" stroke="#1E293B" strokeWidth="1.2" />
        {renderKeyGrid(29)}
      </svg>
    );
  }

  if (shape === 'split_deck') {
    return (
      <svg viewBox="0 0 132 82" className="w-full h-20">
        {/* Left Mini Toggle Capsule */}
        <rect x={8} y={6} width={22} height={15} rx={6} fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="1.5" />
        <circle cx={19} cy={13.5} r={2} fill="#8B5CF6" />
        {/* Right Action Strip */}
        <rect x={34} y={6} width={90} height={15} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        {[48, 66, 84, 102, 114].map((cx) => (
          <circle key={cx} cx={cx} cy={13.5} r={1.6} fill="#64748B" />
        ))}
        <rect x={8} y={26} width={116} height={50} rx={11} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        {renderKeyGrid(31)}
      </svg>
    );
  }

  if (shape === 'floating_bar') {
    return (
      <svg viewBox="0 0 132 82" className="w-full h-20">
        <rect x={12} y={6} width={108} height={15} rx={5.5} fill="#F8FAFC" stroke="#0EA5E9" strokeWidth="1.5" />
        {[24, 45, 66, 87, 108].map((cx) => (
          <circle key={cx} cx={cx} cy={13.5} r={1.7} fill="#0EA5E9" />
        ))}
        <rect x={8} y={26} width={116} height={50} rx={9} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        {renderKeyGrid(31)}
      </svg>
    );
  }

  if (shape === 'rounded') {
    return (
      <svg viewBox="0 0 132 82" className="w-full h-20">
        <path
          d="M8,76 L8,24 Q8,8 26,8 L106,8 Q124,8 124,24 L124,76 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        {[22, 44, 66, 88, 110].map((cx) => (
          <circle key={cx} cx={cx} cy={17} r={1.8} fill="#64748B" />
        ))}
        <line x1="14" y1="24" x2="118" y2="24" stroke="#E2E8F0" strokeWidth="1" />
        {renderKeyGrid(29)}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 132 82" className="w-full h-20">
      <rect x={8} y={8} width={116} height={68} rx={3} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      {[20, 43, 66, 89, 112].map((cx) => (
        <circle key={cx} cx={cx} cy={16} r={1.8} fill="#64748B" />
      ))}
      <line x1="12" y1="23" x2="120" y2="23" stroke="#E2E8F0" strokeWidth="1" />
      {renderKeyGrid(28)}
    </svg>
  );
};

export const ToolbarOutlineThumbnail: React.FC<{
  styleId: ToolbarOutlineStyle;
  dotColor: string;
}> = ({ styleId, dotColor }) => {
  return (
    <svg viewBox="0 0 140 94" className="w-full h-20 rounded-xl bg-[#111827]">
      {/* Dark Keyboard Body */}
      <rect x={7} y={10} width={126} height={76} rx={14} fill="#1E2430" stroke="#334155" strokeWidth="1.2" />

      {/* Top Contour Effects */}
      {styleId === 'aurora_silk' && (
        <>
          <defs>
            <linearGradient id="thumbAurora" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00F5D4" />
              <stop offset="35%" stopColor="#7C3AED" />
              <stop offset="70%" stopColor="#FF2E93" />
              <stop offset="100%" stopColor="#00FF87" />
            </linearGradient>
          </defs>
          <path
            d="M10,23 Q10,10 23,10 L117,10 Q130,10 130,23"
            fill="none"
            stroke="url(#thumbAurora)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}

      {styleId === 'liquid_fountain' && (
        <>
          <path
            d="M10,23 Q10,10 23,10 L117,10 Q130,10 130,23"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path d="M56,10 Q64,3 70,9 Q76,3 84,10" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="70" cy="6" r="2.2" fill="#E0F2FE" />
          <circle cx="60" cy="7" r="1.6" fill="#00FFA3" />
          <circle cx="80" cy="7" r="1.6" fill="#00FFA3" />
        </>
      )}

      {styleId === 'molten_lava' && (
        <>
          <path
            d="M10,23 Q10,10 23,10 L117,10 Q130,10 130,23"
            fill="none"
            stroke="#FF5500"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {[24, 44, 68, 92, 114].map((fx) => (
            <path
              key={fx}
              d={`M${fx - 5},10 Q${fx},2 ${fx + 5},10 Z`}
              fill="#FFE600"
            />
          ))}
        </>
      )}

      {styleId === 'desk_buddy_rim' && (
        <>
          <path
            d="M10,23 Q10,10 23,10 L117,10 Q130,10 130,23"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Cute Mini Buddy Perched on Top Center */}
          <circle cx="70" cy="9" r="6" fill="#FDE68A" />
          <circle cx="66" cy="4.5" r="2" fill="#F59E0B" />
          <circle cx="74" cy="4.5" r="2" fill="#F59E0B" />
          <circle cx="68" cy="8.5" r="1" fill="#0F172A" />
          <circle cx="72" cy="8.5" r="1" fill="#0F172A" />
        </>
      )}

      {styleId === 'electric_lightning' && (
        <polyline
          points="10,22 14,11 40,11 46,15 54,8 78,11 86,6 94,12 126,11 130,22"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}

      {styleId === 'starlight_meteors' && (
        <>
          <path d="M12,11 L128,11" stroke="#818CF8" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="76" y1="11" x2="104" y2="11" stroke="#FDE047" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="34" cy="9" r="1.8" fill="#FDE047" />
          <circle cx="106" cy="11" r="2.2" fill="#FFFFFF" />
        </>
      )}

      {styleId === 'cyber_pulse_rim' && (
        <>
          <path d="M12,11 L70,11" stroke="#FF2E93" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M70,11 L128,11" stroke="#00F0FF" strokeWidth="3.6" strokeLinecap="round" />
        </>
      )}

      {styleId === 'royal_gold_rim' && (
        <path
          d="M10,23 Q10,10 23,10 L117,10 Q130,10 130,23"
          fill="none"
          stroke="#FACC15"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      )}

      {/* Toolbar dots */}
      {[26, 48, 70, 92, 114].map((cx) => (
        <circle key={cx} cx={cx} cy={22} r={1.8} fill="#64748B" />
      ))}

      {/* Miniature Dark Keys */}
      <g fill="#334155">
        {Array.from({ length: 9 }).map((_, idx) => (
          <rect key={`k1-${idx}`} x={15 + idx * 12.2} y={32} width={10} height={9.5} rx={2.5} />
        ))}
        {Array.from({ length: 8 }).map((_, idx) => (
          <rect key={`k2-${idx}`} x={21 + idx * 12.2} y={44.5} width={10} height={9.5} rx={2.5} />
        ))}
        {Array.from({ length: 7 }).map((_, idx) => (
          <rect key={`k3-${idx}`} x={27 + idx * 12.2} y={57} width={10} height={9.5} rx={2.5} />
        ))}
        <rect x={42} y={70} width={56} height={9.5} rx={3.5} />
      </g>

      {/* Bottom Right Colored Status Dot matching reference cards */}
      <circle cx={121} cy={76} r={3.6} fill={dotColor} />
    </svg>
  );
};
