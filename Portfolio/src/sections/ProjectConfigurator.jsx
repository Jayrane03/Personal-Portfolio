import { useMemo, useState, useEffect } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { usePortfolioData } from '../context/usePortfolioData';
import KineticText from '../components/KineticText';
import { DecryptedText, SpotlightCard } from '../components/ReactBitsMotion';
import { IconArrowRight, IconCheck, IconMail, IconMessageCircle } from '../components/Icons';

function formatCurrency(inrAmount, currency, usdRate) {
  if (currency === 'USD') {
    const usd = Math.max(15, Math.round((inrAmount / (usdRate || 84)) / 5) * 5);
    return `$${usd.toLocaleString('en-US')}`;
  }
  return `₹${inrAmount.toLocaleString('en-IN')}`;
}

export default function ProjectConfigurator({ preselectedTypeId, onSendToContact }) {
  const { pricing } = usePortfolioData();
  const SERVICE_PACKAGES = pricing.packages;
  const PROJECT_TYPES = pricing.projectTypes;
  const PAGE_SCALES = pricing.pageScales;
  const PROJECT_MODULES = pricing.modules;
  const TIMELINES = pricing.timelines;
  const usdRate = pricing.usdRate || 84;

  const [projectType, setProjectType] = useState('landing');
  const [pageScale, setPageScale] = useState('small');
  const [selectedModules, setSelectedModules] = useState(['api']);
  const [timeline, setTimeline] = useState('standard');
  const [currency, setCurrency] = useState('INR');
  const [activePackageId, setActivePackageId] = useState('basic-starter');

  useEffect(() => {
    if (preselectedTypeId) {
      setProjectType(preselectedTypeId);
      setActivePackageId('');
    }
  }, [preselectedTypeId]);

  const applyPreset = (pkg) => {
    setActivePackageId(pkg.id);
    setProjectType(pkg.preset.projectType);
    setPageScale(pkg.preset.pageScale);
    setSelectedModules(pkg.preset.modules);
    setTimeline(pkg.preset.timeline);
  };

  const toggleModule = (modId) => {
    setSelectedModules((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const estimate = useMemo(() => {
    const typeObj = PROJECT_TYPES.find((t) => t.id === projectType) || PROJECT_TYPES[0];
    const scaleObj = PAGE_SCALES.find((s) => s.id === pageScale) || PAGE_SCALES[0];
    const timeObj = TIMELINES.find((t) => t.id === timeline) || TIMELINES[0];

    const modulesCost = selectedModules.reduce((sum, id) => {
      const mod = PROJECT_MODULES.find((m) => m.id === id);
      return sum + (mod ? mod.addInr : 0);
    }, 0);

    const subtotal = (typeObj.baseInr + scaleObj.addInr + modulesCost) * timeObj.multiplier;
    const lowInr = Math.round((subtotal * 0.9) / 250) * 250;
    const highInr = Math.round((subtotal * 1.18) / 250) * 250;

    return {
      typeLabel: typeObj.label,
      scaleLabel: scaleObj.label,
      timelineLabel: timeObj.label,
      lowInr,
      highInr,
      rangeDisplay: `${formatCurrency(lowInr, currency, usdRate)} – ${formatCurrency(highInr, currency, usdRate)}`,
      moduleLabels: selectedModules
        .map((id) => PROJECT_MODULES.find((m) => m.id === id)?.label)
        .filter(Boolean),
    };
  }, [projectType, pageScale, selectedModules, timeline, currency, PROJECT_TYPES, PAGE_SCALES, TIMELINES, PROJECT_MODULES, usdRate]);

  const buildBriefText = () => {
    const caps = estimate.moduleLabels.length ? estimate.moduleLabels.join(', ') : 'Core Website Only';
    return [
      `Project Type: ${estimate.typeLabel}`,
      `Scope Scale: ${estimate.scaleLabel}`,
      `Features: ${caps}`,
      `Expected Timeline: ${estimate.timelineLabel}`,
      `Indicative Budget Range: ${estimate.rangeDisplay} (Estimated via Portfolio Configurator)`,
    ].join('\n');
  };

  const whatsappUrl = `${PERSONAL_INFO.whatsappBase}?text=${encodeURIComponent(
    `Hi Jay, I configured a project scope on your portfolio:\n\n${buildBriefText()}\n\nI'd love to discuss the next steps.`
  )}`;

  const mailtoUrl = `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(
    `Project Inquiry: ${estimate.typeLabel}`
  )}&body=${encodeURIComponent(`Hi Jay,\n\nHere is my configured project scope:\n\n${buildBriefText()}\n\nBest regards,`)}`;

  return (
    <section id="builder" className="section-block builder-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">
              <DecryptedText text="04 // Basic & Medium Pricing" />
            </span>
            <KineticText as="h2" className="section-heading" text="Build Your Project Scope" />
            <p className="section-lead">
              Configure your website or full-stack application requirements to preview the system
              architecture and receive an instant indicative budget range.
            </p>
          </div>

          <div className="currency-switcher" role="group" aria-label="Estimate Currency">
            <button
              type="button"
              className={`currency-btn ${currency === 'INR' ? 'is-active' : ''}`}
              onClick={() => setCurrency('INR')}
              aria-pressed={currency === 'INR'}
            >
              INR (₹)
            </button>
            <button
              type="button"
              className={`currency-btn ${currency === 'USD' ? 'is-active' : ''}`}
              onClick={() => setCurrency('USD')}
              aria-pressed={currency === 'USD'}
            >
              USD ($)
            </button>
          </div>
        </div>

        {/* Basic & Medium Ready-Made Packages */}
        <div className="packages-tier-grid">
          {SERVICE_PACKAGES.map((pkg, idx) => {
            const isActive = activePackageId === pkg.id;
            return (
              <SpotlightCard
                key={pkg.id}
                data-pop=""
                style={{ '--pop-i': idx }}
                className={`package-tier-card ${pkg.id === 'medium-growth' ? 'is-popular' : ''} ${
                  isActive ? 'is-selected' : ''
                }`}
              >
                <div className="package-tier-head">
                  <span className="package-tier-badge">{pkg.tier}</span>
                  <span className="package-tier-time">{pkg.delivery}</span>
                </div>
                <h3 className="package-tier-title">{pkg.title}</h3>
                <div className="package-tier-price">
                  {currency === 'INR' ? pkg.priceInr : pkg.priceUsd}
                </div>
                <p className="package-tier-summary">{pkg.summary}</p>
                <ul className="package-tier-features">
                  {pkg.features.map((feat) => (
                    <li key={feat}>
                      <IconCheck size={14} className="check-accent" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={isActive ? 'btn-primary package-select-btn' : 'btn-secondary package-select-btn'}
                  onClick={() => applyPreset(pkg)}
                >
                  {isActive ? 'Loaded in Customizer' : 'Customize This Tier'}
                </button>
              </SpotlightCard>
            );
          })}
        </div>

        <div className="builder-workspace">
          {/* Left Controls */}
          <div className="builder-controls" data-pop="" style={{ '--pop-i': 0 }}>
            {/* Step 1: Project Type */}
            <div className="builder-group">
              <h3 className="builder-step-label">1. Select Product Type</h3>
              <div className="builder-option-grid">
                {PROJECT_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`builder-tile ${projectType === t.id ? 'is-selected' : ''}`}
                    onClick={() => setProjectType(t.id)}
                    aria-pressed={projectType === t.id}
                  >
                    <strong>{t.label}</strong>
                    <span>{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Scale */}
            <div className="builder-group">
              <h3 className="builder-step-label">2. Pages &amp; Module Scale</h3>
              <div className="builder-pill-row">
                {PAGE_SCALES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`builder-pill ${pageScale === s.id ? 'is-selected' : ''}`}
                    onClick={() => setPageScale(s.id)}
                    aria-pressed={pageScale === s.id}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Capabilities */}
            <div className="builder-group">
              <h3 className="builder-step-label">3. Technical Capabilities</h3>
              <div className="builder-modules-grid">
                {PROJECT_MODULES.map((mod) => {
                  const active = selectedModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className={`module-toggle-card ${active ? 'is-selected' : ''}`}
                      onClick={() => toggleModule(mod.id)}
                      aria-pressed={active}
                    >
                      <span className="module-check-box" aria-hidden="true">
                        {active && <IconCheck size={13} />}
                      </span>
                      <span className="module-text">
                        <strong>{mod.label}</strong>
                        <small>{mod.layer}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Timeline */}
            <div className="builder-group">
              <h3 className="builder-step-label">4. Expected Delivery Timeline</h3>
              <div className="builder-pill-row">
                {TIMELINES.map((tl) => (
                  <button
                    key={tl.id}
                    type="button"
                    className={`builder-pill ${timeline === tl.id ? 'is-selected' : ''}`}
                    onClick={() => setTimeline(tl.id)}
                    aria-pressed={timeline === tl.id}
                  >
                    {tl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Blueprint Preview + Estimate Card */}
          <aside className="builder-summary-panel" data-pop="" style={{ '--pop-i': 1 }} aria-live="polite">
            <div className="preview-header">
              <span className="preview-badge">LIVE ARCHITECTURE PREVIEW</span>
              <span className="preview-type-tag">{estimate.typeLabel}</span>
            </div>

            {/* Lightweight Dynamic Wireframe SVG */}
            <div className="blueprint-preview-box">
              <svg viewBox="0 0 340 190" className="blueprint-wireframe-svg" role="img" aria-label="Dynamic project architecture preview">
                {/* Browser Frame */}
                <rect x="12" y="12" width="196" height="118" rx="8" fill="var(--bg-primary)" stroke="var(--border-strong)" strokeWidth="1.5" />
                <line x1="12" y1="32" x2="208" y2="32" stroke="var(--border-subtle)" strokeWidth="1" />
                <circle cx="24" cy="22" r="3" fill="var(--accent-primary)" />
                <circle cx="34" cy="22" r="3" fill="var(--accent-secondary)" />
                <rect x="24" y="44" width="108" height="12" rx="3" fill="var(--accent-primary)" fillOpacity="0.28" />
                <rect x="24" y="64" width="170" height="8" rx="2" fill="var(--border-strong)" />
                <rect x="24" y="78" width="136" height="8" rx="2" fill="var(--border-subtle)" />
                <rect x="24" y="96" width="52" height="20" rx="4" fill="var(--accent-primary)" />

                {/* Dynamic Modules */}
                {selectedModules.includes('ecommerce') && (
                  <rect x="86" y="96" width="56" height="20" rx="4" fill="var(--accent-secondary)" fillOpacity="0.3" stroke="var(--accent-secondary)" />
                )}
                {selectedModules.includes('ai') && (
                  <polyline points="150,114 164,102 176,108 194,92" fill="none" stroke="var(--accent-tertiary)" strokeWidth="2.2" />
                )}

                {/* Right Backend Stack Nodes */}
                <rect
                  x="228"
                  y="14"
                  width="100"
                  height="34"
                  rx="6"
                  fill={selectedModules.includes('auth') ? 'var(--accent-primary-soft)' : 'var(--bg-primary)'}
                  stroke={selectedModules.includes('auth') ? 'var(--accent-primary)' : 'var(--border-subtle)'}
                />
                <text x="278" y="35" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-primary)">
                  {selectedModules.includes('auth') ? 'AUTH + RBAC' : 'PUBLIC ACCESS'}
                </text>

                <rect
                  x="228"
                  y="60"
                  width="100"
                  height="34"
                  rx="6"
                  fill={selectedModules.includes('admin') ? 'var(--accent-secondary-soft)' : 'var(--bg-primary)'}
                  stroke={selectedModules.includes('admin') ? 'var(--accent-secondary)' : 'var(--border-subtle)'}
                />
                <text x="278" y="81" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-primary)">
                  {selectedModules.includes('admin') ? 'ADMIN PORTAL' : 'CORE UI'}
                </text>

                <rect
                  x="228"
                  y="106"
                  width="100"
                  height="34"
                  rx="6"
                  fill={selectedModules.includes('database') ? 'var(--accent-tertiary-soft)' : 'var(--bg-primary)'}
                  stroke={selectedModules.includes('database') ? 'var(--accent-tertiary)' : 'var(--border-subtle)'}
                />
                <text x="278" y="127" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-primary)">
                  {selectedModules.includes('database') ? 'NODE + MONGO' : 'STATIC EDGE'}
                </text>

                {/* Connectors */}
                <line x1="208" y1="54" x2="228" y2="31" stroke="var(--border-strong)" strokeDasharray="3 3" />
                <line x1="208" y1="76" x2="228" y2="77" stroke="var(--border-strong)" strokeDasharray="3 3" />
                <line x1="208" y1="98" x2="228" y2="123" stroke="var(--border-strong)" strokeDasharray="3 3" />

                {/* Bottom Status Bar */}
                <rect x="12" y="150" width="316" height="28" rx="6" fill="var(--bg-primary)" stroke="var(--border-subtle)" />
                <text x="24" y="168" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-secondary)">
                  MODULES: {selectedModules.length} ACTIVE // {estimate.timelineLabel.toUpperCase()}
                </text>
              </svg>
            </div>

            <div className="estimate-readout">
              <span className="estimate-caption">Indicative Investment Range</span>
              <div className="estimate-price">{estimate.rangeDisplay}</div>
              <p className="estimate-disclaimer">
                Estimated figure only based on selected features — not a final quotation. Exact
                pricing is confirmed after reviewing your content, integrations, and goals.
              </p>
            </div>

            <div className="builder-cta-stack">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary builder-full-btn"
              >
                <IconMessageCircle size={17} />
                Send Scope via WhatsApp
              </a>

              <button
                type="button"
                className="btn-secondary builder-full-btn"
                onClick={() =>
                  onSendToContact({
                    projectType: estimate.typeLabel,
                    budget: estimate.rangeDisplay,
                    requirements: buildBriefText(),
                  })
                }
              >
                Populate Contact Form
                <IconArrowRight size={16} />
              </button>

              <a href={mailtoUrl} className="btn-ghost builder-full-btn">
                <IconMail size={16} />
                Send via Email
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
