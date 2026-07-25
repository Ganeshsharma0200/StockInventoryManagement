import { useEffect, useState } from "react";
import { Edit, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loader from "../components/Loader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate, isPrivileged, normalizeError } from "../utils/helpers";

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusBusy, setStatusBusy] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchProject = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data.data.project);
      setTasks(response.data.data.tasks);
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const updateStatus = async (taskId, status) => {
    setStatusBusy(taskId);
    setError("");

    try {
      const response = await api.patch(`/tasks/${taskId}/status`, { status });
      setTasks((current) =>
        current.map((task) => (task._id === taskId ? response.data.data.task : task))
      );
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setStatusBusy("");
    }
  };

  const confirmDeleteTask = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");

    try {
      await api.delete(`/tasks/${deleteTarget._id}`);
      setTasks((current) => current.filter((task) => task._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading project" />;
  }

  if (!project) {
    return <ErrorMessage message={error || "Project not found"} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge value={project.status} />
            <StatusBadge value={project.deadlineHealth} />
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              {project.category}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-bold text-slate-950">{project.title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{project.description}</p>
        </div>
        {isPrivileged(user?.role) ? (
          <Link
            to={`/projects/${project._id}/edit`}
            className="focus-ring inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Edit className="mr-2 h-4 w-4" aria-hidden="true" />
            Edit project
          </Link>
        ) : null}
      </div>

      <ErrorMessage message={error} />

      <section className="grid gap-4 md:grid-cols-4">
        {[
          ["Start date", formatDate(project.startDate)],
          ["Deadline", formatDate(project.deadline)],
          ["Members", project.members?.length || 0],
          ["Progress", `${project.progress || 0}%`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-md border border-line bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-bold text-slate-950">{value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-md border border-line bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-950">Project members</h2>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.members?.length ? (
            project.members.map((member) => (
              <span key={member._id} className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
                {member.name}
              </span>
            ))
          ) : (
            <span className="text-sm font-medium text-slate-500">No members assigned.</span>
          )}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-950">Tasks</h2>
          {isPrivileged(user?.role) ? (
            <Link
              to="/tasks/create"
              className="focus-ring rounded-md border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-white"
            >
              Add task
            </Link>
          ) : null}
        </div>
        {tasks.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                canManage={isPrivileged(user?.role)}
                onDelete={setDeleteTarget}
                onStatusChange={updateStatus}
                statusBusy={statusBusy}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No tasks in this project" message="Tasks linked to this project will appear here." />
        )}
      </section>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete task"
        message="This task will be removed from the project."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteTask}
        busy={deleting}
      />
    </div>
  );
};

export default ProjectDetails;
