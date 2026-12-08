import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface ScrollStageMeta {
  index: '01' | '02' | '03';
  label: string;
  description: string;
  targetProgress: number;
}

export const SCROLL_STAGES: ScrollStageMeta[] = [
  {
    index: '01',
    label: 'Inicio',
    description: 'Estructura base y arquitectura inicial',
    targetProgress: 0,
  },
  {
    index: '02',
    label: 'Conexiones',
    description: 'Lógica de producto y flujos en producción',
    targetProgress: 0.42,
  },
  {
    index: '03',
    label: 'Sistema',
    description: 'Prototipo multidispositivo integrado',
    targetProgress: 0.99,
  },
];

interface ScrollStageCanvasProps {
  onStageChange?: (stage: 0 | 1 | 2) => void;
}

export const ScrollStageCanvas: React.FC<ScrollStageCanvasProps> = ({
  onStageChange,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const currentProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const manualOverrideRef = useRef(false);
  const lastManualScrollYRef = useRef(0);
  const prefersReducedMotionRef = useRef(false);

  const [activeStage, setActiveStage] = useState<0 | 1 | 2>(0);
  const [isReady, setIsReady] = useState(false);

  const updateStage = useCallback(
    (next: 0 | 1 | 2) => {
      setActiveStage((prev) => {
        if (prev === next) return prev;
        onStageChange?.(next);
        return next;
      });
    },
    [onStageChange],
  );

  const applyVideoTime = useCallback((progress: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const safeEnd = Math.max(0, video.duration - 0.04);
    const targetTime = Math.min(safeEnd, Math.max(0, progress * safeEnd));
    if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.015) {
      try {
        video.currentTime = targetTime;
      } catch {
        // Ignore transient seek errors while metadata buffers
      }
    }
  }, []);

  const goToStage = useCallback(
    (nextStage: 0 | 1 | 2) => {
      manualOverrideRef.current = true;
      lastManualScrollYRef.current = window.scrollY;
      updateStage(nextStage);
      const target = SCROLL_STAGES[nextStage].targetProgress;
      targetProgressRef.current = target;

      if (prefersReducedMotionRef.current) {
        currentProgressRef.current = target;
        applyVideoTime(target);
      }
    },
    [applyVideoTime, updateStage],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    prefersReducedMotionRef.current = prefersReducedMotion;

    let rafId = 0;

    const readScrollProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const syncFromScroll = () => {
      if (manualOverrideRef.current) {
        if (Math.abs(window.scrollY - lastManualScrollYRef.current) > 80) {
          manualOverrideRef.current = false;
        } else {
          return;
        }
      }
      const p = readScrollProgress();
      targetProgressRef.current = p;

      if (prefersReducedMotion) {
        currentProgressRef.current = p;
        applyVideoTime(p);
      }

      const nextStage: 0 | 1 | 2 = p < 0.2 ? 0 : p < 0.58 ? 1 : 2;
      updateStage(nextStage);
    };

    const onLoadedMetadata = () => {
      video.pause();
      setIsReady(true);
      const p = readScrollProgress();
      currentProgressRef.current = p;
      targetProgressRef.current = p;
      const safeEnd = Math.max(0, video.duration - 0.04);
      video.currentTime = Math.min(safeEnd, Math.max(0, p * safeEnd));
      updateStage(p < 0.2 ? 0 : p < 0.58 ? 1 : 2);
    };

    let unlocked = false;
    const unlockVideo = () => {
      if (unlocked || !video) return;
      unlocked = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            video.pause();
            applyVideoTime(currentProgressRef.current);
          })
          .catch(() => {
            // Autoplay policy handled silently
          });
      }
    };

    if (video.readyState >= 1) {
      onLoadedMetadata();
    } else {
      video.addEventListener('loadedmetadata', onLoadedMetadata);
      video.addEventListener('loadeddata', onLoadedMetadata);
    }

    if (!prefersReducedMotion) {
      const tick = () => {
        const target = targetProgressRef.current;
        const current = currentProgressRef.current;
        const diff = target - current;

        if (Math.abs(diff) > 0.0008) {
          const next = current + diff * 0.18;
          currentProgressRef.current =
            Math.abs(target - next) < 0.0008 ? target : next;
          applyVideoTime(currentProgressRef.current);
        }

        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('scroll', syncFromScroll, { passive: true });
    window.addEventListener('resize', syncFromScroll, { passive: true });
    window.addEventListener('touchstart', unlockVideo, { passive: true, once: true });

    const resizeObserver = new ResizeObserver(() => {
      syncFromScroll();
    });
    resizeObserver.observe(document.body);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('loadeddata', onLoadedMetadata);
      window.removeEventListener('scroll', syncFromScroll);
      window.removeEventListener('resize', syncFromScroll);
      window.removeEventListener('touchstart', unlockVideo);
      resizeObserver.disconnect();
    };
  }, [applyVideoTime, updateStage]);

  return (
    <>
      {/* Fixed scrollytelling video canvas blended seamlessly into #eaebe4 */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#eaebe4] flex items-center justify-center lg:justify-end lg:pr-6 xl:pr-12"
      >
        <video
          ref={videoRef}
          src="/videos/labs-bg.mp4"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          className={`w-full max-w-none sm:w-[92%] lg:w-[58vw] lg:max-w-[900px] xl:w-[56vw] xl:max-w-[960px] h-auto object-contain object-right select-none transition-opacity duration-300 ${
            isReady ? 'opacity-90 lg:opacity-100' : 'opacity-0'
          }`}
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 84% at 54% 50%, #000 72%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 84% 84% at 54% 50%, #000 72%, transparent 100%)',
          }}
        />

        {/* Quiet reading veil on the left editorial column */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[44%] lg:w-[46%] bg-gradient-to-r from-[#eaebe4]/95 via-[#eaebe4]/60 to-transparent"
        />
      </div>

      {/* Quiet desktop scrollytelling stage indicator (bottom right) */}
      <aside
        aria-label="Etapas del recorrido visual"
        className="hidden lg:flex fixed bottom-6 right-8 z-30 items-center gap-3 rounded-[12px] bg-[#fdfdf9]/95 border border-[rgba(27,28,25,0.1)] px-4 py-2 shadow-[0_8px_24px_rgba(27,28,25,0.06)]"
      >
        <span className="font-mono-meta text-[12px] text-[#a80000]">
          {SCROLL_STAGES[activeStage].index} / 03
        </span>
        <span className="w-[1px] h-4 bg-[rgba(27,28,25,0.12)]" aria-hidden="true" />
        <div className="flex items-center gap-1">
          {SCROLL_STAGES.map((stage, idx) => {
            const isCurrent = activeStage === idx;
            return (
              <button
                key={stage.index}
                type="button"
                onClick={() => goToStage(idx as 0 | 1 | 2)}
                aria-pressed={isCurrent}
                className={`btn-press h-7 px-2 rounded-[6px] text-[12px] font-medium border-0 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#1b1c19] text-[#fdfdf9]'
                    : 'bg-transparent text-[#54564f] hover:bg-[#e1e3da] hover:text-[#1b1c19]'
                }`}
              >
                {stage.label}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Mobile step-by-step control (12px radius dock, 40px buttons) */}
      <div
        role="region"
        aria-label="Control por etapas del recorrido"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 lg:hidden flex items-center gap-2 rounded-[12px] bg-[#fdfdf9]/95 border border-[rgba(27,28,25,0.12)] p-1 shadow-[0_8px_24px_rgba(27,28,25,0.1)]"
      >
        <button
          type="button"
          onClick={() => goToStage(Math.max(0, activeStage - 1) as 0 | 1 | 2)}
          disabled={activeStage === 0}
          aria-label="Etapa anterior"
          className="btn-press w-10 h-10 rounded-[8px] flex items-center justify-center bg-transparent hover:bg-[#e1e3da] text-[#1b1c19] disabled:opacity-30 disabled:cursor-not-allowed border-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center px-2 select-none" aria-live="polite">
          <span className="font-mono-meta text-[12px] text-[#1b1c19] leading-none">
            {SCROLL_STAGES[activeStage].index} / 03 · {SCROLL_STAGES[activeStage].label}
          </span>
          <div className="flex items-center gap-1 mt-1" aria-hidden="true">
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={`h-1 rounded-[2px] transition-[background-color,opacity] duration-150 ${
                  activeStage === idx
                    ? 'w-4 bg-[#cc0000]'
                    : 'w-2 bg-[rgba(27,28,25,0.2)]'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => goToStage(Math.min(2, activeStage + 1) as 0 | 1 | 2)}
          disabled={activeStage === 2}
          aria-label="Etapa siguiente"
          className="btn-press w-10 h-10 rounded-[8px] flex items-center justify-center bg-transparent hover:bg-[#e1e3da] text-[#1b1c19] disabled:opacity-30 disabled:cursor-not-allowed border-0 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </>
  );
};
