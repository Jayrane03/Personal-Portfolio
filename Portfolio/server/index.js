import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import AdminUser from './models/AdminUser.js';
import PortfolioConfig from './models/PortfolioConfig.js';
import authRoutes from './routes/auth.js';
import portfolioRoutes from './routes/portfolio.js';

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jay_portfolio';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'jayrane53@gmail.com').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'JayAdmin@2026';

const app = express();

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);

async function seedDefaults() {
  const existingAdmin = await AdminUser.findOne({ email: ADMIN_EMAIL });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await AdminUser.create({
      name: 'Jay Rane',
      email: ADMIN_EMAIL,
      passwordHash,
      role: 'admin',
    });
    console.log(`Seeded MongoDB admin account: ${ADMIN_EMAIL}`);
  }

  const existingConfig = await PortfolioConfig.findOne({ key: 'primary' });
  if (!existingConfig) {
    await PortfolioConfig.create({
      key: 'primary',
      themeSettings: { defaultTheme: 'dark', accentPreset: 'coral' },
      documents: [],
      projects: [],
      education: [],
    });
    console.log('Initialized PortfolioConfig document in MongoDB.');
  }
}

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB:', MONGODB_URI);
    await seedDefaults();
    app.listen(PORT, () => {
      console.log(`Portfolio Admin API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
