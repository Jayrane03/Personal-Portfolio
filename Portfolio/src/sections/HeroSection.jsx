import { useEffect, useState } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { usePortfolioData } from '../context/usePortfolioData';
import HeroVisual from '../components/HeroVisual';
import KineticText from '../components/KineticText';
import { CountUp, Magnet } from '../components/ReactBitsMotion';
import {
  IconArrowRight,
  IconDownload,
  IconGithub,
  IconInstagram,
  IconLinkedin,
  IconMail,
} from '../components/Icons';

const ROTATING_SPECIALTIES = [
  'Commercial Websites',
  'MERN Stack Products',
  'Custom Admin Portals',
  'High-Speed React Apps',
];

export default function HeroSection() {
  const { primaryResume } = usePortfolioData();
  const [specIndex, setSpecIndex] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const interval = window.setInterval(() => {
      setSpecIndex((prev) => (prev + 1) % ROTATING_SPECIALTIES.length);
    }, 2800);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section id="hero" className="hero-section blueprint-backdrop">
      {/* Zero-blur GPU radial glow orbs behind content */}
      <div className="hero-glow-layer" aria-hidden="true">
        <span className="glow-blob glow-blob-a" />
        <span className="glow-blob glow-blob-b" />
        <span className="glow-blob glow-blob-c" />
      </div>

      <div className="container-wide hero-grid">
        {/* Critical Text Content — Visible Immediately on Initial Paint */}
        <div className="hero-content">
          <div className="hero-identity-row">
            <span className="hero-badge">
              <span className="pulse-indicator" aria-hidden="true" />
              Available for Freelance &amp; Full-Stack Roles
            </span>
            <span className="hero-coords">19.0760° N, 72.8777° E · MUMBAI</span>
          </div>

          <p className="hero-intro-name">
            {PERSONAL_INFO.name} — <span>{PERSONAL_INFO.role}</span>
          </p>

          <KineticText
            as="h1"
            className="hero-headline"
            text="I Turn Ideas Into"
            accentText="Digital Reality."
            trigger="mount"
          />

          <p className="hero-subcopy">
            Engineering high-converting{' '}
            <strong key={specIndex} className="kinetic-specialty">
              {ROTATING_SPECIALTIES[specIndex]}
            </strong>{' '}
            for founders, growing businesses, and product teams — engineered with React, Node.js,
            Express, and MongoDB for speed and measurable business growth.
          </p>

          <div className="hero-cta-group">
            <Magnet>
              <a href="#projects" className="btn-primary">
                View My Work
                <IconArrowRight size={17} />
              </a>
            </Magnet>
            <Magnet strength={0.18}>
              <a href="#builder" className="btn-secondary">
                Start a Project
              </a>
            </Magnet>
            <a
              href={primaryResume?.url || PERSONAL_INFO.resumeUrl}
              download={primaryResume?.fileName || 'Jay_Rane_Resume.pdf'}
              className="btn-ghost"
            >
              <IconDownload size={16} />
              Resume
            </a>
          </div>

          <div className="metrics-ribbon" aria-label="Engineering Highlights">
            <div className="metric-cell">
              <strong><CountUp to={7} suffix="+" /></strong>
              <span>Live Projects</span>
            </div>
            <div className="metric-cell">
              <strong><CountUp to={5} /></strong>
              <span>System Layers</span>
            </div>
            <div className="metric-cell">
              <strong><CountUp to={3} /></strong>
              <span>Verified Certs</span>
            </div>
            <div className="metric-cell">
              <strong><CountUp to={100} suffix="%" /></strong>
              <span>Custom Code</span>
            </div>
          </div>

          <div className="hero-meta-strip">
            <div className="hero-socials" aria-label="Social Links">
              <a
                href="https://github.com/Jayrane03"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Jay Rane on GitHub"
                className="social-pill"
              >
                <IconGithub size={17} />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/jayrane03"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Jay Rane on LinkedIn"
                className="social-pill"
              >
                <IconLinkedin size={17} />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://www.instagram.com/__jay__3__5/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Jay Rane on Instagram"
                className="social-pill"
              >
                <IconInstagram size={17} />
                <span>Instagram</span>
              </a>
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                aria-label="Email Jay Rane"
                className="social-pill"
              >
                <IconMail size={17} />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Interactive 3D / Architectural Composition */}
        <div className="hero-visual-col">
          <HeroVisual />
        </div>
      </div>

      {/* Scroll Indicator */}
      <a href="#architecture" className="hero-scroll-cue" aria-label="Scroll to Interactive Architecture">
        <span className="scroll-cue-line" aria-hidden="true" />
        <span>Scroll to Explore Systems</span>
      </a>
    </section>
  );
}
