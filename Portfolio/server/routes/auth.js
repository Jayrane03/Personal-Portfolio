import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';
import { requireAdminAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const admin = await AdminUser.findOne({ email: String(email).trim().toLowerCase() });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const valid = await bcrypt.compare(String(password), admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const secret = process.env.JWT_SECRET || 'dev_portfolio_jwt_secret';
    const token = jwt.sign(
      { sub: admin._id.toString(), email: admin.email, name: admin.name, role: admin.role },
      secret,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login error: ' + err.message });
  }
});

router.get('/me', requireAdminAuth, (req, res) => {
  res.json({ admin: req.admin });
});

router.put('/password', requireAdminAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    const admin = await AdminUser.findById(req.admin.sub);
    if (!admin) return res.status(404).json({ error: 'Admin user not found.' });

    const ok = await bcrypt.compare(String(currentPassword), admin.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Current password is incorrect.' });

    admin.passwordHash = await bcrypt.hash(String(newPassword), 10);
    await admin.save();
    return res.json({ message: 'Password updated in MongoDB.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
