// src/middleware/errorHandler.js

// This function is the single place all errors in the app go to.
// Express knows it's an error handler because it has 4 arguments (err, req, res, next)
const errorHandler = (err, req, res, next) => {
  console.error('[Error]', err.message);

  // If Groq returned an error, surface it clearly
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Internal server error',
  });
};

module.exports = errorHandler;