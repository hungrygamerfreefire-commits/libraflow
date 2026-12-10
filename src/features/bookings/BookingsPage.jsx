import { useState, useEffect, useMemo, useCallback } from "react";
import { Plus, Search, CheckCircle2, XCircle } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../contexts/AuthContext";
import BookingModal from "./BookingModal";
import { formatTime12h } from "../../utils/timeOverlap";

export default function BookingsPage() {
  const { library } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [students, setStudents] = useState([]);
  const [seats, setSeats] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Active");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!library?.id) return;
    setLoading(true);
    const [{ data: bRows }, { data: stRows }, { data: sRows }, { data: shRows }] =
      await Promise.all([
        supabase
          .from("bookings")
          .select("*, students(full_name, student_code), seats(seat_number), shifts(name, start_time, end_time)")
          .eq("library_id", library.id)
          .order("created_at", { ascending: false }),
        supabase.from("students").select("*").eq("library_id", library.id).eq("is_active", true).order("full_name"),
        supabase.from("seats").select("*").eq("library_id", library.id).eq("is_active", true).order("seat_number"),
        supabase.from("shifts").select("*").eq("library_id", library.id).eq("is_active", true).order("start_time"),
      ]);

    setBookings(bRows || []);
    setStudents(stRows || []);
    setSeats(sRows || []);
    setShifts(shRows || []);
    setLoading(false);
  }, [library?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload) => {
    const { error } = await supabase.from("bookings").insert({
      ...payload,
      library_id: library.id,
    });
    if (error) {
      alert(error.message);
      return;
    }
    loadData();
  };

  const updateStatus = async (id, status) => {
    await supabase.from("bookings").update({ status }).eq("id", id);
    loadData();
  };

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (tab === "Active" && b.status !== "Active") return false;
      if (tab === "History" && b.status === "Active") return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.students?.full_name?.toLowerCase().includes(q) ||
          b.seats?.seat_number?.toLowerCase().includes(q) ||
          b.shifts?.name?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, tab, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Bookings</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Live seat allocations synced with Supabase &amp; database overlap protection.
          </p>
        </div>

        <button
          onClick={() => {
            if (students.length === 0 || seats.length === 0 || shifts.length === 0) {
              alert("Booking karne se pehle kam se kam 1 Student, 1 Seat aur 1 Shift add karein.");
              return;
            }
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> New Booking
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {["Active", "History"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                tab === t
                  ? "bg-brand-blue text-white"
                  : "border border-slate-800 bg-app-sidebar text-brand-muted hover:text-white"
              }`}
            >
              {t === "Active" ? "Active Bookings" : "Past / Cancelled History"}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or seat..."
            className="w-full rounded-lg border border-slate-800 bg-app-sidebar py-1.5 pl-9 pr-3 text-sm text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-app-sidebar">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-muted">Loading bookings...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-brand-muted">
            Abhi koi booking nahi hai. Upar &quot;New Booking&quot; par click karein!
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-app-card text-xs uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Seat &amp; Shift</th>
                <th className="px-4 py-3">Plan &amp; Period</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                {tab === "Active" && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{b.students?.full_name}</p>
                    <p className="text-xs text-blue-400">{b.students?.student_code}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">
                      {b.seats?.seat_number} • {b.shifts?.name}
                    </p>
                    {b.shifts && (
                      <p className="text-xs text-brand-muted">
                        {formatTime12h(b.shifts.start_time.slice(0, 5))} –{" "}
                        {formatTime12h(b.shifts.end_time.slice(0, 5))}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white">{b.plan_type}</p>
                    <p className="text-xs text-brand-muted">
                      {b.start_date} to {b.end_date}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">₹{b.amount}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        b.status === "Active"
                          ? "bg-blue-500/15 text-blue-400"
                          : b.status === "Completed"
                          ? "bg-green-500/15 text-green-400"
                          : "bg-red-500/15 text-red-400"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  {tab === "Active" && (
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => updateStatus(b.id, "Completed")}
                          title="Mark Completed"
                          className="rounded-lg p-1.5 text-brand-muted hover:bg-green-500/15 hover:text-green-400"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => updateStatus(b.id, "Cancelled")}
                          title="Cancel Booking"
                          className="rounded-lg p-1.5 text-brand-muted hover:bg-red-500/15 hover:text-red-400"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <BookingModal
          students={students}
          seats={seats}
          shifts={shifts}
          existingBookings={bookings}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}