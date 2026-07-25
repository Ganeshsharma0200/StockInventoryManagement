const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { AppError, sendSuccess } = require("../utils/responseHandler");

const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  sendSuccess(res, { users }, "Users loaded");
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  sendSuccess(res, { user }, "User loaded");
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const userToUpdate = await User.findById(req.params.id).select("-password");

  if (!userToUpdate) {
    throw new AppError("User not found", 404);
  }

  if (userToUpdate.role === "admin" && role !== "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      throw new AppError("At least one admin account is required", 422);
    }
  }

  userToUpdate.role = role;
  await userToUpdate.save();

  const user = await User.findById(userToUpdate._id).select("-password");
  sendSuccess(res, { user }, "User role updated");
});

module.exports = {
  getUsers,
  getUserById,
  updateUserRole,
};
