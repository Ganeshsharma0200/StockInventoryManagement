const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { buildPagination, getPagination } = require("../utils/pagination");
const { AppError, sendSuccess } = require("../utils/responseHandler");

const populateTask = (query) =>
  query
    .populate("project", "title status startDate deadline category")
    .populate("assignedTo", "name email role")
    .populate("createdBy", "name email role");

const ensureTaskAccess = (task, user) => {
  if (["admin", "manager"].includes(user.role)) {
    return;
  }

  if (task.assignedTo._id.toString() !== user._id.toString()) {
    throw new AppError("You do not have access to this task", 403);
  }
};

const validateTaskDates = (project, dueDate) => {
  if (project.startDate && dueDate && new Date(dueDate) < new Date(project.startDate)) {
    throw new AppError("Task due date cannot be earlier than project start date", 422);
  }
};

const ensureTaskRelations = async ({ projectId, assignedTo, dueDate }) => {
  const [project, user] = await Promise.all([
    Project.findById(projectId),
    User.findById(assignedTo).select("-password"),
  ]);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  if (!user) {
    throw new AppError("Assigned user not found", 404);
  }

  validateTaskDates(project, dueDate);

  const isMember = project.members.some((memberId) => memberId.toString() === user._id.toString());
  if (!isMember) {
    project.members.push(user._id);
    await project.save();
  }

  return { project, user };
};

const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, project } = req.query;
  const { page, limit, skip } = getPagination(req.query);
  const filter = req.user.role === "member" ? { assignedTo: req.user._id } : {};

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (project) {
    filter.project = project;
  }

  const [tasks, total] = await Promise.all([
    populateTask(Task.find(filter)).sort({ dueDate: 1, updatedAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);

  sendSuccess(
    res,
    {
      tasks,
      pagination: buildPagination({ page, limit, total }),
    },
    "Tasks loaded"
  );
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await populateTask(Task.findById(req.params.id));

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  ensureTaskAccess(task, req.user);
  sendSuccess(res, { task }, "Task loaded");
});

const createTask = asyncHandler(async (req, res) => {
  const { project: projectId, assignedTo, dueDate } = req.body;
  await ensureTaskRelations({ projectId, assignedTo, dueDate });

  const task = await Task.create({
    ...req.body,
    createdBy: req.user._id,
  });

  const populatedTask = await populateTask(Task.findById(task._id));
  sendSuccess(res, { task: populatedTask }, "Task created", 201);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  const nextProjectId = req.body.project ?? task.project;
  const nextAssignedTo = req.body.assignedTo ?? task.assignedTo;
  const nextDueDate = req.body.dueDate ?? task.dueDate;

  await ensureTaskRelations({
    projectId: nextProjectId,
    assignedTo: nextAssignedTo,
    dueDate: nextDueDate,
  });

  const allowedFields = [
    "title",
    "description",
    "project",
    "assignedTo",
    "priority",
    "status",
    "effort",
    "dueDate",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      task[field] = req.body[field];
    }
  });

  await task.save();
  const populatedTask = await populateTask(Task.findById(task._id));
  sendSuccess(res, { task: populatedTask }, "Task updated");
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate("assignedTo", "name email role");

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  ensureTaskAccess(task, req.user);

  task.status = req.body.status;
  await task.save();

  const populatedTask = await populateTask(Task.findById(task._id));
  sendSuccess(res, { task: populatedTask }, "Task status updated");
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  await task.deleteOne();
  sendSuccess(res, { id: req.params.id }, "Task deleted");
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
