const Project = require("../models/Project");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/responseHandler");

const getScope = async (user) => {
  if (["admin", "manager"].includes(user.role)) {
    return {
      projectFilter: {},
      taskFilter: {},
    };
  }

  const taskProjectIds = await Task.distinct("project", { assignedTo: user._id });
  const projectFilter = {
    $or: [{ members: user._id }, { _id: { $in: taskProjectIds } }],
  };

  return {
    projectFilter,
    taskFilter: { assignedTo: user._id },
  };
};

const groupByField = async (field, taskFilter) => {
  const results = await Task.aggregate([
    { $match: taskFilter },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $project: { _id: 0, name: "$_id", value: "$count" } },
  ]);

  return results;
};

const getDashboardStats = asyncHandler(async (req, res) => {
  const { projectFilter, taskFilter } = await getScope(req.user);
  const today = new Date();

  const [
    totalProjects,
    activeProjects,
    totalTasks,
    completedTasks,
    overdueTasks,
    taskStatusSummary,
    prioritySummary,
    upcomingTasks,
  ] = await Promise.all([
    Project.countDocuments(projectFilter),
    Project.countDocuments({ ...projectFilter, status: "Active" }),
    Task.countDocuments(taskFilter),
    Task.countDocuments({ ...taskFilter, status: "Done" }),
    Task.countDocuments({ ...taskFilter, status: { $ne: "Done" }, dueDate: { $lt: today } }),
    groupByField("status", taskFilter),
    groupByField("priority", taskFilter),
    Task.find({ ...taskFilter, status: { $ne: "Done" }, dueDate: { $gte: today } })
      .populate("project", "title category")
      .populate("assignedTo", "name email role")
      .sort({ dueDate: 1 })
      .limit(5),
  ]);

  sendSuccess(
    res,
    {
      cards: {
        totalProjects,
        activeProjects,
        totalTasks,
        completedTasks,
        pendingTasks: Math.max(totalTasks - completedTasks, 0),
        overdueTasks,
      },
      taskStatusSummary,
      prioritySummary,
      upcomingDeadlines: upcomingTasks,
    },
    "Dashboard stats loaded"
  );
});

const getRecentActivity = asyncHandler(async (req, res) => {
  const { projectFilter, taskFilter } = await getScope(req.user);

  const [recentProjects, recentTasks] = await Promise.all([
    Project.find(projectFilter)
      .populate("members", "name email role")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 })
      .limit(5),
    Task.find(taskFilter)
      .populate("project", "title status category")
      .populate("assignedTo", "name email role")
      .sort({ updatedAt: -1 })
      .limit(6),
  ]);

  sendSuccess(res, { recentProjects, recentTasks }, "Recent activity loaded");
});

module.exports = {
  getDashboardStats,
  getRecentActivity,
};
