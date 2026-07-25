import React, { useRef, useState, useEffect } from 'react';
import { MultiRoundResult, BlockResult } from '../types';
import { X, Download, Check, Sparkles } from 'lucide-react';

interface SharePosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: string;
  isSilent?: boolean;
  resultType: MultiRoundResult | string;
  interpretation: string;
  lunarTime: string;
  blocks?: BlockResult[];
}

export const SharePosterModal: React.FC<SharePosterModalProps> = ({
  isOpen,
  onClose,
  question,
  isSilent = false,
  resultType,
  interpretation,
  lunarTime,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // Generate high resolution Canvas Share Poster
    const canvas = document.createElement('canvas');
    canvas.width = 750;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // 1. Traditional Silk & Temple Crimson Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 1200);
    bgGrad.addColorStop(0, '#2A0808');
    bgGrad.addColorStop(0.3, '#4A0E0E');
    bgGrad.addColorStop(0.7, '#2D0A0A');
    bgGrad.addColorStop(1, '#1A0404');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 750, 1200);

    // 2. Double Golden Border Frame
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 30, 690, 1140);

    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, 666, 1116);

    // 3. Header Banner & Mazu Seal
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 36px serif';
    ctx.fillText('━ 妈 祖 灵 应 · 圣 杯 问 事 ━', 375, 110);

    // Mazu Shrine Stamp Seal (Red square)
    ctx.fillStyle = '#B22222';
    ctx.fillRect(325, 140, 100, 100);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.strokeRect(330, 145, 90, 90);

    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 44px serif';
    ctx.fillText('天后', 375, 205);

    // 4. Asked Question Box
    ctx.fillStyle = '#3A0D0D';
    ctx.fillRect(70, 270, 610, 140);
    ctx.strokeStyle = '#8B2500';
    ctx.lineWidth = 2;
    ctx.strokeRect(70, 270, 610, 140);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '24px serif';
    ctx.fillText('【 所 求 之 事 】', 375, 310);

    ctx.fillStyle = '#FFF8DC';
    ctx.font = 'bold 32px sans-serif';
    const displayQuestion = isSilent || !question.trim() ? '（ 虔 心 默 念 所 求 之 事 ）' : `“ ${question} ”`;
    ctx.fillText(displayQuestion, 375, 368);

    // 5. Result Title Banner
    ctx.fillStyle = '#B8860B';
    ctx.fillRect(175, 450, 400, 70);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.strokeRect(175, 450, 400, 70);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 38px serif';
    ctx.fillText(`掷杯结果：${resultType}`, 375, 500);

    // 6. Visual Crescent Moon Blocks Illustration
    // Parse rounds from resultType (e.g. "圣杯-笑杯" -> ["圣杯", "笑杯"], or "笑杯" -> ["笑杯"])
    const rounds = typeof resultType === 'string' && resultType ? resultType.split('-') : ['圣杯'];

    const getRoundFaces = (typeStr: string): { left: 'flat' | 'convex'; right: 'flat' | 'convex' } => {
      if (typeStr === '笑杯') return { left: 'flat', right: 'flat' };
      if (typeStr === '阴杯') return { left: 'convex', right: 'convex' };
      return { left: 'flat', right: 'convex' }; // 圣杯 or default
    };

    const drawMoonBlockOnCanvas = (
      x: number,
      y: number,
      r: number,
      face: 'flat' | 'convex',
      side: 'left' | 'right'
    ) => {
      ctx.save();
      ctx.translate(x, y);
      if (side === 'right') {
        ctx.scale(-1, 1);
      }

      ctx.beginPath();
      if (face === 'flat') {
        // Flat inner crescent face up
        ctx.arc(0, 0, r, 0.25 * Math.PI, 1.15 * Math.PI, false);
        ctx.quadraticCurveTo(0, r * 0.2, 0, -r * 0.8);
        ctx.fillStyle = '#D2691E'; // Amber warm wood
        ctx.fill();
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = Math.max(2, r / 15);
        ctx.stroke();
      } else {
        // Convex curved back face
        ctx.arc(0, 0, r, 0.75 * Math.PI, 1.85 * Math.PI, false);
        ctx.fillStyle = '#7A2222'; // Crimson dark mahogany
        ctx.fill();
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = Math.max(2, r / 15);
        ctx.stroke();
      }
      ctx.restore();
    };

    if (rounds.length === 1) {
      const faces = getRoundFaces(rounds[0]);
      const centerY = 620;
      const radius = 55;

      // Draw Left Block
      drawMoonBlockOnCanvas(250, centerY, radius, faces.left, 'left');
      // Draw Right Block
      drawMoonBlockOnCanvas(500, centerY, radius, faces.right, 'right');

      // Block Labels
      ctx.font = 'bold 26px sans-serif';
      ctx.fillStyle = faces.left === 'flat' ? '#FFD700' : '#CBD5E1';
      ctx.fillText(faces.left === 'flat' ? '【 平 面 】' : '【 凸 面 】', 250, centerY + 80);

      ctx.fillStyle = faces.right === 'flat' ? '#FFD700' : '#CBD5E1';
      ctx.fillText(faces.right === 'flat' ? '【 平 面 】' : '【 凸 面 】', 500, centerY + 80);

      // Subtitle
      ctx.fillStyle = '#FFD700';
      ctx.font = '22px serif';
      const roundDesc =
        rounds[0] === '圣杯'
          ? '（ 一 平 一 凸 · 妈 祖 允 准 ）'
          : rounds[0] === '笑杯'
          ? '（ 两 平 面 · 妈 祖 欢 笑 ）'
          : '（ 两 凸 面 · 妈 祖 怒 示 ）';
      ctx.fillText(roundDesc, 375, centerY + 120);
    } else {
      // Multi-round visual list (2 or 3 rounds)
      const startY = rounds.length === 2 ? 580 : 555;
      const spacingY = rounds.length === 2 ? 100 : 70;
      const radius = rounds.length === 2 ? 35 : 28;

      rounds.forEach((rd, idx) => {
        const curY = startY + idx * spacingY;
        const faces = getRoundFaces(rd);

        // Draw Left & Right blocks
        drawMoonBlockOnCanvas(200, curY, radius, faces.left, 'left');
        drawMoonBlockOnCanvas(300, curY, radius, faces.right, 'right');

        // Text summary for round
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px serif';
        const faceDesc = rd === '圣杯' ? '一平一凸' : rd === '笑杯' ? '两平面' : '两凸面';
        ctx.fillText(`第 ${idx + 1} 轮：【 ${rd} 】 (${faceDesc})`, 370, curY + 8);
        ctx.textAlign = 'center';
      });
    }

    // 7. Mazu Interpretation Calligraphy Section
    ctx.fillStyle = '#220505';
    ctx.fillRect(70, 780, 610, 210);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.strokeRect(70, 780, 610, 210);

    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 26px serif';
    ctx.fillText('━ 妈 祖 签 示 ━', 375, 825);

    ctx.fillStyle = '#FFE4B5';
    ctx.font = 'bold 30px serif';

    // Wrap interpretation text into max 2 lines if needed
    if (interpretation.length > 20) {
      const line1 = interpretation.substring(0, 18);
      const line2 = interpretation.substring(18);
      ctx.fillText(line1, 375, 880);
      ctx.fillText(line2, 375, 930);
    } else {
      ctx.fillText(interpretation, 375, 905);
    }

    // 8. Timestamp & Footer Blessing
    ctx.fillStyle = '#DAA520';
    ctx.font = '24px serif';
    ctx.fillText(lunarTime, 375, 1040);

    ctx.fillStyle = '#888888';
    ctx.font = '20px sans-serif';
    ctx.fillText('虔心向善 · 妈祖保佑 · 岁岁平安', 375, 1100);

    // Export image URL
    try {
      const url = canvas.toDataURL('image/png');
      setImageUrl(url);
    } catch (e) {
      console.error('Failed to export canvas image:', e);
    }
  }, [isOpen, question, isSilent, resultType, interpretation, lunarTime]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `妈祖掷圣杯_${resultType}_${Date.now()}.png`;
    a.click();
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-sm bg-slate-900 border border-amber-600/50 rounded-2xl p-4 text-amber-100 flex flex-col items-center max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-800 text-amber-300 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 my-2 text-amber-300 font-serif font-bold text-base">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>掷杯长图已生成</span>
        </div>

        {/* Poster Image Preview */}
        {imageUrl ? (
          <div className="my-2 border-2 border-amber-500/60 rounded-xl overflow-hidden shadow-xl max-h-[60vh] w-full flex justify-center bg-black/40">
            <img src={imageUrl} alt="掷杯报告长图" className="h-full object-contain max-h-[58vh]" />
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-amber-400/60 animate-pulse text-sm">
            正在生成灵验长图...
          </div>
        )}

        {/* Actions */}
        <div className="w-full mt-3 grid grid-cols-2 gap-3">
          <button
            onClick={handleDownload}
            className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-bold text-xs flex items-center justify-center space-x-1.5 shadow-lg active:scale-95 transition-all"
          >
            {isCopied ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>{isCopied ? '已保存长图' : '保存长图到相册'}</span>
          </button>

          <button
            onClick={onClose}
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 font-medium text-xs flex items-center justify-center space-x-1 border border-amber-900/50 active:scale-95 transition-all"
          >
            <span>关闭预览</span>
          </button>
        </div>
      </div>
    </div>
  );
};
