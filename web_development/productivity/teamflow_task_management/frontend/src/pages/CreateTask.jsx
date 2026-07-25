import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormInput from "../components/FormInput.jsx";
import Loader from "../components/Loader.jsx";
import SelectInput from "../components/SelectInput.jsx";
import { EFFORTS, PRIORITIES, TASK_STATUSES } from "../utils/constants";
import { normalizeError, toDateInput } from "../utils/helpers";

const emptyForm = {
  title: "",
  description: "",
  project: "",
  assignedTo: "",
  priority: "Medium",
  status: "Todo",
  effort: "Medium effort",
  dueDate: "",
};

const CreateTask = () => {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const requests = [api.get("/projects", { params: { limit: 100 } }), api.get("/users")];
        if (editing) {
          requests.push(api.get(`/tasks/${id}`));
        }

        const [projectsResponse, usersResponse, taskResponse] = await Promise.all(requests);
        const loadedProjects = projectsResponse.data.data.projects;
        const loadedUsers = usersResponse.data.data.users;
        setProjects(loadedProjects);
        setUsers(loadedUsers);

        if (taskResponse) {
          const task = taskResponse.data.data.task;
          setForm({
            title: task.title || "",
            description: task.description || "",
            project: task.project?._id || "",
            assignedTo: task.assignedTo?._id || "",
            priority: task.priority || "Medium",
            status: task.status || "Todo",
            effort: task.effort || "Medium effort",
            dueDate: toDateInput(task.dueDate),
          });
        } else {
          setForm((current) => ({
            ...current,
            project: loadedProjects[0]?._id || "",
            assignedTo: loadedUsers[0]?._id || "",
          }));
        }
      } catch (requestError) {
        setError(normalizeError(requestError));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [editing, id]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (editing) {
        await api.put(`/tasks/${id}`, form);
      } else {
        await api.post("/tasks", form);
      }
      navigate("/tasks");
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading task form" />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          {editing ? "Edit task" : "New task"}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          {editing ? "Update task details" : "Create task"}
        </h1>
      </div>

      <form className="rounded-md border border-line bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="space-y-5">
          <ErrorMessage message={error} />

          <FormInput
            id="task-title"
            label="Task title"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            required
          />

          <label className="block" htmlFor="task-description">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">Description</span>
            <textarea
              id="task-description"
              className="focus-ring min-h-32 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              required
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              id="task-project"
              label="Project"
              value={form.project}
              onChange={(event) => updateField("project", event.target.value)}
              required
            >
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.title}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              id="assignedTo"
              label="Assigned to"
              value={form.assignedTo}
              onChange={(event) => updateField("assignedTo", event.target.value)}
              required
            >
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </SelectInput>

            <SelectInput
              id="priority"
              label="Priority"
              value={form.priority}
              onChange={(event) => updateField("priority", event.target.value)}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              id="task-status"
              label="Status"
              value={form.status}
              onChange={(event) => updateField("status", event.target.value)}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              id="effort"
              label="Task score"
              value={form.effort}
              onChange={(event) => updateField("effort", event.target.value)}
            >
              {EFFORTS.map((effort) => (
                <option key={effort} value={effort}>
                  {effort}
                </option>
              ))}
            </SelectInput>

            <FormInput
              id="dueDate"
              label="Due date"
              type="date"
              value={form.dueDate}
              onChange={(event) => updateField("dueDate", event.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              className="focus-ring rounded-md border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              onClick={() => navigate("/tasks")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="focus-ring inline-flex items-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={submitting}
            >
              <Save className="mr-2 h-4 w-4" aria-hidden="true" />
              {submitting ? "Saving..." : "Save task"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;
