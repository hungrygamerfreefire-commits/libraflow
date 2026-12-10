import { useState, useMemo } from "react";
import { Plus, Search, Eye, Edit2, UserX, UserCheck } from "lucide-react";
import { initialStudents, generateStudentId } from "./studentData";
import StudentModal from "./StudentModal";
import StudentProfileModal from "./StudentProfileModal";

export default function StudentsPage() {
  const [students, setStudents] = useState(initialStudents);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);

  const handleSave = (data) => {
    if (data.id) {
      setStudents((prev) => prev.map((s) => (s.id === data.id ? data : s)));
    } else {
      const newStudent = {
        ...data,
        id: `st-${Date.now()}`,
        studentId: generateStudentId(students),
        isActive: true,
        previousSeats: [],
        paymentHistory:
          data.paymentStatus === "Paid"
            ? [{ date: data.admissionDate, amount: data.monthlyFee, method: "Cash", status: "Paid" }]
            : [],
        bookingHistory: [
          { period: "Current", seat: data.seatNumber, shift: data.shiftName, status: "Active" },
        ],
      };
      setStudents((prev) => [newStudent, ...prev]);
    }
  };

  const toggleActive = (id) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.mobile.includes(q) ||
        s.seatNumber.toLowerCase().includes(q)
    );
  }, [students, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Students</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Manage admissions, seat allocations &amp; complete student profiles.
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

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, ID, mobile or seat..."
          className="w-full rounded-lg border border-slate-800 bg-app-sidebar py-2 pl-9 pr-3 text-sm text-white placeholder-brand-muted focus:border-brand-blue focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-app-sidebar">
        <table className="w-full text-left text-sm">
          <thead className="bg-app-card text-xs uppercase text-brand-muted">
            <tr>
              <th className="px-4 py-3">Student ID</th>
              <th className="px-4 py-3">Name &amp; Mobile</th>
              <th className="px-4 py-3">Seat &amp; Shift</th>
              <th className="px-4 py-3">Fee</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-400">
                  {s.studentId}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-white">{s.fullName}</p>
                  <p className="text-xs text-brand-muted">{s.mobile}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-white">{s.seatNumber}</p>
                  <p className="text-xs text-brand-muted">{s.shiftName}</p>
                </td>
                <td className="px-4 py-3 font-medium text-white">₹{s.monthlyFee}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${
                      s.paymentStatus === "Paid"
                        ? "bg-green-500/15 text-green-400"
                        : s.paymentStatus === "Overdue"
                        ? "bg-red-500/15 text-red-400"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {s.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      s.isActive
                        ? "bg-blue-500/15 text-blue-400"
                        : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {s.isActive ? "Active" : "Inactive"}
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
                      onClick={() => toggleActive(s.id)}
                      title={s.isActive ? "Deactivate" : "Activate"}
                      className="rounded-lg p-1.5 text-brand-muted hover:bg-slate-700 hover:text-amber-400"
                    >
                      {s.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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