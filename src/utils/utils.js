/**
 * Utility Functions
 * Contains validation and distance calculation functions
 */

/**
 * Validates school data
 * @param {Object} data - School data to validate
 * @returns {Object} - Contains isValid boolean and errors array
 */
function validateSchoolData(data) {
  const errors = [];

  // Validate name
  if (!data.name || typeof data.name !== 'string') {
    errors.push('Name is required and must be a string');
  } else if (data.name.trim().length === 0) {
    errors.push('Name cannot be empty');
  } else if (data.name.length > 255) {
    errors.push('Name must be less than 255 characters');
  }

  // Validate address
  if (!data.address || typeof data.address !== 'string') {
    errors.push('Address is required and must be a string');
  } else if (data.address.trim().length === 0) {
    errors.push('Address cannot be empty');
  } else if (data.address.length > 255) {
    errors.push('Address must be less than 255 characters');
  }

  // Validate latitude
  if (data.latitude === undefined || data.latitude === null) {
    errors.push('Latitude is required');
  } else {
    const lat = parseFloat(data.latitude);
    if (isNaN(lat)) {
      errors.push('Latitude must be a valid number');
    } else if (lat < -90 || lat > 90) {
      errors.push('Latitude must be between -90 and 90');
    }
  }

  // Validate longitude
  if (data.longitude === undefined || data.longitude === null) {
    errors.push('Longitude is required');
  } else {
    const lon = parseFloat(data.longitude);
    if (isNaN(lon)) {
      errors.push('Longitude must be a valid number');
    } else if (lon < -180 || lon > 180) {
      errors.push('Longitude must be between -180 and 180');
    }
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Validates user coordinates
 * @param {number} latitude - User's latitude
 * @param {number} longitude - User's longitude
 * @returns {Object} - Contains isValid boolean and errors array
 */
function validateCoordinates(latitude, longitude) {
  const errors = [];

  if (latitude === undefined || latitude === null) {
    errors.push('User latitude is required');
  } else {
    const lat = parseFloat(latitude);
    if (isNaN(lat)) {
      errors.push('User latitude must be a valid number');
    } else if (lat < -90 || lat > 90) {
      errors.push('User latitude must be between -90 and 90');
    }
  }

  if (longitude === undefined || longitude === null) {
    errors.push('User longitude is required');
  } else {
    const lon = parseFloat(longitude);
    if (isNaN(lon)) {
      errors.push('User longitude must be a valid number');
    } else if (lon < -180 || lon > 180) {
      errors.push('User longitude must be between -180 and 180');
    }
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Calculates the great-circle distance between two points
 * on Earth using the Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lon1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lon2 - Longitude of second point
 * @returns {number} - Distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

module.exports = {
  validateSchoolData,
  validateCoordinates,
  calculateDistance
};
