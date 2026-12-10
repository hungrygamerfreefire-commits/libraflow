import { useState, useEffect, useMemo, useCallback } from "react";
import { Plus, Search, Eye, Edit2, UserX, UserCheck } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../contexts/AuthContext";
import StudentModal from "./StudentModal";
import StudentProfileModal from "./StudentProfileModal";

export default function StudentsPage() {
  const { library } = useAuth();
  const [students, setStudents] = useState([]);
  const [activeBookings, setActiveBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);

  const loadStudents = useCallback(async () => {
    if (!library?.id) return;
    setLoading(true);
    const [{ data: stRows }, { data: bkRows }] = await Promise.all([
      supabase
        .from("students")
        .select("*")
        .eq("library_id", library.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("bookings")
        .select("student_id, seats(seat_number), shifts(name)")
        .eq("library_id", library.id)
        .eq("status", "Active"),
    ]);
    setStudents(stRows || []);
    setActiveBookings(bkRows || []);
    setLoading(false);
  }, [library?.id]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleSave = async (data) => {
    if (data.id) {
      await supabase
        .from("students")
        .update({
          full_name: data.full_name,
          mobile: data.mobile,
          admission_date: data.admission_date,
          notes: data.notes,
        })
        .eq("id", data.id);
    } else {
      const code = `STU-${1001 + students.length}`;
      await supabase.from("students").insert({
        library_id: library.id,
        student_code: code,
        full_name: data.full_name,
        mobile: data.mobile,
        admission_date: data.admission_date,
        notes: data.notes,
        is_active: true,
      });
    }
    loadStudents();
  };

  const toggleActive = async (student) => {
    await supabase
      .from("students")
      .update({ is_active: !student.is_active })
      .eq("id", student.id);
    loadStudents();
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.full_name.toLowerCase().includes(q) ||
        s.student_code.toLowerCase().includes(q) ||
        s.mobile.includes(q)
    );
  }, [students, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Students</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Live student directory synced with Supabase ({students.length} total).
          </p>
        </div>

        <button
          onClick={() => {
            setEditingStudent(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" /> Add Student
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, ID or mobile..."
          className="w-full rounded-lg border border-slate-800 bg-app-sidebar py-2 pl-9 pr-3 text-sm text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-app-sidebar">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-muted">Loading students...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-brand-muted">
            Abhi koi student add nahi hua hai. Upar &quot;Add Student&quot; par click karein!
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-app-card text-xs uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Name &amp; Mobile</th>
                <th className="px-4 py-3">Current Allocation</th>
                <th className="px-4 py-3">Admission Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((s) => {
                const bk = activeBookings.find((b) => b.student_id === s.id);
                return (
                  <tr key={s.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-400">
                      {s.student_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">{s.full_name}</p>
                      <p className="text-xs text-brand-muted">{s.mobile}</p>
                    </td>
                    <td className="px-4 py-3">
                      {bk ? (
                        <span className="text-xs text-white">
                          {bk.seats?.seat_number} • {bk.shifts?.name}
                        </span>
                      ) : (
                        <span className="text-xs text-brand-muted">No active seat</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-brand-muted">{s.admission_date}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium ${
                          s.is_active
                            ? "bg-blue-500/15 text-blue-400"
                            : "bg-slate-700 text-slate-400"
                        }`}
                      >
                        {s.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setViewingStudent(s)}
                          title="View Profile"
                          className="rounded-lg p-1.5 text-brand-muted hover:bg-slate-700 hover:text-white"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingStudent(s);
                            setModalOpen(true);
                          }}
                          title="Edit"
                          className="rounded-lg p-1.5 text-brand-muted hover:bg-slate-700 hover:text-white"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => toggleActive(s)}
                          title={s.is_active ? "Deactivate" : "Activate"}
                          className="rounded-lg p-1.5 text-brand-muted hover:bg-slate-700 hover:text-amber-400"
                        >
                          {s.is_active ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <StudentModal
          existingStudent={editingStudent}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}

      {viewingStudent && (
        <StudentProfileModal
          student={viewingStudent}
          onClose={() => setViewingStudent(null)}
        />
      )}
    </div>
  );
}