import React from 'react';
import { ModeTab, AppView } from '../types';
import { X, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: ModeTab;
  currentView: AppView;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  isOpen,
  onClose,
  currentTab,
  currentView,
}) => {
  if (!isOpen) return null;

  const isSkinPage = currentView === 'skin-collection';
  const isSerious = currentTab === 'serious' || currentView === 'serious-record' || currentView === 'serious-detail';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-md bg-gradient-to-b from-slate-900 to-amber-950 border-t-2 border-amber-500 rounded-t-3xl p-6 shadow-2xl text-amber-100 max-h-[80vh] overflow-y-auto animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-amber-900/60 mb-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif text-lg font-bold text-amber-200">
              {isSkinPage
                ? '皮肤收藏规则说明'
                : isSerious
                ? '严肃版掷圣杯 · 规则细则'
                : '通用版掷圣杯 · 说明'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full bg-amber-950 hover:bg-amber-900 text-amber-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {isSkinPage ? (
          <div className="space-y-3 text-sm text-amber-200/90 leading-relaxed">
            <p className="p-3 bg-amber-950/80 rounded-xl border border-amber-800/60 text-amber-300 font-medium">
              💡 所有皮肤收集在这里，仅普通掷圣杯可换皮肤，严肃版不可以。
            </p>
            <ul className="space-y-2 list-disc list-inside text-xs text-amber-300/80">
              <li>最多同时穿戴 1 个皮肤，已穿戴皮肤固定排列在列表第 1 位。</li>
              <li>已穿戴皮肤不可重复点击穿戴。</li>
              <li>不同皮肤按稀有度分为普通、稀有、史诗、传说。</li>
            </ul>
          </div>
        ) : isSerious ? (
          <div className="space-y-4 text-sm text-amber-200/90 leading-relaxed">
            <div className="flex items-start space-x-3 p-3 bg-red-950/60 rounded-xl border border-red-800/60">
              <ShieldCheck className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-100 text-xs mb-1">虔诚规制 · 每日限量</p>
                <p className="text-xs text-amber-300/90">
                  每日最多可进行 3 次完整问杯。须先向妈祖燃香三拜并掷杯问允，获得圣杯后方可撰写疏文。
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-amber-200/80">
              <p className="font-semibold text-amber-300">📌 拒绝锁定与多轮问杯规则：</p>
              <ul className="space-y-1.5 list-disc list-inside">
                <li>问允阶段连续 3 次非圣杯，今日将被锁定，次日 00:00 前不可再次进入。</li>
                <li>多轮问杯最多支持三轮，前两轮掷得圣杯后可选择「继续追问」或「结束」。</li>
                <li>严肃版始终使用默认原木筊杯，不受皮肤系统影响。</li>
                <li>结果报告将在记录中留存 24 小时，超期自动清除。</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-amber-200/90 leading-relaxed">
            <div className="flex items-start space-x-3 p-3 bg-amber-950/60 rounded-xl border border-amber-800/60">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-100 text-xs mb-1">轻松问事 · 无限求问</p>
                <p className="text-xs text-amber-300/90">
                  通用版无每日次数限制，适合日常随心问杯求吉，支持自由穿戴各款名贵筊杯皮肤。
                </p>
              </div>
            </div>

            <ul className="space-y-2 text-xs text-amber-300/80 list-disc list-inside">
              <li>3种概率结果：圣杯（一平一凸 50%）、笑杯（两面皆平 25%）、阴杯（两面皆凸 25%）。</li>
              <li>通用版结果不做历史留存，但可一键生成精美长图分享给亲友。</li>
            </ul>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 pt-3 text-center border-t border-amber-900/40">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-amber-700 hover:bg-amber-600 font-bold text-amber-50 text-sm shadow-lg transition-colors active:scale-95"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
};
