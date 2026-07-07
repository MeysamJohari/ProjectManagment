const isProd = process.env.NODE_ENV === 'production';

/** Central error handler — maps known codes to HTTP status. */
export function errorHandler(err, req, res, _next) {
  if (err.code === 'E_ESCAPE') {
    return res.status(400).json({ error: err.message });
  }
  console.error(`[${req.method} ${req.path}]`, err);
  res.status(500).json({
    error: 'Internal server error',
    ...(isProd ? {} : { message: err.message }),
  });
}
