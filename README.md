# School Management System API

A comprehensive Node.js API system for managing school data, built with Express.js and MySQL.

## Features

- **Add School API**: Add new schools with validation
- **List Schools API**: Retrieve all schools sorted by proximity to user's location
- **Distance Calculation**: Uses the Haversine formula for accurate geographical distance calculation
- **Input Validation**: Comprehensive validation for all API endpoints
- **Error Handling**: Detailed error messages for debugging

## Project Structure

```
school-management-api/
├── src/
│   ├── config/
│   │   └── database.js        # Database configuration
│   ├── routes/
│   │   └── schoolRoutes.js    # School API endpoints
│   └── utils/
│       └── utils.js           # Utility functions (validation, distance calculation)
├── scripts/
│   └── setupDatabase.js       # Database initialization script
├── docs/
│   └── examples.js            # Usage examples
├── server.js                  # Main server file
├── package.json               # Project dependencies
├── .env                       # Environment configuration
├── .env.example               # Environment configuration template
├── .gitignore                 # Git ignore rules
├── README.md                  # Project documentation
└── ca.pem                     # SSL certificate (for Aiven MySQL)
```

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Installation

### 1. Clone or setup the project

```bash
cd school-management-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Edit the `.env` file with your MySQL credentials. For Aiven MySQL cloud, include host, port, database, and SSL certificate path:

```env
DB_HOST=mysql-xxxxx.aivencloud.com
DB_PORT=28939
DB_USER=avnadmin
DB_PASSWORD=your_aiven_password
DB_NAME=defaultdb
DB_CREATE_DATABASE=false
DB_SSL=true
DB_SSL_CA=./ca.pem
PORT=3000
```

### 4. Set up the database

Run the database setup script:

```bash
node scripts/setupDatabase.js
```

This will:
- Use your existing Aiven database if `DB_CREATE_DATABASE=false`
- Create the `schools` table if it does not already exist

If you are running a local MySQL instance and want the script to create the database, set `DB_CREATE_DATABASE=true`.

### 5. Start the server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT)

## API Documentation

### 1. Add School

**Endpoint:** `POST /api/addSchool`

**Description:** Adds a new school to the database with validation.

**Request Body:**
```json
{
  "name": "XYZ High School",
  "address": "123 Main Street, City, State",
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

**Parameters:**
- `name` (string, required): School name (max 255 characters)
- `address` (string, required): School address (max 255 characters)
- `latitude` (number, required): School latitude (-90 to 90)
- `longitude` (number, required): School longitude (-180 to 180)

**Success Response (201):**
```json
{
  "message": "School added successfully",
  "schoolId": 1
}
```

**Error Response (400):**
```json
{
  "error": "Validation failed",
  "details": [
    "Name is required and must be a string",
    "Latitude must be a valid number"
  ]
}
```

**Example using cURL:**
```bash
curl -X POST http://localhost:3000/api/addSchool \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Central High School",
    "address": "456 Oak Avenue, NY",
    "latitude": 40.7128,
    "longitude": -74.0060
  }'
```

**Example using JavaScript/Fetch:**
```javascript
fetch('http://localhost:3000/api/addSchool', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Central High School',
    address: '456 Oak Avenue, NY',
    latitude: 40.7128,
    longitude: -74.0060
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

### 2. List Schools

**Endpoint:** `GET /api/listSchools`

**Description:** Retrieves all schools sorted by proximity to the user's location.

**Query Parameters:**
- `latitude` (number, required): User's latitude (-90 to 90)
- `longitude` (number, required): User's longitude (-180 to 180)

**Success Response (200):**
```json
{
  "message": "Schools retrieved successfully",
  "totalSchools": 2,
  "schools": [
    {
      "id": 1,
      "name": "Central High School",
      "address": "456 Oak Avenue, NY",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "distance": 0.00
    },
    {
      "id": 2,
      "name": "East Side Middle School",
      "address": "789 Elm Street, NY",
      "latitude": 40.7580,
      "longitude": -73.9855,
      "distance": 5.23
    }
  ]
}
```

**Error Response (400):**
```json
{
  "error": "Validation failed",
  "details": [
    "User latitude is required"
  ]
}
```

**Example using cURL:**
```bash
curl -X GET "http://localhost:3000/api/listSchools?latitude=40.7128&longitude=-74.0060"
```

**Example using JavaScript/Fetch:**
```javascript
fetch('http://localhost:3000/api/listSchools?latitude=40.7128&longitude=-74.0060')
  .then(response => response.json())
  .then(data => console.log(data));
```

## Validation Rules

### School Data Validation (Add School)

- **Name**: Required, must be non-empty string, max 255 characters
- **Address**: Required, must be non-empty string, max 255 characters
- **Latitude**: Required, must be a valid number between -90 and 90
- **Longitude**: Required, must be a valid number between -180 and 180

### Coordinates Validation (List Schools)

- **Latitude**: Required, must be a valid number between -90 and 90
- **Longitude**: Required, must be a valid number between -180 and 180

## Distance Calculation

The system uses the **Haversine formula** to calculate the great-circle distance between two points on Earth's surface:

```
d = 2R × arcsin(√[sin²(Δφ/2) + cos(φ1) × cos(φ2) × sin²(Δλ/2)])
```

Where:
- R = Earth's radius (6,371 km)
- φ = latitude
- λ = longitude
- Δφ = difference in latitude
- Δλ = difference in longitude

The distance is calculated in kilometers and rounded to 2 decimal places.

## Database Schema

### schools table

```sql
CREATE TABLE schools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  latitude FLOAT NOT NULL,
  longitude FLOAT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Health Check

**Endpoint:** `GET /health`

**Response:**
```json
{
  "message": "Server is running"
}
```

## Error Handling

The API provides detailed error responses for different scenarios:

- **400 Bad Request**: Validation errors
- **404 Not Found**: Endpoint not found
- **500 Internal Server Error**: Server errors with detailed message

## Example Workflow

### 1. Add Multiple Schools

```bash
# Add School 1
curl -X POST http://localhost:3000/api/addSchool \
  -H "Content-Type: application/json" \
  -d '{"name":"North High","address":"100 N Street","latitude":40.8,"longitude":-74.0}'

# Add School 2
curl -X POST http://localhost:3000/api/addSchool \
  -H "Content-Type: application/json" \
  -d '{"name":"South High","address":"200 S Street","latitude":40.7,"longitude":-74.1}'

# Add School 3
curl -X POST http://localhost:3000/api/addSchool \
  -H "Content-Type: application/json" \
  -d '{"name":"East High","address":"300 E Street","latitude":40.75,"longitude":-73.9}'
```

### 2. List Schools by Proximity

```bash
# List schools sorted by proximity to coordinates (40.75, -74.0)
curl "http://localhost:3000/api/listSchools?latitude=40.75&longitude=-74.0"
```

## Performance Considerations

- Database connection pooling is enabled for better performance
- Distances are calculated in-memory after fetching from database
- Connections are properly released after use
- Timestamps are automatically managed by MySQL

## Future Enhancements

- Add pagination for large datasets
- Add filtering by radius
- Add school update/delete endpoints
- Add authentication/authorization
- Add rate limiting
- Add caching layer
- Add unit and integration tests
- Add API documentation with Swagger/OpenAPI

## Troubleshooting

### Connection Error
- Ensure MySQL is running
- Check `.env` file for correct database credentials
- Verify database host and port

### Database Setup Failed
- Ensure MySQL user has permission to connect to the configured database
- If using Aiven MySQL, set `DB_CREATE_DATABASE=false` and verify `DB_SSL_CA` is correct
- Check MySQL credentials in `.env` file
- Run `node scripts/setupDatabase.js` again

### Port Already in Use
- Change the PORT in `.env` file
- Or kill the process using the port

## License

ISC

## Support

For issues or questions, please check the error messages and validation rules provided in the API responses.
