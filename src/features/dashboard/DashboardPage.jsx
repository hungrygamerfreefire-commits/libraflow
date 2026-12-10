import { useNavigate } from "react-router-dom";
import {
  Armchair,
  CheckCircle2,
  Users,
  AlertCircle,
  IndianRupee,
  Plus,
  Clock,
  CalendarPlus,
  Receipt,
  UserPlus,
  ArrowRight,
  CalendarClock,
  Activity,
} from "lucide-react";

const stats = [
  { label: "Total Seats", value: "100", sub: "Across 2 floors", icon: Armchair, accent: "text-blue-400 bg-blue-500/10" },
  { label: "Occupied Seats", value: "74", sub: "74% occupancy", icon: Users, accent: "text-brand-blue bg-blue-500/10" },
  { label: "Available Seats", value: "26", sub: "Ready for booking", icon: CheckCircle2, accent: "text-brand-green bg-green-500/10" },
  { label: "Active Students", value: "142", sub: "Multiple shift plans", icon: Users, accent: "text-emerald-400 bg-emerald-500/10" },
  { label: "Pending Payments", value: "₹18,500", sub: "12 students overdue", icon: AlertCircle, accent: "text-brand-red bg-red-500/10" },
  { label: "Today's Revenue", value: "₹6,400", sub: "8 payments recorded", icon: IndianRupee, accent: "text-brand-yellow bg-amber-500/10" },
];

const quickActions = [
  { label: "Add Student", icon: UserPlus, path: "/students" },
  { label: "Add Seat", icon: Plus, path: "/seats" },
  { label: "Create Shift", icon: Clock, path: "/shifts" },
  { label: "New Booking", icon: CalendarPlus, path: "/bookings" },
  { label: "Record Payment", icon: Receipt, path: "/payments" },
];

const recentAdmissions = [
  { name: "Priya Sharma", detail: "Seat 03 • Morning", date: "Today" },
  { name: "Aman Verma", detail: "Seat 01 • Afternoon", date: "Yesterday" },
  { name: "Rahul Kumar", detail: "Seat 01 • Morning", date: "2 days ago" },
];

const recentPayments = [
  { name: "Rahul Kumar", amount: "₹700", method: "UPI", status: "Paid" },
  { name: "Aman Verma", amount: "₹300", method: "Cash", status: "Partial" },
  { name: "Priya Sharma", amount: "₹700", method: "UPI", status: "Paid" },
];

const expiringBookings = [
  { name: "Vikas Yadav", seat: "Seat 09 • Night", expiresIn: "2 days" },
  { name: "Neha Gupta", seat: "Seat 12 • Day", expiresIn: "3 days" },
];

export default function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Library Overview</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Real-time snapshot of seats, students, and daily collections.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2.5">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-app-card px-3.5 py-2 text-xs font-medium text-white transition-all hover:border-brand-blue hover:bg-slate-700 sm:text-sm"
            >
              <Icon className="h-4 w-4 text-brand-blue" />
              <span>{action.label}</span>
            </button>
          );
        })}
      </div>

      {/* 6 Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-app-card p-5 transition-colors hover:border-slate-700"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-brand-muted">
                    {item.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-white">{item.value}</p>
                  <p className="mt-1 text-xs text-brand-muted">{item.sub}</p>
                </div>
                <div className={`rounded-lg p-2.5 ${item.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Dashboard Sections */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Admissions */}
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Activity className="h-4 w-4 text-brand-blue" /> Recent Admissions
            </h2>
            <button
              onClick={() => navigate("/students")}
              className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentAdmissions.map((st, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-app-bg px-3 py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-white">{st.name}</p>
                  <p className="text-brand-muted">{st.detail}</p>
                </div>
                <span className="text-brand-muted">{st.date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <IndianRupee className="h-4 w-4 text-brand-green" /> Recent Payments
            </h2>
            <button
              onClick={() => navigate("/payments")}
              className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentPayments.map((p, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-app-bg px-3 py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-white">{p.name}</p>
                  <p className="text-brand-muted">{p.method} • {p.status}</p>
                </div>
                <span className="font-bold text-green-400">{p.amount}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Booking Expirations */}
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <CalendarClock className="h-4 w-4 text-brand-yellow" /> Expiring Soon
            </h2>
            <button
              onClick={() => navigate("/bookings")}
              className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline"
            >
              Manage <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-3">
            {expiringBookings.map((b, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg bg-app-bg px-3 py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-white">{b.name}</p>
                  <p className="text-brand-muted">{b.seat}</p>
                </div>
                <span className="rounded bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-400">
                  {b.expiresIn}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}