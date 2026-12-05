import React, { useState } from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';
import { COMIC_STORIES, ComicStoryConfig } from '../data/gameData';
import { soundFX } from '../utils/sound';

interface ComicStoryModalProps {
  storyId: 'intro' | 'rescue';
  onComplete: () => void;
}

export const ComicStoryModal: React.FC<ComicStoryModalProps> = ({ storyId, onComplete }) => {
  const story: ComicStoryConfig = COMIC_STORIES[storyId];
  const [revealedCount, setRevealedCount] = useState(1);
  const [failedPanels, setFailedPanels] = useState<Record<string, boolean>>({});

  const allRevealed = revealedCount >= story.panels.length;

  const handleAdvance = () => {
    soundFX.playClick();
    if (!allRevealed) {
      setRevealedCount((c) => Math.min(story.panels.length, c + 1));
    } else {
      onComplete();
    }
  };

  return (
    <div className="relative w-full h-full bg-[#1d1108] text-amber-50 flex flex-col select-none overflow-hidden">
      {/* Warm parchment comic paper backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(251, 191, 36, 0.35), transparent 55%), radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.28), transparent 55%)',
        }}
      />

      {/* Top Comic Header */}
      <div className="relative z-10 px-4 pt-3.5 pb-2.5 bg-gradient-to-b from-[#331c0b] to-[#241307] border-b-[3px] border-[#3b1e0a] flex items-center justify-between shrink-0 shadow-md">
        <div>
          <div className="text-[10px] font-extrabold tracking-widest text-amber-300/90 uppercase">
            {story.subtitle}
          </div>
          <h2 className="font-display text-lg font-extrabold text-amber-100 leading-tight flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{story.title}</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onComplete();
          }}
          className="px-2.5 py-1 rounded-lg bg-[#4a2b14] hover:bg-[#5d371a] border border-amber-400/40 text-[11px] font-bold text-amber-200 transition"
        >
          跳过
        </button>
      </div>

      {/* 3-Panel Comic Strip Vertical Layout */}
      <div
        onClick={() => {
          if (!allRevealed) handleAdvance();
        }}
        className="relative z-10 flex-1 overflow-y-auto game-scroll px-3 py-3 space-y-2.5"
      >
        {story.panels.map((panel, idx) => {
          const visible = idx < revealedCount;
          const isCurrent = idx === revealedCount - 1;
          const imgFailed = Boolean(failedPanels[panel.id]);

          if (!visible) {
            return (
              <div
                key={panel.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdvance();
                }}
                className="w-full h-14 rounded-2xl border-[2.5px] border-dashed border-amber-500/35 bg-[#2a170a]/75 flex items-center justify-center gap-2 text-xs font-bold text-amber-300/80 cursor-pointer hover:border-amber-400/70 transition"
              >
                <span>第 {idx + 1} 格 · 点击展开下一幕</span>
                <ChevronRight className="w-4 h-4 animate-pulse" />
              </div>
            );
          }

          return (
            <div
              key={panel.id}
              className={`rounded-2xl bg-[#fdf6e3] border-[3px] border-[#3b1e0a] shadow-[0_6px_0_rgba(20,10,4,0.65)] overflow-hidden transition-all duration-300 ${
                isCurrent ? 'ring-2 ring-amber-300/80' : ''
              }`}
            >
              <div className="relative aspect-[4/3] w-full bg-[#241307] overflow-hidden">
                {!imgFailed ? (
                  <img
                    src={panel.image}
                    alt={panel.caption}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedPanels((prev) => ({ ...prev, [panel.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4 text-center text-xs font-bold text-amber-200 bg-[#2a170a]">
                    {panel.caption}
                  </div>
                )}

                {/* Top-Left Panel Badge */}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#3b1e0a]/90 border border-amber-300/70 text-[10px] font-extrabold text-amber-200 shadow">
                  第 {idx + 1} 格
                </div>

                {/* Speech Bubble */}
                {panel.bubble && (
                  <div
                    className={`absolute bottom-2 ${
                      idx % 2 === 0 ? 'left-2 right-10' : 'left-10 right-2'
                    } bg-white/95 text-[#2b1708] border-[2px] border-[#3b1e0a] rounded-xl px-2.5 py-1.5 shadow-md`}
                  >
                    {panel.speaker && (
                      <div className="text-[10px] font-extrabold text-amber-700 leading-none mb-0.5">
                        {panel.speaker}：
                      </div>
                    )}
                    <div className="text-[11.5px] font-extrabold leading-snug">
                      “{panel.bubble}”
                    </div>
                  </div>
                )}
              </div>

              {/* Narration Strip */}
              <div className="px-3 py-2 bg-[#f5e7c4] border-t-[2px] border-[#3b1e0a] text-[#3b1e0a] text-[11.5px] font-bold leading-relaxed">
                {panel.caption}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Action Button */}
      <div className="relative z-10 px-4 py-3 bg-gradient-to-t from-[#140a04] via-[#241307] to-[#2d1809] border-t-[2px] border-[#3b1e0a] shrink-0">
        <button
          type="button"
          onClick={handleAdvance}
          className={`w-full py-3 rounded-2xl border-[2.5px] border-[#3b1e0a] font-display text-base font-extrabold shadow-[0_4px_0_#3b1e0a] active:translate-y-0.5 transition flex items-center justify-center gap-2 ${
            allRevealed
              ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 text-[#2b1506]'
              : 'bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 text-[#052e16]'
          }`}
        >
          <span>
            {allRevealed ? story.ctaLabel : `继续看第 ${revealedCount + 1} 格 (${revealedCount}/${story.panels.length})`}
          </span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
