import express from 'express';
import { sendAlert, markAlertAsRead, getAlertsForCitizen  } from '../controllers/alertController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';



const router = express.Router();

// router.post('/', sendAlert);

router.post(
  '/',
  requireAuth,
  requireRole('authority_admin', 'super_admin'),
  sendAlert
);

router.get('/history', getAlertsForCitizen);
router.post('/:id/read', markAlertAsRead);
//router.get('/citizen', requireAuth, getCitizenAlerts);
router.post('/:alertId/read', requireAuth, markAlertAsRead);
//router.get('/unread-count', requireAuth, getUnreadAlertCount);


export default router;


