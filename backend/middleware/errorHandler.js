function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((error) => error.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; ') || 'Validation failed',
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with that value already exists',
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier',
    });
  }

  const requestedStatus = Number(err.statusCode || err.status);
  const status =
    Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus < 600
      ? requestedStatus
      : 500;
  const message =
    status < 500 && typeof err.message === 'string'
      ? err.message
      : 'Internal server error';

  if (status >= 500) {
    console.error('[ERROR]', err.message || 'Internal server error');
  }

  return res.status(status).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
