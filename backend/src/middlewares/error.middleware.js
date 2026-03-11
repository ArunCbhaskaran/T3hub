/**
 * Global Error Handler Middleware
 *
 * Catches all errors forwarded via next(error) from controllers/services.
 * Must be registered as the LAST middleware in app.js.
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  // Log full stack in development only
  if (process.env.NODE_ENV !== "production") {
    console.error(
      `[${statusCode}] ${req.method} ${req.originalUrl} — ${message}`,
    );
    if (err.stack) console.error(err.stack);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    // Include stack trace only during development
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

/**
 * 404 Not Found Handler
 *
 * Catches any requests that don't match registered routes.
 * Register this BEFORE errorHandler in app.js.
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found — ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};
