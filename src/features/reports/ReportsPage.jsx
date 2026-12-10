import { TrendingUp, Users, Armchair, Clock, IndianRupee, AlertCircle } from "lucide-react";

const monthlyRevenue = [
  { month: "Jul", amount: 42000 },
  { month: "Aug", amount: 48500 },
  { month: "Sep", amount: 53000 },
  { month: "Oct", amount: 51200 },
  { month: "Nov", amount: 61800 },
  { month: "Dec", amount: 68400 },
];

const popularShifts = [
  { name: "Morning (08 AM–01 PM)", students: 68, percent: 85 },
  { name: "Evening (05 PM–10 PM)", students: 54, percent: 68 },
  { name: "Afternoon (01 PM–05 PM)", students: 42, percent: 52 },
  { name: "Early Morning (04 AM–08 AM)", students: 28, percent: 35 },
  { name: "Night (10 PM–04 AM)", students: 19, percent: 24 },
];

export default function ReportsPage() {
  const maxRevenue = Math.max(...monthlyRevenue.map((m) => m.amount));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white sm:text-2xl">Reports &amp; Analytics</h1>
        <p className="mt-1 text-sm text-brand-muted">
          Revenue trends, seat occupancy, vacant hours &amp; shift popularity.
        </p>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex justify-between text-xs uppercase text-brand-muted">
            <span>Occupancy Rate</span>
            <Armchair className="h-4 w-4 text-brand-blue" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">74%</p>
          <p className="mt-1 text-xs text-green-400">+6% from last month</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex justify-between text-xs uppercase text-brand-muted">
            <span>Monthly Revenue</span>
            <IndianRupee className="h-4 w-4 text-brand-green" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">₹68,400</p>
          <p className="mt-1 text-xs text-green-400">+10.6% growth</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex justify-between text-xs uppercase text-brand-muted">
            <span>Vacant Seat Hours</span>
            <Clock className="h-4 w-4 text-brand-yellow" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">124 hrs/day</p>
          <p className="mt-1 text-xs text-brand-muted">Opportunity for new shifts</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-app-card p-5">
          <div className="flex justify-between text-xs uppercase text-brand-muted">
            <span>Pending Dues</span>
            <AlertCircle className="h-4 w-4 text-brand-red" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-400">₹18,500</p>
          <p className="mt-1 text-xs text-brand-muted">12 overdue accounts</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Revenue Bar Chart */}
        <div className="rounded-xl border border-slate-800 bg-app-card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <TrendingUp className="h-4 w-4 text-brand-blue" /> Monthly Revenue Trend
            </h2>
            <span className="text-xs text-brand-muted">Last 6 Months</span>
          </div>

          <div className="flex h-48 items-end justify-between gap-3 pt-4">
            {monthlyRevenue.map((item) => {
              const heightPct = Math.round((item.amount / maxRevenue) * 100);
              return (
                <div key={item.month} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-medium text-brand-muted">
                    ₹{(item.amount / 1000).toFixed(1)}k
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
        </div>

        {/* Most Popular Shifts */}
        <div className="rounded-xl border border-slate-800 bg-app-card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Users className="h-4 w-4 text-brand-green" /> Most Popular Shifts
            </h2>
            <span className="text-xs text-brand-muted">By Active Students</span>
          </div>

          <div className="space-y-4">
            {popularShifts.map((sh) => (
              <div key={sh.name} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-white">{sh.name}</span>
                  <span className="text-brand-muted">{sh.students} students ({sh.percent}%)</span>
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
        </div>
      </div>
    </div>
  );
}