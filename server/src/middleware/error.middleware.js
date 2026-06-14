export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError' ? 401 : 500);
  res.status(status).json({
    message: err.message || 'Server error',
    details: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
}
