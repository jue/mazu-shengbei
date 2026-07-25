import React, { useState } from 'react';
import { SkinItem } from '../types';
import { SKINS_DATA } from '../data/skins';
import { MoonBlock } from './MoonBlock';
import { getOwnedSkinIds, getActiveSkinId, setActiveSkinId } from '../utils/storage';
import { Sparkles, Lock, Check, ShieldCheck, Star, HelpCircle } from 'lucide-react';

interface SkinCollectionProps {
  onSelectSkin: (skin: SkinItem) => void;
  onOpenInfo: () => void;
}

export const SkinCollection: React.FC<SkinCollectionProps> = ({
  onSelectSkin,
  onOpenInfo,
}) => {
  const [activeTab, setActiveTab] = useState<'owned' | 'unowned'>('owned');
  const [currentActiveSkinId, setCurrentActiveSkinId] = useState(getActiveSkinId());
  const ownedSkinIds = getOwnedSkinIds();

  // Categorize Skins
  const ownedSkins = SKINS_DATA.filter(s => ownedSkinIds.includes(s.id));
  const unownedSkins = SKINS_DATA.filter(s => !ownedSkinIds.includes(s.id));

  // Sort Owned Skins: Worn skin FIRST, then by rarity descending (stars high to low)
  ownedSkins.sort((a, b) => {
    if (a.id === currentActiveSkinId) return -1;
    if (b.id === currentActiveSkinId) return 1;
    return b.stars - a.stars;
  });

  // Sort Unowned Skins: by rarity descending
  unownedSkins.sort((a, b) => b.stars - a.stars);

  const handleWearSkin = (skin: SkinItem) => {
    setActiveSkinId(skin.id);
    setCurrentActiveSkinId(skin.id);
    onSelectSkin(skin);
  };

  // Background color helper based on rarity
  const getRarityBgStyle = (rarity: SkinItem['rarity'], isOwned: boolean) => {
    if (!isOwned) {
      return 'bg-slate-800/80 border-slate-700/60 opacity-75';
    }
    switch (rarity) {
      case 'normal':
        return 'bg-emerald-950/80 border-emerald-600/60 text-emerald-100';
      case 'rare':
        return 'bg-sky-950/80 border-sky-600/60 text-sky-100';
      case 'epic':
        return 'bg-purple-950/80 border-purple-600/60 text-purple-100';
      case 'legendary':
        return 'bg-amber-950/80 border-amber-500/80 text-amber-100';
      default:
        return 'bg-slate-900 border-slate-700';
    }
  };

  const getRarityBadgeStyle = (rarity: SkinItem['rarity']) => {
    switch (rarity) {
      case 'normal':
        return 'bg-emerald-600 text-white';
      case 'rare':
        return 'bg-sky-600 text-white';
      case 'epic':
        return 'bg-purple-600 text-white';
      case 'legendary':
        return 'bg-amber-500 text-amber-950 font-bold';
      default:
        return 'bg-slate-600 text-white';
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4 text-amber-100 animate-fade-in">
      {/* Header Prompt */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-950/70 border border-amber-800/60">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span className="font-serif font-bold text-sm text-amber-200">
            筊杯皮肤藏阁
          </span>
        </div>
        <button
          onClick={onOpenInfo}
          className="p-1 rounded-full bg-amber-900/60 text-amber-300 hover:text-white transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs: 已拥有 / 未拥有 */}
      <div className="grid grid-cols-2 p-1 bg-amber-950/90 rounded-xl border border-amber-900/60">
        <button
          onClick={() => setActiveTab('owned')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'owned'
              ? 'bg-amber-600 text-amber-950 shadow-md'
              : 'text-amber-300/80 hover:text-amber-100'
          }`}
        >
          已拥有 ({ownedSkins.length})
        </button>
        <button
          onClick={() => setActiveTab('unowned')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'unowned'
              ? 'bg-amber-600 text-amber-950 shadow-md'
              : 'text-amber-300/80 hover:text-amber-100'
          }`}
        >
          未拥有 ({unownedSkins.length})
        </button>
      </div>

      {/* Skin Cards List */}
      <div className="space-y-3">
        {activeTab === 'owned' ? (
          ownedSkins.map(skin => {
            const isWorn = skin.id === currentActiveSkinId;
            return (
              <div
                key={skin.id}
                className={`relative p-4 rounded-2xl border-2 transition-all shadow-xl flex items-center justify-between ${getRarityBgStyle(
                  skin.rarity,
                  true
                )} ${isWorn ? 'ring-2 ring-amber-400 border-amber-400' : ''}`}
              >
                {/* Worn Badge */}
                {isWorn && (
                  <div className="absolute -top-2.5 right-4 bg-amber-400 text-amber-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-md flex items-center space-x-1">
                    <Check className="w-3 h-3" />
                    <span>[ 已穿戴 ]</span>
                  </div>
                )}

                {/* Thumbnail & Information */}
                <div className="flex items-center space-x-3">
                  <div className="w-14 h-14 bg-black/40 rounded-xl flex items-center justify-center p-1 border border-white/20 shrink-0">
                    <MoonBlock face="flat" skin={skin} size={48} />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-bold text-sm text-white">{skin.name}</h4>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded ${getRarityBadgeStyle(skin.rarity)}`}>
                        {skin.stars}★
                      </span>
                    </div>
                    <p className="text-[11px] opacity-80 line-clamp-1">{skin.description}</p>
                    <p className="text-[10px] opacity-60">途径：{skin.acquisition}</p>
                  </div>
                </div>

                {/* Wear Action Button */}
                <button
                  disabled={isWorn}
                  onClick={() => handleWearSkin(skin)}
                  className={`ml-2 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 active:scale-95 ${
                    isWorn
                      ? 'bg-slate-700/60 text-slate-400 cursor-not-allowed border border-slate-600'
                      : 'bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-md'
                  }`}
                >
                  {isWorn ? '已穿戴' : '穿戴'}
                </button>
              </div>
            );
          })
        ) : (
          unownedSkins.map(skin => (
            <div
              key={skin.id}
              className="relative p-4 rounded-2xl border bg-slate-900/90 border-slate-700 text-slate-400 flex items-center justify-between grayscale opacity-80"
            >
              <div className="flex items-center space-x-3">
                {/* Gray Silhouette */}
                <div className="w-14 h-14 bg-slate-800 rounded-xl flex items-center justify-center p-1 border border-slate-700 shrink-0 relative">
                  <MoonBlock face="flat" skin={skin} size={48} />
                  <div className="absolute inset-0 bg-slate-900/80 rounded-xl flex items-center justify-center">
                    <Lock className="w-5 h-5 text-slate-500" />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-sm text-slate-300">{skin.name}</h4>
                    <span className="text-[10px] px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded">
                      {skin.stars}★
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{skin.description}</p>
                  <p className="text-[10px] text-slate-500">获取：{skin.acquisition}</p>
                </div>
              </div>

              <div className="p-2 rounded-full bg-slate-800 text-slate-500 shrink-0">
                <Lock className="w-4 h-4" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
