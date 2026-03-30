import React from "react";
import { NavLink } from "react-router-dom";

const navItemClasses =
  "flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white";

const activeClasses =
  "bg-slate-800 text-white shadow-sm shadow-black/40 border border-slate-600";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar = ({ isOpen = false, onClose }: SidebarProps) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex flex-col w-64",
          "border-r border-slate-800 bg-slate-950/95 px-4 py-5 backdrop-blur",
          "transition-transform duration-200 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0 lg:w-56 xl:w-64",
        ].join(" ")}
      >
        <div className="flex items-center gap-2 px-1 pb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-900/40">
            <span className="text-sm font-bold text-white">RM</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-100">Rent Manager</p>
            <p className="text-[11px] text-slate-500">Landlord</p>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close navigation"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-4">
          <div>
            <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Overview
            </p>
            <div className="mt-2 space-y-1">
              <NavLink
                to="/"
                onClick={onClose}
                className={({ isActive }) =>
                  `${navItemClasses} ${isActive ? activeClasses : ""}`
                }
              >
                <span className="h-5 w-5 rounded-md bg-slate-800/80 text-[10px] flex items-center justify-center">
                  🏠
                </span>
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/properties"
                onClick={onClose}
                className={({ isActive }) =>
                  `${navItemClasses} ${isActive ? activeClasses : ""}`
                }
              >
                <span className="h-5 w-5 rounded-md bg-slate-800/80 text-[10px] flex items-center justify-center">
                  🏡
                </span>
                <span>Properties</span>
              </NavLink>
            </div>
          </div>

          <div>
            <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              People & ads
            </p>
            <div className="mt-2 space-y-1">
              <NavLink
                to="/tenants"
                onClick={onClose}
                className={({ isActive }) =>
                  `${navItemClasses} ${isActive ? activeClasses : ""}`
                }
              >
                <span className="h-5 w-5 rounded-md bg-slate-800/80 text-[10px] flex items-center justify-center">
                  👥
                </span>
                <span>Tenants</span>
              </NavLink>
              <NavLink
                to="/ads"
                onClick={onClose}
                className={({ isActive }) =>
                  `${navItemClasses} ${isActive ? activeClasses : ""}`
                }
              >
                <span className="h-5 w-5 rounded-md bg-slate-800/80 text-[10px] flex items-center justify-center">
                  📣
                </span>
                <span>Advertisements</span>
              </NavLink>
            </div>
          </div>
        </nav>

        <div className="mt-4 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
          <p>Signed in as landlord.</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
