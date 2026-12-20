const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong. Try again.';

  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'record';
    message = `This ${field} is already registered.`;
  }
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(' ');
  }
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid ID format.';
  }

  if (status === 500) console.error(err);

  res.status(status).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
