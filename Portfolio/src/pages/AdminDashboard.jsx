import { useState } from 'react';
import { usePortfolioData } from '../context/usePortfolioData';
import { useTheme } from '../context/useTheme';
import { IconCheck, IconMoon, IconSun } from '../components/Icons';

const ACCENT_PRESETS = [
  { id: 'coral', label: 'Coral / Vermilion', color: '#ff6b4a' },
  { id: 'cobalt', label: 'Electric Cobalt', color: '#2563eb' },
  { id: 'emerald', label: 'Emerald Signal', color: '#10b981' },
  { id: 'amber', label: 'Amber Gold', color: '#d97706' },
];

export default function AdminDashboard({ onNavigate }) {
  const {
    adminUser,
    dbConnected,
    syncMessage,
    projects,
    education,
    documents,
    accentPreset,
    logout,
    updateThemeConfig,
    addProject,
    removeProject,
    addDocument,
    removeDocument,
    addEducation,
    removeEducation,
  } = usePortfolioData();
  const { theme } = useTheme();

  const [activeTab, setActiveTab] = useState('theme');

  // Document form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Resume');
  const [docUrl, setDocUrl] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [isPrimaryResume, setIsPrimaryResume] = useState(true);

  // Project form
  const [projForm, setProjForm] = useState({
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
  });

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

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!projForm.title.trim() || !projForm.summary.trim()) return;
    const catLabels = {
      mern: 'MERN Stack App',
      website: 'Commercial Web',
      games: 'Interactive Game',
    };
    await addProject({
      title: projForm.title.trim(),
      subtitle: projForm.subtitle.trim() || 'Custom Digital Solution',
      category: projForm.category,
      categoryLabel: catLabels[projForm.category] || 'Web App',
      summary: projForm.summary.trim(),
      stack: projForm.stackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      liveUrl: projForm.liveUrl.trim(),
      githubUrl: projForm.githubUrl.trim() || 'https://github.com/Jayrane03',
      imageUrl: projForm.imageUrl.trim() || projects[0]?.image1200 || '',
      problem: projForm.problem.trim() || 'Client digital workflow challenge.',
      solution: projForm.solution.trim() || projForm.summary.trim(),
      implementation: 'Built and deployed with modern web standards.',
      businessValue: 'Improves operational efficiency and user conversion.',
    });
    setProjForm({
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
              <h2>Manage Portfolio Projects</h2>
              <p className="panel-sub">Add new shipped work or remove existing projects from the showcase.</p>

              <form onSubmit={handleAddProject} className="admin-form-grid">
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
                    <option value="mern">MERN Stack App</option>
                    <option value="website">Commercial Website / React App</option>
                    <option value="games">Interactive Game</option>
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
                  <label htmlFor="proj-img">Screenshot Upload (optional)</label>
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
                    rows={3}
                    value={projForm.summary}
                    onChange={(e) => setProjForm({ ...projForm, summary: e.target.value })}
                    placeholder="Describe the project and its impact..."
                    required
                  />
                </div>
                <div>
                  <button type="submit" className="btn-primary">
                    Add Project
                  </button>
                </div>
              </form>

              <div className="admin-item-list">
                {projects.map((proj) => (
                  <div key={proj.id} className="admin-item-row">
                    <div>
                      <strong>{proj.title}</strong>
                      <small>{proj.categoryLabel} · {proj.subtitle}</small>
                    </div>
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => removeProject(proj.id)}
                    >
                      Remove
                    </button>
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
        </main>
      </div>
    </div>
  );
}
