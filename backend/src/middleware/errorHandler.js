function errorHandler(err, req, res, _next) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join('; ') });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'A record with that unique value already exists.' });
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: err.message || 'Internal server error'
  });
}

module.exports = { errorHandler };
