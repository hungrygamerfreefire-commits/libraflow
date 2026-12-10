import { useState, useEffect, useMemo, useCallback } from "react";
import { Plus, Search, Building2, Star } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../contexts/AuthContext";
import { getSeatSummary } from "./seatData";
import SeatCard from "./SeatCard";
import SeatDetailModal from "./SeatDetailModal";
import AddSeatModal from "./AddSeatModal";

export default function SeatsPage() {
  const { library } = useAuth();
  const [floors, setFloors] = useState([]);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFloor, setActiveFloor] = useState("All");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const loadData = useCallback(async () => {
    if (!library?.id) return;
    setLoading(true);

    const [{ data: floorRows }, { data: seatRows }, { data: shiftRows }, { data: bookingRows }] =
      await Promise.all([
        supabase.from("floors").select("*").eq("library_id", library.id).order("sort_order"),
        supabase.from("seats").select("*, floors(name)").eq("library_id", library.id).order("seat_number"),
        supabase.from("shifts").select("*").eq("library_id", library.id).eq("is_active", true),
        supabase
          .from("bookings")
          .select("*, students(full_name)")
          .eq("library_id", library.id)
          .eq("status", "Active"),
      ]);

    const activeShifts = shiftRows || [];
    const activeBookings = bookingRows || [];

    const mappedSeats = (seatRows || []).map((row) => {
      const seatShifts = activeShifts.map((sh) => {
        const match = activeBookings.find(
          (b) => b.seat_id === row.id && b.shift_id === sh.id
        );
        return {
          id: sh.id,
          name: sh.name,
          timing: `${sh.start_time.slice(0, 5)}–${sh.end_time.slice(0, 5)}`,
          student: match?.students?.full_name || null,
          payment: match ? "Paid" : null,
          status: match ? "occupied" : "available",
        };
      });

      return {
        id: row.id,
        seatNumber: row.seat_number,
        floorId: row.floor_id,
        floor: row.floors?.name || "Unassigned",
        isActive: row.is_active,
        shifts: seatShifts,
      };
    });

    setFloors(floorRows || []);
    setSeats(mappedSeats);
    setLoading(false);
  }, [library?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddFloor = async () => {
    const name = window.prompt("Naye Floor ya Room ka naam likhein (e.g. First Floor):");
    if (!name || !name.trim()) return;

    const { error } = await supabase.from("floors").insert({
      library_id: library.id,
      name: name.trim(),
      sort_order: floors.length + 1,
    });
    if (!error) loadData();
  };

  const handleAddSeats = async (newSeats) => {
    const rows = newSeats.map((s) => ({ ...s, library_id: library.id }));
    const { error } = await supabase.from("seats").insert(rows);
    if (!error) loadData();
    else alert(error.message);
  };

  const handleUpdateSeat = async (seatId, updates) => {
    const { error } = await supabase.from("seats").update(updates).eq("id", seatId);
    if (!error) {
      await loadData();
      setSelectedSeat(null);
    }
  };

  const handleDeleteSeat = async (seatId) => {
    const { error } = await supabase.from("seats").delete().eq("id", seatId);
    if (!error) {
      setSelectedSeat(null);
      loadData();
    }
  };

  const filteredSeats = useMemo(() => {
    return seats.filter((seat) => {
      if (activeFloor !== "All" && seat.floor !== activeFloor) return false;
      const summary = getSeatSummary(seat);
      if (statusFilter !== "all" && summary.status !== statusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNumber = seat.seatNumber.toLowerCase().includes(q);
        const matchStudent = seat.shifts.some(
          (sh) => sh.student && sh.student.toLowerCase().includes(q)
        );
        if (!matchNumber && !matchStudent) return false;
      }
      return true;
    });
  }, [seats, activeFloor, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Seat Management</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Live seats synced with your Supabase database ({seats.length} total).
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleAddFloor}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-app-card px-3.5 py-2 text-sm font-medium text-white hover:border-slate-500"
          >
            <Building2 className="h-4 w-4 text-brand-muted" />
            Add Floor
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
          >
            <Plus className="h-4 w-4" />
            Add Seats
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-app-sidebar px-4 py-3 text-xs text-brand-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-green" /> Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-blue" /> Occupied
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-red" /> Payment Overdue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" /> Maintenance
        </span>
        <span className="inline-flex items-center gap-1 text-red-400">
          <Star className="h-3.5 w-3.5 fill-brand-red text-brand-red" /> Vacant shift(s) available
        </span>
      </div>

      {/* Floor Tabs + Search + Filter */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveFloor("All")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium sm:text-sm ${
              activeFloor === "All"
                ? "bg-brand-blue text-white"
                : "border border-slate-800 bg-app-sidebar text-brand-muted hover:text-white"
            }`}
          >
            All
          </button>
          {floors.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFloor(f.name)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium sm:text-sm ${
                activeFloor === f.name
                  ? "bg-brand-blue text-white"
                  : "border border-slate-800 bg-app-sidebar text-brand-muted hover:text-white"
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search seat or student..."
              className="w-full rounded-lg border border-slate-800 bg-app-sidebar py-1.5 pl-9 pr-3 text-sm text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none sm:w-56"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-800 bg-app-sidebar px-3 py-1.5 text-sm text-white focus:border-brand-blue focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-brand-muted">Loading seats from Supabase...</div>
      ) : filteredSeats.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-sm text-brand-muted">
          Koi seat nahi mili. Upar &quot;Add Seats&quot; se nayi seats jodein!
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredSeats.map((seat) => (
            <SeatCard key={seat.id} seat={seat} onClick={setSelectedSeat} />
          ))}
        </div>
      )}

      {selectedSeat && (
        <SeatDetailModal
          seat={selectedSeat}
          floors={floors}
          onClose={() => setSelectedSeat(null)}
          onUpdateSeat={handleUpdateSeat}
          onDeleteSeat={handleDeleteSeat}
        />
      )}

      {showAddModal && (
        <AddSeatModal
          floors={floors}
          onClose={() => setShowAddModal(false)}
          onAddSeats={handleAddSeats}
        />
      )}
    </div>
  );
}