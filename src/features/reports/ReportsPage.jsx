import { useEffect, useState } from "react";
import { TrendingUp, Users, Armchair, Clock, IndianRupee, AlertCircle } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../contexts/AuthContext";
import { getDurationMinutes } from "../../utils/timeOverlap";

export default function ReportsPage() {
  const { library } = useAuth();
  const [loading, setLoading] = useState(true);
  const [kpi, setKpi] = useState({
    occupancyRate: 0,
    monthlyRevenue: 0,
    vacantHoursPerDay: 0,
    pendingDues: 0,
  });
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [popularShifts, setPopularShifts] = useState([]);

  useEffect(() => {
    if (!library?.id) return;

    const loadReports = async () => {
      setLoading(true);
      const [{ data: seats }, { data: shifts }, { data: bookings }, { data: payments }] =
        await Promise.all([
          supabase.from("seats").select("id, is_active").eq("library_id", library.id),
          supabase.from("shifts").select("*").eq("library_id", library.id).eq("is_active", true),
          supabase
            .from("bookings")
            .select("id, seat_id, shift_id, status")
            .eq("library_id", library.id)
            .eq("status", "Active"),
          supabase.from("payments").select("*").eq("library_id", library.id),
        ]);

      const activeSeats = (seats || []).filter((s) => s.is_active);
      const activeShifts = shifts || [];
      const activeBookings = bookings || [];
      const paymentList = payments || [];

      const occupiedSeatCount = new Set(activeBookings.map((b) => b.seat_id)).size;
      const occupancyRate = activeSeats.length
        ? Math.round((occupiedSeatCount / activeSeats.length) * 100)
        : 0;

      // Vacant seat hours calculation
      const totalShiftHours = activeShifts.reduce(
        (sum, sh) =>
          sum + getDurationMinutes(sh.start_time.slice(0, 5), sh.end_time.slice(0, 5)) / 60,
        0
      );
      const totalPossibleHours = activeSeats.length * totalShiftHours;
      const bookedHours = activeBookings.reduce((sum, b) => {
        const sh = activeShifts.find((s) => s.id === b.shift_id);
        if (!sh) return sum;
        return (
          sum + getDurationMinutes(sh.start_time.slice(0, 5), sh.end_time.slice(0, 5)) / 60
        );
      }, 0);
      const vacantHoursPerDay = Math.max(0, Math.round(totalPossibleHours - bookedHours));

      // Current month revenue & pending dues
      const nowMonth = new Date().toISOString().slice(0, 7);
      const monthlyRevenue = paymentList
        .filter(
          (p) =>
            p.payment_date?.startsWith(nowMonth) &&
            (p.status === "Paid" || p.status === "Partial")
        )
        .reduce((sum, p) => sum + Number(p.amount), 0);

      const pendingDues = paymentList
        .filter((p) => p.status === "Pending" || p.status === "Overdue")
        .reduce((sum, p) => sum + Number(p.amount), 0);

      // Group revenue by month
      const monthMap = {};
      paymentList
        .filter((p) => p.status === "Paid" || p.status === "Partial")
        .forEach((p) => {
          const key = p.payment_date?.slice(0, 7) || nowMonth;
          monthMap[key] = (monthMap[key] || 0) + Number(p.amount);
        });
      const trend = Object.entries(monthMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([month, amount]) => ({ month, amount }));

      // Popular shifts
      const shiftStats = activeShifts
        .map((sh) => {
          const count = activeBookings.filter((b) => b.shift_id === sh.id).length;
          const pct = activeSeats.length ? Math.round((count / activeSeats.length) * 100) : 0;
          return { name: sh.name, students: count, percent: pct };
        })
        .sort((a, b) => b.students - a.students);

      setKpi({ occupancyRate, monthlyRevenue, vacantHoursPerDay, pendingDues });
      setMonthlyTrend(trend);
      setPopularShifts(shiftStats);
      setLoading(false);
    };

    loadReports();
  }, [library?.id]);

  const maxRev = Math.max(1, ...monthlyTrend.map((m) => m.amount));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Reports &amp; Analytics</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Live revenue trends, occupancy &amp; shift popularity from Supabase.
        </p>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-brand-muted">Calculating live analytics...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-app-card p-5">
              <div className="flex justify-between text-xs uppercase text-brand-muted">
                <span>Occupancy Rate</span>
                <Armchair className="h-4 w-4 text-brand-blue" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{kpi.occupancyRate}%</p>
              <p className="mt-1 text-xs text-brand-muted">Active seat utilization</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-app-card p-5">
              <div className="flex justify-between text-xs uppercase text-brand-muted">
                <span>This Month Revenue</span>
                <IndianRupee className="h-4 w-4 text-brand-green" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">₹{kpi.monthlyRevenue}</p>
              <p className="mt-1 text-xs text-green-400">Paid &amp; partial collections</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-app-card p-5">
              <div className="flex justify-between text-xs uppercase text-brand-muted">
                <span>Vacant Seat Hours</span>
                <Clock className="h-4 w-4 text-brand-yellow" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{kpi.vacantHoursPerDay} hrs/day</p>
              <p className="mt-1 text-xs text-brand-muted">Available shift capacity</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-app-card p-5">
              <div className="flex justify-between text-xs uppercase text-brand-muted">
                <span>Pending Dues</span>
                <AlertCircle className="h-4 w-4 text-brand-red" />
              </div>
              <p className="mt-2 text-2xl font-bold text-red-400">₹{kpi.pendingDues}</p>
              <p className="mt-1 text-xs text-brand-muted">Pending / Overdue</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-app-card p-6">
              <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-white">
                <TrendingUp className="h-4 w-4 text-brand-blue" /> Monthly Revenue Trend
              </h2>
              {monthlyTrend.length === 0 ? (
                <p className="py-10 text-center text-xs text-brand-muted">
                  Payments record karne ke baad yahan monthly chart dikhega.
                </p>
              ) : (
                <div className="flex h-48 items-end justify-between gap-3 pt-4">
                  {monthlyTrend.map((item) => {
                    const heightPct = Math.max(10, Math.round((item.amount / maxRev) * 100));
                    return (
                      <div key={item.month} className="flex flex-1 flex-col items-center gap-2">
                        <span className="text-[11px] font-medium text-brand-muted">
                          ₹{item.amount}
                        </span>
                        <div className="flex h-32 w-full items-end rounded-t-lg bg-app-bg p-1">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full rounded-t-md bg-brand-blue transition-all duration-300"
                          />
                        </div>
                        <span className="text-xs font-medium text-white">{item.month}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-app-card p-6">
              <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-white">
                <Users className="h-4 w-4 text-brand-green" /> Most Popular Shifts
              </h2>
              {popularShifts.length === 0 ? (
                <p className="py-10 text-center text-xs text-brand-muted">
                  Shifts aur bookings add karne ke baad yahan popularity dikhegi.
                </p>
              ) : (
                <div className="space-y-4">
                  {popularShifts.map((sh) => (
                    <div key={sh.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-white">{sh.name}</span>
                        <span className="text-brand-muted">
                          {sh.students} students ({sh.percent}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-app-bg">
                        <div
                          style={{ width: `${sh.percent}%` }}
                          className="h-full rounded-full bg-brand-green"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}