import React, { useEffect, useRef } from 'react';
import { LayoutBackgroundConfig, LiveWallpaperPreset } from '../types/keyboard';

interface ThemeBackgroundLayerProps {
  config: LayoutBackgroundConfig;
  className?: string;
}

function LiveWallpaperCanvas({ preset }: { preset: LiveWallpaperPreset }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth || 400);
    let height = (canvas.height = canvas.offsetHeight || 260);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 400;
      height = canvas.height = canvas.offsetHeight || 260;
    };
    window.addEventListener('resize', handleResize);

    // Particles state
    const dots = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 47) % width,
      y: (i * 31) % height,
      r: 4 + (i % 5) * 4,
      vx: ((i % 3) - 1) * 0.45 + 0.15,
      vy: (((i + 1) % 3) - 1) * 0.35 - 0.1,
      hue: 165 + (i % 6) * 14,
    }));

    const cols = Math.max(12, Math.floor(width / 18));
    const drops = Array.from({ length: cols }, (_, i) => (i * 13) % height);
    let t = 0;

    const render = () => {
      t += 0.018;
      if (preset === 'aurora_waves') {
        const g = ctx.createLinearGradient(0, 0, width, height);
        g.addColorStop(0, '#090D16');
        g.addColorStop(1, '#0F172A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);

        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 12) {
            const y =
              height * (0.35 + w * 0.18) +
              Math.sin(x * 0.014 + t * (1 + w * 0.35) + w) * 26 +
              Math.cos(x * 0.008 - t * 0.6) * 14;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          const colors = ['rgba(20, 184, 166, 0.22)', 'rgba(14, 165, 233, 0.16)', 'rgba(16, 185, 129, 0.18)'];
          ctx.fillStyle = colors[w];
          ctx.fill();
        }
      } else if (preset === 'floating_bokeh') {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, width, height);
        for (const d of dots) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < -30) d.x = width + 30;
          if (d.x > width + 30) d.x = -30;
          if (d.y < -30) d.y = height + 30;
          if (d.y > height + 30) d.y = -30;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${d.hue}, 78%, 55%, 0.16)`;
          ctx.fill();
        }
      } else if (preset === 'matrix_rain') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.22)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#14B8A6';
        ctx.font = '11px monospace';
        const chars = 'অআইউএকখগঘচছজঝটঠডঢতথদধনপফবভমযরলশষসহ০১২৩৪৫৬৭৮৯';
        for (let i = 0; i < drops.length; i++) {
          const ch = chars[Math.floor((t * 15 + i * 7) % chars.length)];
          ctx.fillText(ch, i * 18, drops[i]);
          drops[i] += 4.2;
          if (drops[i] > height && Math.random() > 0.96) {
            drops[i] = 0;
          }
        }
      } else if (preset === 'starfield') {
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, width, height);
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const alpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.6 + i));
          ctx.beginPath();
          ctx.arc((d.x + t * 8) % width, d.y, 1.4 + (i % 2), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
          ctx.fill();
        }
      } else {
        // ripple_grid
        ctx.fillStyle = '#0B132B';
        ctx.fillRect(0, 0, width, height);
        const step = 28;
        for (let x = step / 2; x < width; x += step) {
          for (let y = step / 2; y < height; y += step) {
            const dist = Math.hypot(x - width / 2, y - height / 2);
            const r = 2 + 2.2 * Math.sin(dist * 0.05 - t * 2.5);
            ctx.beginPath();
            ctx.arc(x, y, Math.max(0.8, r), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(45, 212, 191, 0.32)';
            ctx.fill();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [preset]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full pointer-events-none" />;
}

export const ThemeBackgroundLayer: React.FC<ThemeBackgroundLayerProps> = ({ config, className = '' }) => {
  const overlayAlpha = config.overlayOpacity ?? 0.3;

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {config.type === 'solid' && (
        <div className="absolute inset-0" style={{ backgroundColor: config.solidColor }} />
      )}

      {config.type === 'gradient' && (
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${config.gradientAngle}deg, ${config.gradientFrom}, ${config.gradientTo})`,
          }}
        />
      )}

      {(config.type === 'image' || config.type === 'gif') && (
        <>
          <div className="absolute inset-0" style={{ backgroundColor: config.solidColor }} />
          {config.mediaUrl && (
            <img
              src={config.mediaUrl}
              alt="Keyboard theme backdrop"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${overlayAlpha})` }} />
        </>
      )}

      {config.type === 'video' && (
        <>
          <div className="absolute inset-0" style={{ backgroundColor: config.solidColor }} />
          {config.mediaUrl && (
            <video
              src={config.mediaUrl}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${overlayAlpha})` }} />
        </>
      )}

      {config.type === 'live_wallpaper' && (
        <LiveWallpaperCanvas preset={config.livePreset ?? 'aurora_waves'} />
      )}

      {config.type === 'animation' && (
        <div
          className="absolute inset-0 animate-talgol-aurora"
          style={{
            background: `linear-gradient(${config.gradientAngle}deg, ${config.gradientFrom}, ${config.gradientTo}, ${config.solidColor})`,
            backgroundSize: '220% 220%',
          }}
        />
      )}

      {config.backdropPattern && config.backdropPattern !== 'none' && (
        <BackdropPatternOverlay pattern={config.backdropPattern} />
      )}
    </div>
  );
};

const BackdropPatternOverlay: React.FC<{ pattern: NonNullable<LayoutBackgroundConfig['backdropPattern']> }> = ({
  pattern,
}) => {
  if (pattern === 'snowflakes') {
    return (
      <div
        className="absolute inset-0 opacity-65 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 14% 20%, rgba(255,255,255,0.85) 1.5px, transparent 2px), radial-gradient(circle at 42% 12%, rgba(255,255,255,0.65) 1px, transparent 1.6px), radial-gradient(circle at 78% 26%, rgba(255,255,255,0.8) 1.5px, transparent 2px), radial-gradient(circle at 26% 64%, rgba(255,255,255,0.6) 1.2px, transparent 1.8px), radial-gradient(circle at 65% 74%, rgba(255,255,255,0.75) 1.5px, transparent 2px), radial-gradient(circle at 88% 58%, rgba(255,255,255,0.7) 1.2px, transparent 1.8px)',
          backgroundSize: '120px 110px',
        }}
      />
    );
  }

  if (pattern === 'polka_pink') {
    return (
      <div
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 138, 178, 0.55) 4px, transparent 4.5px)',
          backgroundSize: '26px 26px',
        }}
      />
    );
  }

  if (pattern === 'starlight') {
    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 18%, rgba(254, 240, 138, 0.85) 1.3px, transparent 2px), radial-gradient(circle at 54% 14%, rgba(255, 255, 255, 0.9) 1.4px, transparent 2px), radial-gradient(circle at 82% 24%, rgba(254, 240, 138, 0.8) 1.6px, transparent 2.2px), radial-gradient(circle at 32% 48%, rgba(255, 255, 255, 0.65) 1px, transparent 1.6px), radial-gradient(circle at 74% 68%, rgba(254, 240, 138, 0.7) 1.2px, transparent 1.8px)',
          backgroundSize: '130px 100px',
        }}
      />
    );
  }

  if (pattern === 'fireflies') {
    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 16% 24%, rgba(253, 224, 71, 0.45) 0px, transparent 18px), radial-gradient(circle at 52% 45%, rgba(253, 224, 71, 0.35) 0px, transparent 22px), radial-gradient(circle at 84% 28%, rgba(167, 243, 208, 0.35) 0px, transparent 20px), radial-gradient(circle at 30% 78%, rgba(253, 224, 71, 0.32) 0px, transparent 18px), radial-gradient(circle at 74% 82%, rgba(250, 204, 21, 0.38) 0px, transparent 24px)',
        }}
      />
    );
  }

  if (pattern === 'lucky_coins') {
    return (
      <div
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(251, 191, 36, 0.75) 5px, rgba(217, 119, 6, 0.35) 7px, transparent 8px)',
          backgroundSize: '64px 56px',
          backgroundPosition: '12px 8px',
        }}
      />
    );
  }

  if (pattern === 'tropical_beach') {
    return (
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-x-0 top-[44%] h-[18%] opacity-75"
          style={{ background: 'linear-gradient(180deg, #06B6D4 0%, #0284C7 100%)' }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[38%] opacity-90"
          style={{ background: 'linear-gradient(180deg, #FDE68A 0%, #FCD34D 100%)' }}
        />
        <div className="absolute top-3 right-6 w-8 h-8 rounded-full bg-yellow-300/80 blur-[1px]" />
      </div>
    );
  }

  if (pattern === 'cyber_grid') {
    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(236, 72, 153, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.22) 1px, transparent 1px)',
          backgroundSize: '28px 24px',
        }}
      />
    );
  }

  if (pattern === 'daisy_meadow') {
    return (
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
        aria-hidden="true"
      >
        {/* Top-left large white daisy */}
        <g transform="translate(28, 36)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-22"
              rx="10"
              ry="20"
              fill="#FFFFFF"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="11" fill="#FBBF24" />
        </g>
        {/* Top-right flower */}
        <g transform="translate(295, 22)">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-16"
              rx="8"
              ry="15"
              fill="#FFFFFF"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="8" fill="#F59E0B" />
        </g>
        {/* Bottom-right mid flower */}
        <g transform="translate(210, 148)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-14"
              rx="6.5"
              ry="13"
              fill="#FFFFFF"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="7" fill="#FBBF24" />
        </g>
      </svg>
    );
  }

  if (pattern === 'plaid_red') {
    return (
      <div
        className="absolute inset-0 pointer-events-none opacity-80"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(10, 5, 5, 0.55) 0 26px, transparent 26px 52px), repeating-linear-gradient(0deg, rgba(10, 5, 5, 0.55) 0 26px, transparent 26px 52px)',
        }}
      />
    );
  }

  if (pattern === 'omnom_green') {
    return (
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="242" cy="72" r="24" fill="#FFFFFF" stroke="#1F2937" strokeWidth="3" />
        <circle cx="286" cy="74" r="25" fill="#FFFFFF" stroke="#1F2937" strokeWidth="3" />
        <circle cx="248" cy="74" r="7.5" fill="#111827" />
        <circle cx="280" cy="75" r="7.5" fill="#111827" />
        <path d="M210 112 Q265 135 320 110" fill="none" stroke="#1F2937" strokeWidth="3" />
        <polygon points="222,116 232,126 240,118" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" />
      </svg>
    );
  }

  if (pattern === 'scrapbook_pastel') {
    return (
      <div
        className="absolute inset-0 pointer-events-none opacity-55"
        style={{
          backgroundImage:
            'linear-gradient(12deg, rgba(191, 219, 254, 0.65) 0 18%, transparent 18%), radial-gradient(circle at 82% 18%, rgba(244, 114, 182, 0.55) 3px, transparent 4px), radial-gradient(circle at 18% 24%, rgba(96, 165, 250, 0.55) 2.5px, transparent 3.5px)',
          backgroundSize: '100% 100%, 72px 72px, 84px 84px',
        }}
      />
    );
  }

  if (pattern === 'petal_hearts') {
    return (
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 22% 28%, rgba(244, 63, 94, 0.45) 4px, transparent 5px), radial-gradient(circle at 74% 68%, rgba(251, 113, 133, 0.5) 5px, transparent 6px), radial-gradient(circle at 48% 18%, rgba(225, 29, 72, 0.35) 3px, transparent 4px)',
          backgroundSize: '96px 76px',
        }}
      />
    );
  }

  if (pattern === 'nature_dewdrop_meadow') {
    return (
      <svg
        viewBox="0 0 360 280"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tg-ndm-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="28%" stopColor="#BAE6FD" />
            <stop offset="56%" stopColor="#84CC16" />
            <stop offset="78%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <radialGradient id="tg-ndm-sun" cx="62%" cy="58%" r="48%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.92" />
            <stop offset="35%" stopColor="#BEF264" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="tg-ndm-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#FEF08A" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0369A1" stopOpacity="0.78" />
          </linearGradient>
          <linearGradient id="tg-ndm-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
        </defs>
        <rect width="360" height="280" fill="url(#tg-ndm-sky)" />
        <rect width="360" height="280" fill="url(#tg-ndm-sun)" />

        {/* Soft meadow foliage & sunlit bokeh */}
        <circle cx="48" cy="148" r="46" fill="#15803D" opacity="0.55" />
        <circle cx="152" cy="142" r="40" fill="#65A30D" opacity="0.48" />
        <circle cx="290" cy="136" r="52" fill="#16A34A" opacity="0.52" />
        <circle cx="235" cy="95" r="22" fill="#FEF9C3" opacity="0.45" />
        <circle cx="115" cy="82" r="18" fill="#E0F2FE" opacity="0.55" />

        {/* Luminous water reflection band at bottom */}
        <rect x="0" y="205" width="360" height="75" fill="url(#tg-ndm-water)" />
        <ellipse cx="205" cy="242" rx="95" ry="18" fill="#FEF08A" opacity="0.42" />

        {/* Top-right sunlit leaves */}
        <g transform="translate(300, -4)">
          <path d="M12,18 Q36,2 58,18 Q38,34 12,18 Z" fill="url(#tg-ndm-leaf)" />
          <path d="M-8,8 Q16,-8 36,10 Q14,24 -8,8 Z" fill="#84CC16" opacity="0.9" />
          <path d="M22,34 Q48,22 64,40 Q42,50 22,34 Z" fill="#22C55E" opacity="0.88" />
        </g>

        {/* Bottom-left lush leaves & dewdrops */}
        <g transform="translate(0, 224)">
          <path d="M-10,48 Q26,8 78,34 Q36,58 -10,48 Z" fill="url(#tg-ndm-leaf)" />
          <path d="M18,52 Q72,18 128,44 Q82,66 18,52 Z" fill="#4ADE80" opacity="0.88" />
          <path d="M90,56 Q142,20 176,48 Q132,68 90,56 Z" fill="#65A30D" opacity="0.9" />
          <ellipse cx="132" cy="48" rx="7" ry="4.5" fill="#E0F2FE" opacity="0.72" stroke="#FFFFFF" strokeWidth="0.9" />
        </g>

        {/* Pink 5-petal flowers along bottom foliage */}
        {[
          { x: 26, y: 260, s: 1 },
          { x: 184, y: 268, s: 0.92 },
        ].map((fl, idx) => (
          <g key={idx} transform={`translate(${fl.x}, ${fl.y}) scale(${fl.s})`}>
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-10"
                rx="6.2"
                ry="10.5"
                fill="#F472B6"
                stroke="#FCE7F3"
                strokeWidth="0.8"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="4.8" fill="#FACC15" stroke="#EA580C" strokeWidth="0.8" />
          </g>
        ))}

        {/* Iridescent blue butterfly bottom-left */}
        <g transform="translate(86, 246) rotate(-14)">
          <path d="M0,0 C-14,-18 -24,-10 -18,4 C-13,12 -3,8 0,2 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M0,0 C14,-18 24,-10 18,4 C13,12 3,8 0,2 Z" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M-2,2 C-14,6 -16,18 -6,18 C-1,18 0,10 0,3 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="1.3" />
          <path d="M2,2 C14,6 16,18 6,18 C1,18 0,10 0,3 Z" fill="#2563EB" stroke="#0F172A" strokeWidth="1.3" />
          <rect x="-1.5" y="-6" width="3" height="17" rx="1.5" fill="#0F172A" />
          <circle cx="-11" cy="-6" r="1.4" fill="#FFFFFF" opacity="0.9" />
          <circle cx="11" cy="-6" r="1.4" fill="#FFFFFF" opacity="0.9" />
        </g>
      </svg>
    );
  }

  return null;
};
