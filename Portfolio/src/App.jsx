import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { PortfolioDataProvider } from './context/PortfolioDataContext';
import { usePortfolioData } from './context/usePortfolioData';
import Navbar from './components/Navbar';
import HeroSection from './sections/HeroSection';
import CursorManager from './components/CursorManager';
import { TechVelocityTicker } from './components/ReactBitsMotion';

// Lazy-load non-critical below-the-fold sections and admin routes
const ArchitectureSection = lazy(() => import('./sections/ArchitectureSection'));
const ServicesSection = lazy(() => import('./sections/ServicesSection'));
const ProjectsSection = lazy(() => import('./sections/ProjectsSection'));
const ProjectConfigurator = lazy(() => import('./sections/ProjectConfigurator'));
const CredentialsSection = lazy(() => import('./sections/CredentialsSection'));
const ContactSection = lazy(() => import('./sections/ContactSection'));
const SiteFooter = lazy(() => import('./components/SiteFooter'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const SERVICE_TO_BUILDER_TYPE = {
  'Business Website': 'business',
  'Landing Page': 'landing',
  'Full-Stack Web App': 'webapp',
  'E-Commerce Store': 'ecommerce',
  'Admin Panel / CRM': 'crm',
  'Website Redesign': 'business',
  'Maintenance & Updates': 'business',
};

function SectionFallback() {
  return <div className="section-skeleton" aria-hidden="true" />;
}

function normalizePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  return clean;
}

function PortfolioApp() {
  const { isAuthenticated } = usePortfolioData();
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));
  const progressBarRef = useRef(null);
  const [preselectedBuilderType, setPreselectedBuilderType] = useState(null);
  const [contactPrefill, setContactPrefill] = useState(null);
  const [highlightedProjectIds, setHighlightedProjectIds] = useState([]);

  const navigate = useCallback((to) => {
    const target = normalizePath(to);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Redirect /admin -> /adminLogin if unauthenticated
  useEffect(() => {
    if (route.toLowerCase() === '/admin' && !isAuthenticated) {
      navigate('/adminLogin');
    }
  }, [route, isAuthenticated, navigate]);

  // Lightweight GPU scroll progress indicator
  useEffect(() => {
    if (route !== '/') return undefined;
    let raf = null;
    const updateProgress = () => {
      raf = null;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (raf === null) {
        raf = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [route]);

  // GSAP-style staggered component pop-up on scroll across all lazy sections
  useEffect(() => {
    if (route !== '/') return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const observed = new WeakSet();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-pop', 'visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    const scan = () => {
      document.querySelectorAll('[data-pop]').forEach((el) => {
        if (observed.has(el)) return;
        observed.add(el);
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.setAttribute('data-pop', 'visible');
        } else {
          el.setAttribute('data-pop', 'hidden');
          io.observe(el);
        }
      });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    // Safety sweep on scroll so fast anchor jumps never leave an element hidden
    const onScrollSweep = () => {
      document.querySelectorAll('[data-pop="hidden"]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.02) {
          el.setAttribute('data-pop', 'visible');
          io.unobserve(el);
        }
      });
    };
    window.addEventListener('scroll', onScrollSweep, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('scroll', onScrollSweep);
    };
  }, [route]);

  const handleSelectService = useCallback((service) => {
    const builderId = SERVICE_TO_BUILDER_TYPE[service.projectType] || 'business';
    setPreselectedBuilderType(builderId);
    setContactPrefill({
      projectType: service.projectType,
      requirements: `Interested in ${service.title}: ${service.outcome}`,
    });
    const target = document.getElementById('builder');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSendToContact = useCallback((payload) => {
    setContactPrefill(payload);
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  if (route.toLowerCase() === '/adminlogin') {
    return (
      <Suspense fallback={<SectionFallback />}>
        <AdminLoginPage onNavigate={navigate} />
      </Suspense>
    );
  }

  if (route.toLowerCase() === '/admin') {
    return (
      <Suspense fallback={<SectionFallback />}>
        <AdminDashboard onNavigate={navigate} />
      </Suspense>
    );
  }

  if (route !== '/') {
    return (
      <Suspense fallback={<SectionFallback />}>
        <NotFoundPage path={route} onNavigate={navigate} />
      </Suspense>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div
        ref={progressBarRef}
        className="scroll-progress-bar"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />

      <Navbar />

      <main id="main-content">
        <HeroSection />
        <TechVelocityTicker />

        <Suspense fallback={<SectionFallback />}>
          <ArchitectureSection />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <ServicesSection onSelectService={handleSelectService} />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <ProjectsSection highlightedProjectIds={highlightedProjectIds} />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <ProjectConfigurator
            preselectedTypeId={preselectedBuilderType}
            onSendToContact={handleSendToContact}
          />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <CredentialsSection onHighlightProjects={setHighlightedProjectIds} />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <ContactSection prefillData={contactPrefill} />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <SiteFooter onNavigate={navigate} />
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioDataProvider>
        <CursorManager />
        <PortfolioApp />
      </PortfolioDataProvider>
    </ThemeProvider>
  );
}
