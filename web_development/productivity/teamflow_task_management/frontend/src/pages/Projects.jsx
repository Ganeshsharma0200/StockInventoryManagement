import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loader from "../components/Loader.jsx";
import Pagination from "../components/Pagination.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import SelectInput from "../components/SelectInput.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { PROJECT_STATUSES } from "../utils/constants";
import { canDeleteProject, isPrivileged, normalizeError } from "../utils/helpers";

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = async (targetPage = page) => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/projects", {
        params: {
          status: status || undefined,
          search: search || undefined,
          page: targetPage,
          limit: 12,
        },
      });
      setProjects(response.data.data.projects);
      setPagination(response.data.data.pagination);
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [status, page]);

  const handleSearch = (event) => {
    event.preventDefault();
    if (page !== 1) {
      setPage(1);
      return;
    }

    fetchProjects(1);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await api.delete(`/projects/${deleteTarget._id}`);
      setProjects((current) => current.filter((project) => project._id !== deleteTarget._id));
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
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Projects</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">Project workspace</h1>
        </div>
        {isPrivileged(user?.role) ? (
          <Link
            to="/projects/create"
            className="focus-ring inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            New project
          </Link>
        ) : null}
      </div>

      <ErrorMessage message={error} />

      <section className="rounded-md border border-line bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <form className="flex gap-2" onSubmit={handleSearch}>
            <input
              className="focus-ring min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2.5 text-sm"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title or description"
            />
            <button
              type="submit"
              className="focus-ring rounded-md border border-slate-300 px-3 py-2.5 text-slate-700 hover:bg-slate-50"
              aria-label="Search projects"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
          <SelectInput
            id="status"
            label="Status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {PROJECT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </SelectInput>
        </div>
      </section>

      {loading ? (
        <Loader label="Loading projects" />
      ) : projects.length ? (
        <section className="grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              canEdit={isPrivileged(user?.role)}
              canDelete={canDeleteProject(user?.role)}
              onDelete={setDeleteTarget}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No projects found"
          message="Create a project or change filters to see results."
          actionLabel={isPrivileged(user?.role) ? "Create project" : undefined}
          actionTo={isPrivileged(user?.role) ? "/projects/create" : undefined}
        />
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete project"
        message="This will also remove tasks linked to the project."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </div>
  );
};

export default Projects;
