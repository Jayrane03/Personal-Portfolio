import { PERSONAL_INFO } from '../data/portfolioData';
import { IconArrowUp, IconGithub, IconInstagram, IconLinkedin, IconMail } from './Icons';

export default function SiteFooter({ onNavigate }) {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="footer-brand">
            <span className="brand-monogram" aria-hidden="true">JR</span>
            <div>
              <strong>{PERSONAL_INFO.name}</strong>
              <p>Full-Stack Developer · Mumbai, India</p>
            </div>
          </div>
          <p className="footer-tagline">
            Designing and engineering commercial websites, MERN stack applications, and custom
            digital tools that help businesses scale.
          </p>
        </div>

        <nav className="footer-links-col" aria-label="Footer Navigation">
          <h4>Navigate</h4>
          <ul>
            <li><a href="#architecture">Digital Architecture</a></li>
            <li><a href="#services">Freelance Services</a></li>
            <li><a href="#projects">Projects &amp; Case Studies</a></li>
            <li><a href="#builder">Build Your Project</a></li>
            <li><a href="#credentials">Skills &amp; Credentials</a></li>
            <li><a href="#contact">Contact</a></li>
            {onNavigate && (
              <li>
                <a
                  href="/adminLogin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/adminLogin');
                  }}
                >
                  Admin Portal
                </a>
              </li>
            )}
          </ul>
        </nav>

        <div className="footer-contact-col">
          <h4>Connect</h4>
          <ul>
            <li><a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a></li>
            <li><a href={`tel:+${PERSONAL_INFO.phoneRaw}`}>{PERSONAL_INFO.phoneDisplay}</a></li>
            <li><span>Mumbai, Maharashtra</span></li>
          </ul>
          <div className="footer-socials">
            <a href="https://github.com/Jayrane03" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <IconGithub size={17} />
            </a>
            <a href="https://www.linkedin.com/in/jayrane03" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <IconLinkedin size={17} />
            </a>
            <a href="https://www.instagram.com/__jay__3__5/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <IconInstagram size={17} />
            </a>
            <a href={`mailto:${PERSONAL_INFO.email}`} aria-label="Email">
              <IconMail size={17} />
            </a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {year} Jay Rane. Built with React &amp; custom WebGL.</p>
        <button type="button" className="back-to-top-btn" onClick={scrollToTop} aria-label="Back to top">
          <span>Back to Top</span>
          <IconArrowUp size={15} />
        </button>
      </div>
    </footer>
  );
}
