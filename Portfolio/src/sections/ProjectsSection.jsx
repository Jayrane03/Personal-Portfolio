import { useEffect, useState } from 'react';
import { usePortfolioData } from '../context/usePortfolioData';
import KineticText from '../components/KineticText';
import {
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
  const [selectedProject, setSelectedProject] = useState(null);

  const visibleProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true;
    return project.category === activeFilter;
  });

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
            <span className="section-eyebrow">03 // Digital Exhibition</span>
            <KineticText as="h2" className="section-heading" text="Selected Projects & Case Studies" />
            <p className="section-lead">
              Production web applications, full-stack MERN builds, and interactive client interfaces.
              Inspect live demos, toggle device previews, or open full technical breakdowns.
            </p>
          </div>

          <div className="projects-controls-bar">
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

        {/* Category Filter Tabs */}
        <div className="project-filters" role="tablist" aria-label="Filter projects by category">
          {projectCategories.map((f) => (
            <button
              key={f.id}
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

        {/* Exhibition Grid */}
        <div className="projects-exhibition-grid">
          {visibleProjects.map((project, idx) => {
            const isSkillHighlighted = highlightedProjectIds.includes(project.id);
            const isHeroProject = project.featured && activeFilter === 'all' && idx === 0;

            return (
              <article
                key={project.id}
                id={`project-${project.id}`}
                data-pop=""
                style={{ '--pop-i': idx % 2 }}
                className={`project-showcase-card ${isHeroProject ? 'is-lead' : ''} ${
                  isSkillHighlighted ? 'is-skill-match' : ''
                }`}
              >
                <div className={`mockup-stage mode-${deviceMode}`}>
                  <div className="mockup-frame">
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
              </article>
            );
          })}
        </div>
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
