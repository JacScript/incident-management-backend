// import express from 'express';
// import { 
//   getPendingUsers, 
//   approveUser, 
//   rejectUser 
// } from '../controllers/adminController.js';
// import { checkRole } from '../middleware/authMiddleware.js';

// const router = express.Router();

// // Only authority admins can access these
// router.use(checkRole('authority_admin'));

// router.get('/pending-users', getPendingUsers);
// router.post('/users/:userId/approve', approveUser);
// router.post('/users/:userId/reject', rejectUser);

// export default router;