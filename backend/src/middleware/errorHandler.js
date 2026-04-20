function errorHandler(err, req, res, next) {
  console.error(`[Error] ${new Date().toISOString()} - ${err.message}`);
  res.status(500).json({
    error: 'Error interno del servidor. Por favor intenta de nuevo más tarde.'
  });
}

module.exports = errorHandler;
