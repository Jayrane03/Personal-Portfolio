import { useState } from 'react';
import { usePortfolioData } from '../context/usePortfolioData';
import { useTheme } from '../context/useTheme';
import { IconArrowRight, IconCheck, IconLayers, IconMoon, IconSun } from '../components/Icons';

export default function AdminLoginPage({ onNavigate }) {
  const { loginWithMongo } = usePortfolioData();
  const { theme, toggleTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithMongo(email.trim(), password);
      onNavigate('/admin');
    } catch (err) {
      const msg = err?.message || 'Unable to authenticate.';
      if (msg.toLowerCase().includes('fetch')) {
        setError('Unable to reach the authentication server right now. Please try again shortly.');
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
        {/* Left Showcase Panel */}
        <aside className="admin-login-showcase">
          <div className="showcase-badge">
            <span className="pulse-indicator" aria-hidden="true" />
            ADMIN PORTAL
          </div>
          <h1 className="showcase-title">
            Portfolio Control Center
          </h1>
          <p className="showcase-copy">
            Sign in to manage themes, publish resume documents, update portfolio projects, and
            maintain your educational timeline.
          </p>

          <ul className="showcase-checklist">
            <li>
              <IconCheck size={16} className="check-accent" />
              <span>Theme &amp; Accent Customization</span>
            </li>
            <li>
              <IconCheck size={16} className="check-accent" />
              <span>Resume &amp; Document Management</span>
            </li>
            <li>
              <IconCheck size={16} className="check-accent" />
              <span>Projects &amp; Education Updates</span>
            </li>
          </ul>

          <div className="showcase-footer-meta">
            <IconLayers size={16} />
            <span>Protected Admin Workspace</span>
          </div>
        </aside>

        {/* Right Login Form */}
        <div className="admin-login-form-pane">
          <div className="login-form-header">
            <span className="brand-monogram" aria-hidden="true">JR</span>
            <div>
              <h2>Admin Sign In</h2>
              <p>Enter your credentials to continue</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="admin-auth-form" noValidate>
            <div className="form-field">
              <label htmlFor="admin-email">Email Address</label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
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
                  placeholder="Enter password"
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
              {submitting ? 'Signing In...' : 'Sign In'}
              <IconArrowRight size={17} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
