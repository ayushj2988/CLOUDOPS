const AppError = require('./AppError');

function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

function wantsJson(req) {
  return req.originalUrl.startsWith('/api') || req.accepts(['html', 'json']) === 'json';
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message;
  let details = err.details || null;

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body contains invalid JSON.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
  }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === 'production') message = 'Internal server error.';
  }

  if (res.headersSent) return next(err);

  if (wantsJson(req)) {
    const body = { success: false, error: { message } };
    if (details) body.error.details = details;
    return res.status(status).json(body);
  }

  res.status(status).render('error', {
    title: status === 404 ? 'Not found' : 'Error',
    active: '',
    status,
    message,
  });
}

module.exports = { notFound, errorHandler };
