export function generateStudentId(existingStudents) {
  const nextNum = 1001 + existingStudents.length;
  return `STU-${nextNum}`;
}

export const initialStudents = [
  {
    id: "st-1",
    studentId: "STU-1001",
    fullName: "Rahul Kumar",
    mobile: "9876543210",
    admissionDate: "2026-08-10",
    seatNumber: "Seat 01",
    shiftName: "Morning",
    monthlyFee: 700,
    paymentStatus: "Paid",
    isActive: true,
    notes: "Preparing for UPSC Mains. Prefers quiet corner.",
    previousSeats: ["Seat 14 (Morning)"],
    paymentHistory: [
      { date: "2026-12-01", amount: 700, method: "UPI", status: "Paid" },
      { date: "2026-11-01", amount: 700, method: "Cash", status: "Paid" },
    ],
    bookingHistory: [
      { period: "Dec 2026", seat: "Seat 01", shift: "Morning", status: "Active" },
      { period: "Nov 2026", seat: "Seat 14", shift: "Morning", status: "Completed" },
    ],
  },
  {
    id: "st-2",
    studentId: "STU-1002",
    fullName: "Aman Verma",
    mobile: "9123456780",
    admissionDate: "2026-09-15",
    seatNumber: "Seat 01",
    shiftName: "Day",
    monthlyFee: 600,
    paymentStatus: "Overdue",
    isActive: true,
    notes: "SSC CGL aspirant.",
    previousSeats: [],
    paymentHistory: [
      { date: "2026-11-05", amount: 600, method: "UPI", status: "Paid" },
    ],
    bookingHistory: [
      { period: "Dec 2026", seat: "Seat 01", shift: "Day", status: "Active" },
    ],
  },
  {
    id: "st-3",
    studentId: "STU-1003",
    fullName: "Priya Sharma",
    mobile: "9988776655",
    admissionDate: "2026-10-01",
    seatNumber: "Seat 03",
    shiftName: "Morning",
    monthlyFee: 700,
    paymentStatus: "Paid",
    isActive: true,
    notes: "NEET preparation.",
    previousSeats: [],
    paymentHistory: [
      { date: "2026-12-02", amount: 700, method: "UPI", status: "Paid" },
    ],
    bookingHistory: [
      { period: "Dec 2026", seat: "Seat 03", shift: "Morning", status: "Active" },
    ],
  },
];