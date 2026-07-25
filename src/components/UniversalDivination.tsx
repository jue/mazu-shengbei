import React, { useState, useEffect, useRef } from 'react';
import { BlockResult, SkinItem } from '../types';
import { MoonBlock } from './MoonBlock';
import { soundFx } from '../utils/audio';
import { getTraditionalLunarTime } from '../utils/lunar';
import { Sparkles, RefreshCw, Share2, Check, MessageSquare, HeartHandshake } from 'lucide-react';

interface UniversalDivinationProps {
  activeSkin: SkinItem;
  onOpenShare: (params: {
    question: string;
    isSilent: boolean;
    resultType: string;
    interpretation: string;
    lunarTime: string;
  }) => void;
  onNavigateToSkins: () => void;
}

type Step = 'init' | 'select-input' | 'silent-countdown' | 'text-input' | 'throwing' | 'reveal';

export const UniversalDivination: React.FC<UniversalDivinationProps> = ({
  activeSkin,
  onOpenShare,
  onNavigateToSkins,
}) => {
  const [step, setStep] = useState<Step>('init');
  const [inputMode, setInputMode] = useState<'silent' | 'text'>('silent');
  const [questionText, setQuestionText] = useState('');
  const [countdown, setCountdown] = useState(3);
  const [idleTime, setIdleTime] = useState(0);
  const [showIdleTip, setShowIdleTip] = useState(false);

  // Throwing & Result state
  const [throwingPhase, setThrowingPhase] = useState<1 | 2 | 3>(1);
  const [blockResult, setBlockResult] = useState<BlockResult | null>(null);

  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Idle timer check (30 seconds prompt highlight)
  useEffect(() => {
    const resetIdle = () => {
      setIdleTime(0);
      setShowIdleTip(false);
    };

    idleTimerRef.current = setInterval(() => {
      setIdleTime(prev => {
        if (prev + 1 >= 30) {
          setShowIdleTip(true);
        }
        return prev + 1;
      });
    }, 1000);

    window.addEventListener('click', resetIdle);
    window.addEventListener('touchstart', resetIdle);

    return () => {
      if (idleTimerRef.current) clearInterval(idleTimerRef.current);
      window.removeEventListener('click', resetIdle);
      window.removeEventListener('touchstart', resetIdle);
    };
  }, []);

  // Countdown timer for Silent Prayer path
  useEffect(() => {
    if (step === 'silent-countdown') {
      setCountdown(3);
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [step]);

  // Throwing physics & keyframe animation handler (3 seconds total)
  const startThrowAnimation = () => {
    setStep('throwing');
    soundFx.playBlockThrowSound();

    // Randomize Weighted Divination Result:
    // 50% 圣杯 (1 Flat + 1 Convex)
    // 25% 笑杯 (2 Flat)
    // 25% 阴杯 (2 Convex)
    const rand = Math.random();
    let result: BlockResult;

    if (rand < 0.5) {
      // 50% 圣杯
      result = { left: 'flat', right: 'convex', type: '圣杯' };
    } else if (rand < 0.75) {
      // 25% 笑杯
      result = { left: 'flat', right: 'flat', type: '笑杯' };
    } else {
      // 25% 阴杯
      result = { left: 'convex', right: 'convex', type: '阴杯' };
    }

    setBlockResult(result);
    setThrowingPhase(1);

    // Phase 1 (0-1s): Bounce
    setTimeout(() => {
      setThrowingPhase(2); // Slow down
    }, 1000);

    // Phase 2 (1-2s): Decelerate
    setTimeout(() => {
      setThrowingPhase(3); // Land & Freeze
    }, 2000);

    // Phase 3 (3s complete): Reveal Result
    setTimeout(() => {
      if (result.type === '圣杯') {
        soundFx.playBellSound();
      }
      setStep('reveal');
    }, 3000);
  };

  // Interpretation Text getter
  const getInterpretationText = (type: string) => {
    switch (type) {
      case '笑杯':
        return '结果为笑杯，妈祖笑而不答。';
      case '阴杯':
        return '结果为阴杯，妈祖不太认可你的想法。';
      case '圣杯':
        return '结果为圣杯，妈祖认可了你的想法。';
      default:
        return '';
    }
  };

  const handleReset = () => {
    setStep('init');
    setQuestionText('');
    setBlockResult(null);
    setCountdown(3);
  };

  return (
    <div className="relative min-h-[75vh] flex flex-col items-center justify-between p-4 overflow-hidden text-amber-100">
      {/* Background Cloud Halo & Temple Light Glow Effect */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-radial from-amber-500/20 via-red-900/10 to-transparent rounded-full blur-3xl animate-pulse" />
        {/* Floating cloud particles */}
        <div className="absolute top-10 left-10 w-24 h-12 bg-amber-200/5 rounded-full blur-md animate-cloud-slow" />
        <div className="absolute top-1/3 right-8 w-32 h-16 bg-amber-300/5 rounded-full blur-lg animate-cloud-reverse" />
      </div>

      {/* Main Interactive Stage */}
      <div className="relative z-10 w-full max-w-sm flex-1 flex flex-col items-center justify-center space-y-6">
        {/* STEP 0: INITIAL ENTRY */}
        {step === 'init' && (
          <div className="text-center space-y-8 animate-fade-in my-auto">
            <div className="space-y-3">
              <div className="inline-flex p-3 rounded-full bg-amber-950/70 border border-amber-600/50 text-amber-300 shadow-xl">
                <Sparkles className="w-8 h-8 animate-spin-slow" />
              </div>
              <h2 className="font-serif text-2xl font-bold tracking-widest text-amber-200">
                心诚则灵 · 随心求问
              </h2>
              <p className="text-xs text-amber-300/80 max-w-xs mx-auto leading-relaxed">
                无需拘束，随时随地向妈祖掷杯问吉，所求之事必有提示
              </p>
            </div>

            <button
              onClick={() => setStep('select-input')}
              className={`w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-bold text-lg shadow-2xl transition-all duration-300 active:scale-95 flex items-center justify-center space-x-2 ${
                showIdleTip ? 'ring-4 ring-amber-300 animate-bounce' : ''
              }`}
            >
              <span>开始掷茭</span>
            </button>
          </div>
        )}

        {/* STEP 1: SELECT INPUT PATH */}
        {step === 'select-input' && (
          <div className="w-full text-center space-y-6 animate-slide-up my-auto">
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-amber-200 tracking-wider">
                所求之事为何？
              </h3>
              <p className="text-xs text-amber-300/70">请选择传达心意的方式</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setInputMode('silent');
                  setStep('silent-countdown');
                }}
                className="p-5 rounded-2xl bg-amber-950/80 hover:bg-amber-900/90 border-2 border-amber-700/60 flex flex-col items-center justify-center space-y-3 text-amber-100 shadow-lg active:scale-95 transition-all"
              >
                <HeartHandshake className="w-8 h-8 text-amber-400" />
                <span className="font-bold text-sm">心中默念</span>
                <span className="text-[10px] text-amber-300/60">不留文字 · 静心省思</span>
              </button>

              <button
                onClick={() => {
                  setInputMode('text');
                  setStep('text-input');
                }}
                className="p-5 rounded-2xl bg-amber-950/80 hover:bg-amber-900/90 border-2 border-amber-700/60 flex flex-col items-center justify-center space-y-3 text-amber-100 shadow-lg active:scale-95 transition-all"
              >
                <MessageSquare className="w-8 h-8 text-amber-400" />
                <span className="font-bold text-sm">文字输入</span>
                <span className="text-[10px] text-amber-300/60">书写心愿 · 限定20字</span>
              </button>
            </div>
          </div>
        )}

        {/* PATH A: SILENT PRAYER COUNTDOWN */}
        {step === 'silent-countdown' && (
          <div className="w-full text-center space-y-8 animate-fade-in my-auto">
            <div className="space-y-3">
              <h3 className="font-serif text-xl font-bold text-amber-200 tracking-widest">
                请默念所求之事
              </h3>
              <p className="text-xs text-amber-300/70">屏息静心，意念合一</p>
            </div>

            {/* Countdown Display */}
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center rounded-full bg-amber-950/90 border-4 border-amber-500/80 shadow-[0_0_30px_rgba(245,158,11,0.4)]">
              <span className="font-serif text-4xl font-bold text-amber-300 animate-pulse">
                {countdown > 0 ? countdown : '完成'}
              </span>
            </div>

            {countdown === 0 && (
              <button
                onClick={startThrowAnimation}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold text-base shadow-xl transition-all active:scale-95 animate-bounce"
              >
                默念完成，开始掷杯
              </button>
            )}
          </div>
        )}

        {/* PATH B: TEXT INPUT */}
        {step === 'text-input' && (
          <div className="w-full text-center space-y-6 animate-slide-up my-auto">
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-amber-200 tracking-wider">
                请输入所求之事
              </h3>
              <p className="text-xs text-amber-300/70">诚心填写，限 20 字以内</p>
            </div>

            <div className="relative">
              <input
                type="text"
                maxLength={20}
                value={questionText}
                onChange={e => setQuestionText(e.target.value)}
                placeholder="例如：祈求本月工作顺利/考试过关"
                className="w-full py-3.5 px-4 rounded-xl bg-amber-950/90 border-2 border-amber-600/80 text-amber-100 placeholder-amber-400/50 text-sm focus:outline-none focus:border-amber-400 shadow-inner"
              />
              <span className="absolute right-3 bottom-3 text-[10px] text-amber-400/60 font-mono">
                {questionText.length}/20
              </span>
            </div>

            <button
              onClick={startThrowAnimation}
              disabled={!questionText.trim()}
              className={`w-full py-3.5 px-6 rounded-2xl font-bold text-base shadow-xl transition-all active:scale-95 ${
                questionText.trim()
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 hover:from-amber-400'
                  : 'bg-amber-950/60 text-amber-700 border border-amber-900 cursor-not-allowed'
              }`}
            >
              输入完成，开始掷茭
            </button>
          </div>
        )}

        {/* STEP 2: THROWING ANIMATION (3s Parabolic Keyframe Roll) */}
        {step === 'throwing' && (
          <div className="w-full flex flex-col items-center justify-center my-auto space-y-8 animate-fade-in">
            <p className="text-xs text-amber-300/80 tracking-widest animate-pulse font-serif">
              筊杯掷出 · 落地成局...
            </p>

            {/* Moon Blocks Container with Keyframe Bouncing Animation */}
            <div className="relative w-full h-48 flex items-center justify-center space-x-6">
              {/* Ground Dust Effect */}
              <div className="absolute bottom-2 w-48 h-4 bg-amber-500/20 blur-md rounded-full animate-ping" />

              {/* Left Moon Block */}
              <div
                className={`transition-all duration-300 ${
                  throwingPhase === 1
                    ? 'animate-parabola-left'
                    : throwingPhase === 2
                    ? 'animate-bounce-slow'
                    : 'scale-100'
                }`}
              >
                <MoonBlock
                  face={blockResult?.left || 'flat'}
                  skin={activeSkin}
                  side="left"
                  size={110}
                />
              </div>

              {/* Right Moon Block */}
              <div
                className={`transition-all duration-300 ${
                  throwingPhase === 1
                    ? 'animate-parabola-right'
                    : throwingPhase === 2
                    ? 'animate-bounce-slow'
                    : 'scale-100'
                }`}
              >
                <MoonBlock
                  face={blockResult?.right || 'convex'}
                  skin={activeSkin}
                  side="right"
                  size={110}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 & 4: REVEAL & INTERPRETATION RESULT CARD */}
        {step === 'reveal' && blockResult && (
          <div className="w-full flex flex-col items-center space-y-6 my-auto animate-slide-up">
            {/* Display Revealed Moon Blocks Pair */}
            <div className="flex items-center justify-center space-x-6 py-2">
              <MoonBlock
                face={blockResult.left}
                skin={activeSkin}
                isRevealed={true}
                side="left"
                size={115}
              />
              <MoonBlock
                face={blockResult.right}
                skin={activeSkin}
                isRevealed={true}
                side="right"
                size={115}
              />
            </div>

            {/* Result Card Modal Card */}
            <div className="w-full bg-gradient-to-b from-amber-950 to-slate-900 border-2 border-amber-500/80 rounded-2xl p-5 shadow-2xl space-y-4 text-center">
              {/* Question Text (if text path) */}
              {inputMode === 'text' && questionText && (
                <div className="pb-3 border-b border-amber-900/60">
                  <p className="text-[10px] text-amber-400/80 mb-1">【 所求之事 】</p>
                  <p className="text-sm font-bold text-amber-100">“{questionText}”</p>
                </div>
              )}

              {/* Result Badge */}
              <div className="space-y-1">
                <span className="inline-block px-4 py-1 rounded-full bg-red-900/80 border border-amber-400 text-amber-200 font-serif font-bold text-lg shadow-md">
                  {blockResult.type}
                </span>
                <p className="text-[10px] text-amber-300/70">
                  杯面：{blockResult.left === 'flat' ? '平' : '凸'} + {blockResult.right === 'flat' ? '平' : '凸'}
                </p>
              </div>

              {/* Mazu Interpretation Response in Calligraphy Brush Style */}
              <div className="py-3 px-4 bg-amber-950/60 rounded-xl border border-amber-800/60">
                <p className="font-serif text-base font-bold text-amber-200 leading-relaxed tracking-wider">
                  {getInterpretationText(blockResult.type)}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleReset}
                  className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 font-bold text-xs flex items-center justify-center space-x-1 border border-amber-900/60 transition-all active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>完成</span>
                </button>

                <button
                  onClick={() =>
                    onOpenShare({
                      question: inputMode === 'text' ? questionText : '',
                      isSilent: inputMode === 'silent',
                      resultType: blockResult.type,
                      interpretation: getInterpretationText(blockResult.type),
                      lunarTime: getTraditionalLunarTime(),
                    })
                  }
                  className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 text-amber-950 font-bold text-xs flex items-center justify-center space-x-1 shadow-lg transition-all active:scale-95"
                >
                  <Share2 className="w-4 h-4" />
                  <span>分享长图</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Skin Entry Button (Universal Exclusive) */}
      <div className="relative z-10 w-full max-w-sm pt-4 border-t border-amber-900/40">
        <button
          onClick={onNavigateToSkins}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-950/80 hover:bg-amber-900/90 border border-amber-700/60 text-amber-200 text-xs font-semibold flex items-center justify-center space-x-2 transition-all active:scale-95 shadow-md"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>🎨 筊杯皮肤收藏（当前：{activeSkin.name}）</span>
        </button>
      </div>
    </div>
  );
};
