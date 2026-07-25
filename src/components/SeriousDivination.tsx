import React, { useState, useEffect } from 'react';
import { MultiRoundResult, DivinationType, BlockResult } from '../types';
import { SKINS_DATA } from '../data/skins';
import { MoonBlock } from './MoonBlock';
import { IncenseBurner } from './IncenseBurner';
import { soundFx } from '../utils/audio';
import { getTraditionalLunarTime } from '../utils/lunar';
import {
  getSeriousDailyState,
  incrementSeriousDailyCount,
  lockSeriousModeUntilMidnight,
  addSeriousRecord,
} from '../utils/storage';
import {
  ShieldAlert,
  Flame,
  Check,
  Share2,
  ListOrdered,
  Lock,
  RotateCcw,
  Sparkles,
  HeartHandshake,
  MessageSquare,
} from 'lucide-react';

interface SeriousDivinationProps {
  onOpenShare: (params: {
    question: string;
    isSilent: boolean;
    resultType: string;
    interpretation: string;
    lunarTime: string;
  }) => void;
  onNavigateToRecords: () => void;
  onReturnHome: () => void;
}

type SeriousStep =
  | 'precheck'
  | 'quiet-prep'
  | 'incense'
  | 'permission'
  | 'rejected-screen'
  | 'petition'
  | 'multi-throwing'
  | 'round-prompt'
  | 'reveal-final';

export const SeriousDivination: React.FC<SeriousDivinationProps> = ({
  onOpenShare,
  onNavigateToRecords,
  onReturnHome,
}) => {
  // Always default raw wood skin for serious mode
  const defaultSkin = SKINS_DATA.find(s => s.id === 'default_wood') || SKINS_DATA[0];

  const [dailyState, setDailyState] = useState(getSeriousDailyState());
  const [step, setStep] = useState<SeriousStep>('precheck');

  // Quiet prep text animation sequence (~5s)
  const [prepTextIndex, setPrepTextIndex] = useState(0);
  const prepTexts = ['请保持静心', '远离嘈杂环境', '放下琐事，保持虔诚'];

  // Permission step state
  const [permissionAttempts, setPermissionAttempts] = useState<DivinationType[]>([]);
  const [permissionCurrentResult, setPermissionCurrentResult] = useState<BlockResult | null>(null);
  const [permissionThrowing, setPermissionThrowing] = useState(false);
  const [rejectionCountdown, setRejectionCountdown] = useState(5);

  // Petition state
  const [inputMode, setInputMode] = useState<'silent' | 'text'>('silent');
  const [questionText, setQuestionText] = useState('');
  const [petitionCountdown, setPetitionCountdown] = useState(3);

  // Multi-round state
  const [roundsHistory, setRoundsHistory] = useState<DivinationType[]>([]);
  const [currentRoundResult, setCurrentRoundResult] = useState<BlockResult | null>(null);
  const [isThrowingRound, setIsThrowingRound] = useState(false);
  const [finalResultCombination, setFinalResultCombination] = useState<MultiRoundResult | null>(null);

  // Sync daily state on load
  useEffect(() => {
    setDailyState(getSeriousDailyState());
  }, []);

  // Step 1 prep text timer
  useEffect(() => {
    if (step === 'quiet-prep') {
      setPrepTextIndex(0);
      const interval = setInterval(() => {
        setPrepTextIndex(prev => {
          if (prev >= prepTexts.length - 1) {
            clearInterval(interval);
            return prev;
          }
          return prev + 1;
        });
      }, 1600);
      return () => clearInterval(interval);
    }
  }, [step]);

  // Rejection screen countdown (5s)
  useEffect(() => {
    if (step === 'rejected-screen') {
      setRejectionCountdown(5);
      const timer = setInterval(() => {
        setRejectionCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            onReturnHome();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [step, onReturnHome]);

  // Petition silent countdown
  useEffect(() => {
    if (step === 'petition' && inputMode === 'silent') {
      setPetitionCountdown(3);
      const timer = setInterval(() => {
        setPetitionCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [step, inputMode]);

  // Start Serious Flow
  const handleStartPrep = () => {
    if (dailyState.count >= 3 || dailyState.isLocked) return;
    setStep('quiet-prep');
  };

  // Throwing phase animation state (Phase 1: parabola arc, Phase 2: bounce, Phase 3: land)
  const [throwingPhase, setThrowingPhase] = useState<1 | 2 | 3>(1);

  // Step 3: Permission Throwing Handler
  const handlePermissionThrow = () => {
    if (permissionThrowing) return;

    setPermissionThrowing(true);
    setThrowingPhase(1);
    soundFx.playBlockThrowSound();

    setTimeout(() => setThrowingPhase(2), 900);
    setTimeout(() => setThrowingPhase(3), 1800);

    // Deduct daily count on first permission attempt
    if (permissionAttempts.length === 0) {
      const updated = incrementSeriousDailyCount();
      setDailyState(updated);
    }

    // Randomize result
    const rand = Math.random();
    let type: DivinationType;
    let left: 'flat' | 'convex';
    let right: 'flat' | 'convex';

    if (rand < 0.5) {
      type = '圣杯';
      left = 'flat';
      right = 'convex';
    } else if (rand < 0.75) {
      type = '笑杯';
      left = 'flat';
      right = 'flat';
    } else {
      type = '阴杯';
      left = 'convex';
      right = 'convex';
    }

    setTimeout(() => {
      setPermissionThrowing(false);
      setPermissionCurrentResult({ left, right, type });

      const newAttempts = [...permissionAttempts, type];
      setPermissionAttempts(newAttempts);

      if (type === '圣杯') {
        soundFx.playBellSound();
      } else if (newAttempts.length >= 3 && !newAttempts.includes('圣杯')) {
        // All 3 attempts failed to get Shengbei -> Trigger Rejection Lock
        lockSeriousModeUntilMidnight();
        setStep('rejected-screen');
      }
    }, 2500);
  };

  // Step 5: Multi-round throwing logic
  const handleExecuteRoundThrowWithHistory = (prevHistory: DivinationType[]) => {
    if (isThrowingRound) return;

    setIsThrowingRound(true);
    setCurrentRoundResult(null);
    setThrowingPhase(1);
    soundFx.playBlockThrowSound();

    setTimeout(() => setThrowingPhase(2), 900);
    setTimeout(() => setThrowingPhase(3), 1800);

    const rand = Math.random();
    let type: DivinationType;
    let left: 'flat' | 'convex';
    let right: 'flat' | 'convex';

    if (rand < 0.5) {
      type = '圣杯';
      left = 'flat';
      right = 'convex';
    } else if (rand < 0.75) {
      type = '笑杯';
      left = 'flat';
      right = 'flat';
    } else {
      type = '阴杯';
      left = 'convex';
      right = 'convex';
    }

    setTimeout(() => {
      setIsThrowingRound(false);
      const res: BlockResult = { left, right, type };
      setCurrentRoundResult(res);

      const updatedHistory = [...prevHistory, type];
      setRoundsHistory(updatedHistory);

      if (type === '圣杯') {
        soundFx.playBellSound();
        if (updatedHistory.length < 3) {
          // Ask if user wants to continue to next round
          setStep('round-prompt');
        } else {
          // Max 3 rounds reached
          finalizeMultiRound(updatedHistory);
        }
      } else {
        // Non-shengbei ends multi-round sequence
        finalizeMultiRound(updatedHistory);
      }
    }, 2500);
  };

  const handleExecuteRoundThrow = () => {
    handleExecuteRoundThrowWithHistory(roundsHistory);
  };

  // Re-try Serious Divination directly without leaving serious mode
  const handleTryAgainInSerious = () => {
    const latestDaily = getSeriousDailyState();
    if (latestDaily.count >= 3 || latestDaily.isLocked) {
      setStep('precheck');
      setDailyState(latestDaily);
      return;
    }
    setRoundsHistory([]);
    setCurrentRoundResult(null);
    setFinalResultCombination(null);
    setStep('multi-throwing');
    setTimeout(() => {
      handleExecuteRoundThrowWithHistory([]);
    }, 100);
  };

  // Complete Serious Divination and remain on Serious Divination home
  const handleFinishSerious = () => {
    setRoundsHistory([]);
    setCurrentRoundResult(null);
    setFinalResultCombination(null);
    setPermissionAttempts([]);
    setPermissionCurrentResult(null);
    setQuestionText('');
    setStep('precheck');
    setDailyState(getSeriousDailyState());
  };

  // Combine rounds history into result string
  const finalizeMultiRound = (history: DivinationType[]) => {
    const comboStr = history.join('-') as MultiRoundResult;
    setFinalResultCombination(comboStr);

    // Save Serious Record to localStorage (24h retention)
    addSeriousRecord({
      question: inputMode === 'text' ? questionText : '',
      isSilent: inputMode === 'silent',
      rounds: history,
      finalResult: comboStr,
      interpretation: getSeriousInterpretation(comboStr),
    });

    setStep('reveal-final');
  };

  // Interpretation lookup for 9 multi-round combinations
  const getSeriousInterpretation = (combo: MultiRoundResult): string => {
    switch (combo) {
      case '圣杯':
        return '结果为圣杯，妈祖认为此事可行。';
      case '笑杯':
      case '圣杯-笑杯':
      case '圣杯-圣杯-笑杯':
        return '结果为笑杯，妈祖认为此事需多加思量。';
      case '阴杯':
        return '结果为阴杯，妈祖不认同你目前所求之事。';
      case '圣杯-阴杯':
      case '圣杯-圣杯-阴杯':
        return '结果为阴杯，妈祖认为此事需多加思量。';
      case '圣杯-圣杯':
        return '结果为圣杯，妈祖认为此事会较为顺利。';
      case '圣杯-圣杯-圣杯':
        return '结果为圣杯，妈祖认为此事值得一试。';
      default:
        return '妈祖慈悲指引。';
    }
  };

  return (
    <div className="relative min-h-[75vh] flex flex-col items-center justify-between p-4 overflow-hidden text-amber-100">
      {/* Dark Temple Atmosphere Glow */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-red-950/40 via-amber-950/20 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-sm flex-1 flex flex-col items-center justify-center space-y-6">
        {/* PRECHECK / ENTRY VIEW */}
        {step === 'precheck' && (
          <div className="w-full text-center space-y-8 my-auto animate-fade-in">
            <div className="space-y-3">
              <div className="inline-flex p-3 rounded-full bg-red-950/80 border border-red-700/60 text-amber-300 shadow-2xl">
                <Flame className="w-8 h-8 text-amber-400" />
              </div>
              <h2 className="font-serif text-2xl font-bold tracking-widest text-amber-200">
                虔心燃香 · 妈祖问允
              </h2>
              <p className="text-xs text-amber-300/80 max-w-xs mx-auto leading-relaxed">
                严肃版严格遵循闽台问杯规制，需燃香祈祷并先求妈祖允许
              </p>
            </div>

            {/* Daily Usage Badge */}
            <div className="p-3 bg-amber-950/70 rounded-xl border border-amber-800/60 text-xs text-amber-300 flex items-center justify-between">
              <span>今日问杯次数：</span>
              <span className="font-bold text-amber-100 font-mono text-sm">
                {dailyState.count} / 3 次
              </span>
            </div>

            {/* Entry Button Logic */}
            {dailyState.isLocked ? (
              <button
                disabled
                className="w-full py-4 px-6 rounded-2xl bg-slate-900 border border-red-900/60 text-red-400 font-bold text-sm shadow-inner flex items-center justify-center space-x-2 cursor-not-allowed opacity-90"
              >
                <Lock className="w-4 h-4" />
                <span>妈祖今日不便，请明日再来</span>
              </button>
            ) : dailyState.count >= 3 ? (
              <button
                disabled
                className="w-full py-4 px-6 rounded-2xl bg-slate-900 border border-amber-900/60 text-amber-600 font-bold text-sm shadow-inner flex items-center justify-center space-x-2 cursor-not-allowed opacity-90"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>今日已完成（上限3次）</span>
              </button>
            ) : (
              <button
                onClick={handleStartPrep}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-red-800 via-amber-700 to-red-800 hover:from-red-700 hover:to-amber-600 text-amber-50 font-bold text-lg shadow-2xl transition-all duration-300 active:scale-95 flex items-center justify-center space-x-2"
              >
                <span>开始严肃问杯</span>
              </button>
            )}
          </div>
        )}

        {/* STEP 1: QUIET PREPARATION (~5s Text Animation) */}
        {step === 'quiet-prep' && (
          <div className="w-full text-center space-y-8 my-auto animate-fade-in">
            <div className="h-28 flex flex-col items-center justify-center space-y-2">
              {prepTexts.map((txt, idx) => (
                <p
                  key={idx}
                  className={`font-serif text-xl font-bold tracking-widest transition-all duration-700 ${
                    idx <= prepTextIndex
                      ? 'opacity-100 translate-y-0 text-amber-200'
                      : 'opacity-0 translate-y-4 text-transparent'
                  }`}
                >
                  「 {txt} 」
                </p>
              ))}
            </div>

            {prepTextIndex >= prepTexts.length - 1 && (
              <button
                onClick={() => setStep('incense')}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-bold text-base shadow-xl transition-all active:scale-95 animate-bounce"
              >
                开始燃香
              </button>
            )}
          </div>
        )}

        {/* STEP 2: INCENSE BURNING & BOWING */}
        {step === 'incense' && (
          <div className="w-full flex flex-col items-center space-y-6 my-auto animate-fade-in">
            <h3 className="font-serif text-xl font-bold text-amber-200 tracking-widest text-center">
              燃香三拜 · 祈告天后
            </h3>

            <IncenseBurner onLit={() => setStep('permission')} />
          </div>
        )}

        {/* STEP 3: DIVINATION PERMISSION (问允掷杯) */}
        {step === 'permission' && (
          <div className="w-full flex flex-col items-center space-y-6 my-auto animate-slide-up text-center">
            <div className="space-y-2">
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-red-950 border border-red-700 text-red-300 font-mono">
                问允阶段 · 尝试 {permissionAttempts.length} / 3 次
              </span>
              <p className="font-serif text-sm text-amber-200/90 leading-relaxed px-2">
                请先向妈祖请示，今日妈祖是否愿意回答你的问题，一共有三次机会
              </p>
            </div>

            {/* Display Moon Blocks for Permission */}
            <div className="relative w-full h-44 flex items-center justify-center space-x-6 py-2">
              {permissionThrowing && (
                <div className="absolute bottom-2 w-48 h-4 bg-amber-500/20 blur-md rounded-full animate-ping" />
              )}
              <div
                className={`transition-all duration-300 ${
                  permissionThrowing
                    ? throwingPhase === 1
                      ? 'animate-parabola-left'
                      : throwingPhase === 2
                      ? 'animate-bounce-slow'
                      : 'scale-100'
                    : 'scale-100'
                }`}
              >
                <MoonBlock
                  face={permissionCurrentResult?.left || 'flat'}
                  skin={defaultSkin}
                  isRevealed={!permissionThrowing && !!permissionCurrentResult}
                  side="left"
                  size={110}
                />
              </div>
              <div
                className={`transition-all duration-300 ${
                  permissionThrowing
                    ? throwingPhase === 1
                      ? 'animate-parabola-right'
                      : throwingPhase === 2
                      ? 'animate-bounce-slow'
                      : 'scale-100'
                    : 'scale-100'
                }`}
              >
                <MoonBlock
                  face={permissionCurrentResult?.right || 'convex'}
                  skin={defaultSkin}
                  isRevealed={!permissionThrowing && !!permissionCurrentResult}
                  side="right"
                  size={110}
                />
              </div>
            </div>

            {/* Permission Result / Next Action */}
            {permissionCurrentResult ? (
              <div className="space-y-4 w-full">
                <div className="p-3 rounded-xl bg-amber-950/80 border border-amber-800 text-center">
                  <p className="font-bold text-base text-amber-200">
                    {permissionCurrentResult.type === '圣杯' ? '🎉 妈祖已允！' : `显杯：${permissionCurrentResult.type}`}
                  </p>
                  <p className="text-xs text-amber-300/80 mt-1">
                    {permissionCurrentResult.type === '圣杯'
                      ? '妈祖已应允回答，即将撰写疏文。'
                      : '未得圣杯，可继续掷杯请求。'}
                  </p>
                </div>

                {permissionCurrentResult.type === '圣杯' ? (
                  <button
                    onClick={() => setStep('petition')}
                    className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 font-bold text-base shadow-xl active:scale-95"
                  >
                    撰写疏文所求之事
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setPermissionCurrentResult(null);
                      handlePermissionThrow();
                    }}
                    disabled={permissionThrowing}
                    className="w-full py-3.5 px-6 rounded-2xl bg-amber-800 hover:bg-amber-700 text-amber-50 font-bold text-base shadow-xl active:scale-95 flex items-center justify-center space-x-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>再来一次</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={handlePermissionThrow}
                disabled={permissionThrowing}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-red-800 to-amber-700 hover:from-red-700 text-amber-50 font-bold text-base shadow-xl active:scale-95"
              >
                {permissionThrowing ? '诚心掷杯中...' : '掷杯请示妈祖'}
              </button>
            )}
          </div>
        )}

        {/* STEP 3 REJECTION SCREEN (3 Non-Shengbei Lockout) */}
        {step === 'rejected-screen' && (
          <div className="w-full text-center space-y-6 my-auto animate-fade-in p-6 bg-red-950/90 border-2 border-red-700 rounded-3xl shadow-2xl">
            <div className="p-3 inline-block rounded-full bg-red-900 border border-red-500 text-red-200">
              <ShieldAlert className="w-10 h-10 animate-bounce" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-amber-200">
                妈祖今日不想回答你的问题
              </h3>
              <p className="text-xs text-red-300/80">心有杂念，缘分未至，请明日再来</p>
            </div>
            <div className="text-xs text-amber-400 font-mono">
              {rejectionCountdown} 秒后自动返回首页...
            </div>
          </div>
        )}

        {/* STEP 4: WRITING PETITION (疏文撰写) */}
        {step === 'petition' && (
          <div className="w-full text-center space-y-6 my-auto animate-slide-up">
            <div className="space-y-2">
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-900/80 border border-amber-600 text-amber-300 font-bold">
                妈祖已许可提问
              </span>
              <h3 className="font-serif text-xl font-bold text-amber-200 tracking-wider">
                所求之事为何？
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setInputMode('silent')}
                className={`p-4 rounded-xl border flex flex-col items-center justify-center space-y-2 text-xs font-bold transition-all ${
                  inputMode === 'silent'
                    ? 'bg-amber-900 border-amber-400 text-amber-100 shadow-lg'
                    : 'bg-amber-950/60 border-amber-800/60 text-amber-400/80'
                }`}
              >
                <HeartHandshake className="w-6 h-6" />
                <span>心中默念</span>
              </button>

              <button
                onClick={() => setInputMode('text')}
                className={`p-4 rounded-xl border flex flex-col items-center justify-center space-y-2 text-xs font-bold transition-all ${
                  inputMode === 'text'
                    ? 'bg-amber-900 border-amber-400 text-amber-100 shadow-lg'
                    : 'bg-amber-950/60 border-amber-800/60 text-amber-400/80'
                }`}
              >
                <MessageSquare className="w-6 h-6" />
                <span>文字输入</span>
              </button>
            </div>

            {inputMode === 'text' ? (
              <div className="space-y-3">
                <input
                  type="text"
                  maxLength={20}
                  value={questionText}
                  onChange={e => setQuestionText(e.target.value)}
                  placeholder="诚心书写疏文，限定 20 字以内"
                  className="w-full py-3.5 px-4 rounded-xl bg-amber-950/90 border-2 border-amber-600/80 text-amber-100 text-sm focus:outline-none focus:border-amber-400"
                />
                <button
                  onClick={() => setStep('multi-throwing')}
                  disabled={!questionText.trim()}
                  className="w-full py-3.5 rounded-2xl bg-amber-500 text-amber-950 font-bold text-base shadow-xl active:scale-95 disabled:opacity-50"
                >
                  输入完成，开始正式掷杯
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-amber-300/80">请在心中默念所求之事（3秒）</p>
                {petitionCountdown === 0 && (
                  <button
                    onClick={() => setStep('multi-throwing')}
                    className="w-full py-3.5 rounded-2xl bg-amber-500 text-amber-950 font-bold text-base shadow-xl active:scale-95 animate-bounce"
                  >
                    默念完成，开始正式掷杯
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 5: MULTI-ROUND THROWING */}
        {step === 'multi-throwing' && (
          <div className="w-full flex flex-col items-center space-y-5 my-auto animate-slide-up text-center">
            <div className="space-y-1">
              <span className="text-[10px] px-3 py-1 rounded-full bg-amber-950 border border-amber-600 text-amber-300 font-bold">
                第 {roundsHistory.length + 1} 轮掷杯（最多3轮）
              </span>
            </div>

            {/* Sequential Round Results Display */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 py-1">
              {roundsHistory.map((resStr, idx) => (
                <div key={idx} className="flex items-center space-x-1">
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-950 border border-amber-500 text-amber-200 text-xs font-bold font-serif shadow-md">
                    第 {idx + 1} 轮：{resStr}
                  </span>
                  <span className="text-amber-500 text-xs font-mono">➔</span>
                </div>
              ))}
              <span className="px-2.5 py-0.5 rounded-lg bg-red-950 border border-red-600 text-amber-300 text-xs font-bold font-serif animate-pulse">
                第 {roundsHistory.length + 1} 轮：{isThrowingRound ? '飞旋中...' : '准备掷杯'}
              </span>
            </div>

            {/* Moon Blocks Display */}
            <div className="relative w-full h-44 flex items-center justify-center space-x-6 py-2">
              {isThrowingRound && (
                <div className="absolute bottom-2 w-48 h-4 bg-amber-500/20 blur-md rounded-full animate-ping" />
              )}
              <div
                className={`transition-all duration-300 ${
                  isThrowingRound
                    ? throwingPhase === 1
                      ? 'animate-parabola-left'
                      : throwingPhase === 2
                      ? 'animate-bounce-slow'
                      : 'scale-100'
                    : 'scale-100'
                }`}
              >
                <MoonBlock
                  face={currentRoundResult?.left || 'flat'}
                  skin={defaultSkin}
                  isRevealed={!isThrowingRound && !!currentRoundResult}
                  side="left"
                  size={110}
                />
              </div>
              <div
                className={`transition-all duration-300 ${
                  isThrowingRound
                    ? throwingPhase === 1
                      ? 'animate-parabola-right'
                      : throwingPhase === 2
                      ? 'animate-bounce-slow'
                      : 'scale-100'
                    : 'scale-100'
                }`}
              >
                <MoonBlock
                  face={currentRoundResult?.right || 'convex'}
                  skin={defaultSkin}
                  isRevealed={!isThrowingRound && !!currentRoundResult}
                  side="right"
                  size={110}
                />
              </div>
            </div>

            <button
              onClick={handleExecuteRoundThrow}
              disabled={isThrowingRound}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-red-800 to-amber-700 text-amber-50 font-bold text-base shadow-xl active:scale-95"
            >
              {isThrowingRound ? '掷杯飞旋中...' : `掷第 ${roundsHistory.length + 1} 轮圣杯`}
            </button>
          </div>
        )}

        {/* PROMPT AFTER SHENGBEI IN ROUND 1 OR 2 */}
        {step === 'round-prompt' && currentRoundResult && (
          <div className="w-full text-center space-y-5 my-auto animate-slide-up p-5 bg-amber-950/90 border-2 border-amber-500 rounded-2xl shadow-2xl">
            <div className="space-y-2">
              <span className="text-xs font-bold text-amber-300">
                🎉 第 {roundsHistory.length} 轮掷得【 圣杯 】
              </span>
              <h3 className="font-serif text-lg font-bold text-amber-100">
                是否要继续追问妈祖？
              </h3>
              <p className="text-xs text-amber-300/80">
                已连获 {roundsHistory.length} 次圣杯，可选择继续掷杯或以此定局
              </p>
            </div>

            {/* Sequential Round Results Display */}
            <div className="flex flex-wrap items-center justify-center gap-2 py-1">
              {roundsHistory.map((resStr, idx) => (
                <div key={idx} className="flex items-center space-x-1.5">
                  <span className="px-3 py-1 rounded-lg bg-amber-900 border border-amber-400 text-amber-100 text-xs font-bold font-serif shadow-md">
                    第 {idx + 1} 轮：【 {resStr} 】
                  </span>
                  {idx < roundsHistory.length - 1 && <span className="text-amber-400 text-xs">➔</span>}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setStep('multi-throwing')}
                className="py-3 rounded-xl bg-amber-600 text-amber-950 font-bold text-sm shadow-md active:scale-95"
              >
                继续追问
              </button>
              <button
                onClick={() => finalizeMultiRound(roundsHistory)}
                className="py-3 rounded-xl bg-slate-800 border border-amber-800 text-amber-200 font-bold text-sm active:scale-95"
              >
                结束定局
              </button>
            </div>
          </div>
        )}

        {/* REVEAL FINAL REPORT CARD */}
        {step === 'reveal-final' && finalResultCombination && (
          <div className="w-full flex flex-col items-center space-y-5 my-auto animate-slide-up">
            <div className="w-full bg-gradient-to-b from-amber-950 to-slate-900 border-2 border-amber-500/80 rounded-2xl p-5 shadow-2xl space-y-4 text-center">
              {/* Question */}
              {inputMode === 'text' && questionText && (
                <div className="pb-2 border-b border-amber-900/60">
                  <p className="text-[10px] text-amber-400/80">【 所求疏文 】</p>
                  <p className="text-sm font-bold text-amber-100">“{questionText}”</p>
                </div>
              )}

              {/* Combination Badge */}
              <div className="space-y-1">
                <span className="inline-block px-4 py-1 rounded-full bg-red-900 border border-amber-400 text-amber-200 font-serif font-bold text-lg shadow-md">
                  {finalResultCombination}
                </span>
                <p className="text-[10px] text-amber-300/70">严肃版 · 完整结果</p>
              </div>

              {/* Sequential Round Results List */}
              <div className="w-full space-y-2 py-2.5 px-3 bg-amber-950/80 rounded-xl border border-amber-800/80 text-left">
                <p className="text-[11px] font-bold text-amber-400 text-center border-b border-amber-900/60 pb-1">
                  ━ 严肃问杯 · 逐轮顺序结果 ━
                </p>
                <div className="space-y-1 pt-0.5">
                  {roundsHistory.map((typeStr, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs px-2.5 py-1 bg-black/40 rounded-lg">
                      <span className="text-amber-300 font-mono font-bold">第 {idx + 1} 轮 掷杯：</span>
                      <span className="font-serif font-bold text-amber-100">
                        【 {typeStr} 】 ({typeStr === '圣杯' ? '一平一凸 · 允准' : typeStr === '笑杯' ? '两平面 · 笑答' : '两凸面 · 怒示'})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Calligraphy Interpretation */}
              <div className="py-3 px-4 bg-amber-950/70 rounded-xl border border-amber-800/60">
                <p className="font-serif text-base font-bold text-amber-200 leading-relaxed">
                  {getSeriousInterpretation(finalResultCombination)}
                </p>
              </div>

              {/* Retention Hint */}
              <p className="text-[10px] text-amber-400/70 italic">
                📌 该结果已保存至掷杯记录，保留 24 小时后自动清除
              </p>

              {/* Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  onClick={handleFinishSerious}
                  className="py-2.5 px-2 rounded-xl bg-slate-800 text-amber-200 font-bold text-xs flex items-center justify-center space-x-1 border border-amber-900/60 active:scale-95"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>完成</span>
                </button>

                <button
                  onClick={handleTryAgainInSerious}
                  className="py-2.5 px-2 rounded-xl bg-amber-800 hover:bg-amber-700 text-amber-100 font-bold text-xs flex items-center justify-center space-x-1 border border-amber-600 active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>再来一次</span>
                </button>

                <button
                  onClick={() =>
                    onOpenShare({
                      question: inputMode === 'text' ? questionText : '',
                      isSilent: inputMode === 'silent',
                      resultType: finalResultCombination,
                      interpretation: getSeriousInterpretation(finalResultCombination),
                      lunarTime: getTraditionalLunarTime(),
                    })
                  }
                  className="py-2.5 px-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-bold text-xs flex items-center justify-center space-x-1 shadow-lg active:scale-95"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>分享长图</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Records Shortcut Button (Serious Exclusive) */}
      <div className="relative z-10 w-full max-w-sm pt-4 border-t border-amber-900/40">
        <button
          onClick={onNavigateToRecords}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-950/80 hover:bg-amber-900/90 border border-amber-700/60 text-amber-200 text-xs font-semibold flex items-center justify-center space-x-2 transition-all active:scale-95 shadow-md"
        >
          <ListOrdered className="w-4 h-4 text-amber-400" />
          <span>📋 查看掷杯记录（24小时留存）</span>
        </button>
      </div>
    </div>
  );
};
