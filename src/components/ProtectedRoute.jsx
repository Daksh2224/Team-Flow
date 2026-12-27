import { Link, Navigate, useLocation } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "../context/useAuth";

function ProtectedRoute({ children, requiredPermission, allowedRoles }) {
  const { isAuthenticated, authLoading, currentUser, hasPermission } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Verifying session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const missingPermission =
    requiredPermission && !hasPermission(requiredPermission);
  const disallowedRole =
    allowedRoles && !allowedRoles.includes(currentUser?.role);

  if (missingPermission || disallowedRole) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4 animate-fade-slide">
        <div className="max-w-md w-full rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-slate-900 p-7 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            Access Restricted (403)
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Your current role (<span className="font-semibold">{currentUser?.role}</span>)
            does not have permission to view this section.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:brightness-110 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
