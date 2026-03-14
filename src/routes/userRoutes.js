import express from 'express';
import {
  getMyProfile,
  approveAuthorityStaff,
  rejectAuthorityUser,
  listUnapprovedAuthorities,
  createAuthorityAdmin,
  listAllAdmins,
  deleteAdmin
} from '../controllers/userController.js';

import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/me', requireAuth, getMyProfile);

// ✅ Ensure this route is protected and role-checked
router.get(
  '/pending-staff',
  requireAuth,
  requireRole('authority_admin', 'super_admin'),
  listUnapprovedAuthorities
);

router.post(
  '/assign-role',
  requireAuth,
  requireRole('authority_admin', 'super_admin'),
  approveAuthorityStaff
);

router.delete(
  '/reject-user/:userId',
  requireAuth,
  requireRole('authority_admin', 'super_admin'),
  rejectAuthorityUser
);

router.post(
  '/create-authority-admin',
  requireAuth,
  requireRole('super_admin'),
  createAuthorityAdmin
);

router.get(
  '/admins',
  requireAuth,
  requireRole('super_admin'),
  listAllAdmins
);

router.delete(
  '/admins/:userId',
  requireAuth,
  requireRole('super_admin'),
  deleteAdmin
);


export default router;
