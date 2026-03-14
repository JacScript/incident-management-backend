// import { verifyToken } from '../utils/jwt.js';
// import { query } from '../db/index.js';

// export function requireAuth(req, res, next) {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     return res.status(401).json({ message: 'Missing or invalid token' });
//   }

//   const token = authHeader.split(' ')[1];

//   try {
//     const decoded = verifyToken(token);
//     req.user = decoded;
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: 'Invalid token' });
//   }
// }

// export function requireRole(...allowedRoles) {
//   return async (req, res, next) => {
//     const userId = req.user?.user_id;
//     if (!userId) return res.status(403).json({ message: 'Forbidden' });

//     try {
//       const result = await query(
//         `SELECT r.name 
//          FROM user_role ur 
//          JOIN roles r ON ur.role_id = r.role_id 
//          WHERE ur.user_id = $1`,
//         [userId]
//       );

//       const userRoles = result.rows.map((r) => r.name);

//       const hasAccess = allowedRoles.some((role) => userRoles.includes(role));
//       if (!hasAccess) {
//         return res.status(403).json({ message: 'Insufficient permissions' });
//       }

//       next();
//     } catch (err) {
//       return res.status(500).json({ message: 'Role check failed' });
//     }
//   };
// }










import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { user_id, role, ... }
    next();
    console.log('Token verified. Decoded:', decoded);  // must show user_id and role

  } catch (err) {
    console.error('Token verification failed:', err.message);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({ message: 'Access denied: insufficient role' });
    }
    next();
    console.log('Checking access for role:', req.user?.role);

  };
}
