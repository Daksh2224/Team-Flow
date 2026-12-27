import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Mail,
  MapPin,
  UserPlus,
  CheckCircle2,
  Lock,
  KeyRound,
  RefreshCw,
  X,
} from "lucide-react";
import Modal from "../components/Modal";
import { useAuth } from "../context/useAuth";
import { ROLE_BADGE_STYLES, ROLES } from "../data/authConfig";

const DEPARTMENTS = ["All", "Engineering", "Design", "Product"];

function Team() {
  const { teamMembers, searchQuery, addMember } = useOutletContext();
  const { currentUser, hasPermission } = useAuth();
  const canInvite = hasPermission("invite_member");
  const canManageRoles = hasPermission("manage_roles");

  const [department, setDepartment] = useState("All");
  const [inviteOpen, setInviteOpen] = useState(false);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [memberDept, setMemberDept] = useState("Engineering");
  const [accessRole, setAccessRole] = useState("Member");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [location, setLocation] = useState("Remote");
  const [submitting, setSubmitting] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [issuedCredentials, setIssuedCredentials] = useState(null);

  const filteredMembers = teamMembers.filter((member) => {
    const matchesDept = department === "All" || member.department === department;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      member.name.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query) ||
      member.department.toLowerCase().includes(query);
    return matchesDept && matchesQuery;
  });

  const generatePassword = () => {
    const random = Math.random().toString(36).slice(-6).toUpperCase();
    setPassword(`TF@${random}`);
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteError("");
    if (!name.trim() || !email.trim()) {
      setInviteError("Name and work email are required.");
      return;
    }

    setSubmitting(true);
    const res = await addMember({
      name,
      role,
      department: memberDept,
      accessRole: canManageRoles ? accessRole : "Member",
      email,
      password,
      location,
    });
    setSubmitting(false);

    if (!res?.ok) {
      setInviteError(res?.error || "Could not provision member.");
      return;
    }

    setIssuedCredentials({
      name: res.member.name,
      email: res.member.email,
      password,
      accessRole: res.member.accessRole,
    });
    setName("");
    setRole("");
    setEmail("");
    setPassword("");
    setInviteOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      {issuedCredentials && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
          <div>
            <p className="font-bold">
              Account created for {issuedCredentials.name} ({issuedCredentials.accessRole})
            </p>
            <p className="mt-0.5 font-mono text-xs">
              Email: {issuedCredentials.email} • Admin-issued password:{" "}
              <strong>{issuedCredentials.password}</strong> (stored securely hashed in SQLite)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIssuedCredentials(null)}
            className="rounded-lg p-1 hover:bg-emerald-200/50 dark:hover:bg-emerald-500/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartment(dept)}
              className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                department === dept
                  ? "bg-slate-900 dark:bg-blue-600 text-white shadow-xs"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={!canInvite}
          onClick={() => {
            setInviteError("");
            setInviteOpen(true);
          }}
          title={
            canInvite
              ? "Add a team member and issue their login password"
              : `Role "${currentUser?.role}" cannot add members`
          }
          className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl px-4 py-2 text-sm font-medium transition-all ${
            canInvite
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/20 hover:brightness-110 cursor-pointer"
              : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
          }`}
        >
          {canInvite ? <UserPlus className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          Add Member & Password
        </button>
      </div>

      {/* Team Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-500/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative shrink-0">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${member.avatarColor} text-sm font-bold text-white shadow-sm`}
                  >
                    {member.initials}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                      member.status === "online"
                        ? "bg-emerald-500"
                        : member.status === "busy"
                          ? "bg-amber-500"
                          : "bg-slate-400"
                    }`}
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 truncate">
                    {member.role}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {member.department}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    ROLE_BADGE_STYLES[member.accessRole || "Member"]
                  }`}
                >
                  {member.accessRole || "Member"}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2 truncate">
                <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{member.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span>{member.location}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-500 dark:text-slate-400">
                  Sprint Workload
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {member.workload}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    member.workload >= 85
                      ? "bg-amber-500"
                      : "bg-gradient-to-r from-blue-600 to-indigo-500"
                  }`}
                  style={{ width: `${member.workload}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {member.tasksCompleted} completed
                </span>
                <span>{member.activeTasks} active tasks</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Member & Issue Password Modal */}
      <Modal
        open={inviteOpen && canInvite}
        onClose={() => setInviteOpen(false)}
        title="Add Member & Assign Password"
      >
        {inviteError && (
          <div className="mb-3 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
            {inviteError}
          </div>
        )}

        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kavya Joshi"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Job Title
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. React Developer"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Department
              </label>
              <select
                value={memberDept}
                onChange={(e) => setMemberDept(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Product">Product</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Work Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kavya@teamflow.io"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Access Role
              </label>
              <select
                value={accessRole}
                onChange={(e) => setAccessRole(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                {(canManageRoles ? ROLES : ["Member", "Viewer"]).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Password Given by Admin
              </label>
              <button
                type="button"
                onClick={generatePassword}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Generate
              </button>
            </div>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (min 6 characters)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Creating..." : "Create Account"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Team;
