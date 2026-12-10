import { useEffect, useState } from "react";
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
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../contexts/AuthContext";

const quickActions = [
  { label: "Add Student", icon: UserPlus, path: "/students" },
  { label: "Add Seat", icon: Plus, path: "/seats" },
  { label: "Create Shift", icon: Clock, path: "/shifts" },
  { label: "New Booking", icon: CalendarPlus, path: "/bookings" },
  { label: "Record Payment", icon: Receipt, path: "/payments" },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { library } = useAuth();
  const [metrics, setMetrics] = useState({
    totalSeats: 0,
    occupiedSeats: 0,
    availableSeats: 0,
    activeStudents: 0,
    pendingAmount: 0,
    todayRevenue: 0,
  });
  const [recentAdmissions, setRecentAdmissions] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [expiringBookings, setExpiringBookings] = useState([]);

  useEffect(() => {
    if (!library?.id) return;
    const today = new Date().toISOString().split("T")[0];

    const loadDashboard = async () => {
      const [{ data: seats }, { data: bookings }, { data: students }, { data: payments }] =
        await Promise.all([
          supabase.from("seats").select("id, is_active").eq("library_id", library.id),
          supabase
            .from("bookings")
            .select("id, seat_id, end_date, status, students(full_name), seats(seat_number), shifts(name)")
            .eq("library_id", library.id)
            .eq("status", "Active"),
          supabase
            .from("students")
            .select("id, full_name, admission_date, is_active")
            .eq("library_id", library.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("payments")
            .select("id, amount, payment_date, payment_method, status, students(full_name)")
            .eq("library_id", library.id)
            .order("created_at", { ascending: false }),
        ]);

      const seatList = seats || [];
      const activeBookings = bookings || [];
      const studentList = students || [];
      const paymentList = payments || [];

      const occupiedSet = new Set(activeBookings.map((b) => b.seat_id));
      const activeSeatCount = seatList.filter((s) => s.is_active).length;
      const occupiedSeats = occupiedSet.size;

      const todayRevenue = paymentList
        .filter((p) => p.payment_date === today && (p.status === "Paid" || p.status === "Partial"))
        .reduce((sum, p) => sum + Number(p.amount), 0);

      const pendingAmount = paymentList
        .filter((p) => p.status === "Pending" || p.status === "Overdue")
        .reduce((sum, p) => sum + Number(p.amount), 0);

      setMetrics({
        totalSeats: seatList.length,
        occupiedSeats,
        availableSeats: Math.max(0, activeSeatCount - occupiedSeats),
        activeStudents: studentList.filter((s) => s.is_active).length,
        pendingAmount,
        todayRevenue,
      });

      setRecentAdmissions(studentList.slice(0, 4));
      setRecentPayments(paymentList.slice(0, 4));

      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      const nextWeekStr = nextWeek.toISOString().split("T")[0];
      setExpiringBookings(
        activeBookings.filter((b) => b.end_date <= nextWeekStr).slice(0, 4)
      );
    };

    loadDashboard();
  }, [library?.id]);

  const stats = [
    { label: "Total Seats", value: metrics.totalSeats, sub: "Configured seats", icon: Armchair, accent: "text-blue-400 bg-blue-500/10" },
    { label: "Occupied Seats", value: metrics.occupiedSeats, sub: `${metrics.totalSeats ? Math.round((metrics.occupiedSeats / metrics.totalSeats) * 100) : 0}% occupancy`, icon: Users, accent: "text-brand-blue bg-blue-500/10" },
    { label: "Available Seats", value: metrics.availableSeats, sub: "Ready for booking", icon: CheckCircle2, accent: "text-brand-green bg-green-500/10" },
    { label: "Active Students", value: metrics.activeStudents, sub: "Registered members", icon: Users, accent: "text-emerald-400 bg-emerald-500/10" },
    { label: "Pending Payments", value: `₹${metrics.pendingAmount}`, sub: "Pending / Overdue", icon: AlertCircle, accent: "text-brand-red bg-red-500/10" },
    { label: "Today's Revenue", value: `₹${metrics.todayRevenue}`, sub: "Today's collection", icon: IndianRupee, accent: "text-brand-yellow bg-amber-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Library Overview</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Live snapshot of seats, students, and daily collections from Supabase.
        </p>
      </div>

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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Activity className="h-4 w-4 text-brand-blue" /> Recent Admissions
            </h2>
            <button onClick={() => navigate("/students")} className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {recentAdmissions.length === 0 ? (
            <p className="text-xs text-brand-muted">No admissions yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentAdmissions.map((st) => (
                <div key={st.id} className="flex items-center justify-between rounded-lg bg-app-bg px-3 py-2 text-xs">
                  <span className="font-semibold text-white">{st.full_name}</span>
                  <span className="text-brand-muted">{st.admission_date}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <IndianRupee className="h-4 w-4 text-brand-green" /> Recent Payments
            </h2>
            <button onClick={() => navigate("/payments")} className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {recentPayments.length === 0 ? (
            <p className="text-xs text-brand-muted">No payments recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg bg-app-bg px-3 py-2 text-xs">
                  <div>
                    <p className="font-semibold text-white">{p.students?.full_name}</p>
                    <p className="text-brand-muted">{p.payment_method} • {p.status}</p>
                  </div>
                  <span className="font-bold text-green-400">₹{p.amount}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <CalendarClock className="h-4 w-4 text-brand-yellow" /> Expiring Soon
            </h2>
            <button onClick={() => navigate("/bookings")} className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline">
              Manage <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {expiringBookings.length === 0 ? (
            <p className="text-xs text-brand-muted">No bookings expiring in next 7 days.</p>
          ) : (
            <div className="space-y-2.5">
              {expiringBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-lg bg-app-bg px-3 py-2 text-xs">
                  <div>
                    <p className="font-semibold text-white">{b.students?.full_name}</p>
                    <p className="text-brand-muted">{b.seats?.seat_number} • {b.shifts?.name}</p>
                  </div>
                  <span className="text-amber-400">{b.end_date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}