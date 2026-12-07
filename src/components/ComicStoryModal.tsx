import React, { useEffect, useState } from 'react';
import {
  COMIC_STORIES,
  ComicBubbleConfig,
  ComicStoryConfig,
} from '../data/gameData';
import { soundFX } from '../utils/sound';
import {
  getCachedComicCtaButtonUrl,
  loadComicCtaButtonUrl,
} from '../utils/spriteLoader';

interface ComicStoryModalProps {
  storyId: 'intro' | 'rescue';
  initialPage?: number;
  onPageChange?: (pageIdx: number) => void;
  onComplete: () => void;
}

const ComicSpeechBubble: React.FC<{
  bubble: ComicBubbleConfig;
  isCurrent: boolean;
}> = ({ bubble, isCurrent }) => {
  const roleBadgeStyle =
    bubble.role === 'hero'
      ? 'bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#241105]'
      : bubble.role === 'boss'
        ? 'bg-gradient-to-b from-[#fb7185] to-[#e11d48] text-white'
        : 'bg-gradient-to-b from-[#86efac] to-[#22c55e] text-[#052e16]';

  // 贴顶气泡（每个漫画页第一格，topPct≈2.2）需避开异形屏顶部（刘海/挖孔/状态栏）。
  // speaker 标签会向上溢出约 16px，因此把 top 下限抬到「安全区 + 34px」，
  // 保证标签与正文都不被遮挡；中部/底部气泡（topPct 较大）保持原样。
  const topWithSafeArea =
    typeof bubble.topPct === 'number' && bubble.topPct <= 3
      ? `max(${bubble.topPct}%, calc(env(safe-area-inset-top, 0px) + 34px))`
      : typeof bubble.topPct === 'number'
        ? `${bubble.topPct}%`
        : undefined;

  const posStyle: React.CSSProperties = {
    maxWidth: `${bubble.maxWidthPct}%`,
    ...(topWithSafeArea ? { top: topWithSafeArea } : {}),
    ...(typeof bubble.bottomPct === 'number' ? { bottom: `${bubble.bottomPct}%` } : {}),
    ...(typeof bubble.leftPct === 'number' ? { left: `${bubble.leftPct}%` } : {}),
    ...(typeof bubble.rightPct === 'number' ? { right: `${bubble.rightPct}%` } : {}),
  };

  return (
    <div
      style={posStyle}
      className={`absolute z-30 pointer-events-none animate-comic-bubble ${
        isCurrent ? 'drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]' : 'opacity-95'
      }`}
    >
      <div className="relative rounded-[14px] bg-[#fffdf2] border-[2.5px] border-[#241105] shadow-[3px_3px_0_#241105] px-2.5 pt-2.5 pb-1.5">
        {/* Speaker Name Comic Tag */}
        <div
          className={`inline-block -mt-4 mb-0.5 px-2 py-0.5 rounded-md border-[2px] border-[#241105] shadow-[1.5px_1.5px_0_#241105] text-[9.5px] font-extrabold leading-none tracking-wide ${roleBadgeStyle}`}
        >
          {bubble.speaker}
        </div>

        {/* Comic Dialogue Text */}
        <p className="text-[10.5px] sm:text-[11px] font-extrabold leading-[1.32] text-[#241105]">
          {bubble.text}
        </p>

        {/* Comic Tail */}
        {bubble.tailDir === 'down' && (
          <svg
            width="16"
            height="12"
            viewBox="0 0 16 12"
            className="absolute -bottom-[11px] left-5 overflow-visible"
          >
            <path
              d="M2,0 L6,10 L13,0 Z"
              fill="#fffdf2"
              stroke="#241105"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="2" y="-2" width="11" height="4" fill="#fffdf2" />
          </svg>
        )}
        {bubble.tailDir === 'up' && (
          <svg
            width="16"
            height="12"
            viewBox="0 0 16 12"
            className="absolute -top-[11px] right-6 overflow-visible"
          >
            <path
              d="M3,12 L9,2 L14,12 Z"
              fill="#fffdf2"
              stroke="#241105"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="3" y="9.5" width="11" height="4" fill="#fffdf2" />
          </svg>
        )}
        {bubble.tailDir === 'right' && (
          <svg
            width="12"
            height="16"
            viewBox="0 0 12 16"
            className="absolute -right-[11px] top-1/2 -translate-y-1/2 overflow-visible"
          >
            <path
              d="M0,2 L10,8 L0,14 Z"
              fill="#fffdf2"
              stroke="#241105"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="-2" y="2" width="4" height="12" fill="#fffdf2" />
          </svg>
        )}
        {bubble.tailDir === 'left' && (
          <svg
            width="12"
            height="16"
            viewBox="0 0 12 16"
            className="absolute -left-[11px] top-1/2 -translate-y-1/2 overflow-visible"
          >
            <path
              d="M12,2 L2,8 L12,14 Z"
              fill="#fffdf2"
              stroke="#241105"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="9.5" y="2" width="4" height="12" fill="#fffdf2" />
          </svg>
        )}
      </div>
    </div>
  );
};

export const ComicStoryModal: React.FC<ComicStoryModalProps> = ({
  storyId,
  initialPage = 0,
  onPageChange,
  onComplete,
}) => {
  const story: ComicStoryConfig = COMIC_STORIES[storyId];
  const clampPage = (idx: number | undefined) =>
    Math.max(0, Math.min(story.pages.length - 1, Math.floor(idx || 0)));

  const [pageIdx, setPageIdx] = useState(() => clampPage(initialPage));
  const [revealedPanels, setRevealedPanels] = useState(1);
  const [revealedBubbles, setRevealedBubbles] = useState(0);
  const [loadedPages, setLoadedPages] = useState<Record<string, boolean>>({});
  const [failedPages, setFailedPages] = useState<Record<string, boolean>>({});
  const [ctaBtnUrl, setCtaBtnUrl] = useState<string | null>(() =>
    getCachedComicCtaButtonUrl()
  );
  const prevStoryIdRef = React.useRef(storyId);

  const currentPage = story.pages[pageIdx] || story.pages[0];
  const totalPanels = currentPage.panels.length;
  const isLastPage = pageIdx >= story.pages.length - 1;
  const isPageComplete =
    revealedPanels >= totalPanels && revealedBubbles >= totalPanels;
  const isImageLoaded = Boolean(loadedPages[currentPage.id]);
  const isImageFailed = Boolean(failedPages[currentPage.id]);

  // Reset state only when storyId actually switches
  useEffect(() => {
    if (prevStoryIdRef.current !== storyId) {
      prevStoryIdRef.current = storyId;
      setPageIdx(clampPage(initialPage));
      setRevealedPanels(1);
      setRevealedBubbles(0);
    }
  }, [storyId, initialPage]);

  // Ensure transparent irregular comic CTA button artwork is loaded
  useEffect(() => {
    if (ctaBtnUrl) return;
    let active = true;
    void loadComicCtaButtonUrl().then((url) => {
      if (active && url) {
        setCtaBtnUrl(url);
      }
    });
    return () => {
      active = false;
    };
  }, [ctaBtnUrl]);

  // Auto-pop speech bubble 1.4s after a panel enters if user hasn't clicked yet
  useEffect(() => {
    if (revealedBubbles >= revealedPanels) return;
    const timer = window.setTimeout(() => {
      soundFX.playPop();
      setRevealedBubbles(revealedPanels);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [revealedPanels, revealedBubbles, pageIdx]);

  const handleStageTap = () => {
    // Step 1: If current panel's speech bubble isn't out yet, reveal it right away
    if (revealedBubbles < revealedPanels) {
      soundFX.playPop();
      setRevealedBubbles(revealedPanels);
      return;
    }

    // Step 2: Reveal next panel on this page
    if (revealedPanels < totalPanels) {
      soundFX.playClick();
      setRevealedPanels((prev) => Math.min(totalPanels, prev + 1));
    }
  };

  const handleActionButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isPageComplete) {
      handleStageTap();
      return;
    }
    if (!isLastPage) {
      soundFX.playClick();
      const nextPage = pageIdx + 1;
      setPageIdx(nextPage);
      setRevealedPanels(1);
      setRevealedBubbles(0);
      onPageChange?.(nextPage);
      return;
    }
    soundFX.playChestUnlock();
    onComplete();
  };

  return (
    <div
      onClick={handleStageTap}
      className="relative w-full h-full bg-[#160b04] select-none overflow-hidden cursor-pointer"
    >
      {/* Loading placeholder only while comic page decodes */}
      {!isImageLoaded && !isImageFailed && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#160b04]">
          <div className="w-9 h-9 rounded-full border-[3px] border-amber-400/25 border-t-amber-300 animate-spin" />
        </div>
      )}

      {/* Hidden preloader img for reliable onLoad / onError tracking */}
      <img
        key={currentPage.id}
        src={currentPage.pageImage}
        alt={currentPage.title}
        referrerPolicy="no-referrer"
        onLoad={() =>
          setLoadedPages((prev) => ({ ...prev, [currentPage.id]: true }))
        }
        onError={() =>
          setFailedPages((prev) => ({ ...prev, [currentPage.id]: true }))
        }
        className="sr-only"
      />

      {/* Full-bleed edge-to-edge 3-panel comic layers */}
      {!isImageFailed &&
        currentPage.panels.map((panel, idx) => {
          const isVisible = idx < revealedPanels;
          const isBubbleVisible = idx < revealedBubbles;
          const isCurrent = idx === revealedPanels - 1;

          if (!isVisible) return null;

          return (
            <React.Fragment key={panel.id}>
              {/* Slanted comic panel artwork slice */}
              <div
                style={{ clipPath: panel.clipPath }}
                className="absolute inset-0 animate-comic-panel pointer-events-none"
              >
                <img
                  src={currentPage.pageImage}
                  alt={`${currentPage.title} 第${idx + 1}格`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center select-none"
                />
              </div>

              {/* Comic Speech Bubble for this panel */}
              {isBubbleVisible && (
                <ComicSpeechBubble
                  bubble={panel.bubble}
                  isCurrent={isCurrent}
                />
              )}
            </React.Fragment>
          );
        })}

      {/* Irregular Model-Generated Comic-Style Action Button (appears only after 3 panels complete) */}
      {isPageComplete && (
        <div className="absolute inset-x-0 bottom-5 z-40 flex justify-center px-6 pointer-events-none">
          <button
            type="button"
            onClick={handleActionButton}
            className="pointer-events-auto relative w-[278px] max-w-[84%] bg-transparent border-0 p-0 focus:outline-none active:scale-95 transition-transform animate-comic-cta group"
          >
            {ctaBtnUrl ? (
              <img
                src={ctaBtnUrl}
                alt={isLastPage ? story.ctaLabel : currentPage.nextLabel}
                referrerPolicy="no-referrer"
                className="w-full h-auto block select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] group-hover:brightness-105"
              />
            ) : (
              <div className="w-full h-16 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 border-[3px] border-[#241105] shadow-[0_6px_0_#241105]" />
            )}

            {/* Centered Comic Typography Matching the Slanted Plaque */}
            <span className="absolute inset-0 flex items-center justify-center -rotate-[3deg] pt-0.5 px-8 pointer-events-none">
              <span className="font-display text-[17px] sm:text-[18px] font-extrabold tracking-wide text-[#fffef5] text-stroke-dark drop-shadow-[0_2px_0_#241105] whitespace-nowrap">
                {isLastPage ? story.ctaLabel : currentPage.nextLabel}
              </span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
