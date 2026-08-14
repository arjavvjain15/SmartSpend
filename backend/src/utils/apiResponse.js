const success = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const error = (res, message, statusCode = 500, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
  });
};

const paginated = (res, message, data, meta) => {
  return res.status(200).json({
    success: true,
    message,
    data,
    meta,
  });
};

module.exports = { success, error, paginated };
