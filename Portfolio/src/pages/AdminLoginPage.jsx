import { useState } from 'react';
import { usePortfolioData } from '../context/usePortfolioData';
import { useTheme } from '../context/useTheme';
import { IconArrowRight, IconCheck, IconLayers, IconMoon, IconSun } from '../components/Icons';

export default function AdminLoginPage({ onNavigate }) {
  const { loginWithMongo, apiBase } = usePortfolioData();
  const { theme, toggleTheme } = useTheme();

  const [email, setEmail] = useState('jayrane53@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithMongo(email.trim(), password);
      onNavigate('/admin');
    } catch (err) {
      const msg = err?.message || 'Unable to authenticate.';
      if (msg.toLowerCase().includes('fetch')) {
        const hint = import.meta.env.DEV
          ? 'Start your local backend server (cd server && npm install && npm start) with MongoDB running.'
          : 'The Render backend may be waking up from sleep (wait ~30s and retry) or CORS / Render URL needs checking.';
        setError(`Cannot reach MongoDB API server at ${apiBase}. ${hint}`);
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-shell blueprint-backdrop">
      <div className="admin-login-topbar">
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onNavigate('/')}
        >
          ← Back to Portfolio
        </button>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          <span className={`theme-toggle-track ${theme}`}>
            <span className="theme-icon-sun"><IconSun size={14} /></span>
            <span className="theme-icon-moon"><IconMoon size={14} /></span>
            <span className="theme-toggle-thumb" />
          </span>
        </button>
      </div>

      <div className="admin-login-card-grid">
        {/* Left Modern SaaS Showcase Panel */}
        <aside className="admin-login-showcase">
          <div className="showcase-badge">
            <span className="pulse-indicator" aria-hidden="true" />
            MONGODB ADMIN GATEWAY
          </div>
          <h1 className="showcase-title">
            Portfolio Control Center
          </h1>
          <p className="showcase-copy">
            Authenticate against MongoDB to manage your live developer portfolio—update themes,
            publish resume PDFs &amp; documents, add or remove projects, and maintain your education
            timeline.
          </p>

          <ul className="showcase-checklist">
            <li>
              <IconCheck size={16} className="check-accent" />
              <span>MongoDB + Mongoose persisted collections</span>
            </li>
            <li>
              <IconCheck size={16} className="check-accent" />
              <span>Bcrypt password verification &amp; JWT sessions</span>
            </li>
            <li>
              <IconCheck size={16} className="check-accent" />
              <span>Live Theme, Resume, Projects &amp; Education CRUD</span>
            </li>
          </ul>

          <div className="showcase-footer-meta">
            <IconLayers size={16} />
            <span>API Endpoint: {apiBase}</span>
          </div>
        </aside>

        {/* Right Modern Login Form */}
        <div className="admin-login-form-pane">
          <div className="login-form-header">
            <span className="brand-monogram" aria-hidden="true">JR</span>
            <div>
              <h2>Admin Sign In</h2>
              <p>Sign in with your MongoDB admin account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="admin-auth-form" noValidate>
            <div className="form-field">
              <label htmlFor="admin-email">Admin Email</label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jayrane53@gmail.com"
                autoComplete="username"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="admin-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-reveal-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="form-banner is-error" role="alert">
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary admin-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Authenticating with MongoDB...' : 'Sign In to Admin Panel'}
              <IconArrowRight size={17} />
            </button>
          </form>

          <div className="admin-setup-hint">
            <strong>MongoDB Server Setup:</strong>
            <code>cd server &amp;&amp; npm install &amp;&amp; npm start</code>
            <span>
              Default seeded admin uses <code>ADMIN_EMAIL</code> / <code>ADMIN_PASSWORD</code> from{' '}
              <code>server/.env</code> (defaults: <code>jayrane53@gmail.com</code> /{' '}
              <code>JayAdmin@2026</code>).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
