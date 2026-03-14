import { pool } from '../config/db.js';

export const updateCurrentWardForSubscriptions = async () => {
  try {
    console.log('🛰️  Updating current_ward_id from latest geolocations...');

    await pool.query(`
      UPDATE subscription s
      SET current_ward_id = subquery.ward_id
      FROM (
        SELECT t.device_id, w.ward_id
        FROM temp_user_location t
        JOIN (
          SELECT DISTINCT ON (device_id)
            device_id, geom
          FROM temp_user_location
          ORDER BY device_id, detected_at DESC
        ) latest ON t.device_id = latest.device_id AND t.detected_at = latest.detected_at
        JOIN ward w ON ST_Contains(w.geom, t.geom)
      ) AS subquery
      WHERE s.device_id = subquery.device_id
    `);

    console.log('✅ current_ward_id update complete.');
  } catch (err) {
    console.error('❌ Error updating current_ward_id:', err);
  }
};
