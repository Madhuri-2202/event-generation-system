/**
 * Higher-order function that wraps an async Express route handler,
 * automatically catching any thrown errors and forwarding them to the next middleware (error handler).
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
