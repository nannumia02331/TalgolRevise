import React from 'react';
import {
  ChevronRight,
  Combine,
  Compass,
  HardDrive,
  LayoutGrid,
  Maximize2,
  Palette,
  Settings,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { HomeTab, TalGolState } from '../types/keyboard';

interface HomeCardGridProps {
  state: TalGolState;
  onSelectTab: (tab: HomeTab) => void;
}

export const HomeCardGrid: React.FC<HomeCardGridProps> = ({ state, onSelectTab }) => {
  const activeTheme = state.themes.find((t) => t.id === state.activeThemeId) ?? state.themes[0];
  const mainLayout = state.layouts.find((l) => l.id === state.settings.defaultLayouts.main);

  const cards: Array<{
    id: HomeTab;
    title: string;
    subtitle: string;
    metric: string;
    icon: React.ComponentType<{ className?: string }>;
    accentBg: string;
    accentText: string;
  }> = [
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'IME setup, default layouts, voice language, floating & haptic preferences',
      metric: state.settings.imeSelectedAsActive ? 'IME Active' : 'Setup Pending',
      icon: Settings,
      accentBg: 'bg-slate-100',
      accentText: 'text-slate-800',
    },
    {
      id: 'layouts',
      title: 'Layouts',
      subtitle: 'Custom rows & keys, multi-tap outputs, long-press tools, numpad, calculator, edit & JSON backup',
      metric: `${state.layouts.length} Layouts`,
      icon: LayoutGrid,
      accentBg: 'bg-teal-50',
      accentText: 'text-teal-700',
    },
    {
      id: 'keyrules',
      title: 'Key Rules',
      subtitle: 'Double-tap Shift Caps Lock, backspace repeat, and multi-key combination rules per layout',
      metric: `${state.rules.filter((r) => r.enabled).length} Active Rules`,
      icon: Combine,
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-700',
    },
    {
      id: 'theme',
      title: 'Theme',
      subtitle: 'Ready, favorite & custom themes with video, live wallpaper, glossy keys & suggestion styling',
      metric: activeTheme?.name ?? 'Default',
      icon: Palette,
      accentBg: 'bg-emerald-50',
      accentText: 'text-emerald-700',
    },
    {
      id: 'size',
      title: 'Size',
      subtitle: 'Row height, individual key width, margins, suggestion bar height & tap timing sliders',
      metric: `${state.size.rowHeightPx}px Row`,
      icon: Maximize2,
      accentBg: 'bg-sky-50',
      accentText: 'text-sky-700',
    },
    {
      id: 'effect',
      title: 'Effect',
      subtitle: 'Key press ripple, glow, bounce, magnifier popup, swipe trail & voice waveform styles',
      metric: state.effect.pressEffect,
      icon: Sparkles,
      accentBg: 'bg-indigo-50',
      accentText: 'text-indigo-700',
    },
    {
      id: 'sound',
      title: 'Sound',
      subtitle: 'Master volume, sound profiles & per-key custom MP3 / OGG audio assignments',
      metric: state.sound.enabled ? `${state.sound.volume}% Vol` : 'Muted',
      icon: Volume2,
      accentBg: 'bg-rose-50',
      accentText: 'text-rose-700',
    },
    {
      id: 'backup',
      title: 'Backup',
      subtitle: 'Save & restore Theme, Layout and Settings inside TalGol/ folder on storage',
      metric: 'TalGol/',
      icon: HardDrive,
      accentBg: 'bg-cyan-50',
      accentText: 'text-cyan-700',
    },
    {
      id: 'pandora',
      title: 'Pandora',
      subtitle: 'Curated Scheme 1 & Scheme 2 keyboard looks with instant one-tap preview & apply',
      metric: 'Scheme 1 · 2',
      icon: Compass,
      accentBg: 'bg-violet-50',
      accentText: 'text-violet-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">TalGol Studio</p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5 text-balance">
            Customize your keyboard workspace
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Active layout: <span className="font-medium text-slate-800">{mainLayout?.name ?? 'TalGol Bangla'}</span>
            {' · '}
            Theme: <span className="font-medium text-slate-800">{activeTheme?.name}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('layouts')}
          className="px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          Open Layout Builder
        </button>
      </div>

      {/* Stylish CardView Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectTab(card.id)}
              className="group text-left bg-white border border-slate-200 hover:border-teal-500/60 rounded-2xl p-5 transition-all hover:shadow-md hover:shadow-slate-900/5 flex flex-col justify-between min-h-[164px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`w-11 h-11 rounded-xl ${card.accentBg} ${card.accentText} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-slate-500 font-mono-tabular">
                  {card.metric}
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {card.title}
                  </h2>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
