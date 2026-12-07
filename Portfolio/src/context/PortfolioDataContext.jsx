import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_DOCUMENTS,
  EDUCATION_TIMELINE,
  PROJECTS,
} from '../data/portfolioData';
import { PortfolioDataContext } from './usePortfolioData';
import { useTheme } from './useTheme';

const rawApiUrl = import.meta.env.PROD
  ? import.meta.env.VITE_PRODUCTION_API_URL || import.meta.env.VITE_API_URL
  : import.meta.env.VITE_LOCAL_API_URL || import.meta.env.VITE_API_URL;
const API_BASE = (rawApiUrl || 'http://localhost:5000').replace(/\/+$/, '');
const TOKEN_KEY = 'jr-admin-token';
const ADMIN_USER_KEY = 'jr-admin-user';

function normalizeProject(proj) {
  return {
    ...proj,
    image1200: proj.image1200 || proj.imageUrl || '',
    image640: proj.image640 || proj.imageUrl || '',
    width: proj.width || 1200,
    height: proj.height || 640,
  };
}

export function PortfolioDataProvider({ children }) {
  const { setTheme } = useTheme();
  const [projects, setProjects] = useState(PROJECTS);
  const [education, setEducation] = useState(() =>
    EDUCATION_TIMELINE.map((e, i) => ({ id: e.id || `edu-default-${i}`, ...e }))
  );
  const [documents, setDocuments] = useState(DEFAULT_DOCUMENTS);
  const [accentPreset, setAccentPresetState] = useState('coral');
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

  // Fetch persisted portfolio config from MongoDB Express API when available
  const refreshFromServer = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/portfolio`);
      if (!res.ok) return;
      const data = await res.json();
      setDbConnected(true);
      if (data.themeSettings?.accentPreset) {
        applyAccent(data.themeSettings.accentPreset);
      }
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        setProjects(data.projects.map(normalizeProject));
      }
      if (Array.isArray(data.education) && data.education.length > 0) {
        setEducation(data.education);
      }
      if (Array.isArray(data.documents) && data.documents.length > 0) {
        setDocuments(data.documents);
      }
    } catch {
      setDbConnected(false);
    }
  }, [applyAccent]);

  useEffect(() => {
    refreshFromServer();
  }, [refreshFromServer]);

  // Verify existing JWT token against MongoDB API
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
        // Keep session only if server wasn't reachable; clear if unauthorized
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

  const updateThemeConfig = useCallback(
    async ({ defaultTheme, accent }) => {
      if (defaultTheme) setTheme(defaultTheme);
      if (accent) applyAccent(accent);
      await syncToMongo({
        themeSettings: {
          defaultTheme: defaultTheme || document.documentElement.getAttribute('data-theme') || 'dark',
          accentPreset: accent || accentPreset,
        },
        projects: projects.map((p) => ({ ...p, imageUrl: p.image1200 || p.imageUrl || '' })),
        education,
        documents,
      });
    },
    [accentPreset, applyAccent, documents, education, projects, setTheme, syncToMongo]
  );

  const addProject = useCallback(
    async (proj) => {
      const normalized = normalizeProject({
        id: `proj-${Date.now()}`,
        ...proj,
      });
      const next = [normalized, ...projects];
      setProjects(next);
      await syncToMongo({
        projects: next.map((p) => ({ ...p, imageUrl: p.image1200 || p.imageUrl || '' })),
        education,
        documents,
      });
    },
    [documents, education, projects, syncToMongo]
  );

  const removeProject = useCallback(
    async (projectId) => {
      const next = projects.filter((p) => p.id !== projectId);
      setProjects(next);
      await syncToMongo({
        projects: next.map((p) => ({ ...p, imageUrl: p.image1200 || p.imageUrl || '' })),
        education,
        documents,
      });
    },
    [documents, education, projects, syncToMongo]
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
      await syncToMongo({
        documents: next,
        projects: projects.map((p) => ({ ...p, imageUrl: p.image1200 || p.imageUrl || '' })),
        education,
      });
    },
    [documents, education, projects, syncToMongo]
  );

  const removeDocument = useCallback(
    async (docId) => {
      const next = documents.filter((d) => d.id !== docId);
      setDocuments(next);
      await syncToMongo({
        documents: next,
        projects: projects.map((p) => ({ ...p, imageUrl: p.image1200 || p.imageUrl || '' })),
        education,
      });
    },
    [documents, education, projects, syncToMongo]
  );

  const addEducation = useCallback(
    async (entry) => {
      const next = [{ id: `edu-${Date.now()}`, ...entry }, ...education];
      setEducation(next);
      await syncToMongo({
        education: next,
        projects: projects.map((p) => ({ ...p, imageUrl: p.image1200 || p.imageUrl || '' })),
        documents,
      });
    },
    [documents, education, projects, syncToMongo]
  );

  const removeEducation = useCallback(
    async (eduId) => {
      const next = education.filter((e) => e.id !== eduId);
      setEducation(next);
      await syncToMongo({
        education: next,
        projects: projects.map((p) => ({ ...p, imageUrl: p.image1200 || p.imageUrl || '' })),
        documents,
      });
    },
    [documents, education, projects, syncToMongo]
  );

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
      education,
      documents,
      primaryResume,
      accentPreset,
      token,
      adminUser,
      isAuthenticated: Boolean(token),
      dbConnected,
      syncMessage,
      loginWithMongo,
      logout,
      updateThemeConfig,
      addProject,
      removeProject,
      addDocument,
      removeDocument,
      addEducation,
      removeEducation,
    }),
    [
      projects,
      education,
      documents,
      primaryResume,
      accentPreset,
      token,
      adminUser,
      dbConnected,
      syncMessage,
      loginWithMongo,
      logout,
      updateThemeConfig,
      addProject,
      removeProject,
      addDocument,
      removeDocument,
      addEducation,
      removeEducation,
    ]
  );

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}
