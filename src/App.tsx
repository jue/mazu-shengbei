import React, { useState } from 'react';
import { ModeTab, AppView, SkinItem, SeriousRecord } from './types';
import { SKINS_DATA } from './data/skins';
import { getActiveSkinId } from './utils/storage';
import { HeaderNav } from './components/HeaderNav';
import { InfoModal } from './components/InfoModal';
import { UniversalDivination } from './components/UniversalDivination';
import { SeriousDivination } from './components/SeriousDivination';
import { SkinCollection } from './components/SkinCollection';
import { SeriousRecords } from './components/SeriousRecords';
import { SeriousDetail } from './components/SeriousDetail';
import { SharePosterModal } from './components/SharePosterModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<ModeTab>('universal');
  const [currentView, setCurrentView] = useState<AppView>('main');
  const [activeSkin, setActiveSkin] = useState<SkinItem>(() => {
    const skinId = getActiveSkinId();
    return SKINS_DATA.find(s => s.id === skinId) || SKINS_DATA[0];
  });

  const [selectedRecord, setSelectedRecord] = useState<SeriousRecord | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  // Share Poster Modal State
  const [shareData, setShareData] = useState<{
    isOpen: boolean;
    question: string;
    isSilent: boolean;
    resultType: string;
    interpretation: string;
    lunarTime: string;
  }>({
    isOpen: false,
    question: '',
    isSilent: false,
    resultType: '',
    interpretation: '',
    lunarTime: '',
  });

  const handleOpenShare = (params: {
    question: string;
    isSilent: boolean;
    resultType: string;
    interpretation: string;
    lunarTime: string;
  }) => {
    setShareData({
      isOpen: true,
      ...params,
    });
  };

  const handleCloseShare = () => {
    setShareData(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-amber-950 to-slate-950 font-sans antialiased selection:bg-amber-500 selection:text-amber-950 flex flex-col justify-between">
      {/* Top Header Navigation */}
      <HeaderNav
        currentTab={currentTab}
        onTabChange={tab => {
          setCurrentTab(tab);
          setCurrentView('main');
        }}
        currentView={currentView}
        onViewChange={setCurrentView}
        onOpenInfo={() => setIsInfoOpen(true)}
      />

      {/* Main Content Body */}
      <main className="flex-1 w-full max-w-md mx-auto flex flex-col justify-center">
        {currentView === 'skin-collection' ? (
          <SkinCollection
            onSelectSkin={skin => {
              setActiveSkin(skin);
            }}
            onOpenInfo={() => setIsInfoOpen(true)}
          />
        ) : currentView === 'serious-record' ? (
          <SeriousRecords
            onSelectRecord={rec => {
              setSelectedRecord(rec);
              setCurrentView('serious-detail');
            }}
            onBack={() => setCurrentView('main')}
          />
        ) : currentView === 'serious-detail' && selectedRecord ? (
          <SeriousDetail
            record={selectedRecord}
            onBack={() => setCurrentView('serious-record')}
            onOpenShare={handleOpenShare}
          />
        ) : (
          /* Main Tab View (shengbei) */
          currentTab === 'universal' ? (
            <UniversalDivination
              activeSkin={activeSkin}
              onOpenShare={handleOpenShare}
              onNavigateToSkins={() => setCurrentView('skin-collection')}
            />
          ) : (
            <SeriousDivination
              onOpenShare={handleOpenShare}
              onNavigateToRecords={() => setCurrentView('serious-record')}
              onReturnHome={() => {
                setCurrentTab('serious');
                setCurrentView('main');
              }}
            />
          )
        )}
      </main>

      {/* Footer Branding */}
      <footer className="py-3 text-center text-[10px] text-amber-500/40 font-serif border-t border-amber-950/60">
        妈祖灵应 · 虔心诚祷 · 岁岁吉祥
      </footer>

      {/* Rule Info Modal */}
      <InfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        currentTab={currentTab}
        currentView={currentView}
      />

      {/* Share Long Poster Modal */}
      <SharePosterModal
        isOpen={shareData.isOpen}
        onClose={handleCloseShare}
        question={shareData.question}
        isSilent={shareData.isSilent}
        resultType={shareData.resultType}
        interpretation={shareData.interpretation}
        lunarTime={shareData.lunarTime}
      />
    </div>
  );
}
