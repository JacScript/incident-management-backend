import express from 'express';
import { generatePresignedUrl, saveProfileMetadata } from '../controllers/uploadController.js';
import { classify } from '../controllers/classifyController.js';


const router = express.Router();

// Get presigned URL
router.post('/presigned-url', generatePresignedUrl);

// Save incident metadata
router.post('/incidents', saveProfileMetadata);

//classify incidents
router.post('/classify', classify);


export default router;
