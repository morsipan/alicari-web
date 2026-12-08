import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Mail,
  MapPin,
  Menu,
  X,
} from 'lucide-react';

interface ApproachItem {
  index: string;
  title: string;
  description: string;
}

interface Milestone {
  index: string;
  period: string;
  title: string;
  description: string;
  tag: string;
}

interface CareerStat {
  value: string;
  label: string;
}

const APPROACH_ITEMS: ApproachItem[] = [
  {
    index: '01',
    title: 'Investigación profunda',
    description:
      'Dedico tiempo a entender la esencia de cada marca y usuario antes de diseñar. Un buen diseño nace de preguntas correctas y un análisis riguroso.',
  },
  {
    index: '02',
    title: 'Estética interactiva',
    description:
      'Creo interfaces responsivas, optimizadas y accesibles. El criterio visual y el código limpio van de la mano para lograr una experiencia clara.',
  },
  {
    index: '03',
    title: 'Diseño con propósito',
    description:
      'Evito los elementos decorativos innecesarios. Cada color, tipografía o micro-interacción cumple un rol específico para comunicar y guiar al usuario.',
  },
];

const MILESTONES: Milestone[] = [
  {
    index: '01',
    period: '1985 — 1992',
    title: 'Primeros pasos e informática',
    description:
      'Nacimiento en Buenos Aires. A los 7 años llega mi primera computadora, despertando una curiosidad constante por desarmar lógica en archivos de texto ejecutables.',
    tag: 'Curiosidad nativa',
  },
  {
    index: '02',
    period: '1997 — 2003',
    title: 'Bocetado de vocación',
    description:
      'Presentaciones animadas en secundaria y el salto a Photoshop, Flash 4 y Dreamweaver de forma autodidacta. Egreso y lanzamiento de mi primer sitio web y arte de discos freelance.',
    tag: 'Diseño independiente',
  },
  {
    index: '03',
    period: '2004 — 2010',
    title: 'Procesos industriales y academia',
    description:
      'Estudios de Diseño Multimedial en la Escuela Da Vinci. Experiencia en control de calidad textil (KL Hurley), automatización ofimática masiva (Génesis) y gestión web, administración y radio comercial (Colegio Grilli).',
    tag: 'Escuela Da Vinci',
  },
  {
    index: '04',
    period: '2011 — 2012',
    title: 'Etapa latinoamericana y desafíos técnicos',
    description:
      'Diseño web internacional en Río de Janeiro migrando animaciones Flash a entornos nativos CSS y SVG. Recepción bilingüe y servicios freelance de fotografía gastronómica y diseño editorial en Perú y Ecuador.',
    tag: 'Experiencia regional',
  },
  {
    index: '05',
    period: '2013 — 2017',
    title: 'Lanzamiento de marca propia',
    description:
      'Consolidación de la firma autónoma Alicari, cubriendo proyectos de diseño web responsivo, identidad corporativa y producciones en video multimedia para pantallas LED urbanas.',
    tag: 'Alicari autónomo',
  },
  {
    index: '06',
    period: '2018 — Presente',
    title: 'Ecosistema remoto y producto digital',
    description:
      'Desarrollador remoto internacional para Conligo (Hong Kong). Maquetado de interfaces de alta fidelidad, comportamientos lógicos y animaciones complejas en React y TypeScript.',
    tag: 'React y TypeScript',
  },
];

const CAREER_STATS: CareerStat[] = [
  { value: '20', label: 'Años activo' },
  { value: '+100', label: 'Proyectos' },
  { value: '+40', label: 'Consultorías realizadas' },
  { value: '+95%', label: 'Satisfacción del cliente' },
];

export function App() {
  const [timelineExpanded, setTimelineExpanded] = useState(true);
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

  useEffect(() => {
    document.body.style.overflow = contactOpen ? 'hidden' : '';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && contactOpen) setContactOpen(false);
    };
    if (contactOpen) window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [contactOpen]);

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

    const subjectLabel = formSubject || 'Consulta desde Conóceme';
    const body = encodeURIComponent(
      `Nombre: ${formName}\nEmail: ${formEmail}\nAsunto: ${subjectLabel}\n\n${formMessage}`,
    );
    window.location.href = `mailto:licari.multimedios@gmail.com?subject=${encodeURIComponent(
      `[Alicari] ${subjectLabel}`,
    )}&body=${body}`;
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4ee] text-[#1f1b16]">
      {/* ═══════════════════════════════════════════════════════════════
          NAVIGATION — 64px quiet sticky bar
          ═══════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 bg-[#f7f4ee]/95 backdrop-blur-sm border-b border-[rgba(31,27,22,0.09)]">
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
              className="text-[15px] font-normal text-[#5e554a] hover:text-[#1f1b16] no-underline py-1 border-b-2 border-transparent transition-colors duration-150"
            >
              Portfolio
            </a>
            <a
              href="#inicio"
              aria-current="page"
              className="text-[15px] font-medium text-[#1f1b16] no-underline py-1 border-b-2 border-[#cc0000] transition-colors duration-150"
            >
              Conóceme
            </a>
            <a
              href="/labs2027/"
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

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[rgba(31,27,22,0.09)] bg-[#fdfbf7] px-6 py-4">
            <ul className="list-none m-0 p-0 flex flex-col gap-1">
              <li>
                <a
                  href="/test2027/"
                  className="flex items-center h-11 text-[15px] font-normal text-[#5e554a] no-underline"
                >
                  Portfolio
                </a>
              </li>
              <li>
                <a
                  href="#inicio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center h-11 text-[15px] font-medium text-[#1f1b16] no-underline"
                >
                  Conóceme
                </a>
              </li>
              <li>
                <a
                  href="/labs2027/"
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

      <main id="inicio" className="flex-1">
        {/* ═══════════════════════════════════════════════════════════════
            HERO + PORTRAIT & BIO (Asymmetric 5 / 7 Editorial Split)
            ═══════════════════════════════════════════════════════════════ */}
        <section className="w-full border-b border-[rgba(31,27,22,0.09)]">
          <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 py-12 md:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Portrait Moment (5 cols) */}
              <div className="lg:col-span-5 enter-rise">
                <figure className="m-0 bg-[#fdfbf7] rounded-[16px] border border-[rgba(31,27,22,0.09)] p-4 shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
                  <div className="overflow-hidden rounded-[12px] bg-[#efe9df] aspect-[3/4]">
                    <img
                      src="/images/about-me.png"
                      alt="Retrato de Agustín Licari"
                      loading="eager"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <figcaption className="pt-4 px-2 pb-1 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[15px] font-medium text-[#1f1b16] m-0">
                        Agustín Licari
                      </p>
                      <p className="font-mono-meta text-[12px] text-[#766d61] m-0 mt-0.5">
                        Buenos Aires, Argentina
                      </p>
                    </div>
                    <img
                      src="/images/logo-alicari-05.svg"
                      alt="ALICARI"
                      className="h-4 w-auto block opacity-85"
                    />
                  </figcaption>
                </figure>
              </div>

              {/* Editorial Bio & Heading (7 cols) */}
              <div className="lg:col-span-7 flex flex-col items-start lg:pt-4">
                <div className="enter-rise flex items-center gap-3 mb-6">
                  <span aria-hidden="true" className="w-6 h-[2px] bg-[#cc0000] shrink-0" />
                  <span className="font-mono-meta text-[12px] text-[#5e554a]">
                    01 · Diseño y estrategia
                  </span>
                </div>

                <h1 className="enter-rise enter-delay-1 text-[36px] sm:text-[48px] lg:text-[56px] font-medium leading-[1.06] tracking-[-0.03em] text-[#1f1b16] m-0 mb-8 max-w-[16ch]">
                  Diseño multimedia, interfaces y código con criterio
                </h1>

                <div className="enter-rise enter-delay-2 space-y-5 max-w-[38rem] text-[16px] leading-[1.7] text-[#3a342d]">
                  <p className="m-0">
                    Soy diseñador y desarrollador multimedia enfocado en crear productos interactivos e identidades claras, trabajando en la intersección entre creatividad, tecnología y diseño centrado en el usuario.
                  </p>
                  <p className="m-0">
                    Cada proyecto es una oportunidad para conectar con las audiencias de forma honesta y efectiva. Acompaño a mis clientes en todo el proceso estratégico y creativo, desde la conceptualización hasta la implementación técnica final.
                  </p>
                  <p className="m-0">
                    Actualmente trabajo de forma independiente con equipos y marcas de todo el mundo en proyectos de branding, diseño de interfaces (UX/UI) y desarrollo front-end.
                  </p>
                </div>

                <div className="enter-rise enter-delay-3 flex flex-wrap items-center gap-3 mt-8">
                  <button
                    type="button"
                    onClick={openContact}
                    className="btn-press h-12 px-5 rounded-[8px] bg-[#1f1b16] hover:bg-[#352f28] text-[#fdfbf7] text-[15px] font-medium border-0 cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Escribime</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>

                  <a
                    href="/test2027/"
                    className="btn-press h-12 px-5 rounded-[8px] bg-[#efe9df] hover:bg-[#e5ddd0] text-[#1f1b16] text-[15px] font-medium border border-[rgba(31,27,22,0.12)] no-underline inline-flex items-center gap-2"
                  >
                    <span>Ver portfolio</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
            CAREER STATS — Quiet 4-column tabular-nums strip
            ═══════════════════════════════════════════════════════════════ */}
        <section
          aria-label="Indicadores de trayectoria"
          className="w-full border-b border-[rgba(31,27,22,0.09)] bg-[#fdfbf7]/70"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 py-10 md:py-12">
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-8 m-0">
              {CAREER_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="border-l-2 border-[rgba(31,27,22,0.12)] pl-5"
                >
                  <dd className="font-mono-meta text-[32px] md:text-[36px] font-medium leading-none text-[#1f1b16] m-0">
                    {stat.value}
                  </dd>
                  <dt className="text-[14px] text-[#5e554a] mt-2">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
            ENFOQUE (APPROACH) — Asymmetric 12-col editorial grid
            ═══════════════════════════════════════════════════════════════ */}
        <section className="w-full py-16 md:py-24 border-b border-[rgba(31,27,22,0.09)]">
          <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left section header (4 cols) */}
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3 mb-3">
                  <span className="font-mono-meta text-[12px] text-[#a80000]">02</span>
                  <span className="text-[13px] text-[#5e554a]">Forma de trabajo</span>
                </div>
                <h2 className="text-[28px] md:text-[36px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1f1b16] m-0 mb-3">
                  Enfoque
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#5e554a] m-0 max-w-[24rem]">
                  Tres principios que guían cada decisión visual y técnica, desde el primer boceto hasta el deploy.
                </p>
              </div>

              {/* Right principles stack (8 cols) */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {APPROACH_ITEMS.map((item, idx) => (
                  <article
                    key={item.index}
                    className={`bg-[#fdfbf7] rounded-[16px] border border-[rgba(31,27,22,0.09)] p-6 shadow-[0_1px_2px_rgba(31,27,22,0.05)] ${
                      idx === 0 ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <span className="font-mono-meta text-[12px] text-[#a80000] block mb-3">
                      {item.index}
                    </span>
                    <h3 className="text-[20px] font-medium leading-[1.25] tracking-[-0.01em] text-[#1f1b16] m-0 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-[#5e554a] m-0 max-w-[42rem]">
                      {item.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
            TRAYECTORIA — Clean chronological ledger (1985 — Presente)
            ═══════════════════════════════════════════════════════════════ */}
        <section
          aria-labelledby="trajectory-heading"
          className="w-full py-16 md:py-24 bg-[#efe9df]/55 border-b border-[rgba(31,27,22,0.09)]"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 mb-8 border-b border-[rgba(31,27,22,0.09)]">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="font-mono-meta text-[12px] text-[#a80000]">03</span>
                  <span className="text-[13px] text-[#5e554a]">1985 — Presente</span>
                </div>
                <h2
                  id="trajectory-heading"
                  className="text-[28px] md:text-[36px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1f1b16] m-0"
                >
                  Mi camino: recorrido de vida
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setTimelineExpanded((v) => !v)}
                aria-expanded={timelineExpanded}
                className="btn-press h-10 px-4 rounded-[8px] bg-[#fdfbf7] hover:bg-[#efe9df] text-[#1f1b16] text-[14px] font-medium border border-[rgba(31,27,22,0.12)] cursor-pointer inline-flex items-center gap-2 self-start sm:self-auto"
              >
                <span>{timelineExpanded ? 'Contraer trayectoria' : 'Ver trayectoria'}</span>
                {timelineExpanded ? (
                  <ChevronUp className="w-4 h-4 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            </div>

            {timelineExpanded && (
              <ol className="list-none m-0 p-0 divide-y divide-[rgba(31,27,22,0.09)] bg-[#fdfbf7] rounded-[16px] border border-[rgba(31,27,22,0.09)] overflow-hidden shadow-[0_1px_2px_rgba(31,27,22,0.05)]">
                {MILESTONES.map((item) => (
                  <li
                    key={item.index}
                    className="p-6 md:px-8 md:py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                  >
                    <div className="md:col-span-3 flex items-center md:flex-col md:items-start justify-between gap-2">
                      <span className="font-mono-meta text-[13px] font-medium text-[#a80000]">
                        {item.period}
                      </span>
                      <span className="px-2 py-0.5 rounded-[4px] font-mono-meta text-[12px] bg-[#f7f4ee] text-[#5e554a] border border-[rgba(31,27,22,0.09)]">
                        {item.tag}
                      </span>
                    </div>

                    <div className="md:col-span-9">
                      <h3 className="text-[19px] font-medium leading-[1.3] text-[#1f1b16] m-0 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-[15px] leading-[1.6] text-[#5e554a] m-0 max-w-[44rem]">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
            CTA — Single grounded warm-ink panel (no double CTA, no blobs)
            ═══════════════════════════════════════════════════════════════ */}
        <section className="w-full py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12">
            <div className="relative bg-[#161513] text-[#efe9de] rounded-[20px] border border-[rgba(239,233,222,0.08)] overflow-hidden p-8 md:p-12 lg:p-16">
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 w-24 h-[2px] bg-[#cc0000]"
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <p className="font-mono-meta text-[12px] text-[#aaa398] m-0 mb-3">
                    04 · Disponibilidad para nuevos proyectos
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
      </main>

      {/* ═══════════════════════════════════════════════════════════════
          FOOTER — Quiet dark warm bar
          ═══════════════════════════════════════════════════════════════ */}
      <footer className="mt-auto bg-[#161513] text-[#efe9de] border-t border-[rgba(239,233,222,0.08)]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-8 lg:px-12 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <a href="/test2027/" className="inline-block no-underline" aria-label="ALICARI">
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
                href="/test2027/"
                className="text-[14px] text-[#aaa398] hover:text-[#efe9de] no-underline transition-colors duration-150"
              >
                Portfolio
              </a>
            </li>
            <li>
              <a
                href="#inicio"
                className="text-[14px] font-medium text-[#efe9de] no-underline"
              >
                Conóceme
              </a>
            </li>
            <li>
              <a
                href="/labs2027/"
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
          CONTACT MODAL
          ═══════════════════════════════════════════════════════════════ */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#161513]/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-contact-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <div className="w-full max-w-[780px] bg-[#fdfbf7] rounded-[20px] border border-[rgba(31,27,22,0.12)] shadow-[0_8px_24px_rgba(31,27,22,0.16)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[rgba(31,27,22,0.09)] flex items-center justify-between">
              <span
                id="about-contact-modal-title"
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
                      htmlFor="c27-name"
                      className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                    >
                      Nombre
                    </label>
                    <input
                      id="c27-name"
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
                      htmlFor="c27-email"
                      className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="c27-email"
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
                    htmlFor="c27-subject"
                    className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                  >
                    Tipo de consulta
                  </label>
                  <select
                    id="c27-subject"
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
                    htmlFor="c27-message"
                    className="block text-[13px] font-medium text-[#1f1b16] mb-1.5"
                  >
                    Mensaje
                  </label>
                  <textarea
                    id="c27-message"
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
