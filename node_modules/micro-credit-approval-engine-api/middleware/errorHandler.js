export function notFoundHandler(req, res, next) {
  res.status(404);
  next(new Error(`Not Found — ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  const payload = {
    success: false,
    message: err.message || 'Internal Server Error',
  };
  if (process.env.NODE_ENV === 'development' && err.stack) {
    payload.stack = err.stack;
  }
  res.status(status).json(payload);
}
