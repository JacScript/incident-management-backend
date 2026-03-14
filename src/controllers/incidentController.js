// const getIncidentsByAuthority = async (req, res) => {
//     const { category } = req.params;
//     const result = await pool.query(
//       'SELECT * FROM Incidents WHERE category = $1 ORDER BY created_at DESC',
//       [category.toUpperCase()]
//     );
//     res.json(result.rows);
//   };
  

import { pool } from '../config/db.js';
import { sendPushNotificationToUser } from '../utils/push.js';
import { sendIncidentAssignmentEmail } from '../services/emailService.js';



// GET /api/incidents/authority/:authority
export const getIncidentsByAuthority = async (req, res) => {
  const authority = req.params.authority.toLowerCase();

  // Map authority param to category
  let category = '';
  if (authority === 'dawasa') category = 'DAWASA';
  else if (authority === 'tanesco') category = 'TANESCO';
  else if (authority === 'fire') category = 'FIRE';
  else {
    return res.status(400).json({ message: 'Invalid authority category' });
  }

  try {
    const result = await pool.query(
      'SELECT incident_id, description, status, severity, reported_at, image_url, video_url, category, phone, ST_AsGeoJSON(location) as location FROM incident WHERE category = $1 ORDER BY reported_at DESC',
      [category]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching incidents by authority:', error);
    res.status(500).json({ message: 'Server error while retrieving incidents' });
  }
};



// get incident to display in incident details page
export const getIncidentById = async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query('SELECT incident_id, description, status, severity, reported_at,  image_url, video_url, category, phone, ST_AsGeoJSON(location) as location FROM incident WHERE incident_id = $1', [id]);
      console.log("Map coordinates (GeoJSON):", result.rows[0].location);
      if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Error fetching incident' });
    }
  };
  

// GET /api/incidents/top-areas/:authority
export const getTopNotoriousAreas = async (req, res) => {
  const { authority } = req.params;

  if (!authority) {
    return res.status(400).json({ message: 'Authority is required' });
  }

  try {
    const result = await pool.query(`
      SELECT 
        ROUND(CAST(ST_Y(location) AS numeric), 3) AS lat,
        ROUND(CAST(ST_X(location) AS numeric), 3) AS lng,
        COUNT(*) AS incident_count
      FROM incident
      WHERE category = $1
      GROUP BY lat, lng
      ORDER BY incident_count DESC
      LIMIT 5;
    `, [authority.toUpperCase()]);

    const rows = result.rows.map((row, index) => ({
      name: `Area ${index + 1} (Lat: ${row.lat}, Lng: ${row.lng})`,
      incident_count: row.incident_count
    }));

    res.json(rows);
  } catch (error) {
    console.error('Error fetching top areas:', error);
    res.status(500).json({ message: 'Server error fetching top areas' });
  }
};


export const getIncidentLocations = async (req, res) => {
  const { authority } = req.params;
  const { severity } = req.query;
  try {
    const values = [authority.toUpperCase()];
    let query = `
      SELECT ST_X(location) AS lng, ST_Y(location) AS lat
      FROM incident
      WHERE category = $1
    `;
    if (severity && severity !== 'All') {
      values.push(severity);
      query += ` AND severity = $2`;
    }
    const { rows } = await pool.query(query, values);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching incident locations:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


export const getTopWards = async (req, res) => {
  const { authority } = req.params;
  const { severity } = req.query;
  try {
    const values = [authority.toUpperCase()];
    let query = `
      SELECT 
        b.name AS ward_name,
        COUNT(*) AS incident_count,
        ST_X(ST_Centroid(b.geom)) AS lng,
        ST_Y(ST_Centroid(b.geom)) AS lat
      FROM incident i
      JOIN boundaries b ON ST_Within(i.location, b.geom)
      WHERE i.category = $1
    `;
    if (severity && severity !== 'All') {
      values.push(severity);
      query += ` AND i.severity = $${values.length}`;
    }
    query += `
      GROUP BY b.name, b.geom
      ORDER BY incident_count DESC
      LIMIT 5
    `;
    const { rows } = await pool.query(query, values);
    const formatted = rows.map(r => ({
      ward_name: r.ward_name,
      incident_count: r.incident_count,
      center: [r.lng, r.lat]
    }));
    res.json(formatted);
  } catch (err) {
    console.error('Error fetching top wards:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};



// export const getIncidentTrends = async (req, res) => {
//   const { authority } = req.params;
//   const { severity } = req.query;
//   try {
//     const values = [authority.toUpperCase()];
//     let query = `
//       SELECT DATE(reported_at) AS date, COUNT(*) AS count
//       FROM incident
//       WHERE category = $1
//     `;
//     if (severity && severity !== 'All') {
//       values.push(severity);
//       query += ` AND severity = $${values.length}`;
//     }
//     query += `
//       GROUP BY DATE(reported_at)
//       ORDER BY DATE(reported_at)
//     `;
//     const { rows } = await pool.query(query, values);
//     res.json(rows);
//   } catch (err) {
//     console.error('Error fetching incident trends:', err);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };

export const getIncidentTrends = async (req, res) => {
  const { authority } = req.params;
  const { severity } = req.query;

  try {
    const values = [authority.toUpperCase()];
    let query = `
      SELECT 
        TO_CHAR(DATE_TRUNC('month', reported_at), 'YYYY-MM') AS date,
        COUNT(*) AS count
      FROM incident
      WHERE category = $1
    `;

    if (severity && severity !== 'All') {
      values.push(severity);
      query += ` AND severity = $${values.length}`;
    }

    query += `
      GROUP BY DATE_TRUNC('month', reported_at)
      ORDER BY DATE_TRUNC('month', reported_at)
    `;

    const { rows } = await pool.query(query, values);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching monthly incident trends:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


// List staff in the same authority 
export const listAvailableStaff = async (req, res) => {
  try {
    const { category_id } = req.user;

    const result = await pool.query(`
      SELECT u.user_id, a.full_name, u.email
      FROM "users" u
      JOIN authority a ON u.user_id = a.user_id
      JOIN user_role ur ON u.user_id = ur.user_id
      JOIN roles r ON ur.role_id = r.role_id
      WHERE r.name = 'authority_staff' AND a.category_id = $1
    `, [category_id]);

    res.json(result.rows);
  } catch (err) {
    console.error('listAvailableStaff error:', err);
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
};

// Assign staff to an incident

// export const assignStaff = async (req, res) => {
//   const incidentId = parseInt(req.params.id);
//   const { user_ids } = req.body;
//   const assignedBy = req.user.user_id;

//   if (!Array.isArray(user_ids) || user_ids.length === 0) {
//     return res.status(400).json({ message: 'No staff selected' });
//   }

//   try {
//     // Insert assignments
//     const insertQuery = `
//       INSERT INTO incident_assignment (incident_id, staff_user_id, assigned_by)
//       VALUES ${user_ids.map((_, i) => `($1, $${i + 2}, $${user_ids.length + 2})`).join(',')}
//     `;
//     const values = [incidentId, ...user_ids, assignedBy];
//     await pool.query(insertQuery, values);

//     // Fetch incident details
//     const incidentResult = await pool.query('SELECT * FROM incident WHERE incident_id = $1', [incidentId]);
//     const incident = incidentResult.rows[0];

//     const notification = {
//       title: 'New Incident Assignment',
//       body: `You have been assigned to an incident: "${incident.description}".`,
//       data: {
//         url: `/staff/incident/${incidentId}`,
//         incident_id: incidentId,
//       }
//     };

//     // Send push notifications
//     for (const userId of user_ids) {
//       await sendPushNotificationToUser(userId, notification);
//     }

//     res.status(200).json({ message: 'Staff assigned and notified' });
//   } catch (err) {
//     console.error('Assign staff error:', err);
//     res.status(500).json({ message: 'Internal server error' });
//   }
// };


export const assignStaff = async (req, res) => {
  const incidentId = parseInt(req.params.id);
  const { user_ids } = req.body;
  const assignedBy = req.user.user_id;

  if (!Array.isArray(user_ids) || user_ids.length === 0) {
    return res.status(400).json({ message: 'No staff selected' });
  }

  try {
    // Insert assignments
    const insertQuery = `
      INSERT INTO incident_assignment (incident_id, staff_user_id, assigned_by)
      VALUES ${user_ids.map((_, i) => `($1, $${i + 2}, $${user_ids.length + 2})`).join(',')}
    `;
    const values = [incidentId, ...user_ids, assignedBy];
    await pool.query(insertQuery, values);

    // Fetch incident details
    const incidentResult = await pool.query('SELECT * FROM incident WHERE incident_id = $1', [incidentId]);
    const incident = incidentResult.rows[0];

    // Fetch staff email and full_name from JOIN
    const placeholders = user_ids.map((_, i) => `$${i + 1}`).join(', ');
    const staffResult = await pool.query(
      `
      SELECT u.user_id, u.email, a.full_name 
      FROM users u
      JOIN authority a ON u.user_id = a.user_id
      WHERE u.user_id IN (${placeholders})
      `,
      user_ids
    );

    // Build push notification
    const notification = {
      title: 'New Incident Assignment',
      body: `You have been assigned to an incident: "${incident.description}".`,
      data: {
        url: `/staff/incident/${incidentId}`,
        incident_id: incidentId,
      }
    };

    for (const staff of staffResult.rows) {
      await sendPushNotificationToUser(staff.user_id, notification);

      if (staff.email) {
        await sendIncidentAssignmentEmail({
          to: staff.email,
          full_name: staff.full_name,
          incident
        });
      }
    }

    res.status(200).json({ message: 'Staff assigned, notified and emailed' });
  } catch (err) {
    console.error('Assign staff error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};



// View assignment history for an incident
export const getAssignmentHistory = async (req, res) => {
  try {
    const incident_id = parseInt(req.params.id);


    const result = await pool.query(`
      SELECT 
        ia.*, 
        COALESCE(s.full_name, su.email) AS staff_name, 
        COALESCE(a.full_name, au.email) AS assigned_by_name
      FROM incident_assignment ia
      LEFT JOIN authority s ON ia.staff_user_id = s.user_id
      LEFT JOIN users su ON ia.staff_user_id = su.user_id
      LEFT JOIN authority a ON ia.assigned_by = a.user_id
      LEFT JOIN users au ON ia.assigned_by = au.user_id
      WHERE ia.incident_id = $1
      ORDER BY ia.assigned_at DESC;
    `, [incident_id]);

    res.json(result.rows);
  } catch (err) {
    console.error('getAssignmentHistory error:', err);
    res.status(500).json({ error: 'Failed to fetch assignment history' });
  }
};



export const getAssignedIncidents = async (req, res) => {
  const staffUserId = req.user.user_id;

  try {
    const result = await pool.query(`
      SELECT 
        i.*
        
      FROM incident i
      JOIN incident_assignment ia ON i.incident_id = ia.incident_id
      
      WHERE ia.staff_user_id = $1
      ORDER BY i.reported_at DESC
    `, [staffUserId]);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('getAssignedIncidents error:', error);
    res.status(500).json({ error: 'Failed to fetch assigned incidents' });
  }
};


// Get all assignments scoped to the admin's authority
export const getAllAssignments = async (req, res) => {
  const { category } = req.user; // 'DAWASA', 'TANESCO', etc.
  const { range, assigned_by, assigned_to } = req.query;

  let dateCondition = '';
  if (range === 'day') {
    dateCondition = `AND ia.assigned_at >= NOW() - INTERVAL '1 day'`;
  } else if (range === 'week') {
    dateCondition = `AND ia.assigned_at >= NOW() - INTERVAL '7 days'`;
  } else if (range === 'month') {
    dateCondition = `AND ia.assigned_at >= NOW() - INTERVAL '1 month'`;
  }

  const values = [category];
  let idx = 2;

  let whereClause = `
    WHERE i.category = $1
    ${dateCondition}
  `;

  if (assigned_by) {
    values.push(`%${assigned_by.toLowerCase()}%`);
    whereClause += ` AND LOWER(a.full_name) LIKE $${idx++}`;
  }

  if (assigned_to) {
    values.push(`%${assigned_to.toLowerCase()}%`);
    whereClause += ` AND LOWER(s.full_name) LIKE $${idx++}`;
  }

  try {
    const result = await pool.query(`
      SELECT 
        i.incident_id,
        i.description,
        i.severity,
        i.status,
        ia.assigned_at,
        s.full_name AS assigned_to,
        a.full_name AS assigned_by
      FROM incident_assignment ia
      JOIN incident i ON ia.incident_id = i.incident_id
      JOIN authority s ON ia.staff_user_id = s.user_id
      JOIN authority a ON ia.assigned_by = a.user_id
      ${whereClause}
      ORDER BY ia.assigned_at DESC
    `, values);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('getAllAssignments error:', err);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
};



export const getPublicFeed = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT incident_id, description, category, reported_at, image_url, video_url FROM incident WHERE status != 'hidden' ORDER BY reported_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching public feed:', err);
    res.status(500).json({ error: 'Failed to fetch public feed' });
  }
};


// function categorizeIncident(authority, description) {
//   const desc = description.toLowerCase();
//   if (authority === 'DAWASA') {
//     if (desc.includes('plant') || desc.includes('production') || desc.includes('treatment')) return 'Production';
//     if (desc.includes('pipe') || desc.includes('sewage') || desc.includes('broken') || desc.includes('leak') || desc.includes('infrastructure')) return 'Infrastructure';
//     if (desc.includes('clean') || desc.includes('sanitation') || desc.includes('waste') || desc.includes('hygiene')) return 'Sanitation';
//   }
//   if (authority === 'TANESCO') {
//     if (desc.includes('power') || desc.includes('electricity') || desc.includes('blackout') || desc.includes('supply')) return 'Electricity Supply';
//     if (desc.includes('pole') || desc.includes('transformer') || desc.includes('wire') || desc.includes('infrastructure')) return 'Infrastructure';
//   }
//   if (authority === 'FIRE') {
//     if (desc.includes('fire') || desc.includes('burn') || desc.includes('blaze')) return 'Fire Calamities';
//     if (desc.includes('flood') || desc.includes('earthquake') || desc.includes('storm')) return 'Natural Calamities';
//     if (desc.includes('collapse') || desc.includes('building') || desc.includes('infrastructure')) return 'Infrastructural Disasters';
//   }
//   return 'Other';
// }

const CATEGORY_KEYWORDS = {
  DAWASA: {
    Production: ['plant', 'production', 'treatment'],
    Infrastructure: ['pipe', 'sewage', 'broken', 'leak', 'infrastructure'],
    Sanitation: ['clean', 'sanitation', 'waste', 'hygiene'],
  },
  TANESCO: {
    'Electricity Supply': ['power', 'electricity', 'blackout', 'supply'],
    Infrastructure: ['pole', 'transformer', 'wire', 'infrastructure'],
  },
  FIRE: {
    'Fire Calamities': ['fire', 'burn', 'blaze'],
    'Natural Calamities': ['flood', 'earthquake', 'storm'],
    'Infrastructural Disasters': ['collapse', 'building', 'infrastructure'],
  },
};

function categorizeIncident(authority, description) {
  const desc = description.toLowerCase();
  const mapping = CATEGORY_KEYWORDS[authority];
  if (mapping) {
    for (const [category, keywords] of Object.entries(mapping)) {
      if (keywords.some(keyword => desc.includes(keyword))) {
        return category;
      }
    }
  }
  return 'Other';
}


// export const getFrequentIncidentTypes = async (req, res) => {
//   const { authority } = req.params;
//   const { severity } = req.query;

//   try {
//     const values = [authority.toUpperCase()];
//     let query = `
//       SELECT description, COUNT(*) AS count
//       FROM incident
//       WHERE category = $1
//     `;
//     if (severity && severity !== 'All') {
//       values.push(severity);
//       query += ` AND severity = $${values.length}`;
//     }
//     query += `
//       GROUP BY description
//       ORDER BY count DESC
//       LIMIT 5;
//     `;

//     const { rows } = await pool.query(query, values);
//     res.json(rows);
//   } catch (err) {
//     console.error('Error fetching frequent incidents:', err);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };


export const getFrequentIncidentCategories = async (req, res) => {
  const { authority } = req.params;
  const { severity } = req.query;

  try {
    const values = [authority.toUpperCase()];
    let query = `
      SELECT description
      FROM incident
      WHERE category = $1
    `;
    if (severity && severity !== 'All') {
      values.push(severity);
      query += ` AND severity = $${values.length}`;
    }

    const { rows } = await pool.query(query, values);

    // Group descriptions into categories
    // const counts = {};
    // rows.forEach(row => {
    //   const cat = categorizeIncident(authority.toUpperCase(), row.description);
    //   counts[cat] = (counts[cat] || 0) + 1;
    // });
    const counts = {};
    const details = {};
    rows.forEach(row => {
      const cat = categorizeIncident(authority.toUpperCase(), row.description);
      counts[cat] = (counts[cat] || 0) + 1;
      if (!details[cat]) details[cat] = [];
      details[cat].push({ incident_id: row.incident_id, description: row.description });
    });

    // Format for chart
    // const chartData = Object.entries(counts).map(([category, count]) => ({ category, count }));
    const chartData = Object.entries(counts).map(([category, count]) => ({
      category,
      count,
      incidents: details[category] || []
    }));


    res.json(chartData);
  } catch (err) {
    console.error('Error fetching frequent incident categories:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};