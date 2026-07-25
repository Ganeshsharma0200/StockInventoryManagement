import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loader from "../components/Loader.jsx";
import Pagination from "../components/Pagination.jsx";
import SelectInput from "../components/SelectInput.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { PRIORITIES, TASK_STATUSES } from "../utils/constants";
import { isPrivileged, normalizeError } from "../utils/helpers";

const Tasks = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [error, setError] = useState("");
  const [statusBusy, setStatusBusy] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/tasks", {
        params: {
          status: status || undefined,
          priority: priority || undefined,
          page,
          limit: 12,
        },
      });
      setTasks(response.data.data.tasks);
      setPagination(response.data.data.pagination);
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [status, priority, page]);

  const updateStatus = async (taskId, nextStatus) => {
    setStatusBusy(taskId);
    setError("");

    try {
      const response = await api.patch(`/tasks/${taskId}/status`, { status: nextStatus });
      setTasks((current) =>
        current.map((task) => (task._id === taskId ? response.data.data.task : task))
      );
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setStatusBusy("");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Tasks</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">Task board</h1>
        </div>
        {isPrivileged(user?.role) ? (
          <Link
            to="/tasks/create"
            className="focus-ring inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            New task
          </Link>
        ) : null}
      </div>

      <ErrorMessage message={error} />

      <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm sm:grid-cols-2">
        <SelectInput
          id="task-status"
          label="Status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {TASK_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </SelectInput>
        <SelectInput
          id="task-priority"
          label="Priority"
          value={priority}
          onChange={(event) => {
            setPriority(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </SelectInput>
      </section>

      {loading ? (
        <Loader label="Loading tasks" />
      ) : tasks.length ? (
        <section className="grid gap-4 lg:grid-cols-2">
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
        </section>
      ) : (
        <EmptyState
          title="No tasks found"
          message="Create a task or change filters to see results."
          actionLabel={isPrivileged(user?.role) ? "Create task" : undefined}
          actionTo={isPrivileged(user?.role) ? "/tasks/create" : undefined}
        />
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete task"
        message="This task will be removed from its project."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </div>
  );
};

export default Tasks;
