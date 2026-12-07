import { useEffect, useState } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { usePortfolioData } from '../context/usePortfolioData';
import KineticText from '../components/KineticText';
import { DecryptedText } from '../components/ReactBitsMotion';
import RobotAssistantCard from '../components/RobotAssistantCard';
import {
  IconArrowRight,
  IconCheck,
  IconDownload,
  IconGithub,
  IconInstagram,
  IconLinkedin,
  IconMail,
  IconMapPin,
  IconMessageCircle,
  IconPhone,
} from '../components/Icons';

const PROJECT_TYPE_OPTIONS = [
  'Business Website',
  'Landing Page',
  'Full-Stack Web App',
  'E-Commerce Store',
  'Admin Panel / CRM',
  'Website Redesign',
  'Maintenance & Updates',
  'Full-Time / Internship Role',
];

const BUDGET_OPTIONS = [
  'Basic (₹2,500 – ₹4,500 / $30 – $55)',
  'Medium (₹4,500 – ₹9,000 / $55 – $110)',
  'Full-Stack (₹9,000 – ₹16,000 / $110 – $190)',
  'Custom Scope (₹16,000+ / $190+)',
  'To Be Discussed',
];

export default function ContactSection({ prefillData }) {
  const { primaryResume } = usePortfolioData();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    businessName: '',
    projectType: 'Business Website',
    budget: 'To Be Discussed',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  useEffect(() => {
    if (!prefillData) return;
    setFormData((prev) => ({
      ...prev,
      projectType: prefillData.projectType || prev.projectType,
      budget: prefillData.budget || prev.budget,
      message: prefillData.requirements || prev.message,
    }));
  }, [prefillData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = 'Please share a brief overview of your requirements (at least 10 characters).';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus({ state: 'submitting', message: '' });

    try {
      const response = await fetch(PERSONAL_INFO.formspreeEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          businessName: formData.businessName.trim() || 'Not specified',
          projectType: formData.projectType,
          budget: formData.budget,
          message: formData.message.trim(),
          _subject: `Portfolio Inquiry from ${formData.name.trim()} (${formData.projectType})`,
        }),
      });

      if (response.ok) {
        setStatus({
          state: 'success',
          message: 'Inquiry delivered. Jay will respond within 24 hours.',
        });
        setFormData({
          name: '',
          email: '',
          businessName: '',
          projectType: 'Business Website',
          budget: 'To Be Discussed',
          message: '',
        });
      } else {
        const data = await response.json().catch(() => ({}));
        setStatus({
          state: 'error',
          message:
            data?.errors?.[0]?.message ||
            'Could not submit right now. Please try WhatsApp or direct email below.',
        });
      }
    } catch {
      setStatus({
        state: 'error',
        message: 'Network error while sending. You can reach Jay instantly via WhatsApp or email.',
      });
    }
  };

  const whatsappDirect = `${PERSONAL_INFO.whatsappBase}?text=${encodeURIComponent(
    `Hi Jay! I visited developwithme.netlify.app and would like to discuss a ${formData.projectType}.`
  )}`;

  return (
    <section id="contact" className="section-block contact-section">
      <div className="container">
        <span className="section-eyebrow">
          <DecryptedText text="06 // Start a Conversation" />
        </span>
        <KineticText as="h2" className="section-heading" text="Let's Build Something Dependable" />
        <p className="section-lead">
          Share your project goals, timeline, or role opportunity. Direct replies from Mumbai within
          one business day.
        </p>

        <div className="contact-layout">
          {/* Left Identity & Direct Channels Card */}
          <aside className="contact-profile-card" data-pop="" style={{ '--pop-i': 0 }}>
            <div className="profile-header">
              <img
                src={PERSONAL_INFO.avatar}
                alt="Jay Rane portrait"
                width={76}
                height={88}
                className="contact-avatar"
                loading="lazy"
              />
              <div>
                <h3 className="profile-name">{PERSONAL_INFO.name}</h3>
                <p className="profile-role">{PERSONAL_INFO.role}</p>
                <span className="profile-availability">
                  <span className="pulse-indicator" aria-hidden="true" />
                  Open for Freelance &amp; Engineering Roles
                </span>
              </div>
            </div>

            <p className="profile-bio">{PERSONAL_INFO.bio}</p>

            <div className="direct-channels">
              <a href={`mailto:${PERSONAL_INFO.email}`} className="channel-row">
                <IconMail size={18} />
                <div>
                  <small>Email</small>
                  <span>{PERSONAL_INFO.email}</span>
                </div>
              </a>
              <a href={`tel:+${PERSONAL_INFO.phoneRaw}`} className="channel-row">
                <IconPhone size={18} />
                <div>
                  <small>Phone</small>
                  <span>{PERSONAL_INFO.phoneDisplay}</span>
                </div>
              </a>
              <div className="channel-row">
                <IconMapPin size={18} />
                <div>
                  <small>Base</small>
                  <span>{PERSONAL_INFO.location}</span>
                </div>
              </div>
            </div>

            <div className="contact-quick-actions">
              <a
                href={whatsappDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary whatsapp-cta"
              >
                <IconMessageCircle size={17} />
                Chat on WhatsApp
              </a>
              <a
                href={primaryResume?.url || PERSONAL_INFO.resumeUrl}
                download={primaryResume?.fileName || 'Jay_Rane_Resume.pdf'}
                className="btn-secondary"
              >
                <IconDownload size={16} />
                Resume PDF
              </a>
            </div>

            <div className="contact-socials">
              <a href="https://github.com/Jayrane03" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <IconGithub size={18} />
              </a>
              <a href="https://www.linkedin.com/in/jayrane03" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <IconLinkedin size={18} />
              </a>
              <a href="https://www.instagram.com/__jay__3__5/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <IconInstagram size={18} />
              </a>
            </div>

            <RobotAssistantCard />
          </aside>

          {/* Right Conversion Form */}
          <form className="contact-form-card" data-pop="" style={{ '--pop-i': 1 }} onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label htmlFor="contact-name">Your Name *</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Rohan Sharma"
                  required
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="field-error" role="alert">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="contact-email">Email Address *</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  required
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <span className="field-error" role="alert">{errors.email}</span>}
              </div>
            </div>

            <div className="form-grid-two">
              <div className="form-field">
                <label htmlFor="contact-business">Business / Organization (Optional)</label>
                <input
                  id="contact-business"
                  name="businessName"
                  type="text"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="Company or Startup Name"
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-type">Project Type</label>
                <select
                  id="contact-type"
                  name="projectType"
                  value={formData.projectType}
                  onChange={handleChange}
                >
                  {PROJECT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                  {!PROJECT_TYPE_OPTIONS.includes(formData.projectType) && (
                    <option value={formData.projectType}>{formData.projectType}</option>
                  )}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="contact-budget">Target Budget</label>
              <select
                id="contact-budget"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
                {!BUDGET_OPTIONS.includes(formData.budget) && (
                  <option value={formData.budget}>{formData.budget}</option>
                )}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="contact-message">Project Requirements *</label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me what you're building, key features needed, or your preferred launch timeline..."
                required
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message && <span className="field-error" role="alert">{errors.message}</span>}
            </div>

            {status.state === 'success' && (
              <div className="form-banner is-success" role="status">
                <IconCheck size={17} />
                <span>{status.message}</span>
              </div>
            )}

            {status.state === 'error' && (
              <div className="form-banner is-error" role="alert">
                <span>{status.message}</span>
              </div>
            )}

            <div className="form-submit-row">
              <button
                type="submit"
                className="btn-primary submit-btn"
                disabled={status.state === 'submitting'}
              >
                {status.state === 'submitting' ? 'Sending Inquiry...' : 'Send Project Inquiry'}
                <IconArrowRight size={17} />
              </button>
              <span className="form-note">Direct delivery via Formspree · Zero spam</span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
