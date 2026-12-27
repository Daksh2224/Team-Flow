import { TrendingUp, TrendingDown } from "lucide-react";

const COLOR_STYLES = {
  blue: {
    iconBg: "bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400",
    ring: "hover:border-blue-300 dark:hover:border-blue-500/40",
  },
  emerald: {
    iconBg: "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    ring: "hover:border-emerald-300 dark:hover:border-emerald-500/40",
  },
  amber: {
    iconBg: "bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400",
    ring: "hover:border-amber-300 dark:hover:border-amber-500/40",
  },
  violet: {
    iconBg: "bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400",
    ring: "hover:border-violet-300 dark:hover:border-violet-500/40",
  },
};

function StatCard({ title, value, change, trend = "up", icon, color = "blue", subtitle }) {
  const palette = COLOR_STYLES[color] || COLOR_STYLES.blue;
  const isPositive = trend === "up";

  return (
    <div
      className={`group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${palette.ring}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${palette.iconBg}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        {change && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
              isPositive
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {change}
          </span>
        )}
        {subtitle && (
          <span className="truncate text-slate-500 dark:text-slate-400">{subtitle}</span>
        )}
      </div>
    </div>
  );
}

export default StatCard;
