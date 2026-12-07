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
    </div>
  );
};
