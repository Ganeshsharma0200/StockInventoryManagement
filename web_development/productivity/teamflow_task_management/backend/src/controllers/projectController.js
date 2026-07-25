const Project = require("../models/Project");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");
const { buildPagination, getPagination } = require("../utils/pagination");
const { AppError, sendSuccess } = require("../utils/responseHandler");

const populateProject = (query) =>
  query
    .populate("members", "name email role")
    .populate("createdBy", "name email role");

const checkProjectDates = ({ startDate, deadline }) => {
  if (startDate && deadline && new Date(deadline) < new Date(startDate)) {
    throw new AppError("Deadline cannot be earlier than start date", 422);
  }
};

const getMemberProjectFilter = async (userId) => {
  const taskProjectIds = await Task.distinct("project", { assignedTo: userId });
  return {
    $or: [{ members: userId }, { _id: { $in: taskProjectIds } }],
  };
};

const ensureProjectAccess = async (project, user) => {
  if (["admin", "manager"].includes(user.role)) {
    return;
  }

  const isMember = project.members.some((memberId) => memberId.toString() === user._id.toString());
  const assignedTask = await Task.exists({ project: project._id, assignedTo: user._id });

  if (!isMember && !assignedTask) {
    throw new AppError("You do not have access to this project", 403);
  }
};

const getProjects = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const { page, limit, skip } = getPagination(req.query);
  const filter = ["admin", "manager"].includes(req.user.role)
    ? {}
    : await getMemberProjectFilter(req.user._id);

  if (status) {
    filter.status = status;
  }

  if (search) {
    filter.$text = { $search: search };
  }

  const [projects, total] = await Promise.all([
    populateProject(Project.find(filter)).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    Project.countDocuments(filter),
  ]);

  const projectIds = projects.map((project) => project._id);
  const taskCounts = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: "$project",
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ["$status", "Done"] }, 1, 0] } },
      },
    },
  ]);

  const countMap = new Map(taskCounts.map((item) => [item._id.toString(), item]));
  const enrichedProjects = projects.map((project) => {
    const counts = countMap.get(project._id.toString()) || { total: 0, done: 0 };
    return {
      ...project,
      progress: counts.total ? Math.round((counts.done / counts.total) * 100) : 0,
      deadlineHealth: getDeadlineHealth(project.deadline, project.status),
    };
  });

  sendSuccess(
    res,
    {
      projects: enrichedProjects,
      pagination: buildPagination({ page, limit, total }),
    },
    "Projects loaded"
  );
});

const getProjectById = asyncHandler(async (req, res) => {
  const project = await populateProject(Project.findById(req.params.id));

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  await ensureProjectAccess(project, req.user);

  const taskFilter = { project: project._id };
  if (req.user.role === "member") {
    taskFilter.assignedTo = req.user._id;
  }

  const tasks = await Task.find(taskFilter)
    .populate("assignedTo", "name email role")
    .populate("createdBy", "name email role")
    .sort({ dueDate: 1 });

  const completedTasks = tasks.filter((task) => task.status === "Done").length;
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  sendSuccess(
    res,
    {
      project: {
        ...project.toObject(),
        progress,
        deadlineHealth: getDeadlineHealth(project.deadline, project.status),
      },
      tasks,
    },
    "Project loaded"
  );
});

const createProject = asyncHandler(async (req, res) => {
  checkProjectDates(req.body);

  const project = await Project.create({
    ...req.body,
    createdBy: req.user._id,
  });

  const populatedProject = await populateProject(Project.findById(project._id));
  sendSuccess(res, { project: populatedProject }, "Project created", 201);
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  checkProjectDates({
    startDate: req.body.startDate ?? project.startDate,
    deadline: req.body.deadline ?? project.deadline,
  });

  const allowedFields = ["title", "description", "category", "status", "startDate", "deadline", "members"];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      project[field] = req.body[field];
    }
  });

  await project.save();
  const populatedProject = await populateProject(Project.findById(project._id));
  sendSuccess(res, { project: populatedProject }, "Project updated");
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();
  sendSuccess(res, { id: req.params.id }, "Project deleted");
});

const getDeadlineHealth = (deadline, status) => {
  if (status === "Completed") {
    return "Safe";
  }

  const now = new Date();
  const due = new Date(deadline);
  const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return "Overdue";
  }

  if (diffDays <= 3) {
    return "Risky";
  }

  return "Safe";
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
