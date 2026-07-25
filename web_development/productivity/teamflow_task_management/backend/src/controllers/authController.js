const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const { AppError, sendSuccess } = require("../utils/responseHandler");
const { clearAuthCookie, setAuthCookie } = require("../utils/tokenCookie");

const buildAuthPayload = (user) => ({
  user: {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  },
});

const resolveRegistrationRole = (requestedRole = "member", inviteCode = "") => {
  if (requestedRole === "member") {
    return "member";
  }

  const inviteEnvName = `${requestedRole.toUpperCase()}_INVITE_CODE`;
  const inviteSecret = process.env[inviteEnvName];

  if (inviteSecret && inviteCode === inviteSecret) {
    return requestedRole;
  }

  throw new AppError("Invite code required for elevated role registration", 403);
};

const sendAuthResponse = (res, user, message, statusCode = 200) => {
  const token = generateToken(user._id);
  setAuthCookie(res, token);
  sendSuccess(res, buildAuthPayload(user), message, statusCode);
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = "member", inviteCode } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: resolveRegistrationRole(role, inviteCode),
  });
  sendAuthResponse(res, user, "Registration successful", 201);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Incorrect email or password", 401);
  }

  sendAuthResponse(res, user, "Login successful");
});

const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, { user: req.user }, "Profile loaded");
});

const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  sendSuccess(res, {}, "Logout successful");
});

module.exports = {
  register,
  login,
  getMe,
  logout,
};
