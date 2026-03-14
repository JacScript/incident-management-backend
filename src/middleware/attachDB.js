import { pool } from '../config/db.js';

export function attachDb(req, res, next) {
  req.db = pool;
  next();
}
