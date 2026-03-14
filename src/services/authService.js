import { query } from '../db/index.js';
import { hashPassword, comparePasswords } from '../utils/hash.js';

export async function findUserByEmail(email) {
  const res = await query('SELECT * FROM users WHERE email = $1', [email]);
  return res.rows[0];
}

export async function createUser(data) {
  console.log('DEBUG: Incoming data to createUser:', data);

  const {
    email,
    phone_number,
    password,
    full_name,
    home_ward_id,
    department,
    category_id,
    user_type = 'citizen'
  } = data;

  // Check for duplicate email/phone
  const existing = await query(
    'SELECT * FROM users WHERE email = $1 OR phone_number = $2',
    [email, phone_number]
  );
  if (existing.rows.length > 0) {
    throw new Error('Email or phone number already registered');
  }

  const password_hash = await hashPassword(password);

  // Step 1: Create user
  const userRes = await query(
    `INSERT INTO users (email, phone_number, password_hash, category_id)
     VALUES ($1, $2, $3, $4) RETURNING user_id`,
    [email, phone_number, password_hash, category_id]
  );

  const user_id = userRes.rows[0].user_id;

  // Step 2: Create citizen or authority record
  if (user_type === 'citizen') {
    console.log('DEBUG: Preparing to insert citizen with ward_id:', home_ward_id);

    const citizenRes = await query(
      `INSERT INTO citizen (user_id, full_name, home_ward_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [user_id, full_name, home_ward_id]
    );

    console.log('✅ Citizen record created:', citizenRes.rows[0]);

    // Step 3: Auto-assign "citizen" role
    const roleRes = await query(
      `SELECT role_id FROM roles WHERE name = 'citizen' LIMIT 1`
    );
    if (!roleRes.rows.length) {
      throw new Error('Citizen role not found');
    }

    await query(
      `INSERT INTO user_role (user_id, role_id) VALUES ($1, $2)`,
      [user_id, roleRes.rows[0].role_id]
    );

    // Step 4: Mark as verified
    await query(
      `UPDATE users SET is_verified = true WHERE user_id = $1`,
      [user_id]
    );


  } else if (user_type === 'authority_staff') {
    await query(
      `INSERT INTO authority (user_id, full_name, department, category_id)
       VALUES ($1, $2, $3, $4)`
      ,
      [user_id, full_name, department, category_id]
    );
    // 🚫 Do not assign role now — pending admin approval
  }

  return { user_id, email };
}


// export async function loginUser(email, password) {
//   const user = await findUserByEmail(email);
//   if (!user || !user.is_verified) throw new Error('Your account is not verified or does not exist');

//   const isMatch = await comparePasswords(password, user.password_hash);
//   if (!isMatch) throw new Error('Invalid credentials');

//   return user;
// }


//above works for user id and role only. Below is for other details like home_ward_id

export async function loginUser(email, password) {
  // Join users with citizen to get ward + citizen_id
  const res = await query(`
    SELECT u.*, c.citizen_id, c.home_ward_id
    FROM users u
    LEFT JOIN citizen c ON u.user_id = c.user_id
    WHERE u.email = $1
  `, [email]);

  const user = res.rows[0];
  if (!user || !user.is_verified) {
    throw new Error('Your account is not verified or does not exist');
  }

  const isMatch = await comparePasswords(password, user.password_hash);
  if (!isMatch) throw new Error('Invalid credentials');

  return user;
}
