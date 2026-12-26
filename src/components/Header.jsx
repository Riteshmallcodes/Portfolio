import { useState } from 'react';

export default function Header({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const links = [
    ['Home', '#home'],
    ['About', '#about'],
    ['Services', '#services'],
    ['Projects', '#projects'],
    ['Contact', '#contact'],
  ];
  return (
    <nav className="navbar">
      <div className="container nav-wrap">
        <a href="#home" className="brand">Ritesh</a>
        <ul className={`nav-menu ${open ? 'open' : ''}`} id="menu">
          {links.map(([label, href]) => (
            <li key={href}>
              <a href={href} onClick={() => setOpen(false)}>{label}</a>
            </li>
          ))}
          <li>
            <a href="https://github.com/Riteshmallcodes" target="_blank" rel="noreferrer">GitHub</a>
          </li>
        </ul>
        <div className="nav-actions">
          <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </nav>
  );
}
