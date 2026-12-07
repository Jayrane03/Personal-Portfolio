import { useEffect, useState } from 'react';
import { usePortfolioData } from '../context/usePortfolioData';
import { useTheme } from '../context/useTheme';
import { IconCheck, IconMoon, IconSun } from '../components/Icons';

const ACCENT_PRESETS = [
  { id: 'coral', label: 'Coral / Vermilion', color: '#ff6b4a' },
  { id: 'cobalt', label: 'Electric Cobalt', color: '#2563eb' },
  { id: 'emerald', label: 'Emerald Signal', color: '#10b981' },
  { id: 'amber', label: 'Amber Gold', color: '#d97706' },
];

const CURSOR_OPTIONS = [
  {
    id: 'classic',
    label: '1 · Classic Arrow + Spark Trail',
    desc: 'Precision vector pointer with magnetic halo ring & trailing sparks',
  },
  {
    id: 'spotlight',
    label: '2 · Cursify Spotlight Beam',
    desc: 'Soft radial spotlight beam illuminating content under your pointer',
  },
  {
    id: 'tubes',
    label: '3 · 21st.dev Tubes Lines',
    desc: 'Luminous multi-strand neon tube ribbons (click anywhere to shift colors)',
  },
];

export default function AdminDashboard({ onNavigate }) {
  const {
    adminUser,
    dbConnected,
    syncMessage,
    projects,
    projectCategories,
    education,
    documents,
    pricing,
    accentPreset,
    cursorMode,
    logout,
    updateThemeConfig,
    addProject,
    updateProject,
    removeProject,
    addProjectCategory,
    removeProjectCategory,
    addDocument,
    removeDocument,
    addEducation,
    removeEducation,
    updatePricing,
    resetPricing,
  } = usePortfolioData();
  const { theme } = useTheme();

  const [activeTab, setActiveTab] = useState('theme');
  const [pricingDraft, setPricingDraft] = useState(pricing);

  useEffect(() => {
    setPricingDraft(pricing);
  }, [pricing]);

  // Document form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Resume');
  const [docUrl, setDocUrl] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [isPrimaryResume, setIsPrimaryResume] = useState(true);

  // Project form (supports both Add and Edit)
  const emptyProjForm = {
    title: '',
    subtitle: '',
    category: 'mern',
    summary: '',
    stackText: 'React.js, Node.js, MongoDB',
    liveUrl: '',
    githubUrl: 'https://github.com/Jayrane03',
    imageUrl: '',
    problem: '',
    solution: '',
    implementation: '',
    businessValue: '',
  };
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [projForm, setProjForm] = useState(emptyProjForm);

  // Education form
  const [eduForm, setEduForm] = useState({
    period: '',
    degree: '',
    institution: '',
    score: '',
    detail: '',
  });

  const handleFileToDataUrl = (file, cb) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();
    if (!docTitle.trim() || !docUrl.trim()) return;
    await addDocument({
      title: docTitle.trim(),
      category: docCategory,
      url: docUrl.trim(),
      fileName: docFileName || `${docTitle.trim().replace(/\s+/g, '_')}.pdf`,
      isPrimaryResume,
    });
    setDocTitle('');
    setDocUrl('');
    setDocFileName('');
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!projForm.title.trim() || !projForm.summary.trim()) return;
    const matchedCat = projectCategories.find((c) => c.id === projForm.category);
    const payload = {
      title: projForm.title.trim(),
      subtitle: projForm.subtitle.trim() || 'Custom Digital Solution',
      category: projForm.category,
      categoryLabel: matchedCat?.label || 'Web App',
      summary: projForm.summary.trim(),
      stack: projForm.stackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      liveUrl: projForm.liveUrl.trim(),
      githubUrl: projForm.githubUrl.trim() || 'https://github.com/Jayrane03',
      imageUrl: projForm.imageUrl.trim(),
      problem: projForm.problem.trim() || 'Client digital workflow challenge.',
      solution: projForm.solution.trim() || projForm.summary.trim(),
      implementation: projForm.implementation.trim() || 'Built and deployed with modern web standards.',
      businessValue: projForm.businessValue.trim() || 'Improves operational efficiency and user conversion.',
    };

    if (editingProjectId) {
      await updateProject(editingProjectId, payload);
      setEditingProjectId(null);
    } else {
      await addProject(payload);
    }
    setProjForm(emptyProjForm);
  };

  const handleStartEditProject = (proj) => {
    setEditingProjectId(proj.id);
    setProjForm({
      title: proj.title || '',
      subtitle: proj.subtitle || '',
      category: proj.category || 'website',
      summary: proj.summary || '',
      stackText: Array.isArray(proj.stack) ? proj.stack.join(', ') : '',
      liveUrl: proj.liveUrl || '',
      githubUrl: proj.githubUrl || 'https://github.com/Jayrane03',
      imageUrl: proj.imageUrl || proj.image1200 || '',
      problem: proj.problem || '',
      solution: proj.solution || '',
      implementation: proj.implementation || '',
      businessValue: proj.businessValue || '',
    });
  };

  const handleAddEducation = async (e) => {
    e.preventDefault();
    if (!eduForm.period.trim() || !eduForm.degree.trim() || !eduForm.institution.trim()) return;
    await addEducation(eduForm);
    setEduForm({ period: '', degree: '', institution: '', score: '', detail: '' });
  };

  return (
    <div className="admin-dashboard-shell">
      <header className="admin-top-bar">
        <div className="admin-brand-group">
          <span className="brand-monogram" aria-hidden="true">JR</span>
          <div>
            <h1>Portfolio Admin Panel</h1>
            <p>
              Signed in as {adminUser?.email || 'Admin'} ·{' '}
              <span className={dbConnected ? 'db-ok' : 'db-warn'}>
                {dbConnected ? 'MongoDB Connected' : 'MongoDB API Offline'}
              </span>
              {syncMessage ? ` · ${syncMessage}` : ''}
            </p>
          </div>
        </div>

        <div className="admin-top-actions">
          <button type="button" className="btn-secondary" onClick={() => onNavigate('/')}>
            View Live Portfolio
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              logout();
              onNavigate('/adminLogin');
            }}
          >
            Log Out
          </button>
        </div>
      </header>

      <div className="admin-workspace-grid container">
        <nav className="admin-side-tabs" aria-label="Admin Sections">
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'theme' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('theme')}
          >
            Theme &amp; Accent
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'documents' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            Resume &amp; Documents ({documents.length})
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'projects' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            Projects ({projects.length})
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'education' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('education')}
          >
            Education ({education.length})
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'pricing' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('pricing')}
          >
            Pricing &amp; Packages
          </button>
        </nav>

        <main className="admin-main-panel">
          {/* TAB 1: THEME */}
          {activeTab === 'theme' && (
            <section className="admin-panel-card">
              <h2>Theme &amp; Visual Identity</h2>
              <p className="panel-sub">Switch the portfolio base theme and accent color saved in MongoDB.</p>

              <div className="admin-subblock">
                <h3>Base Theme Mode</h3>
                <div className="theme-mode-choices">
                  <button
                    type="button"
                    className={`mode-choice-btn ${theme === 'dark' ? 'is-selected' : ''}`}
                    onClick={() => updateThemeConfig({ defaultTheme: 'dark' })}
                  >
                    <IconMoon size={18} />
                    <span>Dark — Obsidian Blueprint</span>
                  </button>
                  <button
                    type="button"
                    className={`mode-choice-btn ${theme === 'light' ? 'is-selected' : ''}`}
                    onClick={() => updateThemeConfig({ defaultTheme: 'light' })}
                  >
                    <IconSun size={18} />
                    <span>Light — Studio Daylight</span>
                  </button>
                </div>
              </div>

              <div className="admin-subblock">
                <h3>Accent Color Preset</h3>
                <div className="accent-preset-grid">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`accent-choice-btn ${accentPreset === preset.id ? 'is-selected' : ''}`}
                      onClick={() => updateThemeConfig({ accent: preset.id })}
                    >
                      <span className="accent-swatch" style={{ background: preset.color }} />
                      <span>{preset.label}</span>
                      {accentPreset === preset.id && <IconCheck size={15} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-subblock">
                <h3>Desktop Cursor Effect</h3>
                <div className="accent-preset-grid">
                  {CURSOR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`accent-choice-btn cursor-choice-btn ${
                        cursorMode === opt.id ? 'is-selected' : ''
                      }`}
                      onClick={() => updateThemeConfig({ cursor: opt.id })}
                    >
                      <div style={{ textAlign: 'left' }}>
                        <strong style={{ display: 'block', fontSize: '0.88rem' }}>{opt.label}</strong>
                        <small style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                          {opt.desc}
                        </small>
                      </div>
                      {cursorMode === opt.id && <IconCheck size={15} />}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* TAB 2: DOCUMENTS & RESUME */}
          {activeTab === 'documents' && (
            <section className="admin-panel-card">
              <h2>Resume &amp; Documents Vault</h2>
              <p className="panel-sub">
                Upload a PDF resume or attach a document URL. Setting a document as Primary Resume
                updates the download links in the Hero and Contact sections.
              </p>

              <form onSubmit={handleAddDocument} className="admin-form-grid">
                <div className="form-field">
                  <label htmlFor="doc-title">Document Title *</label>
                  <input
                    id="doc-title"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g., Jay Rane — Full-Stack Resume 2026"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="doc-cat">Category</label>
                  <select
                    id="doc-cat"
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                  >
                    <option value="Resume">Resume</option>
                    <option value="Portfolio Brochure">Portfolio Brochure</option>
                    <option value="Certificate">Certificate</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="doc-url">Document URL or Upload PDF *</label>
                  <input
                    id="doc-url"
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    placeholder="https://... or upload PDF below"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="doc-file">Upload Local PDF (max ~2MB)</label>
                  <input
                    id="doc-file"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) =>
                      handleFileToDataUrl(e.target.files?.[0], (dataUrl, name) => {
                        setDocUrl(dataUrl);
                        setDocFileName(name);
                      })
                    }
                  />
                </div>
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={isPrimaryResume}
                    onChange={(e) => setIsPrimaryResume(e.target.checked)}
                  />
                  <span>Set as Primary Portfolio Resume</span>
                </label>
                <div>
                  <button type="submit" className="btn-primary">
                    Add Document
                  </button>
                </div>
              </form>

              <div className="admin-item-list">
                {documents.map((doc) => (
                  <div key={doc.id} className="admin-item-row">
                    <div>
                      <strong>{doc.title}</strong>
                      <small>
                        {doc.category} · {doc.fileName}
                        {doc.isPrimaryResume ? ' · PRIMARY RESUME' : ''}
                      </small>
                    </div>
                    <div className="admin-row-actions">
                      <a href={doc.url} download={doc.fileName} className="btn-secondary">
                        Download
                      </a>
                      {documents.length > 1 && (
                        <button
                          type="button"
                          className="btn-danger"
                          onClick={() => removeDocument(doc.id)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 3: PROJECTS */}
          {activeTab === 'projects' && (
            <section className="admin-panel-card">
              <h2>Manage Projects &amp; Filter Categories</h2>
              <p className="panel-sub">
                Add/remove project filter tabs, or add, edit, and remove projects &amp; case studies.
              </p>

              {/* Project Category Filters Manager */}
              <div className="admin-subblock">
                <h3>Project Filter Categories</h3>
                <div className="admin-item-list" style={{ marginBottom: '0.75rem' }}>
                  {projectCategories.map((cat) => (
                    <div key={cat.id} className="admin-item-row">
                      <div>
                        <strong>{cat.label}</strong>
                        <small>Filter ID: {cat.id}</small>
                      </div>
                      {cat.id !== 'all' && (
                        <button
                          type="button"
                          className="btn-danger"
                          onClick={() => removeProjectCategory(cat.id)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="admin-row-actions">
                  <input
                    aria-label="New project category label"
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    placeholder="e.g., AI Tools or E-Commerce"
                    style={{
                      padding: '0.55rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-secondary)',
                      flex: '1',
                    }}
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={async () => {
                      if (!newCategoryLabel.trim()) return;
                      await addProjectCategory(newCategoryLabel);
                      setNewCategoryLabel('');
                    }}
                  >
                    Add Category
                  </button>
                </div>
              </div>

              <form onSubmit={handleSaveProject} className="admin-form-grid">
                <div className="form-field">
                  <label htmlFor="proj-title">Project Title *</label>
                  <input
                    id="proj-title"
                    value={projForm.title}
                    onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                    placeholder="e.g., ClinicFlow Booking CRM"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-sub">Subtitle</label>
                  <input
                    id="proj-sub"
                    value={projForm.subtitle}
                    onChange={(e) => setProjForm({ ...projForm, subtitle: e.target.value })}
                    placeholder="e.g., Healthcare Appointment Portal"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-cat">Category</label>
                  <select
                    id="proj-cat"
                    value={projForm.category}
                    onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}
                  >
                    {projectCategories
                      .filter((c) => c.id !== 'all')
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="proj-stack">Tech Stack (comma separated)</label>
                  <input
                    id="proj-stack"
                    value={projForm.stackText}
                    onChange={(e) => setProjForm({ ...projForm, stackText: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-live">Live Demo URL</label>
                  <input
                    id="proj-live"
                    value={projForm.liveUrl}
                    onChange={(e) => setProjForm({ ...projForm, liveUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-github">GitHub URL</label>
                  <input
                    id="proj-github"
                    value={projForm.githubUrl}
                    onChange={(e) => setProjForm({ ...projForm, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-img-url">Image URL (optional)</label>
                  <input
                    id="proj-img-url"
                    value={projForm.imageUrl}
                    onChange={(e) => setProjForm({ ...projForm, imageUrl: e.target.value })}
                    placeholder="https://... or upload image"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-img">Upload Screenshot (optional)</label>
                  <input
                    id="proj-img"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileToDataUrl(e.target.files?.[0], (dataUrl) => {
                        setProjForm((prev) => ({ ...prev, imageUrl: dataUrl }));
                      })
                    }
                  />
                </div>
                <div className="form-field full-span">
                  <label htmlFor="proj-summary">Project Summary *</label>
                  <textarea
                    id="proj-summary"
                    rows={2}
                    value={projForm.summary}
                    onChange={(e) => setProjForm({ ...projForm, summary: e.target.value })}
                    placeholder="Describe the project and its impact..."
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-problem">Case Study: Problem</label>
                  <textarea
                    id="proj-problem"
                    rows={2}
                    value={projForm.problem}
                    onChange={(e) => setProjForm({ ...projForm, problem: e.target.value })}
                    placeholder="What challenge did this solve?"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="proj-solution">Case Study: Solution</label>
                  <textarea
                    id="proj-solution"
                    rows={2}
                    value={projForm.solution}
                    onChange={(e) => setProjForm({ ...projForm, solution: e.target.value })}
                    placeholder="How did you solve it?"
                  />
                </div>
                <div className="admin-row-actions full-span">
                  <button type="submit" className="btn-primary">
                    {editingProjectId ? 'Update Project' : 'Add Project'}
                  </button>
                  {editingProjectId && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setEditingProjectId(null);
                        setProjForm(emptyProjForm);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-item-list">
                {projects.map((proj) => (
                  <div key={proj.id} className="admin-item-row">
                    <div>
                      <strong>{proj.title}</strong>
                      <small>{proj.categoryLabel} · {proj.subtitle}</small>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleStartEditProject(proj)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => removeProject(proj.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 4: EDUCATION */}
          {activeTab === 'education' && (
            <section className="admin-panel-card">
              <h2>Manage Educational Details</h2>
              <p className="panel-sub">Add or remove academic milestones shown in your timeline.</p>

              <form onSubmit={handleAddEducation} className="admin-form-grid">
                <div className="form-field">
                  <label htmlFor="edu-period">Period *</label>
                  <input
                    id="edu-period"
                    value={eduForm.period}
                    onChange={(e) => setEduForm({ ...eduForm, period: e.target.value })}
                    placeholder="e.g., 2024 – 2026"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="edu-degree">Degree / Program *</label>
                  <input
                    id="edu-degree"
                    value={eduForm.degree}
                    onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                    placeholder="e.g., MCA — Computer Science"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="edu-inst">Institution *</label>
                  <input
                    id="edu-inst"
                    value={eduForm.institution}
                    onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                    placeholder="College / University Name"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="edu-score">Score / CGPA</label>
                  <input
                    id="edu-score"
                    value={eduForm.score}
                    onChange={(e) => setEduForm({ ...eduForm, score: e.target.value })}
                    placeholder="e.g., 8.4 CGPA"
                  />
                </div>
                <div className="form-field full-span">
                  <label htmlFor="edu-detail">Highlights / Coursework</label>
                  <textarea
                    id="edu-detail"
                    rows={2}
                    value={eduForm.detail}
                    onChange={(e) => setEduForm({ ...eduForm, detail: e.target.value })}
                    placeholder="Key focus areas or achievements..."
                  />
                </div>
                <div>
                  <button type="submit" className="btn-primary">
                    Add Education Entry
                  </button>
                </div>
              </form>

              <div className="admin-item-list">
                {education.map((edu, idx) => (
                  <div key={edu.id || idx} className="admin-item-row">
                    <div>
                      <strong>{edu.degree}</strong>
                      <small>{edu.period} · {edu.institution} {edu.score ? `(${edu.score})` : ''}</small>
                    </div>
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => removeEducation(edu.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 5: PRICING & PACKAGES */}
          {activeTab === 'pricing' && (
            <section className="admin-panel-card">
              <div className="pricing-admin-header">
                <div>
                  <h2>Pricing &amp; Packages Manager</h2>
                  <p className="panel-sub">
                    Edit your starter package cards, base project prices, add-on rates, and timeline
                    multipliers directly from here—no code edits needed.
                  </p>
                </div>
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => resetPricing()}
                  >
                    Reset Defaults
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => updatePricing(pricingDraft)}
                  >
                    Save Pricing to MongoDB
                  </button>
                </div>
              </div>

              <div className="admin-subblock">
                <h3>Currency Conversion</h3>
                <div className="form-field" style={{ maxWidth: '240px' }}>
                  <label htmlFor="pricing-usd-rate">INR (₹) per 1 USD ($)</label>
                  <input
                    id="pricing-usd-rate"
                    type="number"
                    min="1"
                    value={pricingDraft.usdRate}
                    onChange={(e) =>
                      setPricingDraft((prev) => ({
                        ...prev,
                        usdRate: Number(e.target.value) || 84,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="admin-subblock">
                <h3>Package Tier Cards</h3>
                <div className="pricing-admin-cards">
                  {pricingDraft.packages.map((pkg, idx) => (
                    <div key={pkg.id} className="admin-form-grid">
                      <div className="form-field">
                        <label>Tier Label</label>
                        <input
                          value={pkg.tier}
                          onChange={(e) => {
                            const packages = pricingDraft.packages.map((item, i) =>
                              i === idx ? { ...item, tier: e.target.value } : item
                            );
                            setPricingDraft((prev) => ({ ...prev, packages }));
                          }}
                        />
                      </div>
                      <div className="form-field">
                        <label>Package Title</label>
                        <input
                          value={pkg.title}
                          onChange={(e) => {
                            const packages = pricingDraft.packages.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            );
                            setPricingDraft((prev) => ({ ...prev, packages }));
                          }}
                        />
                      </div>
                      <div className="form-field">
                        <label>Display Price (INR)</label>
                        <input
                          value={pkg.priceInr}
                          onChange={(e) => {
                            const packages = pricingDraft.packages.map((item, i) =>
                              i === idx ? { ...item, priceInr: e.target.value } : item
                            );
                            setPricingDraft((prev) => ({ ...prev, packages }));
                          }}
                        />
                      </div>
                      <div className="form-field">
                        <label>Display Price (USD)</label>
                        <input
                          value={pkg.priceUsd}
                          onChange={(e) => {
                            const packages = pricingDraft.packages.map((item, i) =>
                              i === idx ? { ...item, priceUsd: e.target.value } : item
                            );
                            setPricingDraft((prev) => ({ ...prev, packages }));
                          }}
                        />
                      </div>
                      <div className="form-field">
                        <label>Delivery Time</label>
                        <input
                          value={pkg.delivery}
                          onChange={(e) => {
                            const packages = pricingDraft.packages.map((item, i) =>
                              i === idx ? { ...item, delivery: e.target.value } : item
                            );
                            setPricingDraft((prev) => ({ ...prev, packages }));
                          }}
                        />
                      </div>
                      <div className="form-field full-span">
                        <label>Summary</label>
                        <input
                          value={pkg.summary}
                          onChange={(e) => {
                            const packages = pricingDraft.packages.map((item, i) =>
                              i === idx ? { ...item, summary: e.target.value } : item
                            );
                            setPricingDraft((prev) => ({ ...prev, packages }));
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-subblock">
                <h3>Base Project Types (INR ₹)</h3>
                <div className="pricing-rates-list">
                  {pricingDraft.projectTypes.map((pt, idx) => (
                    <div key={pt.id} className="pricing-rate-row">
                      <input
                        aria-label={`${pt.label} label`}
                        value={pt.label}
                        onChange={(e) => {
                          const projectTypes = pricingDraft.projectTypes.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, projectTypes }));
                        }}
                      />
                      <input
                        aria-label={`${pt.label} description`}
                        value={pt.desc}
                        onChange={(e) => {
                          const projectTypes = pricingDraft.projectTypes.map((item, i) =>
                            i === idx ? { ...item, desc: e.target.value } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, projectTypes }));
                        }}
                      />
                      <input
                        aria-label={`${pt.label} base INR`}
                        type="number"
                        min="0"
                        value={pt.baseInr}
                        onChange={(e) => {
                          const projectTypes = pricingDraft.projectTypes.map((item, i) =>
                            i === idx ? { ...item, baseInr: Number(e.target.value) || 0 } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, projectTypes }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-subblock">
                <h3>Page Scales &amp; Feature Add-ons (INR ₹)</h3>
                <div className="pricing-rates-list">
                  {pricingDraft.pageScales.map((ps, idx) => (
                    <div key={ps.id} className="pricing-rate-row">
                      <input
                        aria-label={`${ps.label} label`}
                        value={ps.label}
                        onChange={(e) => {
                          const pageScales = pricingDraft.pageScales.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, pageScales }));
                        }}
                      />
                      <span className="rate-kind-tag">Page Scale</span>
                      <input
                        aria-label={`${ps.label} add INR`}
                        type="number"
                        min="0"
                        value={ps.addInr}
                        onChange={(e) => {
                          const pageScales = pricingDraft.pageScales.map((item, i) =>
                            i === idx ? { ...item, addInr: Number(e.target.value) || 0 } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, pageScales }));
                        }}
                      />
                    </div>
                  ))}
                  {pricingDraft.modules.map((mod, idx) => (
                    <div key={mod.id} className="pricing-rate-row">
                      <input
                        aria-label={`${mod.label} label`}
                        value={mod.label}
                        onChange={(e) => {
                          const modules = pricingDraft.modules.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, modules }));
                        }}
                      />
                      <input
                        aria-label={`${mod.label} layer`}
                        value={mod.layer}
                        onChange={(e) => {
                          const modules = pricingDraft.modules.map((item, i) =>
                            i === idx ? { ...item, layer: e.target.value } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, modules }));
                        }}
                      />
                      <input
                        aria-label={`${mod.label} add INR`}
                        type="number"
                        min="0"
                        value={mod.addInr}
                        onChange={(e) => {
                          const modules = pricingDraft.modules.map((item, i) =>
                            i === idx ? { ...item, addInr: Number(e.target.value) || 0 } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, modules }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-subblock">
                <h3>Timeline Multipliers</h3>
                <div className="pricing-rates-list">
                  {pricingDraft.timelines.map((tl, idx) => (
                    <div key={tl.id} className="pricing-rate-row">
                      <input
                        aria-label={`${tl.label} label`}
                        value={tl.label}
                        onChange={(e) => {
                          const timelines = pricingDraft.timelines.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, timelines }));
                        }}
                      />
                      <span className="rate-kind-tag">Multiplier</span>
                      <input
                        aria-label={`${tl.label} multiplier`}
                        type="number"
                        step="0.01"
                        min="0.5"
                        value={tl.multiplier}
                        onChange={(e) => {
                          const timelines = pricingDraft.timelines.map((item, i) =>
                            i === idx ? { ...item, multiplier: Number(e.target.value) || 1 } : item
                          );
                          setPricingDraft((prev) => ({ ...prev, timelines }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
