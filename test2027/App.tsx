import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  X,
} from 'lucide-react';
import projectsData from '@/data/projects.json';
import { TechLogoRow, type TechKey } from '@/components/labs/TechLogoRow';

interface Project {
  id: string;
  title: string;
  category: string;
  meta?: string;
  imageUrl: string;
  behanceUrl: string;
}

interface LabSystem {
  id: string;
  index: string;
  name: string;
  category: string;
  description: string;
  highlight: string;
  domain: string;
  url: string;
  logo: string;
  logoBg: 'dark' | 'light';
  logoHeight: string;
  techLogos: TechKey[];
}

const CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'uxui', label: 'UX/UI' },
  { id: 'webdesign', label: 'Diseño web' },
  { id: 'branding', label: 'Branding' },
  { id: 'multimedia', label: 'Multimedia' },
  { id: 'fotografia', label: 'Fotografía' },
  { id: 'marketing', label: 'Marketing' },
] as const;

const CATEGORY_LABELS: Record<string, string> = {
  uxui: 'Diseño UX/UI',
  webdesign: 'Diseño web',
  branding: 'Branding',
  multimedia: 'Multimedia',
  fotografia: 'Fotografía',
  marketing: 'Marketing',
};

const LAB_SYSTEMS: LabSystem[] = [
  {
    id: 'dale-te-pido',
    index: '01',
    name: 'Dale Te Pido',
    category: 'Comercio directo · WhatsApp',
    description:
      'Catálogo web para ventas directas por WhatsApp sin fricción de checkout, registros obligatorios ni comisiones por venta.',
    highlight: 'Pedidos estructurados en 1 clic',
    domain: 'daletepido.com.ar',
    url: 'https://daletepido.com.ar',
    logo: '/images/logos/daletepido-logo.png',
    logoBg: 'dark',
    logoHeight: '22px',
    techLogos: ['nextjs', 'typescript', 'tailwindcss', 'supabase', 'whatsapp', 'vercel'],
  },
  {
    id: 'dale-te-anoto',
    index: '02',
    name: 'Dale Te Anoto',
    category: 'Gestión de agenda · Turnera',
    description:
      'Gestión y reserva de turnos autogestionada sin pasarelas de pago obligatorias, con sincronización en vivo con Google Calendar.',
    highlight: 'Reserva fluida en 2 pasos',
    domain: 'daleteanoto.com.ar',
    url: 'https://daleteanoto.com.ar',
    logo: '/images/logos/daleteanoto-logo.png',
    logoBg: 'light',
    logoHeight: '28px',
    techLogos: ['react', 'typescript', 'tailwindcss', 'googlecalendar', 'postgresql', 'vercel'],
  },
  {
    id: 'matrify',
    index: '03',
    name: 'Matrify',
    category: 'EdTech · Gestión escolar',
    description:
      'Digitalización integral del proceso de inscripción y matriculación estudiantil, reemplazando el papel por un flujo online.',
    highlight: 'Firma electrónica y legajo PDF',
    domain: 'matrify.vercel.app',
    url: 'https://matrify.vercel.app',
    logo: '/images/logos/matrify-logo.svg',
    logoBg: 'light',
    logoHeight: '24px',
    techLogos: ['nextjs', 'react', 'typescript', 'tailwindcss', 'cloudflare', 'vercel'],
  },
];

function formatIndex(n: number): string {
  return String(n).padStart(2, '0');
}

export function App() {
  const projects = projectsData as Project[];
  const featuredProject = projects[0];

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);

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

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((project) => project.category === activeCategory);
  }, [projects, activeCategory]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const goToPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || prev <= 0) return prev;
      setIsImageLoading(true);
      return prev - 1;
    });
  }, []);

  const goToNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || prev >= filteredProjects.length - 1) return prev;
      setIsImageLoading(true);
      return prev + 1;
    });
  }, [filteredProjects.length]);

  // Body scroll lock + keyboard shortcuts for Lightbox and Contact Modal
  useEffect(() => {
    const locked = lightboxIndex !== null || contactOpen;
    document.body.style.overflow = locked ? 'hidden' : '';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIndex !== null) closeLightbox();
        if (contactOpen) setContactOpen(false);
      }
      if (lightboxIndex !== null) {
        if (e.key === 'ArrowLeft') goToPrev();
        if (e.key === 'ArrowRight') goToNext();
      }
    };

    if (locked) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, contactOpen, closeLightbox, goToPrev, goToNext]);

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

    const subjectLabel = formSubject || 'Consulta desde alicari.com.ar';
    const body = encodeURIComponent(
      `Nombre: ${formName}\nEmail: ${formEmail}\nAsunto: ${subjectLabel}\n\n${formMessage}`,
    );
    window.location.href = `mailto:licari.multimedios@gmail.com?subject=${encodeURIComponent(
      `[Alicari] ${subjectLabel}`,
    )}&body=${body}`;
    setFormSubmitted(true);
  };

  const activeLightboxProject =
    lightboxIndex !== null ? filteredProjects[lightboxIndex] : null;

  const [featuredLab, ...secondaryLabs] = LAB_SYSTEMS;

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4ee] text-[#1f1b16]">
      {/* ═══════════════════════════════════════════════════════════════
          NAVIGATION — 64px quiet sticky bar
          ═══════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 bg-[#f7f4ee]/95 backdrop-blur-sm border-b border-[rgba(31,27,22,0.09)]">
        <div className="mx-auto max-w-[1440px] h-16 px-6 md:px-8 lg:px-12 flex items-center justify-between gap-6">
          <a
            href="#inicio"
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
              href="#portfolio"
              className="text-[15px] font-medium text-[#1f1b16] no-underline py-1 border-b-2 border-[#cc0000] transition-colors duration-150"
            >
              Portfolio
            </a>
            <a
              href="/conoceme2027/"
              className="text-[15px] font-normal text-[#5e554a] hover:text-[#1f1b16] no-underline py-1 border-b-2 border-transparent transition-colors duration-150"
            >
              Conóceme
            </a>
            <a
              href="#alicari-labs"
              className="text-[15px] font-normal text-[#5e554a] hover:text-[#1f1b16] no-underline py-1 border-b-2 border-transparent transition-colors duration-150"
            >
              Labs
            </a>
            <button
              type="button"
              onClick={openContact}
              className="btn-press h-9 px-4 rounded-[8px] bg-[#1f1b16] hover:bg-[#352f28] text-[#fdfbf7] text-[14px] font-medium border-0 cursor-pointer inline-flex items-center"
            >
              Contacto
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="btn-press md:hidden w-10 h-10 rounded-[8px] inline-flex items-center justify-center bg-transparent border border-[rgba(31,27,22,0.12)] text-[#1f1b16] cursor-pointer"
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

        {/* Mobile menu — opacity + transform only, no max-height animation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[rgba(31,27,22,0.09)] bg-[#fdfbf7] px-6 py-4">
            <ul className="list-none m-0 p-0 flex flex-col gap-1">
              <li>
                <a
                  href="#portfolio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center h-11 text-[15px] font-medium text-[#1f1b16] no-underline"
                >
                  Portfolio
                </a>
              </li>
              <li>
                <a
                  href="/conoceme2027/"
                  className="flex items-center h-11 text-[15px] font-normal text-[#5e554a] no-underline"
                >
                  Conóceme
                </a>
              </li>
              <li>
                <a
                  href="#alicari-labs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center h-11 text-[15px] font-normal text-[#5e554a] no-underline"
                >
                  Labs
                </a>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={openContact}
                  className="btn-press w-full h-11 rounded-[8px] bg-[#1f1b16] text-[#fdfbf7] text-[15px] font-medium border-0 cursor-pointer"
                >
                  Contacto
                </button>
              </li>
            </ul>
          </div>
        )}
      </header>

      {/* ═══════════════════════════════════════════════════════════════
          HERO — Asymmetric editorial split, real featured work moment
          ═══════════════════════════════════════════════════════════════ */}
      <section
        id="inicio"
        className="w-full border-b border-[rgba(31,27,22,0.09)]"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 py-12 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left column: copy & actions */}
            <div className="lg:col-span-7 flex flex-col items-start">
              <div className="enter-rise flex items-center gap-3 mb-6">
                <span
                  aria-hidden="true"
                  className="w-6 h-[2px] bg-[#cc0000] shrink-0"
                />
                <span className="font-mono-meta text-[12px] text-[#5e554a]">
                  Buenos Aires · Diseño multimedia y UX/UI
                </span>
              </div>

              <h1 className="enter-rise enter-delay-1 text-[36px] sm:text-[48px] lg:text-[60px] font-medium leading-[1.06] tracking-[-0.03em] text-[#1f1b16] m-0 max-w-[15ch]">
                Diseño de marcas, interfaces y sistemas web propios
              </h1>

              <p className="enter-rise enter-delay-2 text-[18px] leading-[1.55] font-normal text-[#5e554a] mt-6 mb-8 max-w-[36rem]">
                Estudio personal de Agustín Licari. Trabajo con equipos y marcas en diseño UX/UI, identidad visual, dirección multimedia y desarrollo front-end.
              </p>

              <div className="enter-rise enter-delay-3 flex flex-wrap items-center gap-3">
                <a
                  href="#portfolio"
                  className="btn-press h-12 px-5 rounded-[8px] bg-[#1f1b16] hover:bg-[#352f28] text-[#fdfbf7] text-[15px] font-medium no-underline inline-flex items-center gap-2"
                >
                  <span>Ver portfolio</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={openContact}
                  className="btn-press h-12 px-5 rounded-[8px] bg-[#efe9df] hover:bg-[#e5ddd0] text-[#1f1b16] text-[15px] font-medium border border-[rgba(31,27,22,0.12)] cursor-pointer inline-flex items-center gap-2"
                >
                  <span>Contactar</span>
                </button>
              </div>
            </div>

            {/* Right column: real featured work moment + quiet index strip */}
            {featuredProject && (
              <div className="lg:col-span-5 enter-rise enter-delay-2">
                <div className="bg-[#fdfbf7] rounded-[16px] border border-[rgba(31,27,22,0.09)] p-4 shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('all');
                      setIsImageLoading(false);
                      setLightboxIndex(0);
                    }}
                    className="group block w-full text-left bg-transparent border-0 p-0 cursor-pointer"
                    aria-label={`Ampliar proyecto destacado: ${featuredProject.title}`}
                  >
                    <div className="relative overflow-hidden rounded-[12px] bg-[#efe9df] aspect-[4/3]">
                      <img
                        src={featuredProject.imageUrl}
                        alt={featuredProject.title}
                        className="w-full h-full object-cover block"
                      />
                    </div>

                    <div className="pt-4 px-2 pb-2 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-mono-meta text-[12px] text-[#766d61] m-0 mb-1">
                          01 / {formatIndex(projects.length)} · Destacado
                        </p>
                        <p className="text-[16px] font-medium text-[#1f1b16] m-0 truncate">
                          {featuredProject.title}
                        </p>
                      </div>
                      <span className="w-8 h-8 rounded-[8px] bg-[#efe9df] group-hover:bg-[#1f1b16] text-[#5e554a] group-hover:text-[#fdfbf7] inline-flex items-center justify-center shrink-0 transition-colors duration-150">
                        <Maximize2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                    </div>
                  </button>

                  {/* Quiet 2-column studio index (pure numbers, tabular-nums) */}
                  <div className="mt-3 pt-3 border-t border-[rgba(31,27,22,0.09)] grid grid-cols-2 gap-4 px-2">
                    <div>
                      <p className="font-mono-meta text-[24px] font-medium leading-none text-[#1f1b16] m-0">
                        {projects.length}
                      </p>
                      <p className="text-[13px] text-[#5e554a] m-0 mt-1">
                        Proyectos en Behance
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-meta text-[24px] font-medium leading-none text-[#1f1b16] m-0">
                        {formatIndex(LAB_SYSTEMS.length)}
                      </p>
                      <p className="text-[13px] text-[#5e554a] m-0 mt-1">
                        Sistemas en Alicari Labs
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          PORTFOLIO — Real Behance work + quiet filter bar + Lightbox
          ═══════════════════════════════════════════════════════════════ */}
      <section id="portfolio" className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12">
          {/* Section header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-[rgba(31,27,22,0.09)]">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="font-mono-meta text-[12px] text-[#a80000]">01</span>
                <span className="text-[13px] text-[#5e554a]">Archivo seleccionado</span>
              </div>
              <h2 className="text-[28px] md:text-[36px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1f1b16] m-0">
                Portfolio
              </h2>
            </div>

            <p className="font-mono-meta text-[13px] text-[#5e554a] m-0">
              {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'proyecto' : 'proyectos'}
            </p>
          </div>

          {/* Filter bar — 36px height, 8px radius, sentence case, no pills */}
          <div
            className="flex flex-wrap items-center gap-2 mb-8"
            role="toolbar"
            aria-label="Filtrar proyectos por disciplina"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setLightboxIndex(null);
                  }}
                  aria-pressed={isActive}
                  className={`btn-press h-9 px-3 rounded-[8px] text-[14px] font-medium cursor-pointer border ${
                    isActive
                      ? 'bg-[#1f1b16] text-[#fdfbf7] border-[#1f1b16]'
                      : 'bg-transparent text-[#5e554a] border-[rgba(31,27,22,0.12)] hover:bg-[#efe9df] hover:text-[#1f1b16]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Masonry gallery */}
          <main className="portfolio-masonry" aria-label="Galería de proyectos">
            {filteredProjects.map((project, index) => {
              const categoryLabel =
                CATEGORY_LABELS[project.category] || 'Proyecto';

              return (
                <article
                  key={project.id}
                  className="portfolio-card group relative bg-[#fdfbf7] rounded-[12px] border border-[rgba(31,27,22,0.09)] overflow-hidden shadow-[0_1px_2px_rgba(31,27,22,0.05)]"
                >
                  <div className="relative overflow-hidden bg-[#efe9df]">
                    <a
                      href={project.behanceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full no-underline"
                    >
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        loading="lazy"
                        className="w-full h-auto block"
                      />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setIsImageLoading(false);
                        setLightboxIndex(index);
                      }}
                      aria-label={`Vista previa de ${project.title}`}
                      className="btn-press absolute top-3 right-3 w-8 h-8 rounded-[8px] bg-[#161513]/80 hover:bg-[#161513] text-[#efe9de] border border-[rgba(239,233,222,0.16)] inline-flex items-center justify-center cursor-pointer opacity-90 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150"
                    >
                      <Maximize2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="p-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <a
                        href={project.behanceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[15px] font-medium leading-[1.35] text-[#1f1b16] hover:text-[#a80000] no-underline transition-colors duration-150 truncate"
                      >
                        {project.title}
                      </a>
                      <p className="text-[13px] text-[#5e554a] m-0 mt-1">
                        {categoryLabel}
                      </p>
                    </div>
                    <a
                      href={project.behanceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir ${project.title} en Behance`}
                      className="w-8 h-8 rounded-[8px] text-[#766d61] hover:text-[#1f1b16] hover:bg-[#efe9df] inline-flex items-center justify-center shrink-0 transition-colors duration-150"
                    >
                      <ExternalLink className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </main>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          ALICARI LABS — Asymmetric 12-col editorial showcase
          ═══════════════════════════════════════════════════════════════ */}
      <section
        id="alicari-labs"
        aria-labelledby="labs-heading"
        className="w-full bg-[#efe9df]/60 border-y border-[rgba(31,27,22,0.09)] py-16 md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12">
          {/* Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-10 mb-10 border-b border-[rgba(31,27,22,0.09)]">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 mb-3">
                <span className="font-mono-meta text-[12px] text-[#a80000]">02</span>
                <span className="text-[13px] text-[#5e554a]">Productos propios</span>
              </div>
              <h2
                id="labs-heading"
                className="text-[28px] md:text-[40px] font-medium leading-[1.1] tracking-[-0.02em] text-[#1f1b16] m-0"
              >
                Alicari Labs
              </h2>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
              <p className="text-[15px] leading-[1.6] text-[#5e554a] m-0 lg:text-right max-w-[30rem]">
                Sistemas web diseñados y construidos de punta a punta: arquitectura de producto, automatización y experiencia de usuario.
              </p>
              <a
                href="/labs2027/"
                className="btn-press h-10 px-4 rounded-[8px] bg-[#1f1b16] hover:bg-[#352f28] text-[#fdfbf7] text-[14px] font-medium no-underline inline-flex items-center gap-2"
              >
                <span>Explorar Alicari Labs</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Asymmetric Grid: 1 featured system (7 cols) + 2 compact stacked (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Featured Lab Card */}
            <article className="lg:col-span-7 bg-[#fdfbf7] rounded-[16px] border border-[rgba(31,27,22,0.09)] p-6 md:p-8 flex flex-col justify-between shadow-[0_1px_2px_rgba(31,27,22,0.05)]">
              <div>
                <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-[rgba(31,27,22,0.09)]">
                  <div
                    className={`px-4 py-2 rounded-[8px] border inline-flex items-center ${
                      featuredLab.logoBg === 'dark'
                        ? 'bg-[#161513] border-[#161513]'
                        : 'bg-[#f7f4ee] border-[rgba(31,27,22,0.09)]'
                    }`}
                  >
                    <img
                      src={featuredLab.logo}
                      alt={`Logotipo de ${featuredLab.name}`}
                      style={{ height: featuredLab.logoHeight, width: 'auto' }}
                      className="block max-w-[140px] object-contain"
                      loading="lazy"
                    />
                  </div>
                  <span className="font-mono-meta text-[12px] text-[#766d61]">
                    Sistema {featuredLab.index}
                  </span>
                </div>

                <p className="text-[13px] text-[#5e554a] m-0 mb-2">
                  {featuredLab.category}
                </p>
                <h3 className="text-[24px] md:text-[28px] font-medium leading-[1.2] tracking-[-0.02em] text-[#1f1b16] m-0 mb-3">
                  {featuredLab.name}
                </h3>
                <p className="text-[15px] leading-[1.6] text-[#5e554a] m-0 mb-6 max-w-[38rem]">
                  {featuredLab.description}
                </p>

                <div className="mb-8">
                  <TechLogoRow items={featuredLab.techLogos} />
                </div>
              </div>

              <div className="pt-5 border-t border-[rgba(31,27,22,0.09)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[14px] font-medium text-[#1f1b16]">
                  <span className="w-2 h-2 rounded-full bg-[#cc0000] shrink-0" aria-hidden="true" />
                  <span>{featuredLab.highlight}</span>
                </div>

                <a
                  href={featuredLab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press h-10 px-4 rounded-[8px] bg-[#efe9df] hover:bg-[#1f1b16] text-[#1f1b16] hover:text-[#fdfbf7] font-mono-meta text-[13px] no-underline inline-flex items-center justify-between gap-3"
                  aria-label={`Visitar ${featuredLab.name} en ${featuredLab.domain}`}
                >
                  <span>{featuredLab.domain}</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* Secondary Lab Cards (stacked) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {secondaryLabs.map((system) => (
                <article
                  key={system.id}
                  className="flex-1 bg-[#fdfbf7] rounded-[16px] border border-[rgba(31,27,22,0.09)] p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(31,27,22,0.05)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-[rgba(31,27,22,0.09)]">
                      <div
                        className={`px-3 py-2 rounded-[8px] border inline-flex items-center ${
                          system.logoBg === 'dark'
                            ? 'bg-[#161513] border-[#161513]'
                            : 'bg-[#f7f4ee] border-[rgba(31,27,22,0.09)]'
                        }`}
                      >
                        <img
                          src={system.logo}
                          alt={`Logotipo de ${system.name}`}
                          style={{ height: system.logoHeight, width: 'auto' }}
                          className="block max-w-[132px] object-contain"
                          loading="lazy"
                        />
                      </div>
                      <span className="font-mono-meta text-[12px] text-[#766d61]">
                        Sistema {system.index}
                      </span>
                    </div>

                    <p className="text-[13px] text-[#5e554a] m-0 mb-1">
                      {system.category}
                    </p>
                    <h3 className="text-[20px] font-medium leading-[1.25] tracking-[-0.01em] text-[#1f1b16] m-0 mb-2">
                      {system.name}
                    </h3>
                    <p className="text-[14px] leading-[1.55] text-[#5e554a] m-0 mb-4">
                      {system.description}
                    </p>
                    <TechLogoRow items={system.techLogos} className="mb-5" />
                  </div>

                  <div className="pt-4 border-t border-[rgba(31,27,22,0.09)] flex items-center justify-between gap-3">
                    <span className="text-[13px] font-medium text-[#1f1b16]">
                      {system.highlight}
                    </span>
                    <a
                      href={system.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press h-9 px-3 rounded-[8px] bg-[#efe9df] hover:bg-[#1f1b16] text-[#1f1b16] hover:text-[#fdfbf7] font-mono-meta text-[12px] no-underline inline-flex items-center gap-2 shrink-0"
                      aria-label={`Visitar ${system.name} en ${system.domain}`}
                    >
                      <span>{system.domain}</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CTA — Calm dark warm editorial panel (replaces blurred blobs)
          ═══════════════════════════════════════════════════════════════ */}
      <section className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12">
          <div className="relative bg-[#161513] text-[#efe9de] rounded-[20px] border border-[rgba(239,233,222,0.08)] overflow-hidden p-8 md:p-12 lg:p-16">
            {/* Signature 2px red top rule */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 w-24 h-[2px] bg-[#cc0000]"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <p className="font-mono-meta text-[12px] text-[#aaa398] m-0 mb-3">
                  03 · Disponibilidad para nuevos proyectos
                </p>
                <h2 className="text-[28px] md:text-[40px] font-medium leading-[1.12] tracking-[-0.02em] text-[#efe9de] m-0 mb-4">
                  ¿Tenés un proyecto en mente?
                </h2>
                <p className="text-[16px] leading-[1.6] text-[#aaa398] m-0 max-w-[34rem]">
                  Contame qué necesitás diseñar o construir. Respondo en menos de dos días hábiles desde Buenos Aires.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row lg:justify-end gap-3">
                <button
                  type="button"
                  onClick={openContact}
                  className="btn-press h-12 px-6 rounded-[8px] bg-[#efe9de] hover:bg-[#fdfbf7] text-[#161513] text-[15px] font-medium border-0 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>Escribir un mensaje</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </button>

                <a
                  href="mailto:licari.multimedios@gmail.com"
                  className="btn-press h-12 px-5 rounded-[8px] bg-[#262421] hover:bg-[#322f2b] text-[#efe9de] text-[14px] font-normal border border-[rgba(239,233,222,0.1)] no-underline inline-flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4 text-[#aaa398]" strokeWidth={1.5} aria-hidden="true" />
                  <span>Email directo</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER — Quiet dark warm bar
          ═══════════════════════════════════════════════════════════════ */}
      <footer className="mt-auto bg-[#161513] text-[#efe9de] border-t border-[rgba(239,233,222,0.08)]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <a href="#inicio" className="inline-block no-underline" aria-label="ALICARI">
              <img
                src="/images/logo-alicari-04-04.svg"
                alt="ALICARI"
                className="h-5 w-auto block"
              />
            </a>
            <span className="font-mono-meta text-[12px] text-[#8a847a]">
              Buenos Aires, Argentina
            </span>
          </div>

          <ul className="list-none m-0 p-0 flex flex-wrap items-center gap-6">
            <li>
              <a
                href="#portfolio"
                className="text-[14px] text-[#aaa398] hover:text-[#efe9de] no-underline transition-colors duration-150"
              >
                Portfolio
              </a>
            </li>
            <li>
              <a
                href="/conoceme2027/"
                className="text-[14px] text-[#aaa398] hover:text-[#efe9de] no-underline transition-colors duration-150"
              >
                Conóceme
              </a>
            </li>
            <li>
              <a
                href="#alicari-labs"
                className="text-[14px] text-[#aaa398] hover:text-[#efe9de] no-underline transition-colors duration-150"
              >
                Labs
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={openContact}
                className="bg-transparent border-0 p-0 text-[14px] text-[#aaa398] hover:text-[#efe9de] cursor-pointer transition-colors duration-150"
              >
                Contacto
              </button>
            </li>
          </ul>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════════════════════════
          LIGHTBOX VIEWER
          ═══════════════════════════════════════════════════════════════ */}
      {activeLightboxProject && (
        <div
          className="fixed inset-0 z-50 bg-[#161513]/95 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Visor de proyecto"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className="h-16 px-6 flex items-center justify-between border-b border-[rgba(239,233,222,0.08)] shrink-0">
            <span className="font-mono-meta text-[13px] text-[#aaa398]">
              {lightboxIndex !== null
                ? `${formatIndex(lightboxIndex + 1)} / ${formatIndex(filteredProjects.length)}`
                : ''}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Cerrar visor"
              className="btn-press w-9 h-9 rounded-[8px] bg-transparent hover:bg-[#262421] text-[#efe9de] border border-[rgba(239,233,222,0.12)] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div
            className="flex-1 relative flex items-center justify-center px-16 py-6 overflow-hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            <button
              type="button"
              onClick={goToPrev}
              disabled={lightboxIndex === null || lightboxIndex <= 0}
              aria-label="Proyecto anterior"
              className="btn-press absolute left-4 w-10 h-10 rounded-[8px] bg-[#262421] hover:bg-[#322f2b] disabled:opacity-25 text-[#efe9de] border border-[rgba(239,233,222,0.12)] inline-flex items-center justify-center cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <img
              src={activeLightboxProject.imageUrl}
              alt={activeLightboxProject.title}
              onLoad={() => setIsImageLoading(false)}
              className={`max-w-full max-h-full object-contain rounded-[8px] transition-opacity duration-200 ${
                isImageLoading ? 'opacity-0' : 'opacity-100'
              }`}
            />

            <button
              type="button"
              onClick={goToNext}
              disabled={
                lightboxIndex === null ||
                lightboxIndex >= filteredProjects.length - 1
              }
              aria-label="Siguiente proyecto"
              className="btn-press absolute right-4 w-10 h-10 rounded-[8px] bg-[#262421] hover:bg-[#322f2b] disabled:opacity-25 text-[#efe9de] border border-[rgba(239,233,222,0.12)] inline-flex items-center justify-center cursor-pointer disabled:cursor-default"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="px-6 py-4 border-t border-[rgba(239,233,222,0.08)] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div>
              <p className="text-[15px] font-medium text-[#efe9de] m-0">
                {activeLightboxProject.title}
              </p>
              <p className="text-[13px] text-[#aaa398] m-0">
                {CATEGORY_LABELS[activeLightboxProject.category] || 'Behance'}
              </p>
            </div>
            <a
              href={activeLightboxProject.behanceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press h-9 px-4 rounded-[8px] bg-[#efe9de] hover:bg-[#fdfbf7] text-[#161513] text-[14px] font-medium no-underline inline-flex items-center gap-2"
            >
              <span>Abrir en Behance</span>
              <ExternalLink className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          CONTACT MODAL
          ═══════════════════════════════════════════════════════════════ */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#161513]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <div className="w-full max-w-[780px] bg-[#fdfbf7] rounded-[20px] border border-[rgba(31,27,22,0.12)] shadow-[0_8px_24px_rgba(31,27,22,0.16)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[rgba(31,27,22,0.09)] flex items-center justify-between">
              <span
                id="contact-modal-title"
                className="text-[15px] font-medium text-[#1f1b16]"
              >
                Contacto
              </span>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Cerrar ventana de contacto"
                className="btn-press w-9 h-9 rounded-[8px] bg-transparent hover:bg-[#efe9df] text-[#5e554a] hover:text-[#1f1b16] border-0 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
              <form onSubmit={handleContactSubmit} noValidate className="md:col-span-7 flex flex-col gap-4">
                <div>
                  <h3 className="text-[22px] font-medium text-[#1f1b16] m-0 mb-1">
                    Enviar un mensaje
                  </h3>
                  <p className="text-[14px] text-[#5e554a] m-0">
                    Respondo en menos de dos días hábiles. Si es urgente, indicalo en el mensaje.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="t27-name"
                      className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                    >
                      Nombre
                    </label>
                    <input
                      id="t27-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Tu nombre"
                      className="w-full h-10 px-3 rounded-[8px] bg-[#f7f4ee] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1f1b16]"
                    />
                    {formErrors.name && (
                      <p className="text-[12px] text-[#dc2626] m-0 mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="t27-email"
                      className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="t27-email"
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="nombre@dominio.com"
                      className="w-full h-10 px-3 rounded-[8px] bg-[#f7f4ee] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1f1b16]"
                    />
                    {formErrors.email && (
                      <p className="text-[12px] text-[#dc2626] m-0 mt-1">{formErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="t27-subject"
                    className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                  >
                    Tipo de consulta
                  </label>
                  <select
                    id="t27-subject"
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] bg-[#f7f4ee] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1f1b16]"
                  >
                    <option value="">Seleccioná una disciplina</option>
                    <option value="Diseño UX/UI">Diseño UX/UI</option>
                    <option value="Branding e identidad">Branding e identidad</option>
                    <option value="Diseño multimedia">Diseño multimedia</option>
                    <option value="Desarrollo web">Desarrollo web</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="t27-message"
                    className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                  >
                    Mensaje
                  </label>
                  <textarea
                    id="t27-message"
                    rows={4}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Contame sobre el proyecto y plazos estimados"
                    className="w-full p-3 rounded-[8px] bg-[#f7f4ee] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1f1b16] resize-y"
                  />
                  {formErrors.message && (
                    <p className="text-[12px] text-[#dc2626] m-0 mt-1">{formErrors.message}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    className="btn-press h-11 px-5 rounded-[8px] bg-[#1f1b16] hover:bg-[#352f28] text-[#fdfbf7] text-[14px] font-medium border-0 cursor-pointer"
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
                className="md:col-span-5 md:border-l md:border-[rgba(31,27,22,0.09)] md:pl-6 flex flex-col gap-6"
              >
                <div>
                  <p className="text-[12px] font-mono-meta text-[#766d61] m-0 mb-1.5">
                    Disponibilidad
                  </p>
                  <div className="inline-flex items-center gap-2 text-[14px] text-[#1f1b16]">
                    <span className="w-2 h-2 rounded-full bg-[#16a34a]" aria-hidden="true" />
                    <span>Disponible para nuevos proyectos</span>
                  </div>
                </div>

                <div>
                  <p className="text-[12px] font-mono-meta text-[#766d61] m-0 mb-1.5">
                    Email
                  </p>
                  <a
                    href="mailto:licari.multimedios@gmail.com"
                    className="text-[14px] text-[#1f1b16] hover:text-[#a80000] no-underline break-all transition-colors duration-150"
                  >
                    licari.multimedios@gmail.com
                  </a>
                </div>

                <div>
                  <p className="text-[12px] font-mono-meta text-[#766d61] m-0 mb-1.5">
                    Ubicación
                  </p>
                  <p className="text-[14px] text-[#1f1b16] m-0 inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#766d61]" strokeWidth={1.5} aria-hidden="true" />
                    <span>Buenos Aires, Argentina</span>
                  </p>
                </div>

                <div>
                  <p className="text-[12px] font-mono-meta text-[#766d61] m-0 mb-2">
                    Perfiles
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href="https://behance.net/alicari"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press h-9 px-3 rounded-[8px] bg-[#efe9df] hover:bg-[#1f1b16] text-[#1f1b16] hover:text-[#fdfbf7] text-[13px] font-medium no-underline inline-flex items-center gap-1.5"
                    >
                      <span>Behance</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    <a
                      href="https://linkedin.com/in/alicari/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press h-9 px-3 rounded-[8px] bg-[#efe9df] hover:bg-[#1f1b16] text-[#1f1b16] hover:text-[#fdfbf7] text-[13px] font-medium no-underline inline-flex items-center gap-1.5"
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
