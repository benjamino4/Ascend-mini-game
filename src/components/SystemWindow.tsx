import React, { useEffect } from 'react';
import type { WindowTheme } from '../gameState';
import { CloseRuneIcon } from '../icons';

const THEME_STYLES: Record<
  WindowTheme,
  {
    accent: string;
    bounce: string;
    rimTopLeft: string;
    headerText: string;
    nodeFill: string;
    nodeRim: string;
  }
> = {
  system: {
    accent: '#67E8F9',
    bounce: '#7C3AED',
    rimTopLeft: '#E0F2FE',
    headerText: 'text-[#F8FAFC]',
    nodeFill: '#06B6D4',
    nodeRim: '#E0F2FE',
  },
  scenario: {
    accent: '#A78BFA',
    bounce: '#991B1B',
    rimTopLeft: '#E9D5FF',
    headerText: 'text-[#F8FAFC]',
    nodeFill: '#8B5CF6',
    nodeRim: '#DDD6FE',
  },
  ascended: {
    accent: '#FDE68A',
    bounce: '#7C3AED',
    rimTopLeft: '#FEF3C7',
    headerText: 'text-[#FDE68A]',
    nodeFill: '#F59E0B',
    nodeRim: '#FFFBEB',
  },
  danger: {
    accent: '#FCA5A5',
    bounce: '#5B21B6',
    rimTopLeft: '#FEE2E2',
    headerText: 'text-[#F8FAFC]',
    nodeFill: '#EF4444',
    nodeRim: '#FECACA',
  },
};

interface SystemWindowProps {
  title: string;
  theme?: WindowTheme;
  onClose: () => void;
  backgroundSigil?: React.ReactNode;
  compactArena?: boolean;
  lockBodyScroll?: boolean;
  children: React.ReactNode;
}

export const SystemWindow: React.FC<SystemWindowProps> = ({
  title,
  theme = 'system',
  onClose,
  backgroundSigil,
  compactArena = false,
  lockBodyScroll = false,
  children,
}) => {
  const palette = THEME_STYLES[theme];
  const noScrollBody = compactArena || lockBodyScroll;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`rpg-contain absolute inset-0 z-40 flex items-center justify-center bg-[#060312]/90 ${
        compactArena ? 'p-1.5 pb-[60px]' : 'p-3 pb-[64px]'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative w-full animate-window-enter ${
          noScrollBody ? 'h-full flex flex-col' : 'max-h-full'
        }`}
      >
        {/* Soft cast shadow polygon offset down-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 translate-x-[4px] translate-y-[6px] rounded-2xl bg-[#020108]/95"
        />

        {/* Clean Rounded Dark-Violet Panel (hairline 1px metallic rim, NO backdrop-filter) */}
        <div
          className={`rpg-reliquary-panel relative w-full rounded-2xl flex flex-col overflow-hidden ${
            noScrollBody ? 'flex-1 min-h-0' : 'max-h-[calc(100dvh-78px)]'
          }`}
          style={{
            background: `radial-gradient(circle at 14% 8%, ${palette.accent}1A, transparent 48%), radial-gradient(circle at 92% 94%, ${palette.bounce}24, transparent 52%), linear-gradient(172deg, #170E36 0%, #0D0722 58%, #070414 100%)`,
            border: `1px solid ${palette.accent}45`,
            borderTopColor: `${palette.rimTopLeft}88`,
          }}
        >
          {/* Sleek Header Rail */}
          <div
            className="relative z-20 shrink-0 h-10 px-4 flex items-center justify-between border-b border-white/10"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(16,9,38,0.65) 100%)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                <polygon points="8,1 15,8 8,15 1,8" fill="#060312" stroke={palette.nodeRim} strokeWidth="1" />
                <polygon points="8,3 13,8 8,13 3,8" fill={palette.nodeFill} />
                <polygon points="8,3 8,8 3,8" fill="#FFFFFF" fillOpacity="0.65" />
              </svg>
              <span
                className={`rpg-engraved-title text-xs font-black tracking-[0.18em] uppercase truncate ${palette.headerText}`}
              >
                {title}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close system window"
              className="w-7 h-7 -mr-1 rounded-full flex items-center justify-center text-[#CBD5E1] hover:text-[#FFFFFF] hover:bg-white/10 active:scale-95 cursor-pointer"
            >
              <CloseRuneIcon className="w-4.5 h-4.5" />
            </button>
          </div>

          {backgroundSigil && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-35 z-0"
            >
              {backgroundSigil}
            </div>
          )}

          <div
            data-scrollable={noScrollBody ? undefined : 'true'}
            className={`relative z-10 flex-1 min-h-0 flex flex-col ${
              compactArena
                ? 'p-2 gap-1.5 overflow-hidden'
                : lockBodyScroll
                  ? 'px-3.5 py-2.5 gap-2 overflow-hidden'
                  : 'px-4 py-3.5 gap-3 overflow-y-auto overscroll-contain'
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
