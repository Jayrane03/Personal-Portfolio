import { useState } from 'react';
import {
  CERTIFICATIONS,
  SKILL_GROUPS,
} from '../data/portfolioData';
import { usePortfolioData } from '../context/usePortfolioData';
import KineticText from '../components/KineticText';
import { DecryptedText, SpotlightCard } from '../components/ReactBitsMotion';
import { IconArrowUpRight, IconAward } from '../components/Icons';

export default function CredentialsSection({ onHighlightProjects }) {
  const { projects, education } = usePortfolioData();
  const [selectedSkill, setSelectedSkill] = useState(null);

  const handleSkillSelect = (skill) => {
    if (selectedSkill?.name === skill.name) {
      setSelectedSkill(null);
      onHighlightProjects([]);
    } else {
      setSelectedSkill(skill);
      onHighlightProjects(skill.projects);
    }
  };

  const matchedProjects = selectedSkill
    ? projects.filter((p) => selectedSkill.projects.includes(p.id))
    : [];

  return (
    <section id="credentials" className="section-block credentials-section">
      <div className="container">
        <span className="section-eyebrow">
          <DecryptedText text="05 // Engineering Foundation" />
        </span>
        <KineticText as="h2" className="section-heading" text="Skills, Education & Certifications" />
        <p className="section-lead">
          Select any technology below to inspect how it connects to real shipped applications—no
          arbitrary progress bars.
        </p>

        {/* Interactive Skills Constellation */}
        <div className="skills-constellation">
          <div className="skills-matrix-grid">
            {SKILL_GROUPS.map((group, gIdx) => (
              <div key={group.id} data-pop="" style={{ '--pop-i': gIdx }} className={`skill-cluster accent-${group.accent}`}>
                <h3 className="cluster-heading">{group.label}</h3>
                <div className="cluster-nodes">
                  {group.skills.map((skill) => {
                    const isSelected = selectedSkill?.name === skill.name;
                    return (
                      <button
                        key={skill.name}
                        type="button"
                        className={`skill-node-btn ${isSelected ? 'is-active' : ''}`}
                        onClick={() => handleSkillSelect(skill)}
                        aria-pressed={isSelected}
                      >
                        <span className="skill-node-name">{skill.name}</span>
                        <span className="skill-node-count">
                          {skill.projects.length > 0 ? `${skill.projects.length} builds` : 'Certified'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="skill-detail-bar" aria-live="polite">
            {selectedSkill ? (
              <div className="skill-detail-content">
                <div>
                  <strong>{selectedSkill.name}:</strong> <span>{selectedSkill.note}</span>
                </div>
                {matchedProjects.length > 0 && (
                  <div className="skill-linked-projects">
                    <span>Applied in:</span>
                    {matchedProjects.map((proj) => (
                      <a key={proj.id} href={`#project-${proj.id}`} className="linked-proj-pill">
                        {proj.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="skill-detail-placeholder">
                Tip: Click any skill node above to trace where it is used across Jay&apos;s live projects.
              </p>
            )}
          </div>
        </div>

        {/* Two-column Split: Education Timeline + Certifications */}
        <div className="credentials-split">
          {/* Education Timeline with SVG Spine */}
          <div className="timeline-column">
            <h3 className="subsection-title">Academic &amp; Engineering Timeline</h3>
            <div className="edu-timeline">
              {education.map((item, idx) => (
                <div key={item.id || item.degree} data-pop="" style={{ '--pop-i': idx }} className="edu-item">
                  <div className="edu-marker" aria-hidden="true" />
                  <div className="edu-card">
                    <div className="edu-top">
                      <span className="edu-period">{item.period}</span>
                      <span className="edu-score">{item.score}</span>
                    </div>
                    <h4 className="edu-degree">{item.degree}</h4>
                    <p className="edu-inst">{item.institution}</p>
                    <p className="edu-detail">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Certifications */}
          <div className="cert-column">
            <h3 className="subsection-title">Verified Certifications</h3>
            <div className="certs-stack">
              {CERTIFICATIONS.map((cert, idx) => (
                <SpotlightCard key={cert.title} data-pop="" style={{ '--pop-i': idx }} className="cert-item-card">
                  <div className="cert-item-head">
                    <div className="cert-badge-wrap">
                      <img
                        src={cert.icon}
                        alt={cert.alt}
                        width={42}
                        height={42}
                        loading="lazy"
                      />
                    </div>
                    <div className="cert-meta">
                      <span className="cert-date-tag">
                        <IconAward size={13} />
                        {cert.date}
                      </span>
                      <h4 className="cert-name">{cert.title}</h4>
                      <p className="cert-org">{cert.issuer}</p>
                    </div>
                  </div>
                  <p className="cert-focus">{cert.focus}</p>
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-verify-link"
                  >
                    Verify Credential
                    <IconArrowUpRight size={15} />
                  </a>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
