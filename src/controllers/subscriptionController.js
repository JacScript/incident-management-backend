// import { pool } from '../config/db.js';

// export const saveSubscription = async (req, res) => {
//   const { endpoint, expirationTime, keys } = req.body;

//   if (!endpoint || !keys || !keys.p256dh || !keys.auth) {
//     return res.status(400).json({ error: 'Invalid subscription object' });
//   }

//   try {
//     const result = await pool.query(
//       `INSERT INTO subscription (endpoint, expiration_time, p256dh, auth)
//        VALUES ($1, $2, $3, $4)
//        ON CONFLICT (endpoint) DO NOTHING`,
//       [endpoint, expirationTime, keys.p256dh, keys.auth]
//     );

//     res.status(201).json({ message: 'Subscription saved successfully' });
//   } catch (error) {
//     console.error('Error saving subscription:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };








// import { pool } from '../config/db.js';

// export const saveSubscription = async (req, res) => {
//   const { endpoint, keys, device_id, citizen_id, home_ward_id } = req.body;

//   if (!endpoint || !keys?.p256dh || !keys?.auth || !device_id) {
//     return res.status(400).json({ error: 'Missing required subscription fields' });
//   }

//   try {
//     const existing = await pool.query(
//       'SELECT * FROM subscription WHERE device_id = $1',
//       [device_id]
//     );

//     if (existing.rowCount > 0) {
//       // Update existing subscription
//       await pool.query(
//         `UPDATE subscription
//          SET endpoint = $1, p256dh = $2, auth = $3,
//              citizen_id = $4, home_ward_id = $5,
//              updated_at = NOW()
//          WHERE device_id = $6`,
//         [endpoint, keys.p256dh, keys.auth, citizen_id || null, home_ward_id || null, device_id]
//       );
//       return res.status(200).json({ message: 'Subscription updated' });
//     } else {
//       // Insert new subscription
//       await pool.query(
//         `INSERT INTO subscription (device_id, endpoint, p256dh, auth, citizen_id, home_ward_id)
//          VALUES ($1, $2, $3, $4, $5, $6)`,
//         [device_id, endpoint, keys.p256dh, keys.auth, citizen_id || null, home_ward_id || null]
//       );
//       return res.status(201).json({ message: 'Subscription saved' });
//     }

//   } catch (error) {
//     console.error('❌ Error saving subscription:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };













// import { pool } from '../config/db.js';

// export const saveSubscription = async (req, res) => {
//   const { endpoint, keys, device_id } = req.body;

//   if (!endpoint || !keys?.p256dh || !keys?.auth || !device_id) {
//     return res.status(400).json({ error: 'Missing required subscription fields' });
//   }

//   const citizen_id = req.user?.citizen_id || null;
//   let home_ward_id = null;

//   console.log('Incoming subscription request:', {
//     user: req.user,
//     body: req.body
//   });


//   try {
//     // If the user is a logged-in citizen, get their home ward
//     if (citizen_id) {
//       const result = await pool.query(
//         'SELECT home_ward_id FROM citizen WHERE citizen_id = $1',
//         [citizen_id]
//       );
//       home_ward_id = result.rows[0]?.home_ward_id || null;
//     }

//     const existing = await pool.query(
//       'SELECT * FROM subscription WHERE device_id = $1',
//       [device_id]
//     );

//     if (existing.rowCount > 0) {
//       console.log('Saving to DB with:', {
//         device_id,
//         citizen_id,
//         home_ward_id
//       });

//       await pool.query(
//         `UPDATE subscription
//          SET endpoint = $1, p256dh = $2, auth = $3,
//              citizen_id = $4, home_ward_id = $5,
//              updated_at = NOW()
//          WHERE device_id = $6`,
//         [endpoint, keys.p256dh, keys.auth, citizen_id, home_ward_id, device_id]
//       );
//       return res.status(200).json({ message: 'Subscription updated' });
//     } else {
//       console.log('Saving to DB with:', {
//         device_id,
//         citizen_id,
//         home_ward_id
//       });

//       await pool.query(
//         `INSERT INTO subscription (device_id, endpoint, p256dh, auth, citizen_id, home_ward_id)
//          VALUES ($1, $2, $3, $4, $5, $6)`,
//         [device_id, endpoint, keys.p256dh, keys.auth, citizen_id, home_ward_id]
//       );
//       return res.status(201).json({ message: 'Subscription saved' });
//     }

//   } catch (error) {
//     console.error('Error saving subscription:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };





//subscription for citizen and staff

import { pool } from '../config/db.js';

export const saveSubscription = async (req, res) => {
  const { endpoint, keys, device_id } = req.body;

  if (!endpoint || !keys?.p256dh || !keys?.auth || !device_id) {
    return res.status(400).json({ error: 'Missing required subscription fields' });
  }

  const citizen_id = req.user?.citizen_id || null;
  const user_id = req.user?.user_id || null; // for authority staff
  let home_ward_id = null;

  console.log('Incoming subscription request:', {
    user: req.user,
    body: req.body
  });

  try {
    // If citizen, fetch home_ward_id
    if (citizen_id) {
      const result = await pool.query(
        'SELECT home_ward_id FROM citizen WHERE citizen_id = $1',
        [citizen_id]
      );
      home_ward_id = result.rows[0]?.home_ward_id || null;
    }

    const existing = await pool.query(
      'SELECT * FROM subscription WHERE device_id = $1',
      [device_id]
    );

    if (existing.rowCount > 0) {
      await pool.query(
        `UPDATE subscription
         SET endpoint = $1,
             p256dh = $2,
             auth = $3,
             citizen_id = $4,
             user_id = $5,
             home_ward_id = $6,
             updated_at = NOW()
         WHERE device_id = $7`,
        [endpoint, keys.p256dh, keys.auth, citizen_id, user_id, home_ward_id, device_id]
      );
      return res.status(200).json({ message: 'Subscription updated' });
    } else {
      await pool.query(
        `INSERT INTO subscription
         (device_id, endpoint, p256dh, auth, citizen_id, user_id, home_ward_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [device_id, endpoint, keys.p256dh, keys.auth, citizen_id, user_id, home_ward_id]
      );
      return res.status(201).json({ message: 'Subscription saved' });
    }

  } catch (error) {
    console.error('Error saving subscription:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
