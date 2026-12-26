import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { JOURNEY, PROJECTS, ROLES, SERVICES, SKILLS } from './data.js';
import { buildMailto, CONTACT_EMAIL } from './lib/mailto.js';

const DeskScene = lazy(() => import('./components/DeskScene.jsx'));

gsap.registerPlugin(ScrollTrigger);

const NAV = [
  ['About', '#about'], ['Services', '#services'], ['Skills', '#skills'],
  ['Projects', '#projects'], ['Journey', '#journey'], ['Contact', '#contact'],
];

function useRotatingRole() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % ROLES.length), 2600);
    return () => clearInterval(id);
  }, []);
  return ROLES[index];
}

function Counter({ value, suffix = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / 1100, 1);
        setShown(Math.round(value * (1 - (1 - p) ** 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);
  return <span ref={ref}>{shown}{suffix}</span>;
}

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
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors ${scrolled ? 'bg-ink/85 backdrop-blur-md border-b border-white/5' : ''}`}>
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8" aria-label="Main">
        <a href="#top" className="font-display text-lg font-bold tracking-tight text-white">
          Ritesh<span className="text-accent">.</span>
          <span className="ml-2 hidden text-sm font-medium text-slate-400 sm:inline">Ritesh Kumar Mall</span>
        </a>
        <div className="hidden items-center gap-7 md:flex">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="text-sm font-medium text-slate-300 transition hover:text-white">{label}</a>
          ))}
          <a href="https://github.com/Riteshmallcodes" target="_blank" rel="noreferrer"
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:border-accent hover:text-accent">
            GitHub ↗
          </a>
        </div>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white md:hidden">
          <span className="text-lg leading-none">{open ? '✕' : '☰'}</span>
        </button>
      </nav>
      {open && (
        <div className="border-b border-white/5 bg-ink/95 px-5 pb-5 backdrop-blur-md md:hidden">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}
              className="block py-2.5 text-base font-medium text-slate-200">{label}</a>
          ))}
          <a href="https://github.com/Riteshmallcodes" target="_blank" rel="noreferrer"
            className="mt-2 block py-2.5 text-base font-semibold text-accent">GitHub ↗</a>
        </div>
      )}
    </header>
  );
}

function SectionHeading({ eyebrow, title, text }) {
  return (
    <div className="reveal mb-10 max-w-2xl sm:mb-14">
      <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
      <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 leading-relaxed text-slate-400">{text}</p>}
    </div>
  );
}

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
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-4px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ''; };
  return (
    <article ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}
      className="glow-card reveal group overflow-hidden rounded-2xl border border-white/8 bg-panel transition-transform duration-300 will-change-transform">
      <div className={`relative flex h-44 items-end bg-gradient-to-br ${project.accent} p-6`}>
        <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.14)_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="relative">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/70">Live project</p>
          <h3 className="mt-1 font-display text-2xl font-bold leading-tight text-white">{project.name}</h3>
          <p className="mt-1 text-sm text-white/85">{project.tagline}</p>
        </div>
      </div>
      <div className="p-6">
        <p className="text-sm leading-relaxed text-slate-400">{project.text}</p>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
          {project.tech.map((t) => (
            <li key={t} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-slate-300">{t}</li>
          ))}
        </ul>
        <div className="mt-6 flex gap-3">
          <a href={project.live} target="_blank" rel="noreferrer"
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-300">Live demo ↗</a>
          <a href={project.github} target="_blank" rel="noreferrer"
            className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-accent hover:text-accent">GitHub</a>
        </div>
      </div>
    </article>
  );
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', projectType: 'Website / Landing Page', budget: '₹10,000 – ₹25,000', message: '' });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    window.location.href = buildMailto(form);
  };
  const input = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25';
  const label = 'mb-2 block text-sm font-medium text-slate-300';
  return (
    <form onSubmit={submit} className="reveal rounded-2xl border border-white/8 bg-panel p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Your name</label>
          <input id="name" required value={form.name} onChange={set('name')} placeholder="Asha Verma" className={input} />
        </div>
        <div>
          <label htmlFor="email" className={label}>Your email</label>
          <input id="email" type="email" required value={form.email} onChange={set('email')} placeholder="asha@example.com" className={input} />
        </div>
        <div>
          <label htmlFor="type" className={label}>Project type</label>
          <select id="type" value={form.projectType} onChange={set('projectType')} className={`${input} [&>option]:bg-panel`}>
            <option>Website / Landing Page</option>
            <option>Web App / Tool</option>
            <option>AI Product / Automation</option>
            <option>Something else</option>
          </select>
        </div>
        <div>
          <label htmlFor="budget" className={label}>Budget</label>
          <select id="budget" value={form.budget} onChange={set('budget')} className={`${input} [&>option]:bg-panel`}>
            <option>Under ₹10,000</option>
            <option>₹10,000 – ₹25,000</option>
            <option>₹25,000 – ₹50,000</option>
            <option>₹50,000+</option>
            <option>Not sure yet</option>
          </select>
        </div>
      </div>
      <div className="mt-5">
        <label htmlFor="message" className={label}>Tell me about the project</label>
        <textarea id="message" required rows={5} value={form.message} onChange={set('message')}
          placeholder="What do you want to build, and by when?" className={`${input} resize-y`} />
      </div>
      <button type="submit"
        className="mt-6 w-full rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-300 sm:w-auto">
        Send via email →
      </button>
      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        No backend, nothing stored — submitting opens your email app with the message pre-filled to {CONTACT_EMAIL}.
      </p>
    </form>
  );
}

export default function App() {
  const role = useRotatingRole();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.fromTo(el, { y: 36, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-ink font-sans text-slate-200 antialiased">
      <Navbar />

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden pt-28 sm:pt-36">
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[54rem] -translate-x-1/2 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-2">
          <div className="pb-4 lg:pb-16">
            <p className="hero-in mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-400/10 px-4 py-1.5 text-xs font-semibold text-teal-300">
              <span className="h-2 w-2 rounded-full bg-teal-300" /> Available for freelance projects
            </p>
            <h1 className="hero-in font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl">
              Hi, I&apos;m Ritesh.
              <span className="mt-2 block text-accent" aria-live="polite">{role}</span>
            </h1>
            <p className="hero-in mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              I build small tools that solve real problems — web apps, business tools and AI
              products from Gorakhpur, India. Clean code, honest timelines, things that ship.
            </p>
            <div className="hero-in mt-8 flex flex-wrap gap-3">
              <a href="#contact" className="rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-300">
                Book a Project
              </a>
              <a href="#projects" className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-accent hover:text-accent">
                View Work ↓
              </a>
            </div>
            <dl className="hero-in mt-12 flex gap-10 border-t border-white/8 pt-7">
              <div>
                <dt className="sr-only">Live projects</dt>
                <dd className="font-display text-3xl font-bold text-white"><Counter value={PROJECTS.length} /></dd>
                <dd className="mt-1 text-xs uppercase tracking-wider text-slate-500">Live projects</dd>
              </div>
              <div>
                <dt className="sr-only">Skills</dt>
                <dd className="font-display text-3xl font-bold text-white"><Counter value={SKILLS.length} /></dd>
                <dd className="mt-1 text-xs uppercase tracking-wider text-slate-500">Skills in the stack</dd>
              </div>
              <div>
                <dt className="sr-only">Open source</dt>
                <dd className="font-display text-3xl font-bold text-white">100%</dd>
                <dd className="mt-1 text-xs uppercase tracking-wider text-slate-500">Tools open source</dd>
              </div>
            </dl>
          </div>
          <div className="relative h-[380px] sm:h-[480px] lg:h-[600px]" role="img"
            aria-label="Interactive 3D scene of a developer desk with two monitors, keyboard, lamp and chair">
            <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-slate-500">Loading 3D scene…</div>}>
              <DeskScene />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <SectionHeading eyebrow="About" title="Developer first, tool-maker always" />
        <div className="grid items-center gap-10 md:grid-cols-[320px_1fr] md:gap-14">
          <div className="reveal relative mx-auto w-full max-w-[320px]">
            <div aria-hidden className="absolute -inset-3 rounded-full bg-gradient-to-br from-teal-400/25 to-transparent blur-xl" />
            <img src="./profile.webp" alt="Ritesh Kumar Mall" width="640" height="640"
              className="relative aspect-square w-full rounded-full border border-white/10 object-cover object-top" />
          </div>
          <div className="reveal space-y-5 leading-relaxed text-slate-400">
            <p>
              I&apos;m <strong className="font-semibold text-white">Ritesh Kumar Mall</strong>, a full-stack
              developer based in <strong className="font-semibold text-white">Gorakhpur, India</strong> and
              founder of Ad Pocket. I work across React, Java, PHP and Node.js — and I&apos;m exploring
              AI/ML to build more intelligent applications.
            </p>
            <p>
              My favourite kind of project is a small tool that removes one real, daily problem:
              an exam form that keeps rejecting a photo, an EMI whose true cost is hidden, an API
              key about to leak. I ship those in public, open source, one at a time.
            </p>
            <p>
              Alongside client work I&apos;m preparing for CUET PG 2027 for MCA admission — the goal
              is a top university first, then a career as an AI/ML engineer.
            </p>
            <ul className="flex flex-wrap gap-2 pt-2">
              {['Gorakhpur, India', 'Founder @ Ad Pocket', 'Open to freelance'].map((chip) => (
                <li key={chip} className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300">{chip}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section id="services" className="scroll-mt-24 border-y border-white/5 bg-white/[0.015]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <SectionHeading eyebrow="Services" title="What I can build for you"
            text="Three things, done properly — no bloated packages, no fake promises." />
          <div className="grid gap-6 md:grid-cols-3">
            {SERVICES.map((service, i) => (
              <article key={service.title} className="glow-card reveal rounded-2xl border border-white/8 bg-panel p-7">
                <p className="font-mono text-sm text-accent">0{i + 1}</p>
                <h3 className="mt-4 font-display text-xl font-bold text-white">{service.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{service.text}</p>
                <ul className="mt-5 space-y-2.5 border-t border-white/8 pt-5">
                  {service.points.map((point) => (
                    <li key={point} className="flex gap-2.5 text-sm text-slate-300">
                      <span className="mt-0.5 text-accent">✓</span>{point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Skills ---------- */}
      <section id="skills" className="scroll-mt-24 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading eyebrow="Skills" title="The stack I actually use"
            text="Only tools I have shipped real work with — nothing padded for show." />
        </div>
        <div className="marquee reveal relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
          <div className="marquee-track flex w-max gap-3 pr-3">
            {[...SKILLS, ...SKILLS].map((skill, i) => (
              <span key={`${skill}-${i}`}
                className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 bg-panel px-5 py-3 text-sm font-medium text-slate-200">
                <span className="h-2 w-2 rounded-full bg-accent" />{skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Projects ---------- */}
      <section id="projects" className="scroll-mt-24 border-y border-white/5 bg-white/[0.015]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <SectionHeading eyebrow="Projects" title="Live, open source, in use"
            text="Every project below is deployed and its code is public. Click through — they all work." />
          <div className="grid gap-6 md:grid-cols-2">
            {PROJECTS.map((project) => <ProjectCard key={project.name} project={project} />)}
          </div>
        </div>
      </section>

      {/* ---------- Journey ---------- */}
      <section id="journey" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <SectionHeading eyebrow="Journey" title="How I got here" />
        <ol className="relative space-y-10 border-l border-white/10 pl-8 sm:pl-12">
          {JOURNEY.map((step) => (
            <li key={step.title} className="reveal relative">
              <span aria-hidden className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-ink bg-accent sm:-left-[53px]" />
              <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-accent">{step.year}</p>
              <h3 className="mt-2 font-display text-xl font-bold text-white">{step.title}</h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-slate-400">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className="scroll-mt-24 border-t border-white/5 bg-white/[0.015]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div className="reveal">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent">Contact</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Have a project in mind?
            </h2>
            <p className="mt-4 leading-relaxed text-slate-400">
              Tell me what you want to build. I reply with honest scope, timeline and price —
              if it&apos;s not a fit, I&apos;ll say so plainly.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              <li><a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-300 transition hover:text-accent">✉ {CONTACT_EMAIL}</a></li>
              <li><a href="https://github.com/Riteshmallcodes" target="_blank" rel="noreferrer" className="text-slate-300 transition hover:text-accent">GitHub — @Riteshmallcodes ↗</a></li>
              <li><a href="https://www.instagram.com/money.mantra.hindi" target="_blank" rel="noreferrer" className="text-slate-300 transition hover:text-accent">Instagram — @money.mantra.hindi ↗</a></li>
              <li className="text-slate-500">Gorakhpur, India · IST (UTC+5:30)</li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} Ritesh Kumar Mall. Built with React & three.js.</p>
          <div className="flex gap-6">
            <a href="https://github.com/Riteshmallcodes" target="_blank" rel="noreferrer" className="transition hover:text-accent">GitHub</a>
            <a href="https://www.instagram.com/money.mantra.hindi" target="_blank" rel="noreferrer" className="transition hover:text-accent">Instagram</a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="transition hover:text-accent">Email</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
