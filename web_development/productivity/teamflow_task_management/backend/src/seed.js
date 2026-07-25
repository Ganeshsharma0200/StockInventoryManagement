if (!globalThis.crypto) {
  globalThis.crypto = require("node:crypto").webcrypto;
}

require("dotenv").config();

const connectDB = require("./config/db");
const Project = require("./models/Project");
const Task = require("./models/Task");
const User = require("./models/User");

const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const seed = async () => {
  await connectDB();

  await Promise.all([User.deleteMany(), Project.deleteMany(), Task.deleteMany()]);

  const [admin, manager, member, designer] = await User.create([
    {
      name: "Ganesh Admin",
      email: "admin@teamflow.dev",
      password: "password123",
      role: "admin",
    },
    {
      name: "Riya Manager",
      email: "manager@teamflow.dev",
      password: "password123",
      role: "manager",
    },
    {
      name: "Aarav Member",
      email: "member@teamflow.dev",
      password: "password123",
      role: "member",
    },
    {
      name: "Neha Designer",
      email: "designer@teamflow.dev",
      password: "password123",
      role: "member",
    },
  ]);

  const [launch, research, internal] = await Project.create([
    {
      title: "Client Portal Launch",
      description: "Build a responsive portal for client onboarding, support tickets, and delivery tracking.",
      category: "Web App",
      status: "Active",
      startDate: addDays(-8),
      deadline: addDays(12),
      members: [manager._id, member._id, designer._id],
      createdBy: admin._id,
    },
    {
      title: "AI Meeting Notes",
      description: "Prototype a lightweight assistant that summarizes calls and extracts follow-up actions.",
      category: "AI Tool",
      status: "Planned",
      startDate: addDays(2),
      deadline: addDays(22),
      members: [manager._id, member._id],
      createdBy: manager._id,
    },
    {
      title: "Ops Dashboard Cleanup",
      description: "Improve internal reporting screens, remove stale widgets, and make deadline health visible.",
      category: "Internal",
      status: "On Hold",
      startDate: addDays(-15),
      deadline: addDays(-2),
      members: [admin._id, designer._id],
      createdBy: admin._id,
    },
  ]);

  await Task.create([
    {
      title: "Auth screens and protected routes",
      description: "Implement login, registration, auth context, and role guards.",
      project: launch._id,
      assignedTo: member._id,
      priority: "High",
      status: "In Progress",
      effort: "High effort",
      dueDate: addDays(3),
      createdBy: manager._id,
    },
    {
      title: "Project detail layout",
      description: "Show project metadata, members, progress, and linked task list.",
      project: launch._id,
      assignedTo: designer._id,
      priority: "Medium",
      status: "Todo",
      effort: "Medium effort",
      dueDate: addDays(5),
      createdBy: manager._id,
    },
    {
      title: "Dashboard analytics endpoint",
      description: "Return role-aware counts, status summaries, priorities, and upcoming deadlines.",
      project: launch._id,
      assignedTo: member._id,
      priority: "High",
      status: "Done",
      effort: "Medium effort",
      dueDate: addDays(-1),
      createdBy: admin._id,
    },
    {
      title: "Prompt quality research",
      description: "Collect examples for summary extraction and estimate initial model cost.",
      project: research._id,
      assignedTo: member._id,
      priority: "Low",
      status: "Todo",
      effort: "Low effort",
      dueDate: addDays(9),
      createdBy: manager._id,
    },
    {
      title: "Audit overdue reports",
      description: "Identify stale internal dashboard widgets and list replacement metrics.",
      project: internal._id,
      assignedTo: designer._id,
      priority: "Medium",
      status: "In Progress",
      effort: "Low effort",
      dueDate: addDays(-3),
      createdBy: admin._id,
    },
  ]);

  console.log("Seed complete");
  console.log("Admin: admin@teamflow.dev / password123");
  console.log("Manager: manager@teamflow.dev / password123");
  console.log("Member: member@teamflow.dev / password123");
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
