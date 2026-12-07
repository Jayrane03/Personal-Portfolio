import { Router } from 'express';
import PortfolioConfig from '../models/PortfolioConfig.js';
import { requireAdminAuth } from '../middleware/auth.js';

const router = Router();

async function getPrimaryConfig() {
  let doc = await PortfolioConfig.findOne({ key: 'primary' });
  if (!doc) {
    doc = await PortfolioConfig.create({ key: 'primary' });
  }
  return doc;
}

router.get('/', async (_req, res) => {
  try {
    const config = await getPrimaryConfig();
    return res.json(config);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put('/sync', requireAdminAuth, async (req, res) => {
  try {
    const { themeSettings, documents, projects, projectCategories, education, pricing } = req.body || {};
    const config = await getPrimaryConfig();
    if (themeSettings) config.themeSettings = themeSettings;
    if (Array.isArray(documents)) config.documents = documents;
    if (Array.isArray(projects)) config.projects = projects;
    if (Array.isArray(projectCategories)) config.projectCategories = projectCategories;
    if (Array.isArray(education)) config.education = education;
    if (pricing && typeof pricing === 'object') config.pricing = pricing;
    await config.save();
    return res.json(config);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put('/theme', requireAdminAuth, async (req, res) => {
  try {
    const { defaultTheme, accentPreset } = req.body || {};
    const config = await getPrimaryConfig();
    if (defaultTheme === 'dark' || defaultTheme === 'light') {
      config.themeSettings.defaultTheme = defaultTheme;
    }
    if (['coral', 'cobalt', 'emerald', 'amber'].includes(accentPreset)) {
      config.themeSettings.accentPreset = accentPreset;
    }
    await config.save();
    return res.json(config.themeSettings);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/documents', requireAdminAuth, async (req, res) => {
  try {
    const { title, category, url, fileName, isPrimaryResume } = req.body || {};
    if (!title || !url) {
      return res.status(400).json({ error: 'Document title and file/URL are required.' });
    }
    const config = await getPrimaryConfig();
    if (isPrimaryResume) {
      config.documents.forEach((d) => {
        d.isPrimaryResume = false;
      });
    }
    const newDoc = {
      id: `doc-${Date.now()}`,
      title: String(title).trim(),
      category: category || 'Document',
      url,
      fileName: fileName || 'document.pdf',
      isPrimaryResume: Boolean(isPrimaryResume),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    config.documents.unshift(newDoc);
    await config.save();
    return res.status(201).json(config.documents);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/documents/:id', requireAdminAuth, async (req, res) => {
  try {
    const config = await getPrimaryConfig();
    config.documents = config.documents.filter((d) => d.id !== req.params.id);
    await config.save();
    return res.json(config.documents);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/projects', requireAdminAuth, async (req, res) => {
  try {
    const payload = req.body || {};
    if (!payload.title || !payload.summary) {
      return res.status(400).json({ error: 'Project title and summary are required.' });
    }
    const config = await getPrimaryConfig();
    const categoryMap = {
      mern: 'MERN Stack App',
      website: 'Commercial Web',
      games: 'Interactive Game',
    };
    const cat = ['mern', 'website', 'games'].includes(payload.category) ? payload.category : 'website';
    const newProject = {
      id: `proj-${Date.now()}`,
      title: String(payload.title).trim(),
      subtitle: payload.subtitle || '',
      category: cat,
      categoryLabel: payload.categoryLabel || categoryMap[cat],
      featured: Boolean(payload.featured),
      imageUrl: payload.imageUrl || '',
      liveUrl: payload.liveUrl || '',
      githubUrl: payload.githubUrl || 'https://github.com/Jayrane03',
      summary: String(payload.summary).trim(),
      stack: Array.isArray(payload.stack) ? payload.stack : [],
      problem: payload.problem || '',
      solution: payload.solution || '',
      implementation: payload.implementation || '',
      businessValue: payload.businessValue || '',
    };
    config.projects.unshift(newProject);
    await config.save();
    return res.status(201).json(config.projects);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/projects/:id', requireAdminAuth, async (req, res) => {
  try {
    const config = await getPrimaryConfig();
    config.projects = config.projects.filter((p) => p.id !== req.params.id);
    await config.save();
    return res.json(config.projects);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/education', requireAdminAuth, async (req, res) => {
  try {
    const { period, degree, institution, detail, score } = req.body || {};
    if (!period || !degree || !institution) {
      return res.status(400).json({ error: 'Period, degree, and institution are required.' });
    }
    const config = await getPrimaryConfig();
    config.education.unshift({
      id: `edu-${Date.now()}`,
      period: String(period).trim(),
      degree: String(degree).trim(),
      institution: String(institution).trim(),
      detail: detail || '',
      score: score || '',
    });
    await config.save();
    return res.status(201).json(config.education);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/education/:id', requireAdminAuth, async (req, res) => {
  try {
    const config = await getPrimaryConfig();
    config.education = config.education.filter((e) => e.id !== req.params.id);
    await config.save();
    return res.json(config.education);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
