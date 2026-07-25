const express = require("express");
const { body, param, query } = require("express-validator");
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

const taskValidation = [
  body("title").trim().notEmpty().withMessage("Task title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("project").isMongoId().withMessage("Valid project id is required"),
  body("assignedTo").isMongoId().withMessage("Assigned user is required"),
  body("priority").isIn(["Low", "Medium", "High"]).withMessage("Invalid priority"),
  body("status").optional().isIn(["Todo", "In Progress", "Done"]).withMessage("Invalid status"),
  body("effort").optional().isIn(["Low effort", "Medium effort", "High effort"]),
  body("dueDate").isISO8601().withMessage("Due date is required"),
];

const taskUpdateValidation = [
  body("title").optional().trim().notEmpty().withMessage("Task title cannot be empty"),
  body("description").optional().trim().notEmpty().withMessage("Description cannot be empty"),
  body("project").optional().isMongoId().withMessage("Invalid project id"),
  body("assignedTo").optional().isMongoId().withMessage("Invalid assigned user"),
  body("priority").optional().isIn(["Low", "Medium", "High"]).withMessage("Invalid priority"),
  body("status").optional().isIn(["Todo", "In Progress", "Done"]).withMessage("Invalid status"),
  body("effort").optional().isIn(["Low effort", "Medium effort", "High effort"]),
  body("dueDate").optional().isISO8601().withMessage("Invalid due date"),
];

router.use(protect);

router
  .route("/")
  .get(
    [
      query("status").optional().isIn(["Todo", "In Progress", "Done"]),
      query("priority").optional().isIn(["Low", "Medium", "High"]),
      query("project").optional().isMongoId(),
      query("page").optional().isInt({ min: 1 }),
      query("limit").optional().isInt({ min: 1, max: 100 }),
    ],
    validateRequest,
    getTasks
  )
  .post(authorize("admin", "manager"), taskValidation, validateRequest, createTask);

router
  .route("/:id")
  .get([param("id").isMongoId().withMessage("Invalid task id")], validateRequest, getTaskById)
  .put(
    authorize("admin", "manager"),
    [param("id").isMongoId().withMessage("Invalid task id"), ...taskUpdateValidation],
    validateRequest,
    updateTask
  )
  .delete(
    authorize("admin", "manager"),
    [param("id").isMongoId().withMessage("Invalid task id")],
    validateRequest,
    deleteTask
  );

router.patch(
  "/:id/status",
  [
    param("id").isMongoId().withMessage("Invalid task id"),
    body("status").isIn(["Todo", "In Progress", "Done"]).withMessage("Invalid status"),
  ],
  validateRequest,
  updateTaskStatus
);

module.exports = router;
