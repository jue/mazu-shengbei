import React, { useState, useEffect } from 'react';
import { SeriousRecord } from '../types';
import { getSeriousRecords, deleteSeriousRecord } from '../utils/storage';
import { Eye, Clock, Trash2, ArrowLeft, ShieldAlert } from 'lucide-react';

interface SeriousRecordsProps {
  onSelectRecord: (record: SeriousRecord) => void;
  onBack: () => void;
}

export const SeriousRecords: React.FC<SeriousRecordsProps> = ({
  onSelectRecord,
  onBack,
}) => {
  const [records, setRecords] = useState<SeriousRecord[]>([]);

  useEffect(() => {
    setRecords(getSeriousRecords());
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteSeriousRecord(id);
    setRecords(getSeriousRecords());
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4 text-amber-100 animate-fade-in">
      {/* 24-Hour Retention Banner */}
      <div className="p-3 bg-red-950/70 border border-red-800/60 rounded-2xl flex items-center space-x-2 text-xs text-amber-200">
        <Clock className="w-4 h-4 text-amber-400 shrink-0" />
        <span className="font-medium">📌 提示：严肃版掷杯记录最多保存 24 小时，超期自动清除</span>
      </div>

      {/* Record List */}
      <div className="space-y-3">
        {records.length === 0 ? (
          <div className="py-16 text-center space-y-3 bg-amber-950/40 rounded-2xl border border-amber-900/40">
            <ShieldAlert className="w-10 h-10 text-amber-500/50 mx-auto" />
            <p className="text-sm font-bold text-amber-300">暂无 24 小时内的问杯记录</p>
            <p className="text-xs text-amber-400/60">可前往严肃版页面进行燃香问杯</p>
          </div>
        ) : (
          records.map(rec => (
            <div
              key={rec.id}
              onClick={() => onSelectRecord(rec)}
              className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/90 to-slate-900 border border-amber-800/60 hover:border-amber-500/80 shadow-lg cursor-pointer transition-all active:scale-95 flex items-center justify-between"
            >
              <div className="space-y-1.5 flex-1 pr-3">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-red-900/80 border border-amber-400 text-amber-200 font-serif font-bold text-xs">
                    {rec.finalResult}
                  </span>
                  <span className="text-[10px] text-amber-400/70 font-mono">
                    {rec.lunarTime}
                  </span>
                </div>

                <p className="text-xs font-bold text-amber-100 line-clamp-1">
                  {rec.isSilent || !rec.question.trim() ? '（心中默念）' : `“${rec.question}”`}
                </p>

                <p className="text-[11px] text-amber-300/70 line-clamp-1">
                  {rec.interpretation}
                </p>
              </div>

              {/* View Eye Icon & Trash */}
              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={e => handleDelete(e, rec.id)}
                  className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-red-900/80 text-amber-400 hover:text-white transition-colors"
                  title="删除记录"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="p-2 rounded-xl bg-amber-600 text-amber-950 font-bold text-xs flex items-center space-x-1 shadow-md">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
