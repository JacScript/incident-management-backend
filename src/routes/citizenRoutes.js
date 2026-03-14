import express from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { getCitizenProfile, updateCitizenProfile } from '../controllers/citizenController.js';

const router = express.Router();

router.get('/profile', requireAuth, requireRole('citizen'), getCitizenProfile);
router.put('/profile', requireAuth, requireRole('citizen'), updateCitizenProfile);

export default router;
