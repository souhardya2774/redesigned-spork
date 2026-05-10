/**
 * Database Setup Script
 * Creates the MySQL database and tables for the school management system
 * Run this script once to set up the database
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

async function setupDatabase() {
  let connection;

  try {
    const dbName = process.env.DB_NAME || 'school_management';
    const connectionConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      connectTimeout: 10000,
    };

    if (process.env.DB_SSL_CA) {
      connectionConfig.ssl = {
        rejectUnauthorized: true,
        ca: fs.readFileSync(process.env.DB_SSL_CA).toString(),
      };
    } else if (process.env.DB_SSL === 'true') {
      connectionConfig.ssl = {
        rejectUnauthorized: true,
      };
    }

    if (process.env.DB_CREATE_DATABASE !== 'true') {
      connectionConfig.database = dbName;
    }

    connection = await mysql.createConnection(connectionConfig);
    console.log('✓ Connected to MySQL server');

    if (process.env.DB_CREATE_DATABASE === 'true') {
      await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
      console.log(`✓ Database '${dbName}' created or already exists`);
      await connection.execute(`USE \`${dbName}\``);
      console.log(`✓ Selected database '${dbName}'`);
    } else {
      console.log(`✓ Using existing database '${dbName}'`);
    }

    // Create schools table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS schools (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        address VARCHAR(255) NOT NULL,
        latitude FLOAT NOT NULL,
        longitude FLOAT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;

    await connection.execute(createTableQuery);
    console.log('✓ Table "schools" created or already exists');

    console.log('\n✓ Database setup completed successfully!');
    console.log('\nSchema Details:');
    console.log('Table: schools');
    console.log('  - id: INT AUTO_INCREMENT PRIMARY KEY');
    console.log('  - name: VARCHAR(255) NOT NULL');
    console.log('  - address: VARCHAR(255) NOT NULL');
    console.log('  - latitude: FLOAT NOT NULL');
    console.log('  - longitude: FLOAT NOT NULL');
    console.log('  - created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
    console.log('  - updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

  } catch (error) {
    console.error('✗ Error setting up database:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run setup
setupDatabase();
