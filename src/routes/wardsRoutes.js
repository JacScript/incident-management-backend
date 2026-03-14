import express from 'express';
import { searchWards, getAllWards } from '../controllers/wardsController.js';

const router = express.Router();

router.get('/', searchWards); // GET /api/wards?search=...

router.get('/', getAllWards); // GET /api/wards for profile

export default router;
