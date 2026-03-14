import { query } from '../db/index.js';

export async function searchWards(req, res) {
  const { search = '' } = req.query;

  try {
    const result = await query(
      `SELECT ward_id, name FROM boundaries 
       WHERE LOWER(name) LIKE LOWER($1) 
       ORDER BY name ASC 
       LIMIT 10`,
      [`%${search}%`]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching wards' });
  }
}



//wards for // citizen profile
export const getAllWards = async (req, res) => {
  try {
    const result = await pool.query(`SELECT ward_id, name FROM ward ORDER BY name`);
    res.json(result.rows);
  } catch (err) {
    console.error('getAllWards error:', err);
    res.status(500).json({ error: 'Failed to load wards' });
  }
};