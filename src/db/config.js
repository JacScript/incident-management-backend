require('dotenv').config();

export const development = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  dialect: 'postgres',
  dialectOptions: {
    ssl: process.env.DB_SSL === 'true' ? { require: true } : false
  }
};
export const test = {
  // ... similar config for test env
};
export const production = {
  // ... similar config for production
};