const { AppError } = require("../utils/responseHandler");

const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError("You are not allowed to perform this action", 403));
  }

  return next();
};

module.exports = {
  authorize,
};
