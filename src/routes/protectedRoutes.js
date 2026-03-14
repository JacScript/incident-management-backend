// import express from 'express';
// import { authMiddleware, checkRole } from '../middleware/authMiddleware.js';

// const router = express.Router();

// router.get('/protected', authMiddleware, (req, res) => {
//   res.json({ message: `Hello ${req.user.Roles[0].name}!`, user: req.user });
// });

// // Example of role-based access
// router.get('/admin-only', authMiddleware, checkRole('admin'), (req, res) => {
//   res.json({ message: 'Welcome, Admin!' });
// });

// export default router;






import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, authToken } = useAuth();

  // Not logged in at all
  if (!authToken || !user) {
    return <Navigate to="/login" replace />;
  }

  // Role check (if allowedRoles provided)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Everything okay → allow access
  return children;
};

export default ProtectedRoute;
