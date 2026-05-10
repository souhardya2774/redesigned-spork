/**
 * School Routes
 * Defines routes for school management APIs
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../config');
const { validateSchoolData, validateCoordinates, calculateDistance } = require('../utils');

/**
 * POST /addSchool
 * Adds a new school to the database
 * 
 * Request body:
 * {
 *   "name": "string",
 *   "address": "string",
 *   "latitude": "number",
 *   "longitude": "number"
 * }
 * 
 * Response:
 * Success (201): { message: "School added successfully", schoolId: number }
 * Error (400): { error: "string", details: [string] }
 * Error (500): { error: "string" }
 */
router.post('/addSchool', async (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body;

    // Validate input data
    const validation = validateSchoolData({ name, address, latitude, longitude });
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.errors
      });
    }

    // Connect to database
    const connection = await pool.getConnection();

    try {
      // Insert school into database
      const query = 'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)';
      const [result] = await connection.execute(query, [
        name.trim(),
        address.trim(),
        parseFloat(latitude),
        parseFloat(longitude)
      ]);

      connection.release();

      res.status(201).json({
        message: 'School added successfully',
        schoolId: result.insertId
      });
    } catch (error) {
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Error adding school:', error);
    res.status(500).json({
      error: 'Failed to add school',
      message: error.message
    });
  }
});

/**
 * GET /listSchools
 * Retrieves all schools sorted by proximity to user's location
 * 
 * Query parameters:
 * - latitude: User's latitude (required)
 * - longitude: User's longitude (required)
 * 
 * Response:
 * Success (200): 
 * {
 *   message: "string",
 *   totalSchools: number,
 *   schools: [
 *     {
 *       id: number,
 *       name: string,
 *       address: string,
 *       latitude: number,
 *       longitude: number,
 *       distance: number (in kilometers)
 *     }
 *   ]
 * }
 * Error (400): { error: "string", details: [string] }
 * Error (500): { error: "string" }
 */
router.get('/listSchools', async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    // Validate user coordinates
    const validation = validateCoordinates(latitude, longitude);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.errors
      });
    }

    const userLat = parseFloat(latitude);
    const userLon = parseFloat(longitude);

    // Connect to database
    const connection = await pool.getConnection();

    try {
      // Fetch all schools
      const query = 'SELECT id, name, address, latitude, longitude FROM schools';
      const [schools] = await connection.execute(query);

      connection.release();

      // Calculate distances and add to each school
      const schoolsWithDistance = schools.map(school => ({
        ...school,
        distance: calculateDistance(userLat, userLon, school.latitude, school.longitude)
      }));

      // Sort by distance (closest first)
      schoolsWithDistance.sort((a, b) => a.distance - b.distance);

      res.status(200).json({
        message: 'Schools retrieved successfully',
        totalSchools: schoolsWithDistance.length,
        schools: schoolsWithDistance.map(school => ({
          ...school,
          distance: Math.round(school.distance * 100) / 100 // Round to 2 decimal places
        }))
      });
    } catch (error) {
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Error listing schools:', error);
    res.status(500).json({
      error: 'Failed to retrieve schools',
      message: error.message
    });
  }
});

module.exports = router;
