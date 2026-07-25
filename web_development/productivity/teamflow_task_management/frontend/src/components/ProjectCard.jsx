import { CalendarDays, Edit, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";
import { formatDate } from "../utils/helpers";

const ProjectCard = ({ project, canEdit, canDelete, onDelete }) => (
  <article className="rounded-md border border-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge value={project.status} />
          <StatusBadge value={project.deadlineHealth} />
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {project.category}
          </span>
        </div>
        <Link to={`/projects/${project._id}`} className="mt-3 block text-lg font-bold text-slate-950 hover:text-blue-700">
          {project.title}
        </Link>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {canEdit ? (
          <Link
            to={`/projects/${project._id}/edit`}
            className="focus-ring rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-700"
            aria-label="Edit project"
          >
            <Edit className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}
        {canDelete ? (
          <button
            type="button"
            onClick={() => onDelete(project)}
            className="focus-ring rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
            aria-label="Delete project"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{project.description}</p>
    <div className="mt-5">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>Progress</span>
        <span>{project.progress || 0}%</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100">
        <div
          className="h-2 rounded-full bg-blue-600"
          style={{ width: `${project.progress || 0}%` }}
        />
      </div>
    </div>
    <div className="mt-5 grid gap-3 text-sm text-slate-500 sm:grid-cols-2">
      <span className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden="true" />
        {formatDate(project.deadline)}
      </span>
      <span className="flex items-center gap-2">
        <Users className="h-4 w-4 text-slate-400" aria-hidden="true" />
        {project.members?.length || 0} members
      </span>
    </div>
  </article>
);

export default ProjectCard;
