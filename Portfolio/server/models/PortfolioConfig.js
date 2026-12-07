import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, default: 'Resume' },
  url: { type: String, required: true },
  fileName: { type: String, default: 'document.pdf' },
  isPrimaryResume: { type: Boolean, default: false },
  updatedAt: { type: String },
});

const projectSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  category: { type: String, default: 'website' },
  categoryLabel: { type: String, default: 'Web App' },
  featured: { type: Boolean, default: false },
  imageUrl: { type: String, default: '' },
  liveUrl: { type: String, default: '' },
  githubUrl: { type: String, default: 'https://github.com/Jayrane03' },
  summary: { type: String, required: true },
  stack: [{ type: String }],
  problem: { type: String, default: '' },
  solution: { type: String, default: '' },
  implementation: { type: String, default: '' },
  businessValue: { type: String, default: '' },
});

const educationSchema = new mongoose.Schema({
  id: { type: String, required: true },
  period: { type: String, required: true },
  degree: { type: String, required: true },
  institution: { type: String, required: true },
  detail: { type: String, default: '' },
  score: { type: String, default: '' },
});

const portfolioConfigSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'primary' },
    themeSettings: {
      defaultTheme: { type: String, enum: ['dark', 'light'], default: 'dark' },
      accentPreset: {
        type: String,
        enum: ['coral', 'cobalt', 'emerald', 'amber'],
        default: 'coral',
      },
      cursorMode: {
        type: String,
        enum: ['classic', 'spotlight', 'tubes'],
        default: 'spotlight',
      },
    },
    documents: [documentSchema],
    projects: [projectSchema],
    projectCategories: { type: Array, default: [] },
    education: [educationSchema],
    pricing: {
      usdRate: { type: Number, default: 84 },
      packages: { type: Array, default: [] },
      projectTypes: { type: Array, default: [] },
      pageScales: { type: Array, default: [] },
      modules: { type: Array, default: [] },
      timelines: { type: Array, default: [] },
    },
  },
  { timestamps: true }
);

export default mongoose.model('PortfolioConfig', portfolioConfigSchema);
