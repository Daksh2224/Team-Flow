import { NavLink } from "react-router-dom";

function SidebarButton({ icon, name, to, badge, collapsed, onClick }) {
  const baseClasses = ({ isActive }) =>
    `group relative flex items-center ${
      collapsed ? "justify-center px-2.5" : "justify-between px-3.5"
    } py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer select-none ${
      isActive
        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30"
        : "text-slate-300 hover:bg-slate-800/80 hover:text-white hover:translate-x-0.5"
    }`;

  const content = (isActive) => (
    <>
      {isActive && !collapsed && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-white/90" />
      )}

      <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
        <span
          className={`shrink-0 transition-transform duration-200 ${
            isActive ? "scale-105 text-white" : "text-slate-400 group-hover:text-blue-400 group-hover:scale-110"
          }`}
        >
          {icon}
        </span>
        {!collapsed && <span className="truncate">{name}</span>}
      </div>

      {!collapsed && badge !== undefined && badge !== null && (
        <span
          className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors ${
            isActive
              ? "bg-white/20 text-white"
              : "bg-slate-800 text-slate-300 group-hover:bg-slate-700"
          }`}
        >
          {badge}
        </span>
      )}

      {collapsed && (
        <span className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-xl ring-1 ring-white/10 transition-all duration-150 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0">
          {name}
          {badge !== undefined && badge !== null ? ` (${badge})` : ""}
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <NavLink to={to} end={to === "/"} onClick={onClick} className={baseClasses}>
        {({ isActive }) => content(isActive)}
      </NavLink>
    );
  }

  return (
    <button type="button" onClick={onClick} className={baseClasses({ isActive: false })}>
      {content(false)}
    </button>
  );
}

export default SidebarButton;
