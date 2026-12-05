import React, { useEffect, useState } from 'react';
import { PlayCircle, Sparkles, X } from 'lucide-react';
import { soundFX } from '../utils/sound';

interface AdModalProps {
  title: string;
  rewardText: string;
  onClaim: () => void;
  onClose: () => void;
}

export const AdModal: React.FC<AdModalProps> = ({ title, rewardText, onClaim, onClose }) => {
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) {
      setFinished(true);
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleClaim = () => {
    soundFX.playChestUnlock();
    onClaim();
  };

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center px-4 pt-[70px] pb-4">
      <div className="w-full max-w-xs max-h-full overflow-y-auto rounded-2xl bg-slate-900 border-2 border-cyan-400 p-4 text-white shadow-2xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-cyan-300">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white"
            aria-label="关闭广告"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative h-40 rounded-xl bg-gradient-to-br from-slate-800 via-cyan-950 to-slate-900 border border-slate-700 flex flex-col items-center justify-center gap-2 overflow-hidden">
          {!finished ? (
            <>
              <PlayCircle className="w-12 h-12 text-cyan-300 animate-pulse" />
              <span className="text-sm font-extrabold text-white">激励视频播放中...</span>
              <span className="font-num text-xs font-bold text-amber-300">
                {secondsLeft} 秒后可领取奖励
              </span>
            </>
          ) : (
            <>
              <Sparkles className="w-12 h-12 text-amber-300" />
              <span className="text-sm font-extrabold text-amber-300">观看完成！</span>
              <span className="text-xs font-bold text-emerald-300">{rewardText}</span>
            </>
          )}
        </div>

        <button
          type="button"
          disabled={!finished}
          onClick={handleClaim}
          className="w-full py-2.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 text-slate-950 font-extrabold text-sm transition"
        >
          {finished ? `立即领取（${rewardText}）` : `请等待 ${secondsLeft}s`}
        </button>
      </div>
    </div>
  );
};
