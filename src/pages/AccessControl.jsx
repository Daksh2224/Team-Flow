import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ShieldCheck, Check, Minus, KeyRound } from "lucide-react";
import { useAuth } from "../context/useAuth";
import {
  ROLES,
  ROLE_BADGE_STYLES,
  ROLE_DESCRIPTIONS,
  ROLE_PERMISSIONS,
} from "../data/authConfig";

const PERMISSION_LABELS = [
  { key: "view_dashboard", label: "View Workspace, Analytics & Who Updated Status" },
  { key: "update_own_task", label: "Work on Assigned Tasks & Update Progress/Status" },
  { key: "create_task", label: "Create & Assign New Tasks" },
  { key: "edit_task", label: "Update Any Task Status & Progress" },
  { key: "tick_checkbox", label: "Authority to Tick Completion Checkbox" },
  { key: "delete_task", label: "Delete Tasks" },
  { key: "create_project", label: "Launch New Projects" },
  { key: "invite_member", label: "Add Members & Issue Passwords" },
  { key: "manage_roles", label: "Manage Roles & Reset Member Passwords" },
];

function AccessControl() {
  const { teamMembers, updateMemberRole, resetMemberPassword } = useOutletContext();
  const { currentUser } = useAuth();

  const [editingMemberId, setEditingMemberId] = useState(null);
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSavePassword = async (member) => {
    const res = await resetMemberPassword(member.id, newPasswordInput);
    if (!res?.ok) {
      setFeedback(res?.error || "Failed to update password.");
      return;
    }
    setFeedback(
      `Password updated and bcrypt-hashed for ${member.email}. Share it with ${member.name} directly.`
    );
    setEditingMemberId(null);
    setNewPasswordInput("");
  };

  const handleRoleChange = async (member, nextRole) => {
    const res = await updateMemberRole(member.id, nextRole);
    if (res?.ok) {
      setFeedback(`Updated ${member.name}'s access role to ${nextRole}.`);
    }
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Header Banner */}
      <section className="rounded-2xl border border-purple-200/80 dark:border-purple-500/20 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/30 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Role-Based Access & Credential Center
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Admin-only security panel. Assign workspace roles and securely
                reset member passwords (stored bcrypt-hashed in SQLite).
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              ROLE_BADGE_STYLES[currentUser?.role] || ROLE_BADGE_STYLES.Viewer
            }`}
          >
            Signed in as {currentUser?.role}
          </span>
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Member Role & Admin Password Reset */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
        <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Member Roles & Password Provisioning
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Passwords are never exposed in plaintext; Admins can assign or reset a
          new password at any time.
        </p>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {teamMembers.map((member) => {
            const memberRole = member.accessRole || "Member";
            const isEditing = editingMemberId === member.id;

            return (
              <div
                key={member.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${member.avatarColor} text-xs font-bold text-white`}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {member.email} • {member.role}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pl-12 lg:pl-0">
                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <input
                        type="text"
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="New password (6+ chars)"
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                      />
                      <button
                        type="button"
                        onClick={() => handleSavePassword(member)}
                        className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-500 cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMemberId(null);
                          setNewPasswordInput("");
                        }}
                        className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMemberId(member.id);
                        setNewPasswordInput("");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-blue-500" />
                      Reset Password
                    </button>
                  )}

                  <select
                    value={memberRole}
                    onChange={(e) => handleRoleChange(member, e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Permission Matrix */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs overflow-x-auto">
        <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Authorization Permission Matrix
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Enforced both in Express JWT middleware and in the React UI.
        </p>

        <table className="w-full min-w-[540px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3 pr-4 font-semibold">Capability</th>
              {ROLES.map((role) => (
                <th key={role} className="py-3 px-3 text-center font-semibold">
                  {role}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {PERMISSION_LABELS.map((perm) => (
              <tr key={perm.key}>
                <td className="py-3 pr-4 font-medium text-slate-700 dark:text-slate-200">
                  {perm.label}
                </td>
                {ROLES.map((role) => {
                  const allowed = ROLE_PERMISSIONS[role].includes(perm.key);
                  return (
                    <td key={role} className="py-3 px-3 text-center">
                      {allowed ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                          <Minus className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ROLES.map((role) => (
            <div
              key={role}
              className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3"
            >
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  ROLE_BADGE_STYLES[role]
                }`}
              >
                {role}
              </span>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {ROLE_DESCRIPTIONS[role]}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AccessControl;
