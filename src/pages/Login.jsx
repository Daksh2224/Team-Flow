import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  Sun,
  Moon,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import {
  ROLE_BADGE_STYLES,
  ROLE_DESCRIPTIONS,
  SEEDED_DIRECTORY,
} from "../data/authConfig";

function Login() {
  const { isAuthenticated, authLoading, login, darkMode, toggleDarkMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSelectDirectoryEmail = (selectedEmail) => {
    setEmail(selectedEmail);
    setError("");
  };

  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-center p-4 sm:p-6 lg:p-10 relative">
      {/* Theme Switcher */}
      <button
        type="button"
        onClick={toggleDarkMode}
        className="fixed top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 shadow-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-label="Toggle color theme"
      >
        {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fade-slide">
        {/* Left: Manual Email + Admin-Provided Password Form */}
        <div className="lg:col-span-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl shadow-slate-900/5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-600/30">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  TeamFlow
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  JWT-Secured Workspace Login
                </p>
              </div>
            </div>

            <div className="mt-7">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Sign in with your credentials
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Enter your work email manually and type the password issued to
                you by your Workspace Admin.
              </p>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-3.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email (e.g. priya@teamflow.io)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Password (Given by Admin)
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter the password issued by your Admin"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:brightness-110 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying JWT Session...
                  </>
                ) : (
                  <>
                    Sign In to Portal
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-6 space-y-3">
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              New team member?{" "}
              <Link
                to="/register"
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Register directly here
              </Link>
            </p>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <p>
                Self-registered accounts start as <span className="font-semibold">Member</span>.
                Elevated roles (<span className="font-semibold">Admin</span> /{" "}
                <span className="font-semibold">Manager</span>) are assigned by your Workspace Admin.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Role Directory & Authority Overview */}
        <div className="lg:col-span-6 rounded-3xl bg-slate-900 text-slate-100 p-6 sm:p-8 shadow-xl flex flex-col justify-between border border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-300 ring-1 ring-blue-400/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              Role & Authority Directory
            </div>

            <h3 className="mt-4 text-xl font-bold text-white">
              Workspace Accounts & Authority Levels
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Click any card below to fill its email (or type it manually), then
              enter the password (<code className="text-slate-200 font-semibold">password123</code>).
            </p>

            <div className="mt-5 space-y-2.5">
              {SEEDED_DIRECTORY.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => handleSelectDirectoryEmail(account.email)}
                  className="w-full text-left rounded-2xl border border-slate-800 bg-slate-800/50 hover:bg-slate-800 hover:border-blue-500/50 p-3.5 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${account.avatarColor} text-xs font-bold text-white`}
                      >
                        {account.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {account.name}
                        </p>
                        <p className="text-xs text-slate-300 font-mono truncate">
                          {account.email}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        ROLE_BADGE_STYLES[account.role]
                      }`}
                    >
                      {account.role}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    {ROLE_DESCRIPTIONS[account.role]}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
