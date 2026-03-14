import { query } from '../db/index.js';
import { hashPassword } from '../utils/hash.js';


export async function getMyProfile(req, res) {
  const userId = req.user?.user_id;

  try {
    const userRes = await query(
      `SELECT u.email, u.phone_number, u.is_verified, r.name AS role
       FROM users u
       JOIN user_role ur ON u.user_id = ur.user_id
       JOIN roles r ON ur.role_id = r.role_id
       WHERE u.user_id = $1`,
      [userId]
    );

    if (userRes.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(userRes.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}


export async function approveAuthorityStaff(req, res) {
  try {
    const { user_id, role } = req.body;

    const roleRes = await query(`SELECT role_id FROM roles WHERE name = $1`, [role]);
    if (!roleRes.rows.length) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // ✅ Get approver's category ID
    const adminCategoryId = req.user?.category_id;
    if (!adminCategoryId) {
      return res.status(403).json({ message: 'Approver has no category set' });
    }

    // ✅ Update category_id of target user
    await query(
      `UPDATE users SET category_id = $1 WHERE user_id = $2`,
      [adminCategoryId, user_id]
    );

    await query(
      `UPDATE authority SET category_id = $1 WHERE user_id = $2`,
      [adminCategoryId, user_id]
    );

    // ✅ Assign the role
    await query(
      `INSERT INTO user_role (user_id, role_id, assigned_by)
       VALUES ($1, $2, $3)`,
      [user_id, roleRes.rows[0].role_id, req.user.user_id]
    );

    await query(
      `UPDATE users SET is_verified = true WHERE user_id = $1`,
      [user_id]
    );

    res.status(200).json({ message: 'Staff approved successfully' });
  } catch (err) {
    console.error('Approval error:', err);
    res.status(500).json({ message: err.message });
  }
}




export async function rejectAuthorityUser(req, res) {
  const userId = req.params.userId;

  try {
    await query('DELETE FROM users WHERE user_id = $1', [userId]);
    res.status(200).json({ message: 'User rejected and removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function listUnapprovedAuthorities(req, res) {
  try {
    const result = await query(`
      SELECT a.authority_id, u.user_id, a.full_name, a.department, u.email
      FROM authority a
      JOIN users u ON a.user_id = u.user_id
      WHERE u.user_id NOT IN (
        SELECT user_id FROM user_role
      )
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

//creating an authority admin
export async function createAuthorityAdmin(req, res) {
  const {
    full_name,
    email,
    phone_number,
    password,
    department,
    role = 'authority_admin',
  } = req.body;

  const category_id = req.user?.category_id;
  if (!category_id) {
    return res.status(400).json({ message: 'Missing category scope' });
  }

  try {
    const existing = await query(
      'SELECT * FROM users WHERE email = $1 OR phone_number = $2',
      [email, phone_number]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const password_hash = await hashPassword(password);

    const userRes = await query(
      `INSERT INTO users (email, phone_number, password_hash, is_verified, category_id)
       VALUES ($1, $2, $3, true, $4) RETURNING user_id`,
      [email, phone_number, password_hash, category_id]
    );

    const user_id = userRes.rows[0].user_id;

    await query(
      `INSERT INTO authority (user_id, full_name, department, category_id)
       VALUES ($1, $2, $3, $4)`,
      [user_id, full_name, department, category_id]
    );

    const roleRes = await query(
      `SELECT role_id FROM roles WHERE name = $1 LIMIT 1`,
      [role]
    );

    if (!roleRes.rows.length) {
      return res.status(400).json({ message: 'Role not found' });
    }

    await query(
      `INSERT INTO user_role (user_id, role_id, assigned_by)
       VALUES ($1, $2, $3)`,
      [user_id, roleRes.rows[0].role_id, req.user.user_id]
    );

    res.status(201).json({ message: `User created with role: ${role}` });
  } catch (err) {
    console.error('Error in createAuthorityAdmin:', err);
    res.status(500).json({ message: err.message });
  }
}

//list all admins
export async function listAllAdmins(req, res) {
  try {
    const result = await query(`
      SELECT u.user_id, u.email, u.phone_number, u.is_verified,
             r.name AS role, a.full_name, a.department
      FROM users u
      JOIN user_role ur ON u.user_id = ur.user_id
      JOIN roles r ON ur.role_id = r.role_id
      JOIN authority a ON u.user_id = a.user_id
      WHERE r.name IN ('authority_admin', 'super_admin')
    `);

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching admins:', err);
    res.status(500).json({ message: err.message });
  }
}

//delete  Admin
export async function deleteAdmin(req, res) {
  const { userId } = req.params;

  try {
    await query('DELETE FROM users WHERE user_id = $1', [userId]);
    res.status(200).json({ message: 'Admin deleted successfully' });
  } catch (err) {
    console.error('Error deleting admin:', err);
    res.status(500).json({ message: err.message });
  }
}


