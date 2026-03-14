import { pool } from '../config/db.js';

// GET /api/citizen/profile
export const getCitizenProfile = async (req, res) => {
  const userId = req.user.user_id;

  try {
    const result = await pool.query(
      `SELECT c.*, u.email 
       FROM citizen c
       JOIN users u ON c.user_id = u.user_id
       WHERE c.user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Citizen not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('getProfile error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/citizen/profile
export const updateCitizenProfile = async (req, res) => {
  const citizenId = req.user?.citizen_id;
  const { full_name, phone, ward_id } = req.body;

  if (!citizenId || !full_name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    await pool.query(
      `UPDATE citizen
       SET full_name = $1,
           phone = $2,
           home_ward_id = $3
       WHERE citizen_id = $4`,
      [full_name, phone || null, ward_id || null, citizenId]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('updateCitizenProfile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};
