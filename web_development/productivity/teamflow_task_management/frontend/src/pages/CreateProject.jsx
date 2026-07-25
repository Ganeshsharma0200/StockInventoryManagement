import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormInput from "../components/FormInput.jsx";
import Loader from "../components/Loader.jsx";
import SelectInput from "../components/SelectInput.jsx";
import { CATEGORIES, PROJECT_STATUSES } from "../utils/constants";
import { normalizeError, toDateInput } from "../utils/helpers";

const emptyForm = {
  title: "",
  description: "",
  category: "Web App",
  status: "Planned",
  startDate: "",
  deadline: "",
  members: [],
};

const CreateProject = () => {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const requests = [api.get("/users")];
        if (editing) {
          requests.push(api.get(`/projects/${id}`));
        }

        const [usersResponse, projectResponse] = await Promise.all(requests);
        setUsers(usersResponse.data.data.users);

        if (projectResponse) {
          const project = projectResponse.data.data.project;
          setForm({
            title: project.title || "",
            description: project.description || "",
            category: project.category || "Web App",
            status: project.status || "Planned",
            startDate: toDateInput(project.startDate),
            deadline: toDateInput(project.deadline),
            members: project.members?.map((member) => member._id) || [],
          });
        }
      } catch (requestError) {
        setError(normalizeError(requestError));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [editing, id]);

  const memberOptions = useMemo(
    () => users.filter((user) => ["manager", "member", "admin"].includes(user.role)),
    [users]
  );

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleMember = (memberId) => {
    setForm((current) => ({
      ...current,
      members: current.members.includes(memberId)
        ? current.members.filter((idValue) => idValue !== memberId)
        : [...current.members, memberId],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        startDate: form.startDate || undefined,
      };

      if (editing) {
        await api.put(`/projects/${id}`, payload);
        navigate(`/projects/${id}`);
      } else {
        await api.post("/projects", payload);
        navigate("/projects");
      }
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading project form" />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          {editing ? "Edit project" : "New project"}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          {editing ? "Update project details" : "Create project"}
        </h1>
      </div>

      <form className="rounded-md border border-line bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="space-y-5">
          <ErrorMessage message={error} />

          <FormInput
            id="title"
            label="Project title"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            required
          />

          <label className="block" htmlFor="description">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">Description</span>
            <textarea
              id="description"
              className="focus-ring min-h-32 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              required
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              id="category"
              label="Category"
              value={form.category}
              onChange={(event) => updateField("category", event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              id="status"
              label="Status"
              value={form.status}
              onChange={(event) => updateField("status", event.target.value)}
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </SelectInput>

            <FormInput
              id="startDate"
              label="Start date"
              type="date"
              value={form.startDate}
              onChange={(event) => updateField("startDate", event.target.value)}
            />

            <FormInput
              id="deadline"
              label="Deadline"
              type="date"
              value={form.deadline}
              onChange={(event) => updateField("deadline", event.target.value)}
              required
            />
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-slate-700">Members</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {memberOptions.length ? (
                memberOptions.map((member) => (
                  <label
                    key={member._id}
                    className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-slate-800">{member.name}</span>
                      <span className="block text-xs font-medium capitalize text-slate-500">{member.role}</span>
                    </span>
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      checked={form.members.includes(member._id)}
                      onChange={() => toggleMember(member._id)}
                    />
                  </label>
                ))
              ) : (
                <p className="rounded-md bg-slate-50 p-3 text-sm font-medium text-slate-500">No users available.</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              className="focus-ring rounded-md border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              onClick={() => navigate(editing ? `/projects/${id}` : "/projects")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="focus-ring inline-flex items-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={submitting}
            >
              <Save className="mr-2 h-4 w-4" aria-hidden="true" />
              {submitting ? "Saving..." : "Save project"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateProject;
