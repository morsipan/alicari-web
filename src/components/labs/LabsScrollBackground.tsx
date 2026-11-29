import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const STAGE_LABELS = [
  'Etapa 01 de 03: bulbo wireframe con grilla y filamento inestable',
  'Etapa 02 de 03: encendido rojo, rayos y módulos conectados',
  'Etapa 03 de 03: prototipo multidispositivo y líneas con nodos',
] as const;

const STAGE_TARGETS: [number, number, number] = [0, 0.42, 1];

export const LabsScrollBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const flickerRef = useRef<gsap.core.Tween | null>(null);
  const currentProgressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const manualOverrideRef = useRef(false);
  const lastManualScrollYRef = useRef(0);
  const prefersReducedMotionRef = useRef(false);

  const [activeStage, setActiveStage] = useState<0 | 1 | 2>(0);

  const syncFlicker = useCallback((progress: number) => {
    const flicker = flickerRef.current;
    if (!flicker) return;
    if (progress > 0.1) {
      flicker.pause();
    } else {
      flicker.play();
    }
  }, []);

  const goToStage = useCallback(
    (nextStage: 0 | 1 | 2) => {
      manualOverrideRef.current = true;
      lastManualScrollYRef.current = window.scrollY;
      setActiveStage(nextStage);
      targetProgressRef.current = STAGE_TARGETS[nextStage];

      if (prefersReducedMotionRef.current && tlRef.current) {
        currentProgressRef.current = STAGE_TARGETS[nextStage];
        tlRef.current.progress(STAGE_TARGETS[nextStage]);
        syncFlicker(STAGE_TARGETS[nextStage]);
      }
    },
    [syncFlicker]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    prefersReducedMotionRef.current = prefersReducedMotion;

    let rafId = 0;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(container);

      // Estado inicial (scrollY = 0): solo bulbo wireframe con grilla/cota y filamento inestable
      gsap.set(q('.bulb-assembly'), {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        svgOrigin: '640 345',
      });
      gsap.set(q('.blueprint-guides'), { opacity: 0.72 });
      gsap.set(q('.filament-raw'), { opacity: 0.85 });
      gsap.set(q('.filament-lit, .bulb-red-tint, .bulb-halo'), { opacity: 0 });
      gsap.set(q('.bulb-halo'), { scale: 0.65, svgOrigin: '640 345' });

      gsap.set(q('.modules-stage'), { opacity: 0, x: 18 });
      gsap.set(q('.sweep-trails'), { opacity: 0 });
      gsap.set(q('.devices-stage'), { opacity: 0, x: 24 });
      gsap.set(q('.bottom-lines-stage'), { opacity: 0 });

      const drawables = gsap.utils.toArray<SVGGeometryElement>(
        q('.draw-ray, .draw-mod-line, .draw-trail, .draw-dev-line, .draw-bottom')
      );
      drawables.forEach((el) => {
        const len =
          typeof el.getTotalLength === 'function' ? el.getTotalLength() : 320;
        gsap.set(el, {
          strokeDasharray: len,
          strokeDashoffset: len,
          opacity: 0,
        });
      });

      // Micro-interferencia sutil en el filamento inicial (solo sin prefers-reduced-motion)
      let flickerTween: gsap.core.Tween | null = null;
      if (!prefersReducedMotion) {
        flickerTween = gsap.to(q('.filament-raw'), {
          opacity: 'random(0.35, 1)',
          x: 'random(-1.5, 1.5)',
          duration: 0.14,
          repeat: -1,
          yoyo: true,
          ease: 'steps(2)',
        });
      }
      flickerRef.current = flickerTween;

      // Coreografía sincronizada a video_1.mp4 (0.00 -> 1.00)
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'none' },
      });
      tlRef.current = tl;

      // 0.00 -> 0.15: Bulbo wireframe con grilla/cota; inicio de transición al encendido
      tl.to(q('.blueprint-guides'), { opacity: 0.14, duration: 0.1 }, 0.08)
        .to(q('.filament-raw'), { opacity: 0, duration: 0.07 }, 0.11);

      // 0.15 -> 0.45: Encendido rojo (#CC0000) con halo, rayos radiales, conectores y módulos
      tl.to(q('.filament-lit, .bulb-red-tint'), { opacity: 1, duration: 0.1 }, 0.12)
        .to(q('.bulb-halo'), { opacity: 0.92, scale: 1, duration: 0.12 }, 0.12)
        .to(q('.draw-ray'), { opacity: 1, duration: 0.02, stagger: 0.006 }, 0.14)
        .to(
          q('.draw-ray'),
          { strokeDashoffset: 0, duration: 0.12, stagger: 0.006 },
          0.14
        )
        .to(
          q('.bulb-assembly'),
          { x: -245, scale: 0.96, duration: 0.15, ease: 'power2.inOut' },
          0.19
        )
        .to(q('.modules-stage'), { opacity: 1, x: 0, duration: 0.09 }, 0.23)
        .to(q('.draw-mod-line'), { opacity: 1, duration: 0.02, stagger: 0.007 }, 0.25)
        .to(
          q('.draw-mod-line'),
          { strokeDashoffset: 0, duration: 0.16, stagger: 0.007 },
          0.25
        );

      // 0.45 -> 1.00: Barrido, wireframes Desktop + Mobile a la derecha y líneas inferiores con nodos
      tl.to(q('.sweep-trails'), { opacity: 0.85, duration: 0.07 }, 0.46)
        .to(q('.draw-trail'), { opacity: 1, duration: 0.02, stagger: 0.008 }, 0.47)
        .to(
          q('.draw-trail'),
          { strokeDashoffset: 0, duration: 0.12, stagger: 0.008 },
          0.47
        )
        .to(q('.modules-stage'), { opacity: 0, x: -16, duration: 0.12 }, 0.5)
        .to(q('.devices-stage'), { opacity: 1, x: 0, duration: 0.13 }, 0.53)
        .to(q('.draw-dev-line'), { opacity: 1, duration: 0.02, stagger: 0.007 }, 0.55)
        .to(
          q('.draw-dev-line'),
          { strokeDashoffset: 0, duration: 0.22, stagger: 0.007 },
          0.55
        )
        .to(q('.sweep-trails'), { opacity: 0, duration: 0.1 }, 0.62)
        .to(q('.bottom-lines-stage'), { opacity: 1, duration: 0.07 }, 0.72)
        .to(q('.draw-bottom'), { opacity: 1, duration: 0.02, stagger: 0.009 }, 0.74)
        .to(
          q('.draw-bottom'),
          { strokeDashoffset: 0, duration: 0.18, stagger: 0.009 },
          0.74
        );

      const readScrollProgress = () => {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        return Math.min(1, Math.max(0, window.scrollY / maxScroll));
      };

      const onScroll = () => {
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
          tl.progress(p);
          syncFlicker(p);
        }

        const nextStage: 0 | 1 | 2 = p < 0.18 ? 0 : p < 0.5 ? 1 : 2;
        setActiveStage((prev) => (prev === nextStage ? prev : nextStage));
      };

      // Arranca exactamente en el scroll actual (0 en carga inicial)
      const initialProgress = readScrollProgress();
      currentProgressRef.current = initialProgress;
      targetProgressRef.current = initialProgress;
      tl.progress(initialProgress);
      syncFlicker(initialProgress);
      setActiveStage(initialProgress < 0.18 ? 0 : initialProgress < 0.5 ? 1 : 2);

      if (!prefersReducedMotion) {
        const tick = () => {
          const target = targetProgressRef.current;
          const current = currentProgressRef.current;
          const diff = target - current;

          if (Math.abs(diff) > 0.0005) {
            const next = current + diff * 0.16;
            currentProgressRef.current =
              Math.abs(target - next) < 0.0005 ? target : next;
            tl.progress(currentProgressRef.current);
            syncFlicker(currentProgressRef.current);
          }

          rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);
      }

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });

      const resizeObserver = new ResizeObserver(() => {
        onScroll();
      });
      resizeObserver.observe(document.body);

      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        resizeObserver.disconnect();
        tlRef.current = null;
        flickerRef.current = null;
      };
    }, container);

    return () => ctx.revert();
  }, [syncFlicker]);

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#F6F6F6] flex items-center justify-center lg:justify-end lg:pr-4 xl:pr-8"
      >
        <svg
          viewBox="0 0 1280 720"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="labs-svg-canvas w-[112%] max-w-none sm:w-[94%] lg:w-[62vw] lg:max-w-[900px] xl:w-[58vw] xl:max-w-[960px] lg:translate-x-[3%] xl:translate-x-[2%] h-auto opacity-45 sm:opacity-50 lg:opacity-75 select-none"
        >
          <defs>
            <radialGradient id="videoBulbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#CC0000" stopOpacity="0.32" />
              <stop offset="55%" stopColor="#CC0000" stopOpacity="0.11" />
              <stop offset="100%" stopColor="#CC0000" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="videoGlassTint" cx="45%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#E65A5A" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#B81D1D" stopOpacity="0.2" />
            </radialGradient>
          </defs>

          {/* ============================================================ */}
          {/* 1. BULBO + GRILLA/COTA WIREFRAME + RAYOS ROJOS               */}
          {/* ============================================================ */}
          <g className="bulb-assembly">
            {/* Halo rojo de encendido (oculto inicialmente en JSX) */}
            <circle
              cx="640"
              cy="345"
              r="195"
              fill="url(#videoBulbGlow)"
              className="bulb-halo"
              style={{ opacity: 0 }}
            />

            {/* Grilla y cotas técnicas iniciales */}
            <g className="blueprint-guides" stroke="#1E1E1E" strokeWidth="1">
              <line x1="640" y1="75" x2="640" y2="620" strokeOpacity="0.22" />
              <line x1="400" y1="295" x2="880" y2="295" strokeOpacity="0.22" />
              <line x1="485" y1="150" x2="485" y2="570" strokeOpacity="0.14" />
              <line x1="795" y1="150" x2="795" y2="570" strokeOpacity="0.14" />
              <path
                d="M445 295 A195 195 0 0 1 640 100"
                strokeDasharray="4 4"
                strokeOpacity="0.35"
              />
              <polygon
                points="640,95 634,104 646,104"
                fill="#1E1E1E"
                fillOpacity="0.4"
                stroke="none"
              />
            </g>

            {/* Rayos rojos radiales (ocultos inicialmente en JSX) */}
            <g stroke="#CC0000" strokeWidth="2.4" strokeLinecap="round">
              <line x1="640" y1="108" x2="640" y2="144" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="564" y1="126" x2="582" y2="158" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="716" y1="126" x2="698" y2="158" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="504" y1="176" x2="532" y2="198" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="776" y1="176" x2="748" y2="198" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="472" y1="248" x2="506" y2="258" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="808" y1="248" x2="774" y2="258" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="466" y1="332" x2="502" y2="332" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="814" y1="332" x2="778" y2="332" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="490" y1="408" x2="522" y2="392" className="draw-ray" style={{ opacity: 0 }} />
              <line x1="790" y1="408" x2="758" y2="392" className="draw-ray" style={{ opacity: 0 }} />
            </g>

            {/* Cuerpo del bulbo */}
            <path
              d="M640 168 C568 168 518 220 518 288 C518 336 544 369 565 398 C576 413 582 426 584 442 L696 442 C698 426 704 413 715 398 C736 369 762 336 762 288 C762 220 712 168 640 168 Z"
              fill="#FFFFFF"
              fillOpacity="0.62"
              stroke="#1E1E1E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {/* Tinte rojo interior al encenderse (oculto inicialmente en JSX) */}
            <path
              d="M640 168 C568 168 518 220 518 288 C518 336 544 369 565 398 C576 413 582 426 584 442 L696 442 C698 426 704 413 715 398 C736 369 762 336 762 288 C762 220 712 168 640 168 Z"
              fill="url(#videoGlassTint)"
              className="bulb-red-tint"
              style={{ opacity: 0 }}
            />

            {/* Filamento inicial wireframe (visible en scrollY = 0) */}
            <g className="filament-raw" stroke="#1E1E1E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M616 440 L616 355 L600 302" />
              <path d="M664 440 L664 355 L680 302" />
              <path d="M600 302 L612 286 L624 306 L640 284 L656 306 L668 286 L680 302" />
            </g>

            {/* Filamento iluminado en rojo (oculto inicialmente en JSX) */}
            <g
              className="filament-lit"
              stroke="#CC0000"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: 0 }}
            >
              <path d="M616 440 L616 355 L600 302" />
              <path d="M664 440 L664 355 L680 302" />
              <path d="M600 302 Q612 284 624 304 Q640 322 656 304 Q668 284 680 302" />
            </g>

            {/* Casquillo roscado */}
            <g stroke="#1E1E1E" strokeWidth="2" fill="#D8D6D0">
              <rect x="584" y="442" width="112" height="16" rx="4" />
              <rect x="588" y="458" width="104" height="15" rx="4" />
              <rect x="592" y="473" width="96" height="15" rx="4" />
              <path d="M608 488 L672 488 L660 506 L620 506 Z" fill="#2A2A2A" />
            </g>
          </g>

          {/* ============================================================ */}
          {/* 2. MÓDULOS WIREFRAME Y CONECTORES (oculto inicialmente)      */}
          {/* ============================================================ */}
          <g className="modules-stage" style={{ opacity: 0 }}>
            <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
              <path d="M475 275 L545 275" stroke="#CC0000" className="draw-mod-line" />
              <path d="M475 340 L565 340 L565 405 L685 405" stroke="#CC0000" className="draw-mod-line" />
              <path d="M455 445 L580 445 L580 490 L795 490" stroke="#1E1E1E" strokeOpacity="0.55" className="draw-mod-line" />
              <path d="M430 465 L595 465 L595 515 L940 515" stroke="#1E1E1E" strokeOpacity="0.45" className="draw-mod-line" />
            </g>

            <line x1="605" y1="405" x2="655" y2="405" stroke="#CC0000" strokeWidth="4" strokeLinecap="round" className="draw-mod-line" />
            <line x1="625" y1="490" x2="680" y2="490" stroke="#CC0000" strokeWidth="4" strokeLinecap="round" className="draw-mod-line" />

            <g stroke="#1E1E1E" strokeWidth="1.4" fill="#FFFFFF" fillOpacity="0.78">
              <rect x="545" y="165" width="215" height="145" rx="4" className="draw-mod-line" />
              <line x1="545" y1="186" x2="760" y2="186" className="draw-mod-line" />
              <rect x="562" y="205" width="75" height="55" rx="2" fill="#F4F3EE" className="draw-mod-line" />
              <rect x="648" y="212" width="24" height="24" rx="2" fill="#F4F3EE" className="draw-mod-line" />
              <rect x="678" y="212" width="24" height="24" rx="2" fill="#F4F3EE" className="draw-mod-line" />
              <rect x="708" y="212" width="24" height="24" rx="2" fill="#F4F3EE" className="draw-mod-line" />
            </g>

            <g stroke="#1E1E1E" strokeWidth="1.4" fill="#FFFFFF" fillOpacity="0.72">
              <rect x="795" y="210" width="245" height="125" rx="4" className="draw-mod-line" />
              <line x1="795" y1="230" x2="1040" y2="230" className="draw-mod-line" />
              <line x1="815" y1="255" x2="950" y2="255" strokeOpacity="0.4" className="draw-mod-line" />
              <line x1="815" y1="274" x2="990" y2="274" strokeOpacity="0.4" className="draw-mod-line" />
              <line x1="815" y1="293" x2="920" y2="293" strokeOpacity="0.4" className="draw-mod-line" />
            </g>

            <g stroke="#1E1E1E" strokeWidth="1.4" fill="#FFFFFF" fillOpacity="0.78">
              <rect x="685" y="365" width="210" height="115" rx="4" className="draw-mod-line" />
              <line x1="685" y1="385" x2="895" y2="385" className="draw-mod-line" />
              <rect x="705" y="405" width="46" height="34" rx="2" fill="#F4F3EE" className="draw-mod-line" />
              <rect x="772" y="405" width="46" height="34" rx="2" fill="#F4F3EE" className="draw-mod-line" />
              <line x1="751" y1="422" x2="772" y2="422" className="draw-mod-line" />
            </g>

            <g stroke="#1E1E1E" strokeWidth="1.4" fill="#FFFFFF" fillOpacity="0.72">
              <rect x="920" y="355" width="225" height="135" rx="4" className="draw-mod-line" />
              <line x1="920" y1="375" x2="1145" y2="375" className="draw-mod-line" />
              <line x1="940" y1="402" x2="1095" y2="402" strokeOpacity="0.4" className="draw-mod-line" />
              <line x1="940" y1="422" x2="1060" y2="422" strokeOpacity="0.4" className="draw-mod-line" />
            </g>
          </g>

          {/* ============================================================ */}
          {/* 3. TRAZOS DE BARRIDO EN TRANSICIÓN (oculto inicialmente)     */}
          {/* ============================================================ */}
          <g className="sweep-trails" strokeLinecap="round" style={{ opacity: 0 }}>
            <path d="M515 305 Q640 295 760 285" stroke="#CC0000" strokeWidth="2.2" className="draw-trail" />
            <path d="M515 335 Q650 345 780 330" stroke="#1E1E1E" strokeWidth="1.6" strokeOpacity="0.5" className="draw-trail" />
            <path d="M515 365 Q660 390 810 385" stroke="#CC0000" strokeWidth="2" className="draw-trail" />
            <path d="M515 395 Q670 420 830 420" stroke="#1E1E1E" strokeWidth="1.5" strokeOpacity="0.45" className="draw-trail" />
          </g>

          {/* ============================================================ */}
          {/* 4. PROTOTIPOS WIREFRAME DESKTOP + MOBILE (oculto al inicio)  */}
          {/* ============================================================ */}
          <g className="devices-stage" style={{ opacity: 0 }}>
            <g stroke="#1E1E1E" strokeLinejoin="round">
              <rect
                x="615"
                y="185"
                width="430"
                height="270"
                rx="12"
                fill="#FFFFFF"
                fillOpacity="0.88"
                strokeWidth="2.4"
                className="draw-dev-line"
              />
              <rect
                x="631"
                y="201"
                width="398"
                height="238"
                rx="4"
                fill="#F8F7F4"
                strokeWidth="1.4"
                className="draw-dev-line"
              />
              <path
                d="M792 455 L868 455 L878 505 L782 505 Z"
                fill="#E2E0DA"
                strokeWidth="2"
                className="draw-dev-line"
              />
              <line
                x1="748"
                y1="505"
                x2="912"
                y2="505"
                strokeWidth="2.6"
                strokeLinecap="round"
                className="draw-dev-line"
              />
            </g>

            <g stroke="#1E1E1E" strokeOpacity="0.55" strokeWidth="1.2">
              <line x1="631" y1="222" x2="1029" y2="222" className="draw-dev-line" />
              <circle cx="644" cy="211" r="3" fill="#1E1E1E" fillOpacity="0.35" stroke="none" />
              <circle cx="655" cy="211" r="3" fill="#1E1E1E" fillOpacity="0.35" stroke="none" />
              <circle cx="666" cy="211" r="3" fill="#1E1E1E" fillOpacity="0.35" stroke="none" />

              <line x1="662" y1="222" x2="662" y2="439" className="draw-dev-line" />
              <rect x="639" y="238" width="15" height="15" rx="2" fill="none" className="draw-dev-line" />
              <rect x="639" y="264" width="15" height="15" rx="2" fill="none" className="draw-dev-line" />
              <rect x="639" y="290" width="15" height="15" rx="2" fill="none" className="draw-dev-line" />

              <rect x="680" y="256" width="165" height="92" rx="3" fill="#EFECE6" className="draw-dev-line" />
              <line x1="680" y1="256" x2="845" y2="348" strokeOpacity="0.3" className="draw-dev-line" />
              <line x1="845" y1="256" x2="680" y2="348" strokeOpacity="0.3" className="draw-dev-line" />

              <rect x="858" y="256" width="152" height="58" rx="3" fill="#EFECE6" className="draw-dev-line" />
              <line x1="858" y1="328" x2="985" y2="328" className="draw-dev-line" />
              <line x1="858" y1="342" x2="955" y2="342" className="draw-dev-line" />

              <rect x="680" y="362" width="96" height="62" rx="3" fill="#EFECE6" className="draw-dev-line" />
              <rect x="788" y="362" width="96" height="62" rx="3" fill="#EFECE6" className="draw-dev-line" />
              <rect x="896" y="362" width="114" height="62" rx="3" fill="#EFECE6" className="draw-dev-line" />
            </g>

            {/* Mobile Phone Wireframe */}
            <g stroke="#1E1E1E" strokeLinejoin="round">
              <rect
                x="982"
                y="322"
                width="126"
                height="232"
                rx="18"
                fill="#FFFFFF"
                fillOpacity="0.92"
                strokeWidth="2.4"
                className="draw-dev-line"
              />
              <rect
                x="991"
                y="344"
                width="108"
                height="188"
                rx="6"
                fill="#F8F7F4"
                strokeWidth="1.3"
                className="draw-dev-line"
              />
              <line x1="1032" y1="333" x2="1058" y2="333" strokeWidth="2" strokeLinecap="round" className="draw-dev-line" />
              <circle cx="1045" cy="542" r="4" fill="none" strokeWidth="1.4" className="draw-dev-line" />

              <rect x="1001" y="356" width="88" height="56" rx="3" fill="#EFECE6" strokeWidth="1.1" className="draw-dev-line" />
              <line x1="1001" y1="356" x2="1089" y2="412" strokeOpacity="0.3" strokeWidth="1" className="draw-dev-line" />
              <line x1="1089" y1="356" x2="1001" y2="412" strokeOpacity="0.3" strokeWidth="1" className="draw-dev-line" />
              <line x1="1001" y1="426" x2="1075" y2="426" strokeWidth="1.4" className="draw-dev-line" />
              <line x1="1001" y1="440" x2="1055" y2="440" strokeWidth="1.2" strokeOpacity="0.5" className="draw-dev-line" />
              <rect x="1001" y="456" width="40" height="46" rx="3" fill="#EFECE6" strokeWidth="1.1" className="draw-dev-line" />
              <rect x="1049" y="456" width="40" height="46" rx="3" fill="#EFECE6" strokeWidth="1.1" className="draw-dev-line" />
            </g>
          </g>

          {/* ============================================================ */}
          {/* 5. LÍNEAS INFERIORES CON NODOS Y ACENTOS ROJOS (oculto)      */}
          {/* ============================================================ */}
          <g className="bottom-lines-stage" style={{ opacity: 0 }}>
            <g stroke="#1E1E1E" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M368 506 L368 575 L465 575" className="draw-bottom" />
              <path d="M388 506 L388 552 L530 552 L530 610" className="draw-bottom" />
              <path d="M408 506 L408 532 L645 532 L645 585 L895 585" className="draw-bottom" />
              <path d="M815 505 L815 548 L965 548" className="draw-bottom" />
            </g>

            <g stroke="#CC0000" strokeWidth="3.8" strokeLinecap="round">
              <line x1="485" y1="552" x2="515" y2="552" className="draw-bottom" />
              <line x1="765" y1="585" x2="825" y2="585" className="draw-bottom" />
            </g>

            <g stroke="#1E1E1E" strokeWidth="1.4" fill="#F4F3EE">
              <circle cx="465" cy="575" r="4" className="draw-bottom" />
              <circle cx="530" cy="610" r="4" className="draw-bottom" />
              <circle cx="895" cy="585" r="4" className="draw-bottom" />
              <circle cx="965" cy="548" r="4" className="draw-bottom" />
            </g>
          </g>
        </svg>

        {/* Velo sutil hacia la izquierda para máxima legibilidad del contenido editorial */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[44%] lg:w-[48%] bg-gradient-to-r from-[#F6F6F6]/90 via-[#F6F6F6]/55 to-transparent"
        />
      </div>

      {/* Control discreto paso a paso para mobile (< 768px) */}
      <div
        role="region"
        aria-label="Control paso a paso de la animación de fondo"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 md:hidden flex items-center gap-1.5 rounded-full bg-[#F6F6F6]/95 backdrop-blur-md border border-[#dedbd3] px-1.5 py-1 shadow-[0_8px_28px_rgba(0,0,0,0.12)]"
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
