const express = require("express");
const { body, param, query } = require("express-validator");
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

const projectValidation = [
  body("title").trim().notEmpty().withMessage("Project title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("category").optional().isIn(["Web App", "AI Tool", "Research", "Internal"]),
  body("status").optional().isIn(["Planned", "Active", "Completed", "On Hold"]),
  body("startDate").optional({ values: "falsy" }).isISO8601().withMessage("Invalid start date"),
  body("deadline").isISO8601().withMessage("Deadline is required"),
  body("members").optional().isArray().withMessage("Members must be an array"),
  body("members.*").optional().isMongoId().withMessage("Invalid member id"),
];

const projectUpdateValidation = [
  body("title").optional().trim().notEmpty().withMessage("Project title cannot be empty"),
  body("description").optional().trim().notEmpty().withMessage("Description cannot be empty"),
  body("category").optional().isIn(["Web App", "AI Tool", "Research", "Internal"]),
  body("status").optional().isIn(["Planned", "Active", "Completed", "On Hold"]),
  body("startDate").optional({ values: "falsy" }).isISO8601().withMessage("Invalid start date"),
  body("deadline").optional().isISO8601().withMessage("Invalid deadline"),
  body("members").optional().isArray().withMessage("Members must be an array"),
  body("members.*").optional().isMongoId().withMessage("Invalid member id"),
];

router.use(protect);

router
  .route("/")
  .get(
    [
      query("status").optional().isIn(["Planned", "Active", "Completed", "On Hold"]),
      query("search").optional().isString().trim().isLength({ max: 100 }),
      query("page").optional().isInt({ min: 1 }),
      query("limit").optional().isInt({ min: 1, max: 100 }),
    ],
    validateRequest,
    getProjects
  )
  .post(authorize("admin", "manager"), projectValidation, validateRequest, createProject);

router
  .route("/:id")
  .get([param("id").isMongoId().withMessage("Invalid project id")], validateRequest, getProjectById)
  .put(
    authorize("admin", "manager"),
    [param("id").isMongoId().withMessage("Invalid project id"), ...projectUpdateValidation],
    validateRequest,
    updateProject
  )
  .delete(
    authorize("admin"),
    [param("id").isMongoId().withMessage("Invalid project id")],
    validateRequest,
    deleteProject
  );

module.exports = router;
