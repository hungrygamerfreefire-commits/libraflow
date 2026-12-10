import { Star, Wrench } from "lucide-react";
import { getSeatSummary } from "./seatData";

const statusStyles = {
  available: {
    card: "border-brand-green/50 bg-green-950/25 hover:border-brand-green",
    dot: "bg-brand-green",
    text: "text-green-400",
  },
  occupied: {
    card: "border-brand-blue/50 bg-blue-950/25 hover:border-brand-blue",
    dot: "bg-brand-blue",
    text: "text-blue-400",
  },
  overdue: {
    card: "border-brand-red/60 bg-red-950/30 hover:border-brand-red",
    dot: "bg-brand-red",
    text: "text-red-400",
  },
  upcoming: {
    card: "border-brand-yellow/60 bg-amber-950/25 hover:border-brand-yellow",
    dot: "bg-brand-yellow",
    text: "text-amber-400",
  },
  maintenance: {
    card: "border-slate-700 bg-slate-800/50 opacity-75 hover:border-slate-500",
    dot: "bg-slate-500",
    text: "text-slate-400",
  },
};

export default function SeatCard({ seat, onClick }) {
  const { status, label, paymentBadge, vacantCount } = getSeatSummary(seat);
  const style = statusStyles[status];

  return (
    <button
      type="button"
      onClick={() => onClick(seat)}
      className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg ${style.card}`}
    >
      {/* Smart Vacancy Red Star */}
      {seat.isActive && vacantCount > 0 && (
        <div
          title={`${vacantCount} vacant shift(s) available`}
          className="absolute -right-1.5 -top-1.5 flex items-center gap-0.5 rounded-full border border-red-500/40 bg-[#1F2937] px-1.5 py-0.5 text-[10px] font-bold text-red-400 shadow"
        >
          <Star className="h-3 w-3 fill-brand-red text-brand-red" />
          {vacantCount > 1 && <span>{vacantCount}</span>}
        </div>
      )}

      {/* Top: Seat Number & Status Dot */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-white">{seat.seatNumber}</span>
        {status === "maintenance" ? (
          <Wrench className="h-3.5 w-3.5 text-slate-400" />
        ) : (
          <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
        )}
      </div>

      {/* Middle: Status Label */}
      <p className={`mt-2 text-xs font-medium ${style.text}`}>{label}</p>

      {/* Bottom: Floor & Separate Payment Indicator */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-700/50 pt-2 text-[11px]">
        <span className="truncate text-brand-muted">{seat.floor}</span>
        <span
          className={`rounded px-1.5 py-0.5 font-semibold ${
            paymentBadge === "Due"
              ? "bg-red-500/20 text-red-400"
              : paymentBadge === "Paid"
              ? "bg-green-500/20 text-green-400"
              : "text-slate-500"
          }`}
        >
          {paymentBadge}
        </span>
      </div>
    </button>
  );
}