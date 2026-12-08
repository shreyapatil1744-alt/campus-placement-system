// File: App.jsx
// Purpose: Root React application component configuring client-side routes and role-based access.
// Important functionality:
//   - Wraps the app in BrowserRouter and AuthProvider.
//   - Routes STUDENT, COMPANY, and ADMIN users to their respective protected pages.

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StudentProfile from "./pages/StudentProfile";
import Jobs from "./pages/Jobs";
import Applications from "./pages/Applications";
import Interviews from "./pages/Interviews";
import Notifications from "./pages/Notifications";
import Company from "./pages/Company";
import PostJob from "./pages/PostJob";
import ManageCompanies from "./pages/ManageCompanies";
import ManageJobs from "./pages/ManageJobs";

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}

      <Routes>
        <Route path="/" element={
          <Navigate to={user ? "/dashboard" : "/login"} replace />
        } />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notifications" element={<Notifications />} />

          <Route element={<ProtectedRoute roles={["STUDENT"]} />}>
            <Route path="/profile" element={<StudentProfile />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/interviews" element={<Interviews />} />
          </Route>

          <Route element={<ProtectedRoute roles={["COMPANY"]} />}>
            <Route path="/company" element={<Company />} />
            <Route path="/post-job" element={<PostJob />} />
          </Route>

          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="/manage-companies" element={<ManageCompanies />} />
            <Route path="/manage-jobs" element={<ManageJobs />} />
          </Route>
        </Route>

        <Route path="*" element={<h1 className="page">404 - Page Not Found</h1>} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
