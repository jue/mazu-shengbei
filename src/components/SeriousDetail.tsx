import React from 'react';
import { SeriousRecord } from '../types';
import { deleteSeriousRecord } from '../utils/storage';
import { Trash2, Share2, ArrowLeft, Sparkles, Calendar, HelpCircle } from 'lucide-react';

interface SeriousDetailProps {
  record: SeriousRecord;
  onBack: () => void;
  onOpenShare: (params: {
    question: string;
    isSilent: boolean;
    resultType: string;
    interpretation: string;
    lunarTime: string;
  }) => void;
}

export const SeriousDetail: React.FC<SeriousDetailProps> = ({
  record,
  onBack,
  onOpenShare,
}) => {
  const handleDelete = () => {
    deleteSeriousRecord(record.id);
    onBack();
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-5 text-amber-100 animate-fade-in">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-1.5 text-xs text-amber-300 hover:text-white bg-amber-950/80 px-3 py-1.5 rounded-full border border-amber-800/60 transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回记录列表</span>
        </button>
        <span className="text-xs font-serif text-amber-400 font-bold">严肃问杯 · 详细报告</span>
      </div>

      {/* Detail Report Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-b from-amber-950 via-slate-900 to-amber-950 border-2 border-amber-500/80 shadow-2xl space-y-6 text-center relative overflow-hidden">
        {/* Background Emblem */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Mazu Stamp Badge */}
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-red-950 border border-amber-400 shadow-xl text-amber-300 font-serif font-bold text-base">
          <Sparkles className="w-5 h-5 mr-1.5 text-amber-400" />
          <span>天后神感 · 灵应报告</span>
        </div>

        {/* Question Item */}
        <div className="p-4 rounded-2xl bg-black/40 border border-amber-900/60 space-y-1">
          <p className="text-[10px] text-amber-400/80">【 请 示 疏 文 】</p>
          <p className="font-bold text-base text-amber-100">
            {record.isSilent || !record.question.trim() ? '（ 心 中 默 念 所 求 之 事 ）' : `“ ${record.question} ”`}
          </p>
        </div>

        {/* Result Combination */}
        <div className="space-y-1">
          <span className="inline-block px-5 py-1.5 rounded-full bg-red-900 border-2 border-amber-400 text-amber-100 font-serif font-bold text-xl shadow-xl">
            {record.finalResult}
          </span>
          <p className="text-xs text-amber-300/70 pt-1">
            历经 {record.rounds.length} 轮掷杯过程
          </p>
        </div>

        {/* Sequential Round Results List */}
        <div className="w-full space-y-2 py-2.5 px-3.5 bg-black/40 rounded-xl border border-amber-900/60 text-left">
          <p className="text-[11px] font-bold text-amber-400 text-center border-b border-amber-900/60 pb-1">
            ━ 逐轮掷杯顺序记录 ━
          </p>
          <div className="space-y-1.5 pt-1">
            {record.rounds.map((typeStr, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs px-2.5 py-1 bg-amber-950/60 rounded-lg">
                <span className="text-amber-300 font-mono font-bold">第 {idx + 1} 轮 掷杯：</span>
                <span className="font-serif font-bold text-amber-100">
                  【 {typeStr} 】 ({typeStr === '圣杯' ? '一平一凸 · 允准' : typeStr === '笑杯' ? '两平面 · 笑答' : '两凸面 · 怒示'})
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Calligraphy Interpretation */}
        <div className="p-4 rounded-2xl bg-amber-950/80 border border-amber-800/80 space-y-2">
          <p className="text-xs font-bold text-amber-400">━ 妈 祖 签 示 解 答 ━</p>
          <p className="font-serif text-base font-bold text-amber-100 leading-relaxed">
            {record.interpretation}
          </p>
        </div>

        {/* Lunar Time */}
        <div className="flex items-center justify-center space-x-2 text-xs text-amber-400/80 font-mono pt-1">
          <Calendar className="w-4 h-4" />
          <span>{record.lunarTime}</span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-amber-900/60">
          <button
            onClick={handleDelete}
            className="py-3 px-3 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-700/80 text-red-200 font-bold text-xs flex items-center justify-center space-x-1 transition-all active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>删除本条记录</span>
          </button>

          <button
            onClick={() =>
              onOpenShare({
                question: record.question,
                isSilent: record.isSilent,
                resultType: record.finalResult,
                interpretation: record.interpretation,
                lunarTime: record.lunarTime,
              })
            }
            className="py-3 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 text-amber-950 font-bold text-xs flex items-center justify-center space-x-1 shadow-lg transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            <span>一键生成长图</span>
          </button>
        </div>
      </div>
    </div>
  );
};
