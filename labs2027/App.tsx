import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileText,
  Mail,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import { LAB_SYSTEMS, type LabSystem } from '@/components/labs/LabsApp';
import { TechLogoRow } from '@/components/labs/TechLogoRow';
import { ScrollStageCanvas } from './ScrollStageCanvas';

export function App() {
  const [selectedSystem, setSelectedSystem] = useState<LabSystem | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  // Contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [formSubmitted, setFormSubmitted] = useState(false);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  // Scroll-triggered quiet vertical reveal (8-10px rise, no lateral fly-in)
  useEffect(() => {
    const entries = Object.entries(cardRefs.current).filter(
      (pair): pair is [string, HTMLElement] => Boolean(pair[1]),
    );
    if (!entries.length) return;

    const observer = new IntersectionObserver(
      (obsEntries) => {
        obsEntries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const key = (entry.target as HTMLElement).dataset.revealKey;
          if (!key) return;
          setRevealedKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
    );

    entries.forEach(([, el]) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Scroll lock & Escape handling for modals
  useEffect(() => {
    const locked = Boolean(selectedSystem) || contactOpen;
    document.body.style.overflow = locked ? 'hidden' : '';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedSystem) setSelectedSystem(null);
        if (contactOpen) setContactOpen(false);
      }
    };

    if (locked) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedSystem, contactOpen]);

  const openContact = useCallback(() => {
    setMobileMenuOpen(false);
    setFormSubmitted(false);
    setFormErrors({});
    setContactOpen(true);
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { name?: string; email?: string; message?: string } = {};
    if (!formName.trim()) errors.name = 'Ingresá tu nombre';
    if (!formEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail)) {
      errors.email = 'Ingresá un correo válido';
    }
    if (!formMessage.trim()) errors.message = 'Escribí un mensaje breve';

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const subjectLabel = formSubject || 'Consulta desde Alicari Labs';
    const body = encodeURIComponent(
      `Nombre: ${formName}\nEmail: ${formEmail}\nAsunto: ${subjectLabel}\n\n${formMessage}`,
    );
    window.location.href = `mailto:licari.multimedios@gmail.com?subject=${encodeURIComponent(
      `[Alicari Labs] ${subjectLabel}`,
    )}&body=${body}`;
    setFormSubmitted(true);
  };

  return (
    <div className="relative min-h-screen flex flex-col text-[#1b1c19] overflow-x-clip">
      {/* Fixed scrubbed scrollytelling video canvas (z-0) */}
      <ScrollStageCanvas />

      {/* ═══════════════════════════════════════════════════════════════
          NAVIGATION — 64px quiet sticky bar matched to #eaebe4
          ═══════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 bg-[#eaebe4]/95 backdrop-blur-sm border-b border-[rgba(27,28,25,0.1)]">
        <div className="mx-auto max-w-[1440px] h-16 px-6 md:px-8 lg:px-12 flex items-center justify-between gap-6">
          <a
            href="/test2027/"
            className="inline-flex items-center gap-3 no-underline shrink-0"
            aria-label="ALICARI Inicio"
          >
            <img
              src="/images/logo-alicari-05.svg"
              alt="ALICARI"
              className="h-5 w-auto block"
            />
          </a>

          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-8">
            <a
              href="/test2027/"
              className="text-[15px] font-normal text-[#54564f] hover:text-[#1b1c19] no-underline py-1 border-b-2 border-transparent transition-colors duration-150"
            >
              Portfolio
            </a>
            <a
              href="/conoceme2027/"
              className="text-[15px] font-normal text-[#54564f] hover:text-[#1b1c19] no-underline py-1 border-b-2 border-transparent transition-colors duration-150"
            >
              Conóceme
            </a>
            <a
              href="#inicio"
              aria-current="page"
              className="text-[15px] font-medium text-[#1b1c19] no-underline py-1 border-b-2 border-[#cc0000] transition-colors duration-150"
            >
              Labs
            </a>
            <button
              type="button"
              onClick={openContact}
              className="btn-press h-9 px-4 rounded-[8px] bg-[#1b1c19] hover:bg-[#31332e] text-[#fdfdf9] text-[14px] font-medium border-0 cursor-pointer inline-flex items-center"
            >
              Contacto
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="btn-press md:hidden w-10 h-10 rounded-[8px] inline-flex items-center justify-center bg-transparent border border-[rgba(27,28,25,0.14)] text-[#1b1c19] cursor-pointer"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[rgba(27,28,25,0.1)] bg-[#fdfdf9] px-6 py-4">
            <ul className="list-none m-0 p-0 flex flex-col gap-1">
              <li>
                <a
                  href="/test2027/"
                  className="flex items-center h-11 text-[15px] font-normal text-[#54564f] no-underline"
                >
                  Portfolio
                </a>
              </li>
              <li>
                <a
                  href="/conoceme2027/"
                  className="flex items-center h-11 text-[15px] font-normal text-[#54564f] no-underline"
                >
                  Conóceme
                </a>
              </li>
              <li>
                <a
                  href="#inicio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center h-11 text-[15px] font-medium text-[#1b1c19] no-underline"
                >
                  Labs
                </a>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={openContact}
                  className="btn-press w-full h-11 rounded-[8px] bg-[#1b1c19] text-[#fdfdf9] text-[15px] font-medium border-0 cursor-pointer"
                >
                  Contacto
                </button>
              </li>
            </ul>
          </div>
        )}
      </header>

      {/* ═══════════════════════════════════════════════════════════════
          FOREGROUND SCROLLYTELLING EDITORIAL COLUMN (z-10)
          Left-aligned flow leaves the right side open for the scrubbed video
          ═══════════════════════════════════════════════════════════════ */}
      <main className="relative z-10 flex-1">
        {/* ── Chapter 01: Hero ────────────────────────────────────────── */}
        <section
          id="inicio"
          className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 pt-16 pb-24 md:pt-24 md:pb-32"
        >
          <div className="max-w-[580px]">
            <div className="enter-rise flex items-center gap-3 mb-6">
              <span aria-hidden="true" className="w-6 h-[2px] bg-[#cc0000] shrink-0" />
              <span className="font-mono-meta text-[12px] text-[#54564f]">
                01 · Alicari Labs · Buenos Aires
              </span>
            </div>

            <h1 className="enter-rise enter-delay-1 text-[40px] sm:text-[52px] lg:text-[60px] font-medium leading-[1.04] tracking-[-0.03em] text-[#1b1c19] m-0 mb-6">
              Sistemas web propios, de la idea a producción
            </h1>

            <div className="enter-rise enter-delay-2 rounded-[16px] bg-[#eaebe4]/90 border border-[rgba(27,28,25,0.08)] p-5 mb-8">
              <p className="text-[16px] leading-[1.6] text-[#353732] font-normal m-0 mb-6">
                Alicari Labs reúne los desarrollos digitales que diseño y construyo de punta a punta, combinando arquitectura de producto, diseño UX/UI e ingeniería web para resolver problemas operativos concretos.
              </p>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[rgba(27,28,25,0.1)] m-0">
                <div>
                  <dt className="font-mono-meta text-[12px] text-[#6c6e66] mb-1">
                    En producción
                  </dt>
                  <dd className="font-mono-meta text-[15px] font-medium text-[#1b1c19] m-0">
                    03 sistemas
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-meta text-[12px] text-[#6c6e66] mb-1">
                    Disciplina
                  </dt>
                  <dd className="text-[14px] font-medium text-[#1b1c19] m-0">
                    Producto y UX/UI
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-meta text-[12px] text-[#6c6e66] mb-1">
                    Enfoque
                  </dt>
                  <dd className="text-[14px] font-medium text-[#1b1c19] m-0">
                    Web y automatización
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-meta text-[12px] text-[#6c6e66] mb-1">
                    Recorrido
                  </dt>
                  <dd className="font-mono-meta text-[14px] font-medium text-[#1b1c19] m-0">
                    Scroll · 3 etapas
                  </dd>
                </div>
              </dl>
            </div>

            <div className="enter-rise enter-delay-3 flex flex-wrap items-center gap-3">
              <a
                href="#sistemas"
                className="btn-press h-12 px-5 rounded-[8px] bg-[#1b1c19] hover:bg-[#31332e] text-[#fdfdf9] text-[15px] font-medium no-underline inline-flex items-center gap-2"
              >
                <span>Ver sistemas</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={openContact}
                className="btn-press h-12 px-5 rounded-[8px] bg-[#fdfdf9] hover:bg-[#e1e3da] text-[#1b1c19] text-[15px] font-medium border border-[rgba(27,28,25,0.14)] cursor-pointer inline-flex items-center gap-2"
              >
                <span>Consultar proyecto</span>
              </button>
            </div>
          </div>
        </section>

        {/* ── Chapter 02: Scrollytelling Systems (01 — 03) ─────────────── */}
        <section
          id="sistemas"
          aria-labelledby="sistemas-heading"
          className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 py-16 md:py-24"
        >
          {/* Section intro card */}
          <div
            ref={(el) => {
              cardRefs.current['section-intro'] = el;
            }}
            data-reveal-key="section-intro"
            className={`story-card max-w-[580px] mb-20 md:mb-28 bg-[#fdfdf9] border border-[rgba(27,28,25,0.1)] rounded-[16px] p-6 shadow-[0_8px_24px_rgba(27,28,25,0.06)] ${
              revealedKeys['section-intro'] ? 'story-card-visible' : 'story-card-hidden'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono-meta text-[12px] text-[#a80000]">02</span>
              <span className="text-[13px] text-[#54564f]">
                01 a 03 · Desarrollos propios
              </span>
            </div>
            <h2
              id="sistemas-heading"
              className="text-[28px] sm:text-[32px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1b1c19] m-0"
            >
              Sistemas en producción
            </h2>
            <p className="text-[15px] text-[#54564f] leading-[1.6] mt-2 m-0">
              Cada plataforma resuelve un flujo real de negocio: pedidos directos, agenda autogestionada y matriculación digital.
            </p>
          </div>

          {/* 3 Scrollytelling system cards spaced to drive the video scrub */}
          <div className="space-y-24 md:space-y-36 max-w-[580px]">
            {LAB_SYSTEMS.map((system) => {
              const isRevealed = Boolean(revealedKeys[system.id]);
              return (
                <article
                  key={system.id}
                  ref={(el) => {
                    cardRefs.current[system.id] = el;
                  }}
                  data-reveal-key={system.id}
                  className={`story-card bg-[#fdfdf9] rounded-[16px] border border-[rgba(27,28,25,0.1)] hover:border-[rgba(27,28,25,0.2)] p-6 shadow-[0_8px_24px_rgba(27,28,25,0.06)] ${
                    isRevealed ? 'story-card-visible' : 'story-card-hidden'
                  }`}
                >
                  {/* Top Bar: Official Logo + Index */}
                  <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-[rgba(27,28,25,0.1)]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`px-3 py-2 rounded-[8px] border flex items-center shrink-0 ${
                          system.logoBg === 'dark'
                            ? 'bg-[#161714] border-[#161714]'
                            : 'bg-[#eaebe4]/60 border-[rgba(27,28,25,0.1)]'
                        }`}
                      >
                        <img
                          src={system.logo}
                          alt={`Logotipo de ${system.name}`}
                          style={{ height: system.logoHeight, width: 'auto' }}
                          className="block max-w-[136px] object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] text-[#54564f] m-0 truncate">
                          {system.category}
                        </p>
                        <h3 className="text-[20px] font-medium tracking-[-0.015em] text-[#1b1c19] m-0 mt-0.5">
                          {system.name}
                        </h3>
                      </div>
                    </div>

                    <span className="font-mono-meta text-[12px] text-[#6c6e66] shrink-0">
                      Sistema {system.index}
                    </span>
                  </div>

                  {/* Copy */}
                  <p className="text-[16px] text-[#1b1c19] font-medium leading-[1.4] m-0 mb-3">
                    {system.tagline}
                  </p>

                  <p className="text-[14px] text-[#54564f] leading-[1.6] m-0 mb-6">
                    {system.summaryPrefix}
                    <a
                      href={system.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-meta text-[13px] font-medium text-[#1b1c19] underline decoration-[#cc0000]/70 underline-offset-2 hover:text-[#a80000] transition-colors duration-150"
                    >
                      {system.domain}
                    </a>
                    {system.summary}
                  </p>

                  {/* 4 Operational Metrics (nested 8px radius, tabular-nums, sentence case) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                    {system.highlights.map((item) => (
                      <div
                        key={item.label}
                        className="p-3 rounded-[8px] bg-[#eaebe4]/65 border border-[rgba(27,28,25,0.08)]"
                      >
                        <div className="font-mono-meta text-[13px] font-medium text-[#1b1c19] truncate">
                          {item.value}
                        </div>
                        <div className="text-[12px] text-[#54564f] mt-1 leading-tight truncate">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tech Stack Icons */}
                  <div className="pb-5 mb-5 border-b border-[rgba(27,28,25,0.1)]">
                    <TechLogoRow items={system.techLogos} />
                  </div>

                  {/* Action Row (40px height, 8px radius, sentence case) */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <a
                      href={system.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press flex-1 h-10 px-4 rounded-[8px] bg-[#1b1c19] hover:bg-[#31332e] text-[#fdfdf9] text-[14px] font-medium no-underline inline-flex items-center justify-center gap-2"
                      aria-label={`Visitar ${system.name} en ${system.domain}`}
                    >
                      <span>Visitar proyecto</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedSystem(system)}
                      className="btn-press h-10 px-4 rounded-[8px] bg-[#e1e3da] hover:bg-[#d5d8ce] text-[#1b1c19] text-[14px] font-medium border border-[rgba(27,28,25,0.1)] cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      <FileText className="w-4 h-4 text-[#54564f]" strokeWidth={1.5} aria-hidden="true" />
                      <span>Ficha técnica</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ── Chapter 03: Closing CTA Card ────────────────────────────── */}
        <section
          aria-labelledby="labs-closing-heading"
          className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 mt-20 md:mt-32 pb-28 lg:pb-24"
        >
          <div
            ref={(el) => {
              cardRefs.current['closing-cta'] = el;
            }}
            data-reveal-key="closing-cta"
            className={`story-card relative max-w-[580px] bg-[#161714] text-[#eeefe8] rounded-[20px] border border-[rgba(238,239,232,0.1)] overflow-hidden p-8 sm:p-10 ${
              revealedKeys['closing-cta'] ? 'story-card-visible' : 'story-card-hidden'
            }`}
          >
            {/* Signature 2px red top rule */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 w-24 h-[2px] bg-[#cc0000]"
            />

            <p className="font-mono-meta text-[12px] text-[#a8aaa1] m-0 mb-3">
              03 · Proyectos a medida
            </p>

            <h2
              id="labs-closing-heading"
              className="text-[28px] sm:text-[36px] font-medium leading-[1.12] tracking-[-0.02em] text-[#eeefe8] m-0 mb-4"
            >
              ¿Tenés una idea o un proceso que necesita convertirse en sistema?
            </h2>

            <p className="text-[15px] leading-[1.6] text-[#a8aaa1] m-0 mb-8">
              Analizo factibilidad, defino la arquitectura y construyo el producto de punta a punta con foco en claridad operativa y experiencia de usuario.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openContact}
                className="btn-press h-12 px-5 rounded-[8px] bg-[#eeefe8] hover:bg-[#fdfdf9] text-[#161714] text-[15px] font-medium border-0 cursor-pointer inline-flex items-center gap-2"
              >
                <span>Conversemos sobre tu proyecto</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </button>

              <a
                href="mailto:licari.multimedios@gmail.com"
                className="btn-press h-12 px-4 rounded-[8px] bg-[#272924] hover:bg-[#32352f] text-[#eeefe8] text-[14px] font-normal border border-[rgba(238,239,232,0.1)] no-underline inline-flex items-center gap-2"
              >
                <Mail className="w-4 h-4 text-[#a8aaa1]" strokeWidth={1.5} aria-hidden="true" />
                <span>Email directo</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER — Quiet dark bar
          ═══════════════════════════════════════════════════════════════ */}
      <footer className="relative z-10 bg-[#161714] text-[#eeefe8] border-t border-[rgba(238,239,232,0.1)] pb-24 lg:pb-10">
        <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <a href="/test2027/" className="inline-block no-underline" aria-label="ALICARI">
              <img
                src="/images/logo-alicari-04-04.svg"
                alt="ALICARI"
                className="h-5 w-auto block"
              />
            </a>
            <span className="font-mono-meta text-[12px] text-[#868880]">
              Alicari Labs · Buenos Aires
            </span>
          </div>

          <ul className="list-none m-0 p-0 flex flex-wrap items-center gap-6">
            <li>
              <a
                href="/test2027/"
                className="text-[14px] text-[#a8aaa1] hover:text-[#eeefe8] no-underline transition-colors duration-150"
              >
                Portfolio
              </a>
            </li>
            <li>
              <a
                href="/conoceme2027/"
                className="text-[14px] text-[#a8aaa1] hover:text-[#eeefe8] no-underline transition-colors duration-150"
              >
                Conóceme
              </a>
            </li>
            <li>
              <a
                href="#inicio"
                className="text-[14px] font-medium text-[#eeefe8] no-underline"
              >
                Labs
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={openContact}
                className="bg-transparent border-0 p-0 text-[14px] text-[#a8aaa1] hover:text-[#eeefe8] cursor-pointer transition-colors duration-150"
              >
                Contacto
              </button>
            </li>
          </ul>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════════════════════════
          TECHNICAL SPECIFICATION MODAL
          ═══════════════════════════════════════════════════════════════ */}
      {selectedSystem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="system-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#161714]/75 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSystem(null);
          }}
        >
          <div className="relative w-full max-w-[680px] max-h-[88vh] overflow-y-auto rounded-[20px] bg-[#fdfdf9] border border-[rgba(27,28,25,0.12)] p-6 sm:p-8 text-[#1b1c19] shadow-[0_8px_24px_rgba(27,28,25,0.16)]">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`px-3 py-2 rounded-[8px] border flex items-center shrink-0 ${
                    selectedSystem.logoBg === 'dark'
                      ? 'bg-[#161714] border-[#161714]'
                      : 'bg-[#eaebe4]/60 border-[rgba(27,28,25,0.1)]'
                  }`}
                >
                  <img
                    src={selectedSystem.logo}
                    alt={selectedSystem.name}
                    style={{ height: '24px', width: 'auto' }}
                    className="block object-contain"
                  />
                </div>
                <span className="font-mono-meta text-[12px] text-[#6c6e66] truncate">
                  Sistema {selectedSystem.index} · {selectedSystem.domain}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSystem(null)}
                aria-label="Cerrar ficha técnica"
                className="btn-press w-9 h-9 rounded-[8px] bg-transparent hover:bg-[#e1e3da] text-[#54564f] hover:text-[#1b1c19] border-0 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <h3
              id="system-modal-title"
              className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1b1c19] m-0 mb-2"
            >
              {selectedSystem.name}
            </h3>

            <p className="text-[15px] text-[#54564f] leading-[1.6] m-0 mb-6">
              {selectedSystem.tagline}
            </p>

            {/* Problem & Operational Flow */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-[12px] bg-[#eaebe4]/60 border border-[rgba(27,28,25,0.08)]">
                <p className="font-mono-meta text-[12px] text-[#a80000] m-0 mb-2">
                  Problema operativo
                </p>
                <p className="text-[13px] text-[#353732] leading-[1.6] m-0">
                  {selectedSystem.problem}
                </p>
              </div>
              <div className="p-4 rounded-[12px] bg-[#eaebe4]/60 border border-[rgba(27,28,25,0.08)]">
                <p className="font-mono-meta text-[12px] text-[#54564f] m-0 mb-2">
                  Flujo y UX
                </p>
                <p className="text-[13px] text-[#353732] leading-[1.6] m-0">
                  {selectedSystem.operationalFlow}
                </p>
              </div>
            </div>

            {/* Architecture */}
            <div className="mb-6">
              <h4 className="font-mono-meta text-[12px] font-medium text-[#6c6e66] m-0 mb-3">
                Arquitectura técnica
              </h4>
              <ul className="space-y-2 list-none p-0 m-0 text-[14px] text-[#1b1c19]">
                {selectedSystem.architecture.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#cc0000] mt-2 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="leading-[1.55]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Capabilities */}
            <div className="mb-6">
              <h4 className="font-mono-meta text-[12px] font-medium text-[#6c6e66] m-0 mb-3">
                Capacidades del sistema
              </h4>
              <ul className="space-y-2 list-none p-0 m-0 text-[14px] text-[#1b1c19]">
                {selectedSystem.capabilities.map((feat) => (
                  <li key={feat} className="flex items-start gap-3">
                    <Check
                      className="w-4 h-4 text-[#54564f] mt-1 shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span className="leading-[1.55]">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Stack */}
            <div className="mb-8">
              <h4 className="font-mono-meta text-[12px] font-medium text-[#6c6e66] m-0 mb-3">
                Tecnologías
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedSystem.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-[4px] font-mono-meta text-[12px] bg-[#eaebe4]/75 text-[#1b1c19] border border-[rgba(27,28,25,0.1)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-[rgba(27,28,25,0.1)]">
              <button
                type="button"
                onClick={() => setSelectedSystem(null)}
                className="btn-press w-full sm:w-auto h-10 px-4 rounded-[8px] bg-[#e1e3da] hover:bg-[#d5d8ce] text-[#1b1c19] text-[14px] font-medium border-0 cursor-pointer"
              >
                Cerrar
              </button>

              <a
                href={selectedSystem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press w-full sm:w-auto h-10 px-5 rounded-[8px] bg-[#1b1c19] hover:bg-[#31332e] text-[#fdfdf9] text-[14px] font-medium no-underline inline-flex items-center justify-center gap-2"
                aria-label={`Visitar ${selectedSystem.name} en ${selectedSystem.domain}`}
              >
                <span>Visitar proyecto</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          CONTACT MODAL
          ═══════════════════════════════════════════════════════════════ */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#161714]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="labs-contact-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <div className="w-full max-w-[780px] bg-[#fdfdf9] rounded-[20px] border border-[rgba(27,28,25,0.12)] shadow-[0_8px_24px_rgba(27,28,25,0.16)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[rgba(27,28,25,0.1)] flex items-center justify-between">
              <span
                id="labs-contact-modal-title"
                className="text-[15px] font-medium text-[#1b1c19]"
              >
                Contacto
              </span>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Cerrar ventana de contacto"
                className="btn-press w-9 h-9 rounded-[8px] bg-transparent hover:bg-[#e1e3da] text-[#54564f] hover:text-[#1b1c19] border-0 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
              <form onSubmit={handleContactSubmit} noValidate className="md:col-span-7 flex flex-col gap-4">
                <div>
                  <h3 className="text-[22px] font-medium text-[#1b1c19] m-0 mb-1">
                    Enviar un mensaje
                  </h3>
                  <p className="text-[14px] text-[#54564f] m-0">
                    Respondo en menos de dos días hábiles. Si es urgente, indicalo en el mensaje.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="l27-name"
                      className="block text-[13px] font-medium text-[#1b1c19] mb-1.5"
                    >
                      Nombre
                    </label>
                    <input
                      id="l27-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Tu nombre"
                      className="w-full h-10 px-3 rounded-[8px] bg-[#eaebe4]/60 border border-[rgba(27,28,25,0.14)] text-[14px] text-[#1b1c19]"
                    />
                    {formErrors.name && (
                      <p className="text-[12px] text-[#dc2626] m-0 mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="l27-email"
                      className="block text-[13px] font-medium text-[#1b1c19] mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="l27-email"
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="nombre@dominio.com"
                      className="w-full h-10 px-3 rounded-[8px] bg-[#eaebe4]/60 border border-[rgba(27,28,25,0.14)] text-[14px] text-[#1b1c19]"
                    />
                    {formErrors.email && (
                      <p className="text-[12px] text-[#dc2626] m-0 mt-1">{formErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="l27-subject"
                    className="block text-[13px] font-medium text-[#1b1c19] mb-1.5"
                  >
                    Tipo de consulta
                  </label>
                  <select
                    id="l27-subject"
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] bg-[#eaebe4]/60 border border-[rgba(27,28,25,0.14)] text-[14px] text-[#1b1c19]"
                  >
                    <option value="">Seleccioná una disciplina</option>
                    <option value="Sistema a medida">Sistema a medida</option>
                    <option value="Diseño UX/UI">Diseño UX/UI</option>
                    <option value="Branding e identidad">Branding e identidad</option>
                    <option value="Diseño multimedia">Diseño multimedia</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="l27-message"
                    className="block text-[13px] font-medium text-[#1b1c19] mb-1.5"
                  >
                    Mensaje
                  </label>
                  <textarea
                    id="l27-message"
                    rows={4}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Contame sobre el proyecto y plazos estimados"
                    className="w-full p-3 rounded-[8px] bg-[#eaebe4]/60 border border-[rgba(27,28,25,0.14)] text-[14px] text-[#1b1c19] resize-y"
                  />
                  {formErrors.message && (
                    <p className="text-[12px] text-[#dc2626] m-0 mt-1">{formErrors.message}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    className="btn-press h-11 px-5 rounded-[8px] bg-[#1b1c19] hover:bg-[#31332e] text-[#fdfdf9] text-[14px] font-medium border-0 cursor-pointer"
                  >
                    Enviar mensaje
                  </button>
                  {formSubmitted && (
                    <span className="text-[13px] text-[#16a34a] font-medium">
                      Abriendo tu cliente de correo
                    </span>
                  )}
                </div>
              </form>

              <aside
                aria-label="Información de contacto"
                className="md:col-span-5 md:border-l md:border-[rgba(27,28,25,0.1)] md:pl-6 flex flex-col gap-6"
              >
                <div>
                  <p className="text-[12px] font-mono-meta text-[#6c6e66] m-0 mb-1.5">
                    Disponibilidad
                  </p>
                  <div className="inline-flex items-center gap-2 text-[14px] text-[#1b1c19]">
                    <span className="w-2 h-2 rounded-full bg-[#16a34a]" aria-hidden="true" />
                    <span>Disponible para nuevos proyectos</span>
                  </div>
                </div>

                <div>
                  <p className="text-[12px] font-mono-meta text-[#6c6e66] m-0 mb-1.5">
                    Email
                  </p>
                  <a
                    href="mailto:licari.multimedios@gmail.com"
                    className="text-[14px] text-[#1b1c19] hover:text-[#a80000] no-underline break-all transition-colors duration-150"
                  >
                    licari.multimedios@gmail.com
                  </a>
                </div>

                <div>
                  <p className="text-[12px] font-mono-meta text-[#6c6e66] m-0 mb-1.5">
                    Ubicación
                  </p>
                  <p className="text-[14px] text-[#1b1c19] m-0 inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#6c6e66]" strokeWidth={1.5} aria-hidden="true" />
                    <span>Buenos Aires, Argentina</span>
                  </p>
                </div>

                <div>
                  <p className="text-[12px] font-mono-meta text-[#6c6e66] m-0 mb-2">
                    Perfiles
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href="https://behance.net/alicari"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press h-9 px-3 rounded-[8px] bg-[#e1e3da] hover:bg-[#1b1c19] text-[#1b1c19] hover:text-[#fdfdf9] text-[13px] font-medium no-underline inline-flex items-center gap-1.5"
                    >
                      <span>Behance</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    <a
                      href="https://linkedin.com/in/alicari/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press h-9 px-3 rounded-[8px] bg-[#e1e3da] hover:bg-[#1b1c19] text-[#1b1c19] hover:text-[#fdfdf9] text-[13px] font-medium no-underline inline-flex items-center gap-1.5"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
