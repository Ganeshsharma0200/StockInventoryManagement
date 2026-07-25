import { useEffect, useState } from "react";
import { ShieldCheck, UsersRound } from "lucide-react";
import api from "../api/axios";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loader from "../components/Loader.jsx";
import SelectInput from "../components/SelectInput.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { ROLES } from "../utils/constants";
import { formatDate, normalizeError } from "../utils/helpers";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await api.get("/users");
        setUsers(response.data.data.users);
      } catch (requestError) {
        setError(normalizeError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const updateRole = async (userId, role) => {
    setSavingId(userId);
    setError("");

    try {
      const response = await api.patch(`/users/${userId}/role`, { role });
      setUsers((current) =>
        current.map((user) => (user._id === userId ? response.data.data.user : user))
      );
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setSavingId("");
    }
  };

  if (loading) {
    return <Loader label="Loading users" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-blue-50 text-blue-700">
          <UsersRound className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Admin</p>
          <h1 className="text-3xl font-bold text-slate-950">Users</h1>
        </div>
      </div>

      <ErrorMessage message={error} />

      <section className="overflow-hidden rounded-md border border-line bg-white shadow-sm">
        <div className="hidden grid-cols-[1.4fr_1fr_160px_190px] gap-4 border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 md:grid">
          <span>User</span>
          <span>Email</span>
          <span>Joined</span>
          <span>Role</span>
        </div>
        <div className="divide-y divide-slate-100">
          {users.map((item) => (
            <div key={item._id} className="grid gap-4 px-4 py-4 md:grid-cols-[1.4fr_1fr_160px_190px] md:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-sm font-bold text-white">
                  {item.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div>
                  <p className="font-semibold text-slate-950">{item.name}</p>
                  <div className="mt-1 md:hidden">
                    <StatusBadge value={item.role} />
                  </div>
                </div>
              </div>
              <p className="text-sm font-medium text-slate-600">{item.email}</p>
              <p className="text-sm font-medium text-slate-500">{formatDate(item.createdAt)}</p>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <SelectInput
                  id={`role-${item._id}`}
                  label=""
                  value={item.role}
                  onChange={(event) => updateRole(item._id, event.target.value)}
                  disabled={savingId === item._id}
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </SelectInput>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Users;
