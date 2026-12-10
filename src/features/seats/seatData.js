export const initialFloors = ["Ground Floor", "First Floor"];

export function createInitialSeats() {
  const sampleShifts = [
    [
      { id: "s1", name: "Morning", timing: "06 AM–10 AM", student: "Rahul Kumar", payment: "Paid", status: "occupied" },
      { id: "s2", name: "Day", timing: "10 AM–02 PM", student: "Aman Verma", payment: "Due", status: "overdue" },
      { id: "s3", name: "Evening", timing: "02 PM–06 PM", student: null, payment: null, status: "available" },
      { id: "s4", name: "Night", timing: "06 PM–10 PM", student: "Rohit Singh", payment: "Paid", status: "occupied" },
    ],
    [
      { id: "s1", name: "Morning", timing: "06 AM–10 AM", student: null, payment: null, status: "available" },
      { id: "s2", name: "Day", timing: "10 AM–02 PM", student: null, payment: null, status: "available" },
      { id: "s3", name: "Evening", timing: "02 PM–06 PM", student: null, payment: null, status: "available" },
      { id: "s4", name: "Night", timing: "06 PM–10 PM", student: null, payment: null, status: "available" },
    ],
    [
      { id: "s1", name: "Morning", timing: "06 AM–10 AM", student: "Priya Sharma", payment: "Paid", status: "occupied" },
      { id: "s2", name: "Day", timing: "10 AM–02 PM", student: "Neha Gupta", payment: "Paid", status: "occupied" },
      { id: "s3", name: "Evening", timing: "02 PM–06 PM", student: "Karan Raj", payment: "Paid", status: "occupied" },
      { id: "s4", name: "Night", timing: "06 PM–10 PM", student: "Vikas Yadav", payment: "Paid", status: "occupied" },
    ],
    [
      { id: "s1", name: "Morning", timing: "06 AM–10 AM", student: "Ankit Mishra", payment: "Paid", status: "upcoming" },
      { id: "s2", name: "Day", timing: "10 AM–02 PM", student: null, payment: null, status: "available" },
      { id: "s3", name: "Evening", timing: "02 PM–06 PM", student: null, payment: null, status: "available" },
      { id: "s4", name: "Night", timing: "06 PM–10 PM", student: null, payment: null, status: "available" },
    ],
  ];

  return Array.from({ length: 24 }, (_, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const floor = idx < 12 ? "Ground Floor" : "First Floor";
    const isMaintenance = idx === 7;
    const template = sampleShifts[idx % sampleShifts.length].map((sh) => ({ ...sh }));

    return {
      id: `seat-${idx + 1}`,
      seatNumber: `Seat ${num}`,
      floor,
      isActive: !isMaintenance,
      shifts: template,
    };
  });
}

// Seat ka main status aur smart vacancy calculate karne ka helper
export function getSeatSummary(seat) {
  if (!seat.isActive) {
    return {
      status: "maintenance",
      label: "Maintenance",
      paymentBadge: "Inactive",
      vacantCount: 0,
    };
  }

  const hasOverdue = seat.shifts.some((s) => s.payment === "Due" || s.status === "overdue");
  const hasOccupied = seat.shifts.some((s) => s.status === "occupied");
  const hasUpcoming = seat.shifts.some((s) => s.status === "upcoming");
  const vacantCount = seat.shifts.filter((s) => s.status === "available").length;

  let status = "available";
  let label = "Available";

  if (hasOverdue) {
    status = "overdue";
    label = "Overdue";
  } else if (hasOccupied) {
    status = "occupied";
    label = "Occupied";
  } else if (hasUpcoming) {
    status = "upcoming";
    label = "Upcoming";
  }

  const paymentBadge = hasOverdue
    ? "Due"
    : hasOccupied || hasUpcoming
    ? "Paid"
    : "—";

  return { status, label, paymentBadge, vacantCount };
}