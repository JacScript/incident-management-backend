import { createUser, loginUser } from '../services/authService.js';
import { signToken } from '../utils/jwt.js';
import { query } from '../db/index.js';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';
import { sendResetEmail } from '../utils/emailService.js'; 


export async function register(req, res) {
  try {
    const { email, phone_number, password, full_name, home_ward_id, department, user_type } = req.body;

    // Prevent duplicate registration
    const existing = await loginUser(email, password).catch(() => null);
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Pass all fields, including optional ones
    const user = await createUser({
      email,
      phone_number,
      password,
      full_name,
      home_ward_id,
      department,
      user_type
    });

    res.status(201).json({ message: 'User registered', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// export async function login(req, res) {
//   try {
//     const { email, password } = req.body;

//     // Step 1: Verify user credentials
//     const user = await loginUser(email, password);

//     // Step 2: Fetch role from DB
//     const roleRes = await query(
//       `SELECT r.name 
//        FROM user_role ur 
//        JOIN roles r ON ur.role_id = r.role_id 
//        WHERE ur.user_id = $1
//        LIMIT 1`,
//       [user.user_id]
//     );

//     const role = roleRes.rows[0]?.name || 'citizen';

//     // Step 3: Sign token with role included
//     const token = signToken({
//       user_id: user.user_id,
//       email: user.email,
//       role: role,
//       category_id: user.category_id || null
//     });

//     // Step 4: Return token and role
//     res.json({ token, user_id: user.user_id, role,category_id: user.category_id, citizen_id: user.citizen_id, home_ward_id: user.home_ward_id });
//   } catch (err) {
//     res.status(401).json({ message: err.message });
//   }
// }




//above works and below is to test the citizen_id
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Step 1: Verify user credentials
    const user = await loginUser(email, password);

    // Step 2: Fetch user's role
    const roleRes = await query(
      `SELECT r.name 
       FROM user_role ur 
       JOIN roles r ON ur.role_id = r.role_id 
       WHERE ur.user_id = $1
       LIMIT 1`,
      [user.user_id]
    );
    const role = roleRes.rows[0]?.name || 'citizen';

    // Step 3: If citizen, fetch citizen_id from citizen table
    let citizen_id = null;
    let home_ward_id = null;

    if (role === 'citizen') {
      const citizenRes = await query(
        `SELECT citizen_id, home_ward_id FROM citizen WHERE user_id = $1`,
        [user.user_id]
      );
      citizen_id = citizenRes.rows[0]?.citizen_id || null;
      home_ward_id = citizenRes.rows[0]?.home_ward_id || null;
    }

    // Step 4: Sign JWT token with all needed info
    const token = signToken({
      user_id: user.user_id,
      email: user.email,
      role,
      category_id: user.category_id || null,
      citizen_id, // ✅ Now in the token
    });

    // Step 5: Return token and all useful metadata
    res.json({
      token,
      user_id: user.user_id,
      role,
      category_id: user.category_id || null,
      citizen_id,
      home_ward_id,
    });

  } catch (err) {
    res.status(401).json({ message: err.message });
  }
}


//forgot password
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const userRes = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userRes.rowCount === 0) {
      return res.status(200).json({ message: 'If that email exists, a reset link was sent.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600 * 1000); // 1 hour

    await pool.query(
      `UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE email = $3`,
      [token, expires, email]
    );

    await sendResetEmail(email, token);

    res.status(200).json({ message: 'Reset link sent if email is valid.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Reset password
export const resetPassword = async (req, res) => {
  const { token, password } = req.body;

  try {
    const userRes = await pool.query(
      `SELECT * FROM users WHERE reset_token = $1 AND reset_token_expires > NOW()`,
      [token]
    );

    if (userRes.rowCount === 0) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const hashed = await bcrypt.hash(password, 10);
    await pool.query(
      `UPDATE users SET password = $1, reset_token = NULL, reset_token_expires = NULL WHERE reset_token = $2`,
      [hashed, token]
    );

    res.status(200).json({ message: 'Password has been reset successfully' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};