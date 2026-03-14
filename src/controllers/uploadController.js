import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import pool from '../db/index.js';

dotenv.config();

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY,
  },
});

// Generate Presigned URL
export const generatePresignedUrl = async (req, res) => {
  try {
    const { fileName, fileType } = req.body;
    const key = `${uuidv4()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET,
      Key: key,
      ContentType: fileType,
      
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 60 });

    res.json({
      url,
      key,
      finalUrl: `https://${process.env.AWS_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
    });
  } catch (err) {
    console.error('Presigned URL error:', err);
    res.status(500).json({ error: 'Could not generate URL' });
  }
};

// Save Metadata (after file is uploaded directly to S3)
// export const saveProfileMetadata = async (req, res) => {
//   try {
//     const {imageUrl, videoUrl, lat, lng, description, severity, phone, category, citizen_id } = req.body;

//     if (!imageUrl || !videoUrl || !lat || !lng || !description || !severity || !category) {
//       return res.status(400).json({ error: 'Missing fields' });
//     }

//     const result = await pool.query(
//       `
//       INSERT INTO incident (image_url, video_url, location, description, severity, phone, category)
//       VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5, $6, $7, $8)
//       RETURNING *;
//       `,
//       [imageUrl, videoUrl, lng, lat, description, severity, phone, category]
//     );
//     const newIncidentRow = result.rows[0];
//     req.app.get('io').emit('incident:new', newIncidentRow);
//     res.status(201).json(newIncidentRow);


//   } catch (err) {
//     console.error('Metadata save failed:', err);
//     res.status(500).json({ error: 'Failed to save metadata' });
//   }
// };





//above is the working version, below is to test the citizen_id
export const saveProfileMetadata = async (req, res) => {
  try {
    const {
      imageUrl,
      videoUrl,
      lat,
      lng,
      description,
      severity,
      phone,
      category,
      citizen_id, // ✅ this may or may not exist
    } = req.body;

    if (!imageUrl || !videoUrl || !lat || !lng || !description || !severity || !category) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    // Dynamically build query and values
    const values = [
      imageUrl,
      videoUrl,
      lng,
      lat,
      description,
      severity,
      phone,
      category,
    ];

    let query = `
      INSERT INTO incident (image_url, video_url, location, description, severity, phone, category`;

    if (citizen_id) {
      query += `, citizen_id`;
      values.push(citizen_id);
    }

    query += `)
      VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5, $6, $7, $8`;

    if (citizen_id) {
      query += `, $9`;
    }

    query += `)
      RETURNING *;
    `;

    const result = await pool.query(query, values);
    const newIncidentRow = result.rows[0];

    // Send to connected socket listeners (real-time updates)
    req.app.get('io').emit('incident:new', newIncidentRow);

    res.status(201).json(newIncidentRow);
  } catch (err) {
    console.error('Metadata save failed:', err);
    res.status(500).json({ error: 'Failed to save metadata' });
  }
};


// export const saveProfileMetadata = async (req, res) => {
//   try {
//     const {
//       imageUrl,
//       videoUrl,
//       lat,
//       lng,
//       description,
//       severity,
//       phone,
//       category,
//       citizen_id,
//     } = req.body;

//     if (!imageUrl || !lat || !lng || !description || !severity || !category) {
//       return res.status(400).json({ error: 'Missing required fields' });
//     }

//     const result = await pool.query(
//       `
//       INSERT INTO incident (
//         image_url,
//         video_url,
//         location,
//         description,
//         severity,
//         phone,
//         category,
//         citizen_id
//       )
//       VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5, $6, $7, $8, $9)
//       RETURNING *;
//       `,
//       [
//         imageUrl,
//         videoUrl || null,
//         lng,
//         lat,
//         description,
//         severity,
//         phone || null,
//         category,
//         citizen_id || null,
//       ]
//     );

//     const newIncident = result.rows[0];
//     req.app.get('io').emit('incident:new', newIncident);
//     res.status(201).json(newIncident);

//   } catch (err) {
//     console.error('❌ Metadata save failed:', err);
//     res.status(500).json({ error: 'Failed to save metadata' });
//   }
// };
