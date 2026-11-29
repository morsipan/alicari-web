import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const STAGE_LABELS = [
  'Etapa 01 de 03: inicio del recorrido',
  'Etapa 02 de 03: encendido rojo y conexiones',
  'Etapa 03 de 03: prototipo multidispositivo final',
] as const;

const STAGE_TARGETS: [number, number, number] = [0, 0.42, 0.99];

export const LabsScrollBackground: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const currentProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const manualOverrideRef = useRef(false);
  const lastManualScrollYRef = useRef(0);
  const prefersReducedMotionRef = useRef(false);

  const [activeStage, setActiveStage] = useState<0 | 1 | 2>(0);
  const [isReady, setIsReady] = useState(false);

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
      setActiveStage(nextStage);
      targetProgressRef.current = STAGE_TARGETS[nextStage];

      if (prefersReducedMotionRef.current) {
        currentProgressRef.current = STAGE_TARGETS[nextStage];
        applyVideoTime(STAGE_TARGETS[nextStage]);
      }
    },
    [applyVideoTime]
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    prefersReducedMotionRef.current = prefersReducedMotion;

    let rafId = 0;

    const readScrollProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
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

      const nextStage: 0 | 1 | 2 = p < 0.18 ? 0 : p < 0.5 ? 1 : 2;
      setActiveStage((prev) => (prev === nextStage ? prev : nextStage));
    };

    const onLoadedMetadata = () => {
      video.pause();
      setIsReady(true);
      const p = readScrollProgress();
      currentProgressRef.current = p;
      targetProgressRef.current = p;
      const safeEnd = Math.max(0, video.duration - 0.04);
      video.currentTime = Math.min(safeEnd, Math.max(0, p * safeEnd));
      setActiveStage(p < 0.18 ? 0 : p < 0.5 ? 1 : 2);
    };

    // Desbloqueo suave de decodificación en iOS/Safari al primer toque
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
  }, [applyVideoTime]);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#EAEBE4] flex items-center justify-center lg:justify-end lg:pr-4 xl:pr-8"
      >
        <video
          ref={videoRef}
          src="/videos/labs-bg.mp4"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          className={`labs-bg-video w-full max-w-none sm:w-[94%] lg:w-[62vw] lg:max-w-[920px] xl:w-[58vw] xl:max-w-[980px] lg:translate-x-[2%] h-auto object-contain object-right select-none transition-opacity duration-500 ${
            isReady ? 'opacity-90 sm:opacity-95 lg:opacity-100' : 'opacity-0'
          }`}
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 84% at 54% 50%, #000 72%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 84% 84% at 54% 50%, #000 72%, transparent 100%)',
          }}
        />

        {/* Velo sutil hacia la izquierda para mantener lectura cómoda del contenido editorial */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[44%] lg:w-[46%] bg-gradient-to-r from-[#EAEBE4]/92 via-[#EAEBE4]/55 to-transparent"
        />
      </div>

      {/* Control discreto paso a paso para mobile (< 768px) */}
      <div
        role="region"
        aria-label="Control paso a paso del video de fondo"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 md:hidden flex items-center gap-1.5 rounded-full bg-[#EAEBE4]/95 backdrop-blur-md border border-[#d4d5cd] px-1.5 py-1 shadow-[0_8px_28px_rgba(0,0,0,0.12)]"
      >
        <button
          type="button"
          onClick={() => goToStage(Math.max(0, activeStage - 1) as 0 | 1 | 2)}
          disabled={activeStage === 0}
          aria-label="Etapa anterior de la animación"
          className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-transparent hover:bg-white active:bg-[#eceae4] text-[#1C1C1C] disabled:opacity-35 disabled:cursor-not-allowed border-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div
          className="flex flex-col items-center justify-center px-2 select-none"
          aria-live="polite"
        >
          <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#1C1C1C] tabular-nums leading-none">
            0{activeStage + 1} / 03
          </span>
          <span className="sr-only">{STAGE_LABELS[activeStage]}</span>
          <div className="flex items-center gap-1.5 mt-1.5" aria-hidden="true">
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeStage === idx
                    ? 'w-3.5 bg-[#CC0000]'
                    : 'w-1.5 bg-[#cfccc4]'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => goToStage(Math.min(2, activeStage + 1) as 0 | 1 | 2)}
          disabled={activeStage === 2}
          aria-label="Etapa siguiente de la animación"
          className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-transparent hover:bg-white active:bg-[#eceae4] text-[#1C1C1C] disabled:opacity-35 disabled:cursor-not-allowed border-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </>
  );
};
