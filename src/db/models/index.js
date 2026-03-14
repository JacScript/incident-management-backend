// 'use strict';

// import { readdirSync } from 'fs';
// import { basename as _basename, join } from 'path';
// import Sequelize, { DataTypes } from 'sequelize';
// import { env as _env } from 'process';
// const basename = _basename(__filename);
// const env = _env.NODE_ENV || 'development';
// const config = require(__dirname + '/../config/config.json')[env];
// const db = {};

// let sequelize;
// if (config.use_env_variable) {
//   sequelize = new Sequelize(_env[config.use_env_variable], config);
// } else {
//   sequelize = new Sequelize(config.database, config.username, config.password, config);
// }

// readdirSync(__dirname)
//   .filter(file => {
//     return (
//       file.indexOf('.') !== 0 &&
//       file !== basename &&
//       file.slice(-3) === '.js' &&
//       file.indexOf('.test.js') === -1
//     );
//   })
//   .forEach(file => {
//     const model = require(join(__dirname, file))(sequelize, DataTypes);
//     db[model.name] = model;
//   });

// Object.keys(db).forEach(modelName => {
//   if (db[modelName].associate) {
//     db[modelName].associate(db);
//   }
// });

// db.sequelize = sequelize;
// db.Sequelize = Sequelize;

// export default db;










// import { readdirSync } from 'fs';
// import { basename, join, dirname } from 'path';
// import { fileURLToPath } from 'url';
// import Sequelize from 'sequelize';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);

// const env = process.env.NODE_ENV || 'development';

// // Use either environment variables or config.json
// const config = process.env.DB_NAME ? {
//   database: process.env.DB_NAME,
//   username: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   host: process.env.DB_HOST || 'localhost',
//   dialect: 'postgres'
// } : (await import('../config/config.json')).default[env];

// const sequelize = new Sequelize(
//   config.database,
//   config.username,
//   config.password,
//   {
//     host: config.host,
//     dialect: config.dialect,
//     logging: console.log
//   }
// );

// const db = {};

// // Dynamic model loading
// readdirSync(__dirname)
//   .filter(file => {
//     return (
//       file.indexOf('.') !== 0 &&
//       file !== basename(__filename) &&
//       file.slice(-3) === '.js'
//     );
//   })
//   .forEach(async file => {
//     const modelModule = await import(join(__dirname, file));
//     const model = modelModule.default(sequelize, Sequelize.DataTypes);
//     db[model.name] = model;
//   });

// // Setup associations
// Object.keys(db).forEach(modelName => {
//   if (db[modelName].associate) {
//     db[modelName].associate(db);
//   }
// });

// db.sequelize = sequelize;
// db.Sequelize = Sequelize;

// export default db;




import { readdirSync } from 'fs';
import { basename, join, dirname } from 'path';
import { fileURLToPath } from 'url';
import Sequelize from 'sequelize';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const env = process.env.NODE_ENV || 'development';

// Configuration loading - supports both env vars and config.json
let config;
if (process.env.DB_NAME) {
  config = {
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.PASSWORD,
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres'
  };
} else {
  // Proper JSON import with attributes
  const configJson = await import('../config/config.json', {
    assert: { type: 'json' }
  });
  config = configJson.default[env];
}

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    dialect: config.dialect,
    logging: console.log
  }
);

const db = {};

// Dynamic model loading
readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename(__filename) &&
      file.slice(-3) === '.js'
    );
  })
  .forEach(async file => {
    const modelModule = await import(`./${file}`);
    const model = modelModule.default(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// Setup associations
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;