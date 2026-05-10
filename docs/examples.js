/**
 * Example Usage of School Management API
 * This file demonstrates how to use the APIs with sample data
 * 
 * Note: Make sure the server is running before executing these examples
 * Run: npm start
 */

const http = require('http');

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(responseData)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: responseData
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Sample test data
const sampleSchools = [
  {
    name: 'Central High School',
    address: '123 Main Street, New York, NY',
    latitude: 40.7128,
    longitude: -74.0060
  },
  {
    name: 'East Side Middle School',
    address: '456 Park Avenue, New York, NY',
    latitude: 40.7614,
    longitude: -73.9776
  },
  {
    name: 'West Village Elementary',
    address: '789 8th Avenue, New York, NY',
    latitude: 40.7408,
    longitude: -74.0022
  },
  {
    name: 'Uptown Academy',
    address: '321 5th Avenue, New York, NY',
    latitude: 40.7549,
    longitude: -73.9840
  },
  {
    name: 'Downtown Learning Center',
    address: '654 2nd Avenue, New York, NY',
    latitude: 40.7295,
    longitude: -73.9830
  }
];

// User location for proximity search
const userLocation = {
  latitude: 40.7580,
  longitude: -73.9855
};

async function runExamples() {
  try {
    console.log('🚀 School Management API - Example Usage\n');
    console.log('=' .repeat(60));

    // Example 1: Add Schools
    console.log('\n📝 EXAMPLE 1: Adding Schools');
    console.log('-'.repeat(60));

    for (let i = 0; i < sampleSchools.length; i++) {
      const school = sampleSchools[i];
      console.log(`\nAdding School ${i + 1}: ${school.name}`);

      const response = await makeRequest('POST', '/api/addSchool', school);
      console.log(`Status: ${response.status}`);
      console.log(`Response:`, response.data);
    }

    // Wait a moment for database to process
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Example 2: List Schools by Proximity
    console.log('\n\n📍 EXAMPLE 2: Listing Schools by Proximity');
    console.log('-'.repeat(60));
    console.log(`User Location: Latitude ${userLocation.latitude}, Longitude ${userLocation.longitude}`);
    console.log(`(This point is near Times Square, Manhattan)\n`);

    const listPath = `/api/listSchools?latitude=${userLocation.latitude}&longitude=${userLocation.longitude}`;
    const listResponse = await makeRequest('GET', listPath);
    console.log(`Status: ${listResponse.status}`);
    console.log('\nSchools sorted by proximity:\n');

    if (listResponse.data.schools) {
      listResponse.data.schools.forEach((school, index) => {
        console.log(`${index + 1}. ${school.name}`);
        console.log(`   Address: ${school.address}`);
        console.log(`   Distance: ${school.distance} km`);
        console.log(`   Coordinates: (${school.latitude}, ${school.longitude})\n`);
      });
    }

    // Example 3: Error Handling - Validation
    console.log('\n\n⚠️  EXAMPLE 3: Error Handling - Validation');
    console.log('-'.repeat(60));

    console.log('\nTest 1: Missing required field (name)');
    const invalidSchool1 = {
      address: 'Some Address',
      latitude: 40.7,
      longitude: -74.0
    };
    const errorResponse1 = await makeRequest('POST', '/api/addSchool', invalidSchool1);
    console.log(`Status: ${errorResponse1.status}`);
    console.log('Response:', errorResponse1.data);

    console.log('\nTest 2: Invalid latitude (out of range)');
    const invalidSchool2 = {
      name: 'Invalid School',
      address: 'Some Address',
      latitude: 95,
      longitude: -74.0
    };
    const errorResponse2 = await makeRequest('POST', '/api/addSchool', invalidSchool2);
    console.log(`Status: ${errorResponse2.status}`);
    console.log('Response:', errorResponse2.data);

    console.log('\nTest 3: Missing coordinates for list schools');
    const errorResponse3 = await makeRequest('GET', '/api/listSchools?latitude=40.7');
    console.log(`Status: ${errorResponse3.status}`);
    console.log('Response:', errorResponse3.data);

    // Example 4: Health Check
    console.log('\n\n💚 EXAMPLE 4: Health Check');
    console.log('-'.repeat(60));
    const healthResponse = await makeRequest('GET', '/health');
    console.log(`Status: ${healthResponse.status}`);
    console.log('Response:', healthResponse.data);

    console.log('\n' + '='.repeat(60));
    console.log('✅ All examples completed successfully!\n');

  } catch (error) {
    console.error('Error running examples:', error.message);
    console.log('\nMake sure the server is running:');
    console.log('  npm start');
  }
}

// Run the examples
if (require.main === module) {
  runExamples();
}

module.exports = { makeRequest };
