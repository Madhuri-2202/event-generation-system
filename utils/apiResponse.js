/**
 * Sends a success API response
 * @param {Object} res - Express response object
 * @param {string} message - Descriptive success message
 * @param {any} data - Payload to send to client
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const successResponse = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * Sends an error API response
 * @param {Object} res - Express response object
 * @param {string} message - Descriptive error message
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {any} errors - Additional error details (e.g. validation errors)
 */
const errorResponse = (res, message, statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message
  };
  
  if (errors) {
    response.errors = errors;
  }
  
  return res.status(statusCode).json(response);
};

module.exports = {
  successResponse,
  errorResponse
};
