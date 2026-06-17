import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/student/StudentDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CompanyDashboard from "./pages/company/CompanyDashboard";
import PublicVerify from "./pages/PublicVerify";
import ThemeToggle from "./components/ThemeToggle";

// Helper component to guard authenticated routes
function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const isTokenValid = token && token !== "undefined" && token !== "null";
  const isRoleValid = role && ["student", "admin", "company"].includes(role);
  const isAuthenticated = isTokenValid && isRoleValid;

  console.log("ProtectedRoute check:", {
    path: window.location.pathname,
    isAuthenticated,
    role,
    allowedRole
  });

  if (!isAuthenticated) {
    console.log("ProtectedRoute: Not authenticated, redirecting to /login");
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    console.log(`ProtectedRoute: Role mismatch, redirecting to /${role}`);
    return <Navigate to={`/${role}`} replace />;
  }

  console.log("ProtectedRoute: Access granted");
  return children;
}

// Helper component to redirect authenticated users away from auth pages (login/register)
function PublicRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const isTokenValid = token && token !== "undefined" && token !== "null";
  const isRoleValid = role && ["student", "admin", "company"].includes(role);
  const isAuthenticated = isTokenValid && isRoleValid;

  console.log("PublicRoute check:", {
    path: window.location.pathname,
    isAuthenticated,
    role
  });

  if (isAuthenticated) {
    console.log(`PublicRoute: Already authenticated, redirecting to /${role}`);
    return <Navigate to={`/${role}`} replace />;
  }

  return children;
}

function App() {
  return (
    <>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company"
          element={
            <ProtectedRoute allowedRole="company">
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/verify/:vid" element={<PublicVerify />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default App;
