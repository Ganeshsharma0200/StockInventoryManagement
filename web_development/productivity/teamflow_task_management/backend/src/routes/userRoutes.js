const express = require("express");
const { body, param } = require("express-validator");
const { getUsers, getUserById, updateUserRole } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router.get("/", authorize("admin", "manager"), getUsers);

router.get(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid user id")],
  validateRequest,
  authorize("admin", "manager"),
  getUserById
);

router.patch(
  "/:id/role",
  [
    param("id").isMongoId().withMessage("Invalid user id"),
    body("role").isIn(["admin", "manager", "member"]).withMessage("Invalid role"),
  ],
  validateRequest,
  authorize("admin"),
  updateUserRole
);

module.exports = router;
