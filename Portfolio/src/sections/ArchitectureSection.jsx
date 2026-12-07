import { useEffect, useState } from 'react';
import { ARCHITECTURE_LAYERS } from '../data/portfolioData';
import KineticText from '../components/KineticText';
import { DecryptedText } from '../components/ReactBitsMotion';
import { IconCheck, IconLayers } from '../components/Icons';

export default function ArchitectureSection() {
  const [selectedId, setSelectedId] = useState('frontend');
  const [tracing, setTracing] = useState(false);

  const activeLayer = ARCHITECTURE_LAYERS.find((l) => l.id === selectedId) || ARCHITECTURE_LAYERS[0];

  useEffect(() => {
    if (!tracing) return undefined;
    const ids = ARCHITECTURE_LAYERS.map((l) => l.id);
    const timer = window.setInterval(() => {
      setSelectedId((prev) => {
        const nextIdx = (ids.indexOf(prev) + 1) % ids.length;
        return ids[nextIdx];
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [tracing]);

  return (
    <section id="architecture" className="section-block architecture-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">
              <DecryptedText text="01 // System Design" />
            </span>
            <KineticText as="h2" className="section-heading" text="Interactive Digital Architecture" />
            <p className="section-lead">
              Great products aren&apos;t just screens—they are coordinated systems. Explore how I
              connect user interfaces, security layers, APIs, databases, and cloud infrastructure.
            </p>
          </div>
          <button
            type="button"
            className={`btn-secondary trace-toggle-btn ${tracing ? 'is-tracing' : ''}`}
            onClick={() => setTracing((prev) => !prev)}
            aria-pressed={tracing}
          >
            <IconLayers size={16} />
            {tracing ? 'Pause Request Trace' : 'Simulate Request Flow'}
          </button>
        </div>

        <div className="arch-workspace">
          {/* Interactive Pipeline Schematic */}
          <div className="arch-pipeline-panel" data-pop="" style={{ '--pop-i': 0 }}>
            <div className="arch-svg-wrap" aria-hidden="true">
              <svg viewBox="0 0 600 110" className="arch-flow-svg" preserveAspectRatio="none">
                <line x1="50" y1="55" x2="550" y2="55" stroke="var(--border-strong)" strokeWidth="2" strokeDasharray="6 6" />
                <line
                  x1="50"
                  y1="55"
                  x2="550"
                  y2="55"
                  stroke="var(--accent-primary)"
                  strokeWidth="2.5"
                  strokeDasharray="14 28"
                  className={`arch-packet-line ${tracing ? 'is-animated' : ''}`}
                />
                {ARCHITECTURE_LAYERS.map((layer, idx) => {
                  const cx = 60 + idx * 120;
                  const active = layer.id === selectedId;
                  return (
                    <g key={layer.id}>
                      <circle
                        cx={cx}
                        cy={55}
                        r={active ? 14 : 9}
                        fill={active ? 'var(--accent-primary)' : 'var(--bg-elevated)'}
                        stroke={active ? 'var(--accent-primary)' : 'var(--border-strong)'}
                        strokeWidth="2"
                      />
                      <text
                        x={cx}
                        y={24}
                        textAnchor="middle"
                        fill={active ? 'var(--accent-primary)' : 'var(--text-muted)'}
                        fontSize="11"
                        fontFamily="var(--font-mono)"
                      >
                        {layer.code}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="arch-node-list" role="tablist" aria-label="Architecture Layers">
              {ARCHITECTURE_LAYERS.map((layer) => {
                const isSelected = layer.id === selectedId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`arch-node-btn ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      setTracing(false);
                      setSelectedId(layer.id);
                    }}
                  >
                    <span className="arch-node-code">{layer.code}</span>
                    <span className="arch-node-title">{layer.title}</span>
                    <span className="arch-node-sub">{layer.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Layer Inspector */}
          <div className="arch-inspector-card" data-pop="" style={{ '--pop-i': 1 }} role="tabpanel" aria-label={activeLayer.title}>
            <div className="inspector-top">
              <div>
                <span className="inspector-code">{`${activeLayer.code} // LAYER SPECIFICATION`}</span>
                <h3 className="inspector-title">{activeLayer.title}</h3>
              </div>
              <span className="inspector-latency">{activeLayer.latency}</span>
            </div>

            <p className="inspector-summary">{activeLayer.summary}</p>

            <div className="inspector-split">
              <div className="inspector-col">
                <h4>Engineering Responsibilities</h4>
                <ul className="inspector-list">
                  {activeLayer.responsibilities.map((item) => (
                    <li key={item}>
                      <IconCheck size={15} className="check-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="inspector-col inspector-business">
                <h4>Business Value</h4>
                <p>{activeLayer.businessBenefit}</p>
                <div className="inspector-stack-tags">
                  {activeLayer.stack.map((tech) => (
                    <span key={tech} className="tech-chip">{tech}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
