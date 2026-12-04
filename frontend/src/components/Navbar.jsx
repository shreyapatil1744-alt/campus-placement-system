
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="logo">CampusConnect</Link>

      {user && (
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>

          {user.role === "STUDENT" && (
            <>
              <Link to="/profile">Profile</Link>
              <Link to="/jobs">Jobs</Link>
              <Link to="/applications">Applications</Link>
              <Link to="/interviews">Interviews</Link>
            </>
          )}

          {user.role === "RECRUITER" && (
            <>
              <Link to="/company">Company</Link>
              <Link to="/post-job">Post Job</Link>
            </>
          )}

          {user.role === "TPO" && (
            <>
              <Link to="/manage-companies">Companies</Link>
              <Link to="/manage-jobs">Manage Jobs</Link>
            </>
          )}

          <Link to="/notifications">Notifications</Link>
          <button onClick={() => {
            logout();
            navigate("/login");
          }}>
            Logout
          </button>
        </div>
      )}

      {!user && (
        <div className="nav-links">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      )}
    </nav>
  );
}
