import React from 'react';
import { ModeTab, AppView } from '../types';
import { HelpCircle, ArrowLeft, Palette, FileText } from 'lucide-react';

interface HeaderNavProps {
  currentTab: ModeTab;
  onTabChange: (tab: ModeTab) => void;
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  onOpenInfo: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentTab,
  onTabChange,
  currentView,
  onViewChange,
  onOpenInfo,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-amber-900/40 text-amber-100 px-4 py-3 shadow-xl">
      <div className="max-w-md mx-auto flex flex-col space-y-3">
        {/* Top Title Bar */}
        <div className="flex items-center justify-between">
          {/* Left Back / Shrine Home button */}
          {currentView !== 'main' ? (
            <button
              onClick={() => onViewChange('main')}
              className="flex items-center space-x-1 text-xs text-amber-300 hover:text-amber-100 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded-full transition-colors active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回神龛</span>
            </button>
          ) : (
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-full bg-red-900 border border-amber-400 flex items-center justify-center text-amber-300 text-xs font-bold font-serif shadow-md">
                妈
              </div>
              <span className="font-serif text-lg font-bold tracking-widest text-amber-200">
                妈祖掷圣杯
              </span>
            </div>
          )}

          {/* Right ℹ️ Info Modal Trigger */}
          <button
            onClick={onOpenInfo}
            aria-label="查看说明"
            className="p-1.5 rounded-full bg-amber-950/50 hover:bg-amber-900/60 border border-amber-800/50 text-amber-300 hover:text-amber-100 transition-colors"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Main Tab Switcher (通用版 / 严肃版) - Only shown on main view */}
        {currentView === 'main' && (
          <div className="grid grid-cols-2 p-1 bg-amber-950/80 rounded-xl border border-amber-900/60 shadow-inner">
            <button
              onClick={() => onTabChange('universal')}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center space-x-1.5 ${
                currentTab === 'universal'
                  ? 'bg-gradient-to-r from-amber-700 to-amber-600 text-amber-50 shadow-md font-bold'
                  : 'text-amber-300/80 hover:text-amber-200 hover:bg-amber-900/30'
              }`}
            >
              <span>通用版掷圣杯</span>
            </button>
            <button
              onClick={() => onTabChange('serious')}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center space-x-1.5 ${
                currentTab === 'serious'
                  ? 'bg-gradient-to-r from-red-800 to-amber-800 text-amber-50 shadow-md font-bold'
                  : 'text-amber-300/80 hover:text-amber-200 hover:bg-amber-900/30'
              }`}
            >
              <span className="inline-block w-2 h-2 rounded-full bg-red-400 animate-pulse mr-1" />
              <span>严肃版掷圣杯</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
