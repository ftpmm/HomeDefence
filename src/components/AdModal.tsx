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
    <div className="absolute inset-0 z-50 bg-[#24150c]/70 backdrop-blur-[2px] flex items-center justify-center px-4 pt-[70px] pb-4">
      <div className="w-full max-w-xs max-h-full overflow-y-auto rounded-2xl bg-[#fff8ea]/95 backdrop-blur-md border-2 border-[#5c3618] p-4 text-[#2b180c] shadow-[0_6px_0_rgba(74,43,19,0.55),0_20px_50px_rgba(0,0,0,0.55)] space-y-3">
        <div className="flex items-center justify-between pb-2 border-b-2 border-[#dfc39b]">
          <span className="text-xs font-black text-[#4a2b13]">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:brightness-105 border-2 border-[#4a2b13] text-white flex items-center justify-center shadow-[0_2px_0_#4a2b13] active:translate-y-0.5 transition cursor-pointer"
            aria-label="关闭广告"
          >
            <X className="w-3.5 h-3.5 stroke-[2.6]" />
          </button>
        </div>

        <div className="relative h-40 rounded-xl bg-[#3d2312] border-2 border-[#8b5a2b] flex flex-col items-center justify-center gap-2 overflow-hidden text-white">
          {!finished ? (
            <>
              <PlayCircle className="w-12 h-12 text-amber-300 animate-pulse" />
              <span className="text-sm font-extrabold text-amber-100">激励视频播放中...</span>
              <span className="font-num text-xs font-bold text-amber-300 tabular-nums">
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
          className={`w-full py-2.5 rounded-xl border-2 text-sm font-black transition ${
            finished
              ? 'bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] hover:brightness-105 text-[#2b180c] border-[#3d2312] shadow-[0_3px_0_#3d2312] active:translate-y-0.5 cursor-pointer'
              : 'bg-[#e6d5bc] border-[#b99c74] text-[#7c5e3c] cursor-not-allowed'
          }`}
        >
          {finished ? `立即领取（${rewardText}）` : `请等待 ${secondsLeft}s`}
        </button>
      </div>
    </div>
  );
};
