const mysql = require("mysql2/promise");
const fs = require("fs");
require("dotenv").config();
 
const poolOptions = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,       // max simultaneous connections in pool
  queueLimit: 0,             // 0 = unlimited queued requests
  connectTimeout: 10000,     // 10s timeout
};

if (process.env.DB_SSL_CA) {
  poolOptions.ssl = {
    rejectUnauthorized: true,
    ca: fs.readFileSync(process.env.DB_SSL_CA).toString(),
  };
} else if (process.env.DB_SSL === 'true') {
  poolOptions.ssl = {
    rejectUnauthorized: true,
  };
}

const pool = mysql.createPool(poolOptions);

module.exports = pool;