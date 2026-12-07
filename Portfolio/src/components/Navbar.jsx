import { useEffect, useState } from 'react';
import { useTheme } from '../context/useTheme';
import { IconArrowRight, IconMenu, IconMoon, IconSun, IconX } from './Icons';

const NAV_LINKS = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'builder', label: 'Build Project' },
  { id: 'credentials', label: 'Credentials' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [activeId, setActiveId] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['hero', ...NAV_LINKS.map((l) => l.id), 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container-wide header-inner">
        <a href="#hero" className="brand-mark" aria-label="Jay Rane Home">
          <span className="brand-monogram" aria-hidden="true">JR</span>
          <span className="brand-text">
            <strong>Jay Rane</strong>
            <small>MUMBAI // DEV</small>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Primary Navigation">
          <ul className="nav-links-list">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className={`nav-link-item ${activeId === link.id ? 'is-active' : ''}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <span className={`theme-toggle-track ${theme}`}>
              <span className="theme-icon-sun"><IconSun size={14} /></span>
              <span className="theme-icon-moon"><IconMoon size={14} /></span>
              <span className="theme-toggle-thumb" />
            </span>
          </button>

          <a href="#contact" className="btn-primary header-cta">
            Start a Project
            <IconArrowRight size={16} />
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <IconX size={22} /> : <IconMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`mobile-drawer ${mobileOpen ? 'is-open' : ''}`}
        hidden={!mobileOpen}
      >
        <nav aria-label="Mobile Navigation" className="mobile-drawer-nav">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={`mobile-nav-link ${activeId === link.id ? 'is-active' : ''}`}
              onClick={handleNavClick}
            >
              {link.label}
            </a>
          ))}
          <a href="#contact" className="btn-primary mobile-drawer-cta" onClick={handleNavClick}>
            Start a Project
            <IconArrowRight size={16} />
          </a>
        </nav>
      </div>
    </header>
  );
}
