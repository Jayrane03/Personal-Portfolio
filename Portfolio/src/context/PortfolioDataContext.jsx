import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_DOCUMENTS,
  EDUCATION_TIMELINE,
  PAGE_SCALES,
  PROJECTS,
  PROJECT_MODULES,
  PROJECT_TYPES,
  SERVICE_PACKAGES,
  TIMELINES,
} from '../data/portfolioData';
import { PortfolioDataContext } from './usePortfolioData';
import { useTheme } from './useTheme';

const rawApiUrl = import.meta.env.PROD
  ? import.meta.env.VITE_PRODUCTION_API_URL || import.meta.env.VITE_API_URL
  : import.meta.env.VITE_LOCAL_API_URL || import.meta.env.VITE_API_URL;
const API_BASE = (rawApiUrl || 'http://localhost:5000').replace(/\/+$/, '');
const TOKEN_KEY = 'jr-admin-token';
const ADMIN_USER_KEY = 'jr-admin-user';

const DEFAULT_PROJECT_CATEGORIES = [
  { id: 'all', label: 'All Work' },
  { id: 'mern', label: 'MERN Stack' },
  { id: 'website', label: 'Websites & Apps' },
  { id: 'games', label: 'Interactive Games' },
];

const DEFAULT_PRICING = {
  usdRate: 84,
  packages: SERVICE_PACKAGES,
  projectTypes: PROJECT_TYPES,
  pageScales: PAGE_SCALES,
  modules: PROJECT_MODULES,
  timelines: TIMELINES,
};

function mergePricing(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_PRICING;
  return {
    usdRate: Number(raw.usdRate) > 0 ? Number(raw.usdRate) : DEFAULT_PRICING.usdRate,
    packages: Array.isArray(raw.packages) && raw.packages.length > 0 ? raw.packages : DEFAULT_PRICING.packages,
    projectTypes: Array.isArray(raw.projectTypes) && raw.projectTypes.length > 0 ? raw.projectTypes : DEFAULT_PRICING.projectTypes,
    pageScales: Array.isArray(raw.pageScales) && raw.pageScales.length > 0 ? raw.pageScales : DEFAULT_PRICING.pageScales,
    modules: Array.isArray(raw.modules) && raw.modules.length > 0 ? raw.modules : DEFAULT_PRICING.modules,
    timelines: Array.isArray(raw.timelines) && raw.timelines.length > 0 ? raw.timelines : DEFAULT_PRICING.timelines,
  };
}

const BUILTIN_PROJECT_IMAGES = new Map(
  PROJECTS.map((p) => [
    p.id,
    { image1200: p.image1200, image640: p.image640, width: p.width, height: p.height },
  ])
);

function isCustomImageUrl(url) {
  if (typeof url !== 'string' || !url) return false;
  if (url.includes('/assets/')) return false;
  return url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://');
}

function normalizeProject(proj) {
  const builtin = BUILTIN_PROJECT_IMAGES.get(proj.id);
  if (builtin && !isCustomImageUrl(proj.imageUrl)) {
    return {
      ...proj,
      image1200: builtin.image1200,
      image640: builtin.image640,
      width: builtin.width,
      height: builtin.height,
    };
  }
  const img = proj.image1200 || proj.imageUrl || '';
  return {
    ...proj,
    image1200: img,
    image640: proj.image640 || img,
    width: proj.width || 1200,
    height: proj.height || 640,
  };
}

export function PortfolioDataProvider({ children }) {
  const { setTheme } = useTheme();
  const [projects, setProjects] = useState(PROJECTS);
  const [projectCategories, setProjectCategories] = useState(DEFAULT_PROJECT_CATEGORIES);
  const [education, setEducation] = useState(() =>
    EDUCATION_TIMELINE.map((e, i) => ({ id: e.id || `edu-default-${i}`, ...e }))
  );
  const [documents, setDocuments] = useState(DEFAULT_DOCUMENTS);
  const [pricing, setPricing] = useState(DEFAULT_PRICING);
  const [accentPreset, setAccentPresetState] = useState('coral');
  const [cursorMode, setCursorMode] = useState('spotlight');
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [dbConnected, setDbConnected] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const applyAccent = useCallback((preset) => {
    setAccentPresetState(preset);
    document.documentElement.setAttribute('data-accent', preset);
  }, []);

  useEffect(() => {
    applyAccent(accentPreset);
  }, [accentPreset, applyAccent]);

  const refreshFromServer = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/portfolio`);
      if (!res.ok) return;
      const data = await res.json();
      setDbConnected(true);
      if (data.themeSettings?.accentPreset) {
        applyAccent(data.themeSettings.accentPreset);
      }
      if (['classic', 'spotlight', 'tubes'].includes(data.themeSettings?.cursorMode)) {
        setCursorMode(data.themeSettings.cursorMode);
      }
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        setProjects(data.projects.map(normalizeProject));
      }
      if (Array.isArray(data.projectCategories) && data.projectCategories.length > 0) {
        setProjectCategories(data.projectCategories);
      }
      if (Array.isArray(data.education) && data.education.length > 0) {
        setEducation(data.education);
      }
      if (Array.isArray(data.documents) && data.documents.length > 0) {
        setDocuments(data.documents);
      }
      if (data.pricing) {
        setPricing(mergePricing(data.pricing));
      }
    } catch {
      setDbConnected(false);
    }
  }, [applyAccent]);

  useEffect(() => {
    refreshFromServer();
  }, [refreshFromServer]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Expired');
        return res.json();
      })
      .then((data) => {
        setDbConnected(true);
        if (data.admin) setAdminUser(data.admin);
      })
      .catch(() => {
        // Keep session if server is temporarily unreachable
      });
  }, [token]);

  const loginWithMongo = useCallback(async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Authentication failed.');
    }
    setDbConnected(true);
    setToken(data.token);
    setAdminUser(data.admin);
    try {
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.admin));
    } catch {
      // Ignore storage failures
    }
    await refreshFromServer();
    return data;
  }, [refreshFromServer]);

  const logout = useCallback(() => {
    setToken('');
    setAdminUser(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const syncToMongo = useCallback(
    async (nextState) => {
      if (!token) return;
      setSyncMessage('Saving to MongoDB...');
      try {
        const res = await fetch(`${API_BASE}/api/portfolio/sync`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(nextState),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Failed to save to MongoDB');
        }
        setDbConnected(true);
        setSyncMessage('Saved to MongoDB');
      } catch (err) {
        setSyncMessage(`Sync error: ${err.message}`);
      }
    },
    [token]
  );

  const buildFullPayload = useCallback(
    (overrides = {}) => ({
      themeSettings: overrides.themeSettings || {
        defaultTheme: document.documentElement.getAttribute('data-theme') || 'dark',
        accentPreset,
        cursorMode,
      },
      projects: (overrides.projects || projects).map((p) => ({
        ...p,
        // Never persist ephemeral Vite build-hashed `/assets/...` URLs into MongoDB
        imageUrl: isCustomImageUrl(p.imageUrl) ? p.imageUrl : isCustomImageUrl(p.image1200) ? p.image1200 : '',
      })),
      projectCategories: overrides.projectCategories || projectCategories,
      education: overrides.education || education,
      documents: overrides.documents || documents,
      pricing: overrides.pricing || pricing,
    }),
    [accentPreset, cursorMode, documents, education, pricing, projectCategories, projects]
  );

  const updateThemeConfig = useCallback(
    async ({ defaultTheme, accent, cursor }) => {
      if (defaultTheme) setTheme(defaultTheme);
      if (accent) applyAccent(accent);
      if (cursor) setCursorMode(cursor);
      await syncToMongo(
        buildFullPayload({
          themeSettings: {
            defaultTheme: defaultTheme || document.documentElement.getAttribute('data-theme') || 'dark',
            accentPreset: accent || accentPreset,
            cursorMode: cursor || cursorMode,
          },
        })
      );
    },
    [accentPreset, applyAccent, buildFullPayload, cursorMode, setTheme, syncToMongo]
  );

  const addProject = useCallback(
    async (proj) => {
      const normalized = normalizeProject({
        id: `proj-${Date.now()}`,
        ...proj,
      });
      const next = [normalized, ...projects];
      setProjects(next);
      await syncToMongo(buildFullPayload({ projects: next }));
    },
    [buildFullPayload, projects, syncToMongo]
  );

  const removeProject = useCallback(
    async (projectId) => {
      const next = projects.filter((p) => p.id !== projectId);
      setProjects(next);
      await syncToMongo(buildFullPayload({ projects: next }));
    },
    [buildFullPayload, projects, syncToMongo]
  );

  const updateProject = useCallback(
    async (projectId, updatedFields) => {
      const next = projects.map((p) =>
        p.id === projectId ? normalizeProject({ ...p, ...updatedFields }) : p
      );
      setProjects(next);
      await syncToMongo(buildFullPayload({ projects: next }));
    },
    [buildFullPayload, projects, syncToMongo]
  );

  const addProjectCategory = useCallback(
    async (label) => {
      const clean = String(label || '').trim();
      if (!clean) return;
      const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${Date.now()}`;
      if (projectCategories.some((c) => c.id === slug)) return;
      const next = [...projectCategories, { id: slug, label: clean }];
      setProjectCategories(next);
      await syncToMongo(buildFullPayload({ projectCategories: next }));
    },
    [buildFullPayload, projectCategories, syncToMongo]
  );

  const removeProjectCategory = useCallback(
    async (catId) => {
      if (catId === 'all') return;
      const next = projectCategories.filter((c) => c.id !== catId);
      setProjectCategories(next);
      await syncToMongo(buildFullPayload({ projectCategories: next }));
    },
    [buildFullPayload, projectCategories, syncToMongo]
  );

  const addDocument = useCallback(
    async (doc) => {
      const baseList = doc.isPrimaryResume
        ? documents.map((d) => ({ ...d, isPrimaryResume: false }))
        : documents;
      const next = [
        {
          id: `doc-${Date.now()}`,
          updatedAt: new Date().toISOString().slice(0, 10),
          ...doc,
        },
        ...baseList,
      ];
      setDocuments(next);
      await syncToMongo(buildFullPayload({ documents: next }));
    },
    [buildFullPayload, documents, syncToMongo]
  );

  const removeDocument = useCallback(
    async (docId) => {
      const next = documents.filter((d) => d.id !== docId);
      setDocuments(next);
      await syncToMongo(buildFullPayload({ documents: next }));
    },
    [buildFullPayload, documents, syncToMongo]
  );

  const addEducation = useCallback(
    async (entry) => {
      const next = [{ id: `edu-${Date.now()}`, ...entry }, ...education];
      setEducation(next);
      await syncToMongo(buildFullPayload({ education: next }));
    },
    [buildFullPayload, education, syncToMongo]
  );

  const removeEducation = useCallback(
    async (eduId) => {
      const next = education.filter((e) => e.id !== eduId);
      setEducation(next);
      await syncToMongo(buildFullPayload({ education: next }));
    },
    [buildFullPayload, education, syncToMongo]
  );

  const updatePricing = useCallback(
    async (nextPricing) => {
      const merged = mergePricing(nextPricing);
      setPricing(merged);
      await syncToMongo(buildFullPayload({ pricing: merged }));
    },
    [buildFullPayload, syncToMongo]
  );

  const resetPricing = useCallback(async () => {
    setPricing(DEFAULT_PRICING);
    await syncToMongo(buildFullPayload({ pricing: DEFAULT_PRICING }));
  }, [buildFullPayload, syncToMongo]);

  const primaryResume = useMemo(() => {
    return (
      documents.find((d) => d.isPrimaryResume) ||
      documents.find((d) => d.category === 'Resume') ||
      DEFAULT_DOCUMENTS[0]
    );
  }, [documents]);

  const value = useMemo(
    () => ({
      apiBase: API_BASE,
      projects,
      projectCategories,
      education,
      documents,
      pricing,
      primaryResume,
      accentPreset,
      cursorMode,
      token,
      adminUser,
      isAuthenticated: Boolean(token),
      dbConnected,
      syncMessage,
      loginWithMongo,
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
    }),
    [
      projects,
      projectCategories,
      education,
      documents,
      pricing,
      primaryResume,
      accentPreset,
      cursorMode,
      token,
      adminUser,
      dbConnected,
      syncMessage,
      loginWithMongo,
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
    ]
  );

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}
