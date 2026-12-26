import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Contact from './components/Contact.jsx';
import Tilt from './components/Tilt.jsx';
import { skills, services, projects } from './data.js';

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('theme') || 'dark',
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const items = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.12 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const onMove = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--cursor-x', `${event.clientX}px`);
        document.documentElement.style.setProperty('--cursor-y', `${event.clientY}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(frame); };
  }, []);

  return (
    <>
      <div className="bg-orb orb-one" aria-hidden="true" />
      <div className="bg-orb orb-two" aria-hidden="true" />
      <div className="cursor-glow" aria-hidden="true" />
      <Header
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />

      <header id="home" className="hero section-pad">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Full-Stack Developer · Gorakhpur, India</span>
            <h1>I build small tools that solve real problems.</h1>
            <p className="muted hero-text">
              I&apos;m Ritesh Kumar Mall. I design and build fast, clean websites
              and web tools — and ship open-source projects people actually use.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#contact">Book a Project</a>
              <a className="btn btn-ghost" href="#projects">View Work</a>
              <a
                className="btn btn-ghost"
                href="https://github.com/Riteshmallcodes"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            </div>
          </div>
          <div>
            <div className="card hero-card">
              <picture>
                {/* Still frame for people who prefer reduced motion. */}
                <source media="(prefers-reduced-motion: reduce)" srcSet="./images/hero-3d.webp" />
                <img
                  className="hero-art"
                  src="./images/hero-3d-anim.webp"
                  alt="Glossy 3D shapes — torus, sphere and cube — gently floating, rendered for this portfolio"
                  width="720"
                  height="540"
                />
              </picture>
              <span className="available-dot" aria-hidden="true" />
              <h3>Available for Freelance</h3>
              <p className="muted">
                Web design, frontend development and AI-powered tools for
                businesses and personal brands.
              </p>
            </div>
            <div className="hero-stats">
              <div className="stat-box">
                <h4>4</h4>
                <p>Live projects below</p>
              </div>
              <div className="stat-box">
                <h4>Open</h4>
                <p>Source on GitHub</p>
              </div>
              <div className="stat-box">
                <h4>React</h4>
                <p>+ Java, PHP, Node.js</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="stack-strip" aria-label="Skills">
        <div className="stack-track">
          {[...skills, ...skills].map((skill, index) => (
            <span key={`${skill}-${index}`} aria-hidden={index >= skills.length}>
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section id="about" className="section-pad">
        <div className="container about-grid">
          <div className="about-image">
            <img className="about-photo" src="./profile.webp" alt="Ritesh Kumar Mall" width="720" height="720" loading="lazy" />
            <img
              className="about-art"
              src="./images/about-3d.webp"
              alt=""
              width="880"
              height="550"
              loading="lazy"
            />
          </div>
          <div>
            <span className="eyebrow">About Me</span>
            <h2>Clean code, honest work, tools people use.</h2>
            <p className="muted">
              My workflow combines visual design, performance and maintainable
              code. Every project below is live — open it, use it, and read the
              source on GitHub.
            </p>
            <div className="about-points">
              <div className="point-card">
                <h4>UI Precision</h4>
                <p className="muted">Structured spacing, typography and responsive layouts on every screen.</p>
              </div>
              <div className="point-card">
                <h4>Real Products</h4>
                <p className="muted">Live tools solving real problems — exam forms, EMI traps, leaked API keys.</p>
              </div>
              <div className="point-card">
                <h4>AI Automation</h4>
                <p className="muted">Prompt engineering and LLM features that save time for users and clients.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="section-pad">
        <div className="container">
          <span className="eyebrow">Services</span>
          <h2>What I can build for you</h2>
          <div className="card-grid">
            {services.map((service) => (
              <Tilt key={service.title} className="reveal">
                <article className="card tilt-card service-card">
                  <img
                    className="service-art"
                    src={service.image}
                    alt=""
                    width="480"
                    height="360"
                    loading="lazy"
                  />
                  <h3>{service.title}</h3>
                  <p className="muted">{service.text}</p>
                </article>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <section id="projects" className="section-pad">
        <div className="container">
          <span className="eyebrow">Projects</span>
          <h2>Live work, open source</h2>
          <div className="card-grid projects-grid">
            {projects.map((project) => (
              <Tilt key={project.name} className="reveal">
              <article className="card project-card tilt-card">
                <div className="project-banner">
                  <img src={project.image} alt="" width="880" height="440" loading="lazy" />
                  {/* Animated twin fades in on hover / keyboard focus. */}
                  <img
                    className="project-anim"
                    src={project.animatedImage}
                    alt=""
                    width="440"
                    height="220"
                    loading="lazy"
                    aria-hidden="true"
                  />
                  <span className="banner-shine" aria-hidden="true" />
                </div>
                <h3>{project.name}</h3>
                <p className="muted">{project.description}</p>
                <ul className="tech-list">
                  {project.tech.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
                <div className="project-actions">
                  <a className="btn btn-primary btn-small" href={project.live} target="_blank" rel="noreferrer">
                    Live Demo
                  </a>
                  <a className="btn btn-ghost btn-small" href={project.repo} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                </div>
              </article>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      <Contact />

      <footer className="footer">
        <div className="container footer-wrap">
          <p>© {new Date().getFullYear()} Ritesh Kumar Mall · Gorakhpur, India</p>
          <p className="footer-links">
            <a href="https://github.com/Riteshmallcodes" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://www.instagram.com/money.mantra.hindi/" target="_blank" rel="noreferrer">
              Instagram @money.mantra.hindi
            </a>
            <a href="#contact">Contact</a>
          </p>
        </div>
      </footer>
    </>
  );
}
