import { useState } from "react";
import { Menu, Search, Bell, Building2, AlertCircle, CalendarClock, UserPlus } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const initialAlerts = [
  { id: 1, title: "Overdue Payment", desc: "Aman Verma (Seat 01) fee overdue", type: "red", icon: AlertCircle },
  { id: 2, title: "Booking Expiring", desc: "3 bookings expire in 2 days", type: "yellow", icon: CalendarClock },
  { id: 3, title: "New Admission", desc: "Priya Sharma joined Morning shift", type: "green", icon: UserPlus },
];

export default function Topbar({ onMenuClick }) {
  const { library, user } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const [alerts, setAlerts] = useState(initialAlerts);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-app-bg/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-brand-muted hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-app-sidebar px-3 py-1.5">
          <Building2 className="h-4 w-4 text-brand-blue" />
          <span className="text-sm font-medium text-white">
            {library?.name || "My Library"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            placeholder="Search seats, students..."
            className="w-64 rounded-lg border border-slate-800 bg-app-sidebar py-1.5 pl-9 pr-3 text-sm text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
          />
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative rounded-lg border border-slate-800 bg-app-sidebar p-2 text-brand-muted transition-colors hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-red" />
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-700 bg-app-sidebar p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold uppercase text-white">Notifications</span>
                {alerts.length > 0 && (
                  <button
                    onClick={() => setAlerts([])}
                    className="text-[11px] text-blue-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {alerts.length === 0 ? (
                <p className="py-4 text-center text-xs text-brand-muted">
                  All caught up! No new alerts.
                </p>
              ) : (
                <div className="space-y-2">
                  {alerts.map((a) => {
                    const Icon = a.icon;
                    return (
                      <div
                        key={a.id}
                        className="flex items-start gap-2.5 rounded-lg bg-app-card p-2.5 text-xs"
                      >
                        <Icon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            a.type === "red"
                              ? "text-brand-red"
                              : a.type === "yellow"
                              ? "text-brand-yellow"
                              : "text-brand-green"
                          }`}
                        />
                        <div>
                          <p className="font-semibold text-white">{a.title}</p>
                          <p className="text-brand-muted">{a.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 border-l border-slate-800 pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-blue/20 text-xs font-semibold text-blue-400">
            {user?.email?.[0]?.toUpperCase() || "O"}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-medium text-white">Owner Account</p>
            <p className="max-w-[120px] truncate text-[11px] text-brand-muted">
              {user?.email || "Admin"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}