import express from 'express';
import { saveSubscription } from '../controllers/subscriptionController.js';
import { requireAuth } from '../middleware/authMiddleware.js';


const router = express.Router();

//router.post('/', saveSubscription); // POST /api/subscriptions
router.post('/', requireAuth, saveSubscription);


export default router;
