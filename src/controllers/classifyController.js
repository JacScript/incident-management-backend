// export const classify = (req, res) => {
//     const { description } = req.body;
  
//     if (!description) {
//       return res.status(400).json({ error: 'Missing description' });
//     }
  
//     const lower = description.toLowerCase();
  
//     let category = 'unknown';
//     if (lower.includes('fire') || lower.includes('smoke') || lower.includes('burn')) {
//       category = 'FIRE';
//     } else if (lower.includes('water') || lower.includes('flood') || lower.includes('pipe')) {
//       category = 'DAWASA';
//     } else if (
//       lower.includes('electric') ||
//       lower.includes('power') ||
//       lower.includes('outage')
//     ) {
//       category = 'TANESCO';
//     }
  
//     res.json({ category });
//   };
  

import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const FAST_API_URL = process.env.FAST_API;

export const classify = async (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({ error: 'Missing description' });
  }

  try {
    const response = await axios.post(`${FAST_API_URL}/classify`, {
      text: description
    });

    const category = response.data.category || 'other';
    return res.json({ category });
  } catch (error) {
    // console.error('AI classification error:', error.message);
    // return res.status(500).json({ error: 'Failed to classify incident using AI model' });
    if (error.response) {
      console.error("AI classification error:", error.response.status, error.response.data);
    } else {
      console.error("AI classification error:", error.message);
    }
    return res.status(500).json({ error: 'Failed to classify incident using AI model' });
  }
};
