const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

function validateParcel(req, res, next) {
  const body =
    req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};

  if (
    typeof body.destinationCity !== 'string' ||
    body.destinationCity.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string',
    });
  }

  if (
    typeof body.weightKg !== 'number' ||
    !Number.isFinite(body.weightKg) ||
    body.weightKg < 0.1 ||
    body.weightKg > 30
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a number between 0.1 and 30',
    });
  }

  if (
    Object.prototype.hasOwnProperty.call(body, 'serviceType') &&
    !ALLOWED_SERVICE_TYPES.includes(body.serviceType)
  ) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be 'standard' or 'express'",
    });
  }

  return next();
}

module.exports = validateParcel;
