// import { pool } from '../config/db.js';
// import webpush from '../utils/webPush.js';
// import { subscriptions } from '../routes/subscription.js';


// export const sendAlert = async (req, res) => {
//   console.log('🔥 sendAlert hit');
//   const { incident_id, message, title } = req.body;

//   if (!incident_id || !message || !title) {
//     return res.status(400).json({ error: 'Missing required fields' });
//   }

//   try {
//     // 1. Get incident + related data (join citizen and authority)
//     const incidentRes = await pool.query(
//       `SELECT i.severity, c.home_ward_id AS ward_id, a.authority_id
//        FROM incident i
//        JOIN citizen c ON i.citizen_id = c.citizen_id
//        LEFT JOIN authority a ON LOWER(a.name) = LOWER(i.category)
//        WHERE i.incident_id = $1`,
//       [incident_id]
//     );

//     if (incidentRes.rowCount === 0) {
//       return res.status(404).json({ error: 'Incident not found' });
//     }

//     const { authority_id, ward_id, severity } = incidentRes.rows[0];

//     if (!authority_id || !ward_id || !severity) {
//       return res.status(400).json({ error: 'Incomplete incident details' });
//     }

//     // 2. Insert the alert
//     const insertRes = await pool.query(
//       `INSERT INTO alert (title, message, authority_id, ward_id, severity)
//        VALUES ($1, $2, $3, $4, $5)
//        RETURNING *`,
//       [title, message, authority_id, ward_id, severity.toLowerCase()]
//     );

//     res.status(201).json({
//       message: '✅ Alert sent successfully',
//       alert: insertRes.rows[0],
//     });

//   } catch (error) {
//     console.error('❌ Error sending alert:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }

//   subscriptions.forEach(sub => {
//   webpush.sendNotification(sub, JSON.stringify({
//     title,
//     message
//   })).catch(err => console.error('Push error:', err));
//   });
// };























import { pool } from '../config/db.js';
import webpush from '../utils/webPush.js';

export const sendAlert = async (req, res) => {
  console.log('sendAlert hit');
  const { incident_id, message, title } = req.body;

  if (!incident_id || !message || !title) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // 1. Fetch incident details including citizen info
    const incidentRes = await pool.query(`
      SELECT i.severity, c.home_ward_id AS ward_id, i.category, i.citizen_id
      FROM incident i
      JOIN citizen c ON i.citizen_id = c.citizen_id
      WHERE i.incident_id = $1
    `, [incident_id]);

    if (incidentRes.rowCount === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const { ward_id, severity, category } = incidentRes.rows[0];

    // 2. Look up category_id if available 
    const categoryRes = await pool.query(`
      SELECT category_id FROM category
      WHERE LOWER(name) = LOWER($1)
    `, [category]);

    const category_id = categoryRes.rows[0]?.category_id || null;

    // 3. Insert alert into DB
    const insertRes = await pool.query(`
      INSERT INTO alert (title, message, category_id, ward_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [title, message, category_id, ward_id]);

    const alert = insertRes.rows[0];

    // 4. Fetch subscriptions whose home ward matches
    const homeSubs = await pool.query(`
      SELECT * FROM subscription
      WHERE home_ward_id = $1
    `, [ward_id]);

    // // 5. Fetch subscriptions of anonymous/temporary users currently in the ward
    // const currentSubs = await pool.query(`
    //   SELECT s.*
    //   FROM subscription s
    //   JOIN temp_user_location t ON s.device_id = t.device_id
    //   WHERE t.current_ward_id = $1
    // `, [ward_id]);

    //const allSubs = [...homeSubs.rows, ...currentSubs.rows];
    const allSubs = [...homeSubs.rows];
    console.log(` Notifying ${allSubs.length} devices`);

    // 6. Send notifications
    const payload = JSON.stringify({
      title: `🚨 ${title}`,
      body: message,
      severity,
      ward_id
    });

    for (const sub of allSubs) {
  const pushSubscription = {
    endpoint: sub.endpoint,
    keys: {
      p256dh: sub.p256dh,
      auth: sub.auth
    }
  };

  try {
    await webpush.sendNotification(pushSubscription, payload);
  } catch (err) {
    console.error('Failed to push to', sub.device_id, err.message);
    //  Clean up: remove broken subscription
    await pool.query(
      `DELETE FROM subscription WHERE device_id = $1`,
      [sub.device_id]
    );
  }
}


    res.status(201).json({
      message: '✅ Alert saved and notifications sent',
      alert
    });

  } catch (error) {
    console.error('❌ sendAlert error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};



// get alerts for citizen
export const getAlertsForCitizen = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT alert_id, title, message, severity, created_at 
       FROM alert 
       ORDER BY created_at DESC`
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching alerts:", err);
    res.status(500).json({ error: "Server error" });
  }
};



//mark as read
// export const markAlertAsRead = async (req, res) => {
//   const { id } = req.params;
//   const { citizen_id } = req.body;
//   try {
//     await pool.query(`
//       INSERT INTO alert_read_status (alert_id, citizen_id, read)
//       VALUES ($1, $2, true)
//       ON CONFLICT (alert_id, citizen_id) DO UPDATE SET read = true
//     `, [id, citizen_id]);

//     res.status(200).json({ message: 'Marked as read' });
//   } catch (err) {
//     console.error('Error marking alert as read:', err);
//     res.status(500).json({ error: 'Failed to update read status' });
//   }
// };


// POST /api/alerts/:alertId/read
export const markAlertAsRead = async (req, res) => {
  const { alertId } = req.params;
  const citizenId = req.user?.citizen_id;

  if (!citizenId) return res.status(401).json({ message: "Unauthorized" });

  try {
    await pool.query(
      `
      INSERT INTO alert_read_status (alert_id, citizen_id, is_read)
      VALUES ($1, $2, TRUE)
      ON CONFLICT (alert_id, citizen_id)
      DO UPDATE SET is_read = TRUE
      `,
      [alertId, citizenId]
    );

    res.status(200).json({ message: "Marked as read" });
  } catch (err) {
    console.error("Error marking alert as read:", err);
    res.status(500).json({ error: "Failed to update read status" });
  }
};


// // GET /api/alerts/citizen
// export const getCitizenAlerts = async (req, res) => {
//   const citizenId = req.user?.citizen_id;

//   if (!citizenId) return res.status(401).json({ message: "Unauthorized" });

//   try {
//     const result = await pool.query(`
//       SELECT 
//         a.alert_id, a.title, a.message, a.severity, a.created_at,
//         COALESCE(ars.is_read, FALSE) AS is_read
//       FROM alert a
//       JOIN subscription s ON a.ward_id = s.home_ward_id
//       WHERE s.citizen_id = $1
//       LEFT JOIN alert_read_status ars 
//         ON a.alert_id = ars.alert_id AND ars.citizen_id = $1
//       ORDER BY a.created_at DESC
//     `, [citizenId]);

//     res.json(result.rows);
//   } catch (err) {
//     console.error("Error fetching alerts:", err);
//     res.status(500).json({ error: "Failed to fetch alerts" });
//   }
// };



// // GET /api/alerts/unread-count
// export const getUnreadAlertCount = async (req, res) => {
//   const citizenId = req.user?.citizen_id;

//   if (!citizenId) return res.status(401).json({ message: "Unauthorized" });

//   try {
//     const result = await pool.query(`
//       SELECT COUNT(*) AS count
//       FROM alert a
//       JOIN subscription s ON a.ward_id = s.home_ward_id
//       LEFT JOIN alert_read_status ars 
//         ON a.alert_id = ars.alert_id AND ars.citizen_id = $1
//       WHERE s.citizen_id = $1 AND COALESCE(ars.is_read, FALSE) = FALSE
//     `, [citizenId]);

//     res.json({ count: parseInt(result.rows[0].count, 10) });
//   } catch (err) {
//     console.error("❌ Error counting unread alerts:", err);
//     res.status(500).json({ error: "Failed to count unread alerts" });
//   }
// };




// // src/controllers/alertController.js

// import { pool } from '../config/db.js';
// import webpush from '../utils/webPush.js';

// export const sendAlert = async (req, res) => {
//   const { incident_id, title, message } = req.body;

//   if (!incident_id || !title || !message) {
//     return res.status(400).json({ error: 'Missing required fields' });
//   }

//   try {
//     const incidentRes = await pool.query(`
//       SELECT i.severity, c.home_ward_id AS ward_id, i.category, i.citizen_id
//       FROM incident i
//       JOIN citizen c ON i.citizen_id = c.citizen_id
//       WHERE i.incident_id = $1
//     `, [incident_id]);

//     if (incidentRes.rowCount === 0) return res.status(404).json({ error: 'Incident not found' });

//     const { ward_id, severity, category } = incidentRes.rows[0];

//     const categoryRes = await pool.query(`SELECT category_id FROM category WHERE LOWER(name) = LOWER($1)`, [category]);
//     const category_id = categoryRes.rows[0]?.category_id || null;

//     const insertRes = await pool.query(`
//       INSERT INTO alert (title, message, category_id, ward_id, severity)
//       VALUES ($1, $2, $3, $4, $5)
//       RETURNING *
//     `, [title, message, category_id, ward_id, severity.toLowerCase()]);

//     const alert = insertRes.rows[0];

//     const homeSubs = await pool.query(`SELECT * FROM subscription WHERE home_ward_id = $1`, [ward_id]);
//     const subscriptions = homeSubs.rows;

//     const payload = JSON.stringify({
//       title: `🚨 ${title}`,
//       message,
//       severity,
//       alert_id: alert.alert_id
//     });

//     for (const sub of subscriptions) {
//       const pushSubscription = {
//         endpoint: sub.endpoint,
//         keys: { p256dh: sub.p256dh, auth: sub.auth }
//       };

//       try {
//         await webpush.sendNotification(pushSubscription, payload);
//       } catch (err) {
//         console.error('Failed to push to', sub.device_id, err.message);
//         await pool.query('DELETE FROM subscription WHERE device_id = $1', [sub.device_id]);
//       }

//       // Mark as unread in alert_read_status
//       if (sub.citizen_id) {
//         await pool.query(
//           `INSERT INTO alert_read_status (alert_id, citizen_id, is_read)
//            VALUES ($1, $2, false)
//            ON CONFLICT (alert_id, citizen_id) DO NOTHING`,
//           [alert.alert_id, sub.citizen_id]
//         );
//       }
//     }

//     res.status(201).json({ message: '✅ Alert saved and notifications sent', alert });
//   } catch (err) {
//     console.error('❌ sendAlert error:', err);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };

// // Get all alerts for this citizen (via their home ward)
// export const getCitizenAlerts = async (req, res) => {
//   const citizen_id = req.user?.citizen_id;

//   if (!citizen_id) {
//     return res.status(400).json({ error: 'Missing citizen ID' });
//   }

//   try {
//     // Get the citizen's home ward
//     const citizenRes = await pool.query(
//       `SELECT home_ward_id FROM citizen WHERE citizen_id = $1`,
//       [citizen_id]
//     );

//     const homeWardId = citizenRes.rows[0]?.home_ward_id;
//     if (!homeWardId) {
//       return res.status(404).json({ error: 'Home ward not found for this citizen' });
//     }

//     // Fetch alerts for that ward
//     const alertsRes = await pool.query(`
//       SELECT a.alert_id, a.title, a.message, a.severity, a.created_at,
//              COALESCE(r.is_read, false) AS is_read
//       FROM alert a
//       LEFT JOIN alert_read_status r
//         ON a.alert_id = r.alert_id AND r.citizen_id = $1
//       WHERE a.ward_id = $2
//       ORDER BY a.created_at DESC
//     `, [citizen_id, homeWardId]);

//     res.json(alertsRes.rows);
//   } catch (err) {
//     console.error('Error fetching citizen alerts:', err);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };

// // Mark one alert as read
// export const markAlertAsRead = async (req, res) => {
//   const { alertId } = req.params;
//   const { citizen_id } = req.user;

//   if (!citizen_id) {
//     return res.status(400).json({ error: 'Missing citizen ID' });
//   }

//   try {
//     await pool.query(`
//       INSERT INTO alert_read_status (alert_id, citizen_id, read_at)
//       VALUES ($1, $2, NOW())
//       ON CONFLICT (alert_id, citizen_id)
//       DO UPDATE SET read_at = NOW()
//     `, [alertId, citizen_id]);

//     res.json({ message: 'Marked as read' });
//   } catch (error) {
//     console.error('Error marking alert as read:', error);
//     res.status(500).json({ error: 'Failed to mark as read' });
//   }
// };


// export const getUnreadAlertCount = async (req, res) => {
//   const citizenId = req.user?.citizen_id;
//   if (!citizenId) return res.status(403).json({ error: 'Unauthorized' });

//   try {
//     const result = await pool.query(`
//       SELECT COUNT(*) FROM alert_read_status
//       WHERE citizen_id = $1 AND is_read = false
//     `, [citizenId]);

//     res.json({ count: parseInt(result.rows[0].count, 10) });
//   } catch (err) {
//     console.error('❌ getUnreadAlertCount error:', err);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };
