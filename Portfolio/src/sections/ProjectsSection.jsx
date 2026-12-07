import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePortfolioData } from '../context/usePortfolioData';
import KineticText from '../components/KineticText';
import { DecryptedText, SpotlightCard } from '../components/ReactBitsMotion';
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
  IconGithub,
  IconMonitor,
  IconSmartphone,
  IconX,
} from '../components/Icons';

export default function ProjectsSection({ highlightedProjectIds = [] }) {
  const { projects, projectCategories } = usePortfolioData();
  const [activeFilter, setActiveFilter] = useState('all');
  const [deviceMode, setDeviceMode] = useState('desktop');
  const [layoutMode, setLayoutMode] = useState('carousel');
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);

  const filterListRef = useRef(null);
  const tabRefs = useRef({});
  const carouselRef = useRef(null);
  const cardRefs = useRef([]);
  const dragStateRef = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    if (!projectCategories.some((c) => c.id === activeFilter)) {
      setActiveFilter('all');
    }
  }, [projectCategories, activeFilter]);

  useLayoutEffect(() => {
    const updatePill = () => {
      const btn = tabRefs.current[activeFilter];
      const container = filterListRef.current;
      if (!btn || !container) return;
      setPillStyle({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
      });
    };
    updatePill();
    window.addEventListener('resize', updatePill, { passive: true });
    return () => window.removeEventListener('resize', updatePill);
  }, [activeFilter, projectCategories]);

  const handleCardTilt = (e) => {
    if (window.innerWidth < 960) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const tiltY = ((px - 0.5) * 9).toFixed(2);
    const tiltX = ((0.5 - py) * 7).toFixed(2);
    card.style.setProperty('--tilt-x', `${tiltX}deg`);
    card.style.setProperty('--tilt-y', `${tiltY}deg`);
    card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
  };

  const handleCardReset = (e) => {
    const card = e.currentTarget;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  };

  const visibleProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true;
    return project.category === activeFilter;
  });

  // Parallax Carousel math (updates CSS vars in rAF with zero React re-renders)
  const updateParallax = useCallback(() => {
    const scroller = carouselRef.current;
    if (!scroller || layoutMode !== 'carousel') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const scrollerRect = scroller.getBoundingClientRect();
    const viewCenter = scrollerRect.left + scrollerRect.width / 2;

    let closestIdx = 0;
    let closestDist = Infinity;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const dist = cardCenter - viewCenter;
      const absDist = Math.abs(dist);
      if (absDist < closestDist) {
        closestDist = absDist;
        closestIdx = idx;
      }

      if (reduced) {
        card.style.setProperty('--parallax-x', '0px');
        card.style.setProperty('--card-scale', '1');
        card.style.setProperty('--card-dim', '1');
      } else {
        const norm = Math.max(-1, Math.min(1, dist / Math.max(1, scrollerRect.width * 0.72)));
        card.style.setProperty('--parallax-x', `${(-norm * 32).toFixed(1)}px`);
        card.style.setProperty('--card-scale', (1 - Math.abs(norm) * 0.055).toFixed(3));
        card.style.setProperty('--card-dim', (1 - Math.abs(norm) * 0.16).toFixed(3));
      }
    });

    setActiveSlide(closestIdx);
  }, [layoutMode]);

  useEffect(() => {
    if (layoutMode !== 'carousel') return undefined;
    const scroller = carouselRef.current;
    if (!scroller) return undefined;

    scroller.scrollLeft = 0;
    setActiveSlide(0);

    let rafId = null;
    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          updateParallax();
        });
      }
    };

    updateParallax();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateParallax, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateParallax);
    };
  }, [layoutMode, activeFilter, visibleProjects.length, updateParallax]);

  const scrollToSlide = (index) => {
    const clamped = Math.max(0, Math.min(visibleProjects.length - 1, index));
    const card = cardRefs.current[clamped];
    const scroller = carouselRef.current;
    if (!card || !scroller) return;
    const targetLeft = card.offsetLeft - (scroller.clientWidth - card.clientWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  };

  const handleCarouselPointerDown = (e) => {
    if (e.target.closest('button, a')) return;
    const scroller = carouselRef.current;
    if (!scroller) return;
    dragStateRef.current = {
      down: true,
      startX: e.clientX,
      scrollLeft: scroller.scrollLeft,
      moved: false,
    };
  };

  const handleCarouselPointerMove = (e) => {
    const st = dragStateRef.current;
    if (!st.down || !carouselRef.current) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 5) st.moved = true;
    carouselRef.current.scrollLeft = st.scrollLeft - dx;
  };

  const handleCarouselPointerUp = () => {
    dragStateRef.current.down = false;
  };

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  return (
    <section id="projects" className="section-block projects-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">
              <DecryptedText text="03 // Digital Exhibition" />
            </span>
            <KineticText as="h2" className="section-heading" text="Selected Projects & Case Studies" />
            <p className="section-lead">
              Production web applications, full-stack MERN builds, and interactive client interfaces.
              Inspect live demos, toggle device previews, or open full technical breakdowns.
            </p>
          </div>

          <div className="projects-controls-bar">
            <div className="device-switcher" role="group" aria-label="Layout View">
              <button
                type="button"
                className={`device-btn ${layoutMode === 'carousel' ? 'is-active' : ''}`}
                onClick={() => setLayoutMode('carousel')}
                aria-pressed={layoutMode === 'carousel'}
              >
                <span>Carousel</span>
              </button>
              <button
                type="button"
                className={`device-btn ${layoutMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => setLayoutMode('grid')}
                aria-pressed={layoutMode === 'grid'}
              >
                <span>Grid</span>
              </button>
            </div>

            <div className="device-switcher" role="group" aria-label="Preview Device Frame">
              <button
                type="button"
                className={`device-btn ${deviceMode === 'desktop' ? 'is-active' : ''}`}
                onClick={() => setDeviceMode('desktop')}
                aria-pressed={deviceMode === 'desktop'}
              >
                <IconMonitor size={15} />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                className={`device-btn ${deviceMode === 'mobile' ? 'is-active' : ''}`}
                onClick={() => setDeviceMode('mobile')}
                aria-pressed={deviceMode === 'mobile'}
              >
                <IconSmartphone size={15} />
                <span>Mobile</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs (21st.dev Sliding Pill Tabs) */}
        <div
          ref={filterListRef}
          className="project-filters project-filters-sliding"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {pillStyle.ready && (
            <span
              className="filter-active-pill"
              aria-hidden="true"
              style={{
                width: `${pillStyle.width}px`,
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
              }}
            />
          )}
          {projectCategories.map((f) => (
            <button
              key={f.id}
              ref={(el) => {
                tabRefs.current[f.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeFilter === f.id}
              className={`filter-pill ${activeFilter === f.id ? 'is-active' : ''}`}
              onClick={() => setActiveFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Exhibition Parallax Carousel or Grid */}
        <div
          key={`${activeFilter}-${layoutMode}`}
          ref={layoutMode === 'carousel' ? carouselRef : null}
          onPointerDown={layoutMode === 'carousel' ? handleCarouselPointerDown : undefined}
          onPointerMove={layoutMode === 'carousel' ? handleCarouselPointerMove : undefined}
          onPointerUp={layoutMode === 'carousel' ? handleCarouselPointerUp : undefined}
          onPointerLeave={layoutMode === 'carousel' ? handleCarouselPointerUp : undefined}
          className={
            layoutMode === 'carousel'
              ? 'parallax-carousel-viewport'
              : 'projects-grid-wrap'
          }
        >
          <div className={layoutMode === 'carousel' ? 'parallax-carousel-track' : 'projects-exhibition-grid'}>
            {visibleProjects.map((project, idx) => {
              const isSkillHighlighted = highlightedProjectIds.includes(project.id);
              const isHeroProject =
                layoutMode === 'grid' && project.featured && activeFilter === 'all' && idx === 0;
              const isBeamProject = project.featured && idx === 0;

              return (
                <SpotlightCard
                  key={project.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  id={`project-${project.id}`}
                  data-pop=""
                  style={{ '--pop-i': idx % 2, '--enter-i': idx }}
                  onPointerMove={handleCardTilt}
                  onPointerLeave={handleCardReset}
                  className={`project-showcase-card project-tilt-card ${
                    layoutMode === 'carousel' ? 'parallax-carousel-card' : ''
                  } ${isHeroProject ? 'is-lead' : ''} ${
                    isSkillHighlighted ? 'is-skill-match' : ''
                  }`}
                >
                  {isBeamProject && <span className="border-beam-ring" aria-hidden="true" />}
                  <div className={`mockup-stage mode-${deviceMode}`}>
                    <div className="mockup-frame">
                      <span className="mockup-glare" aria-hidden="true" />
                      <div className="mockup-chrome" aria-hidden="true">
                        <span className="chrome-dots">
                          <i /><i /><i />
                        </span>
                        <span className="chrome-url">
                          {project.liveUrl ? new URL(project.liveUrl).hostname : 'github.com/Jayrane03'}
                        </span>
                      </div>
                      <div className="mockup-viewport">
                        {project.image1200 ? (
                          <img
                            src={project.image1200}
                            srcSet={
                              project.image640 && project.image640 !== project.image1200
                                ? `${project.image640} 640w, ${project.image1200} 1200w`
                                : undefined
                            }
                            sizes="(max-width: 768px) 92vw, 560px"
                            width={project.width || 1200}
                            height={project.height || 640}
                            alt={`${project.title} — ${project.subtitle}`}
                            decoding="async"
                            draggable="false"
                          />
                        ) : (
                          <div className="mockup-placeholder">
                            <span>{project.title}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="project-card-body">
                    <div className="project-meta-row">
                      <span className="project-cat-badge">{project.categoryLabel}</span>
                      {isSkillHighlighted && (
                        <span className="project-match-badge">Matches Selected Skill</span>
                      )}
                    </div>

                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-subtitle">{project.subtitle}</p>
                    <p className="project-summary">{project.summary}</p>

                    <div className="project-stack-list">
                      {project.stack.map((tech) => (
                        <span key={tech} className="tech-chip">{tech}</span>
                      ))}
                    </div>

                    <div className="project-card-actions">
                      <button
                        type="button"
                        className="btn-secondary project-case-btn"
                        onClick={() => setSelectedProject(project)}
                      >
                        Case Study
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary project-live-btn"
                        >
                          Live Demo
                          <IconArrowUpRight size={15} />
                        </a>
                      )}

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="icon-link-btn"
                        aria-label={`${project.title} source on GitHub`}
                      >
                        <IconGithub size={17} />
                      </a>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>

        {layoutMode === 'carousel' && visibleProjects.length > 1 && (
          <div className="carousel-controls-footer">
            <div className="carousel-dots" role="tablist" aria-label="Select project slide">
              {visibleProjects.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSlide === idx}
                  aria-label={`Slide ${idx + 1}: ${proj.title}`}
                  className={`carousel-dot ${activeSlide === idx ? 'is-active' : ''}`}
                  onClick={() => scrollToSlide(idx)}
                />
              ))}
            </div>

            <div className="carousel-nav-arrows">
              <span className="carousel-counter">
                {String(activeSlide + 1).padStart(2, '0')} / {String(visibleProjects.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="carousel-arrow-btn"
                onClick={() => scrollToSlide(activeSlide - 1)}
                disabled={activeSlide === 0}
                aria-label="Previous project"
              >
                <IconArrowLeft size={17} />
              </button>
              <button
                type="button"
                className="carousel-arrow-btn"
                onClick={() => scrollToSlide(activeSlide + 1)}
                disabled={activeSlide >= visibleProjects.length - 1}
                aria-label="Next project"
              >
                <IconArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Case Study Modal */}
      {selectedProject && (
        <div
          className="case-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null);
          }}
        >
          <div className="case-modal-panel">
            <div className="case-modal-header">
              <div>
                <span className="project-cat-badge">{selectedProject.categoryLabel}</span>
                <h3 id="case-modal-title" className="case-modal-title">
                  {selectedProject.title}
                </h3>
                <p className="case-modal-sub">{selectedProject.subtitle}</p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case study"
              >
                <IconX size={20} />
              </button>
            </div>

            <div className="case-modal-media">
              <img
                src={selectedProject.image1200}
                width={selectedProject.width}
                height={selectedProject.height}
                alt={`${selectedProject.title} full preview`}
              />
            </div>

            <div className="case-study-grid">
              <div className="case-study-block">
                <h4>01 // Problem</h4>
                <p>{selectedProject.problem}</p>
              </div>
              <div className="case-study-block">
                <h4>02 // Solution</h4>
                <p>{selectedProject.solution}</p>
              </div>
              <div className="case-study-block">
                <h4>03 // Technical Implementation</h4>
                <p>{selectedProject.implementation}</p>
              </div>
              <div className="case-study-block">
                <h4>04 // Business Value</h4>
                <p>{selectedProject.businessValue}</p>
              </div>
            </div>

            <div className="case-modal-footer">
              <div className="project-stack-list">
                {selectedProject.stack.map((tech) => (
                  <span key={tech} className="tech-chip">{tech}</span>
                ))}
              </div>
              <div className="case-modal-links">
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <IconGithub size={16} />
                  GitHub
                </a>
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Open Live Demo
                    <IconArrowUpRight size={16} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
