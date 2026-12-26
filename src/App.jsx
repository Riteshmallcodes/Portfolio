import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BlackHole from './components/BlackHole.jsx';
import Starfield from './components/Starfield.jsx';
import ParticleDisk from './components/ParticleDisk.jsx';
import { ROLES, SKILLS, SKILL_GROUPS, SERVICES, PROJECTS, JOURNEY } from './data.js';
import { buildMailto, CONTACT_EMAIL } from './lib/mailto.js';

gsap.registerPlugin(ScrollTrigger);

const GITHUB = 'https://github.com/Riteshmallcodes';
const INSTAGRAM = 'https://www.instagram.com/money.mantra.hindi/';
const NAV = [
  ['About', '#about'],
  ['Services', '#services'],
  ['Skills', '#skills'],
  ['Projects', '#projects'],
  ['Journey', '#journey'],
  ['Contact', '#contact'],
];

/* ---------- small pieces ---------- */

function SparkleIcon({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2l1.9 6.6L20.5 10l-6.6 1.9L12 18.5l-1.9-6.6L3.5 10l6.6-1.4L12 2zM19 15l.8 2.7L22.5 18.5l-2.7.8L19 22l-.8-2.7-2.7-.8 2.7-.8L19 15z" />
    </svg>
  );
}

function Badge({ children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200 backdrop-blur">
      <SparkleIcon className="h-3 w-3 text-fuchsia-300" />
      {children}
    </span>
  );
}

function SectionHead({ badge, title, sub }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center" data-reveal>
      <Badge>{badge}</Badge>
      <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">{title}</h2>
      {sub ? <p className="mt-4 text-[15px] leading-relaxed text-slate-400">{sub}</p> : null}
    </div>
  );
}

/** Twinkling sparkle dots scattered inside a section. */
function Sparkles({ count = 26 }) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        const frac = (n) => {
          const v = Math.sin(seed * n) * 10000;
          return v - Math.floor(v);
        };
        return {
          left: `${frac(1.3) * 100}%`,
          top: `${frac(2.7) * 100}%`,
          size: 2 + frac(4.1) * 3,
          delay: `${frac(5.9) * 4}s`,
          dur: `${2.4 + frac(7.3) * 3}s`,
        };
      }),
    [count],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {dots.map((d, i) => (
        <span
          key={i}
          className="sparkle-dot"
          style={{ left: d.left, top: d.top, width: d.size, height: d.size, animationDelay: d.delay, animationDuration: d.dur }}
        />
      ))}
    </div>
  );
}

function useTypewriter(words) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let word = 0;
    let char = words[0].length;
    let deleting = true;
    let timer;
    const step = () => {
      const current = words[word];
      if (deleting) {
        char -= 1;
        setText(current.slice(0, char));
        if (char === 0) {
          deleting = false;
          word = (word + 1) % words.length;
          timer = setTimeout(step, 350);
          return;
        }
        timer = setTimeout(step, 38);
      } else {
        char += 1;
        setText(words[word].slice(0, char));
        if (char === words[word].length) {
          deleting = true;
          timer = setTimeout(step, 2100);
          return;
        }
        timer = setTimeout(step, 72);
      }
    };
    timer = setTimeout(step, 2200);
    return () => clearTimeout(timer);
  }, [words]);
  return text;
}

function Counter({ value }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const k = Math.min(1, (now - start) / 1300);
          setShown(Math.round(value * (1 - (1 - k) ** 3)));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return <span ref={ref}>{shown}</span>;
}

/* ---------- navbar ---------- */

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-violet-400/10 bg-[#030014]/80 backdrop-blur-xl' : ''}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5 font-display text-lg font-bold text-white">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-sm shadow-lg shadow-violet-600/40">R</span>
          Ritesh<span className="text-violet-400">.</span>
        </a>
        <nav className="hidden items-center gap-7 text-sm text-slate-300 md:flex" aria-label="Main">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="transition hover:text-white">{label}</a>
          ))}
          <a href={GITHUB} target="_blank" rel="noreferrer" className="rounded-full border border-violet-400/40 bg-violet-500/10 px-4 py-2 font-medium text-violet-100 transition hover:bg-violet-500/25">
            GitHub
          </a>
        </nav>
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-white md:hidden"
          aria-expanded={open}
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open ? (
        <nav className="border-t border-violet-400/10 bg-[#030014]/95 px-5 py-4 backdrop-blur-xl md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1 text-[15px] text-slate-200">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-violet-500/10">{label}</a>
            ))}
            <a href={GITHUB} target="_blank" rel="noreferrer" className="rounded-lg px-3 py-2.5 text-violet-200 hover:bg-violet-500/10">GitHub ↗</a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

/* ---------- hero ---------- */

function Hero() {
  const role = useTypewriter(ROLES);
  return (
    <section id="top" className="relative overflow-hidden">
      <BlackHole className="absolute inset-0 h-full w-full" />
      <ParticleDisk className="pointer-events-none absolute inset-0" />
      <Sparkles count={34} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030014]/85 via-[#030014]/30 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#030014]" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-72 sm:px-8 lg:justify-center lg:pb-16 lg:pt-28">
        <div className="max-w-2xl" data-hero>
          <Badge>Full-Stack Developer · <span className="hidden sm:inline">Gorakhpur,&nbsp;</span>India</Badge>
          <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
            Hi, I&apos;m{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">Ritesh Kumar Mall</span>
          </h1>
          <p className="mt-5 font-display text-xl font-semibold text-slate-200 sm:text-2xl">
            I&apos;m a{' '}
            <span className="text-violet-300">
              {role}
              <span className="caret" aria-hidden="true" />
            </span>
          </p>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base">
            I build small tools that solve real problems — exam-form helpers, finance calculators and AI
            products that run fast, work on any phone, and respect your privacy.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <a href="#contact" className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-violet-700/40 transition hover:shadow-violet-500/50 hover:brightness-110">
              Book a Project
            </a>
            <a href="#projects" className="rounded-full border border-violet-300/30 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10">
              View Work
            </a>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-4 sm:mt-12 sm:flex sm:flex-wrap sm:gap-x-12">
            {[
              [4, 'Live projects'],
              [19, 'Skills in my stack'],
              [2027, 'MCA target (CUET PG)'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-2xl font-bold text-white sm:text-3xl"><Counter value={value} /></dd>
                <dd className="mt-1 text-xs uppercase tracking-wider text-slate-500">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------- about ---------- */

function About() {
  return (
    <section id="about" className="relative scroll-mt-24 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          badge="About me"
          title={(
            <>
              Developer by craft,{' '}
              <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">problem-solver</span>{' '}
              by habit
            </>
          )}
        />
        <div className="grid items-center gap-10 lg:grid-cols-[380px_1fr]" data-reveal>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-violet-600/40 via-fuchsia-600/20 to-cyan-500/30 blur-2xl" aria-hidden="true" />
            <div className="relative aspect-square w-full overflow-hidden rounded-[1.75rem] border border-violet-300/25 shadow-2xl">
              <img
                src="./profile.webp"
                alt="Ritesh Kumar Mall"
                width="720"
                height="720"
                loading="lazy"
                className="h-full w-full scale-[1.28] object-cover object-[50%_30%]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-violet-950/35 via-transparent to-transparent" aria-hidden="true" />
            </div>
            <div className="glass absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium text-emerald-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Available for freelance work
            </div>
          </div>
          <div className="glass rounded-3xl p-7 sm:p-9">
            <h3 className="font-display text-2xl font-bold text-white">Ritesh Kumar Mall</h3>
            <p className="mt-1.5 text-sm font-medium text-violet-300">Full-Stack Developer · Founder @ Ad Pocket · Gorakhpur, India</p>
            <p className="mt-5 leading-relaxed text-slate-300">
              I build web apps, business tools and AI products with React, Java, PHP and Node.js. My
              favourite kind of project is a small, sharp tool that removes one real daily problem — like
              fixing an exam-form signature to the exact KB, or showing what an EMI really costs.
            </p>
            <p className="mt-4 leading-relaxed text-slate-400">
              Alongside client work I ship open-source tools on GitHub and run{' '}
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="font-medium text-violet-300 hover:text-violet-200">@money.mantra.hindi</a>
              , a Hindi finance page. Right now I&apos;m also preparing for CUET PG 2027 to pursue an MCA at a
              top university, on the way to becoming an AI/ML engineer.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={GITHUB} target="_blank" rel="noreferrer" className="rounded-full border border-violet-300/30 bg-violet-500/10 px-5 py-2.5 text-sm font-medium text-violet-100 transition hover:bg-violet-500/25">GitHub ↗</a>
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10">Instagram ↗</a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10">{CONTACT_EMAIL}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- services ---------- */

const SERVICE_ICONS = [
  <path key="a" d="M4 5h16v11H4zM2 19h20M9 9l-2 2 2 2M15 9l2 2-2 2" />,
  <path key="b" d="M13 2L4.5 12.5H11L9.5 22 19 10.5h-6.5L13 2z" />,
  <path key="c" d="M12 3a5 5 0 015 5c0 2-1 3.4-2 4.5V16a3 3 0 01-3 3 3 3 0 01-3-3v-3.5C8 11.4 7 10 7 8a5 5 0 015-5zM9 21h6" />,
];

function Services() {
  return (
    <section id="services" className="relative scroll-mt-24 px-5 py-24 sm:px-8">
      <Sparkles count={18} />
      <div className="relative mx-auto max-w-6xl">
        <SectionHead
          badge="What I do"
          title="Services that ship, not just slide decks"
          sub="From a business website to an AI feature — designed, built, hosted and handed over end to end."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {SERVICES.map((s, i) => (
            <article key={s.title} className="glass glow-card group rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 hover:border-violet-300/40" data-reveal>
              <div className="relative z-[2]">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-600/80 to-fuchsia-600/60 shadow-lg shadow-violet-700/40">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {SERVICE_ICONS[i]}
                  </svg>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-white">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{s.text}</p>
                <ul className="mt-5 space-y-2 text-sm text-slate-300">
                  {s.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5">
                      <SparkleIcon className="h-3 w-3 shrink-0 text-fuchsia-300" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- skills ---------- */

function Skills() {
  const half = Math.ceil(SKILLS.length / 2);
  const rows = [SKILLS.slice(0, half), SKILLS.slice(half)];
  return (
    <section id="skills" className="relative scroll-mt-24 overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHead
          badge="My stack"
          title="Tools I actually build with"
          sub="Only what's in my real toolbox — every one of these has shipped in a live project."
        />
      </div>
      <div className="marquee-mask space-y-4" data-reveal aria-hidden="true">
        {rows.map((row, r) => (
          <div key={r} className="marquee overflow-hidden">
            <div className={`marquee-track flex w-max gap-4 pr-4 ${r === 1 ? 'marquee-reverse' : ''}`}>
              {[...row, ...row].map((skill, i) => (
                <span key={`${skill}-${i}`} className="glass flex items-center gap-2.5 whitespace-nowrap rounded-2xl px-6 py-3.5 font-display text-[15px] font-semibold text-slate-100">
                  <span className="h-2 w-2 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-400 shadow shadow-fuchsia-500/60" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-12 grid max-w-6xl gap-5 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {SKILL_GROUPS.map((g) => (
          <div key={g.name} className="glass rounded-3xl p-6" data-reveal>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">{g.name}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {g.items.map((item) => (
                <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[13px] text-slate-200">{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- projects ---------- */

function ProjectCard({ project }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia('(hover: none)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg) translateY(-4px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <article
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="glass glow-card overflow-hidden rounded-3xl transition-[transform,border-color] duration-300 hover:border-violet-300/40"
      data-reveal
    >
      <div className={`relative overflow-hidden bg-gradient-to-br ${project.accent} px-7 py-9`}>
        <div className="orbit-ring" aria-hidden="true" />
        <div className="orbit-ring orbit-ring-2" aria-hidden="true" />
        <Sparkles count={10} />
        <p className="relative font-display text-[26px] font-extrabold leading-tight text-white drop-shadow">{project.name}</p>
        <p className="relative mt-1.5 text-sm font-medium text-white/85">{project.tagline}</p>
      </div>
      <div className="relative z-[2] p-7">
        <p className="text-sm leading-relaxed text-slate-400">{project.text}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <span key={t} className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-200">{t}</span>
          ))}
        </div>
        <div className="mt-6 flex gap-3">
          <a href={project.live} target="_blank" rel="noreferrer" className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-700/40 transition hover:brightness-110">Live Demo ↗</a>
          <a href={project.github} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10">GitHub</a>
        </div>
      </div>
    </article>
  );
}

function Projects() {
  return (
    <section id="projects" className="relative scroll-mt-24 px-5 py-24 sm:px-8">
      <Sparkles count={20} />
      <div className="relative mx-auto max-w-6xl">
        <SectionHead
          badge="Selected work"
          title="Live projects, open source"
          sub="Every card below is a real, working product — open the live demo or read the code."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.name} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- journey ---------- */

function Journey() {
  return (
    <section id="journey" className="relative scroll-mt-24 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHead badge="My journey" title="From first commit to AI/ML" />
        <ol className="relative ml-3 space-y-10 border-l border-violet-400/25 pl-8 sm:ml-6 sm:pl-12">
          {JOURNEY.map((j) => (
            <li key={j.title} className="relative" data-reveal>
              <span className="absolute -left-[41px] top-1.5 grid h-5 w-5 place-items-center sm:-left-[57px]" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 shadow-[0_0_16px_4px_rgba(167,139,250,0.55)]" />
              </span>
              <p className="font-display text-sm font-bold uppercase tracking-[0.16em] text-fuchsia-300">{j.year}</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-white">{j.title}</h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-slate-400">{j.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- contact ---------- */

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', projectType: 'Website / Web App', budget: '₹10,000 – ₹25,000', message: '' });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    window.location.href = buildMailto(form);
  };
  const inputCls =
    'w-full rounded-xl border border-white/10 bg-[#0a0620]/80 px-4 py-3 text-[15px] text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/30';

  return (
    <section id="contact" className="relative scroll-mt-24 px-5 py-24 sm:px-8">
      <Sparkles count={18} />
      <div className="relative mx-auto max-w-6xl">
        <SectionHead
          badge="Let's work together"
          title="Have a project in mind?"
          sub="Tell me what you want to build. The form opens your email app with everything pre-written — no account, no spam."
        />
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]" data-reveal>
          <form onSubmit={submit} className="glass rounded-3xl p-7 sm:p-9">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Your name</span>
                <input className={inputCls} value={form.name} onChange={set('name')} placeholder="e.g. Aman Gupta" autoComplete="name" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Your email</span>
                <input className={inputCls} type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Project type</span>
                <select className={inputCls} value={form.projectType} onChange={set('projectType')}>
                  {['Website / Web App', 'Business tool / Automation', 'AI product / Chatbot', 'Something else'].map((o) => (
                    <option key={o} className="bg-[#0a0620]">{o}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">Budget</span>
                <select className={inputCls} value={form.budget} onChange={set('budget')}>
                  {['Under ₹10,000', '₹10,000 – ₹25,000', '₹25,000 – ₹50,000', '₹50,000+'].map((o) => (
                    <option key={o} className="bg-[#0a0620]">{o}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-medium text-slate-300">About your project</span>
              <textarea className={`${inputCls} min-h-32 resize-y`} value={form.message} onChange={set('message')} placeholder="What do you want to build, and by when?" />
            </label>
            <button type="submit" className="mt-7 w-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-violet-700/40 transition hover:brightness-110 sm:w-auto">
              Send via Email →
            </button>
          </form>
          <div className="space-y-5">
            {[
              ['Email', CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`],
              ['GitHub', '@Riteshmallcodes', GITHUB],
              ['Instagram', '@money.mantra.hindi', INSTAGRAM],
              ['Location', 'Gorakhpur, Uttar Pradesh, India', null],
            ].map(([label, value, href]) => (
              <div key={label} className="glass rounded-3xl p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">{label}</p>
                {href ? (
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="mt-2 block break-all font-display text-lg font-semibold text-white hover:text-violet-200">{value}</a>
                ) : (
                  <p className="mt-2 font-display text-lg font-semibold text-white">{value}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- footer ---------- */

function Footer() {
  return (
    <footer className="relative border-t border-violet-400/10 px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-sm text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} Ritesh Kumar Mall · Built with React, three.js &amp; a shader black hole</p>
        <div className="flex gap-6">
          <a href={GITHUB} target="_blank" rel="noreferrer" className="transition hover:text-white">GitHub</a>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="transition hover:text-white">Instagram</a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="transition hover:text-white">Email</a>
        </div>
      </div>
    </footer>
  );
}

function ScrollProgress() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setK(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent" aria-hidden="true">
      <div
        className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 shadow-[0_0_12px_rgba(217,70,239,0.8)]"
        style={{ width: `${k * 100}%` }}
      />
    </div>
  );
}

/* ---------- app ---------- */

export default function App() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('[data-hero] > *', { y: 34, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', delay: 0.15 });
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#030014] font-sans text-slate-200 antialiased">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 h-[34rem] w-[54rem] -translate-x-1/2 rounded-full bg-violet-700/20 blur-[130px]" />
        <div className="absolute right-[-10rem] top-1/3 h-[26rem] w-[26rem] rounded-full bg-fuchsia-700/10 blur-[120px]" />
        <div className="absolute bottom-[-8rem] left-[-8rem] h-[24rem] w-[24rem] rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>
      <Starfield />
      <ScrollProgress />
      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Services />
          <Skills />
          <Projects />
          <Journey />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  );
}
