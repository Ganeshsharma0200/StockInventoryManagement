const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { COOKIE_NAME } = require("../utils/tokenCookie");
const { AppError } = require("../utils/responseHandler");

const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";
  const [scheme, bearerToken] = authHeader.split(" ");
  const token = scheme === "Bearer" ? bearerToken : req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError("Authentication token missing", 401);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    throw new AppError("User for this token no longer exists", 401);
  }

  req.user = user;
  next();
});

module.exports = {
  protect,
};
