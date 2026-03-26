import { useLocation } from "react-router-dom";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/student/StudentDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CompanyDashboard from "./pages/company/CompanyDashboard";
import PublicVerify from "./pages/PublicVerify";
import ThemeToggle from "./components/ThemeToggle";

function App() {

  const location = useLocation(); // 🔴 important

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  return (
    <>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={token ? <Navigate to={`/${role}`} /> : <Login />} />
        <Route path="/register" element={token ? <Navigate to={`/${role}`} /> : <Register />} />

        <Route
          path="/student"
          element={token && role === "student" ? <StudentDashboard /> : <Navigate to="/login" />}
        />

        <Route
          path="/admin"
          element={token && role === "admin" ? <AdminDashboard /> : <Navigate to="/login" />}
        />

        <Route
          path="/company"
          element={token && role === "company" ? <CompanyDashboard /> : <Navigate to="/login" />}
        />

        <Route path="/verify/:vid" element={<PublicVerify />} />
      </Routes>
    </>
  );
}

export default App;
