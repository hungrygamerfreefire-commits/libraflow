import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import DashboardLayout from "./layouts/DashboardLayout";
import DashboardPage from "./features/dashboard/DashboardPage";
import SeatsPage from "./features/seats/SeatsPage";
import StudentsPage from "./features/students/StudentsPage";
import ShiftsPage from "./features/shifts/ShiftsPage";
import BookingsPage from "./features/bookings/BookingsPage";
import PaymentsPage from "./features/payments/PaymentsPage";
import AttendancePage from "./features/attendance/AttendancePage";
import ReportsPage from "./features/reports/ReportsPage";
import SettingsPage from "./features/settings/SettingsPage";
import LoginPage from "./pages/LoginPage";
import LibrarySetupPage from "./pages/LibrarySetupPage";

function ProtectedRoute({ children }) {
  const { user, library, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-bg text-sm text-brand-muted">
        Loading LIBRAFLOW...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!library) return <LibrarySetupPage />;

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/seats" element={<SeatsPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/shifts" element={<ShiftsPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/attendance" element={<AttendancePage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}