import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <span className="navbar-brand fw-bold">
          Sports Ground Ticketing System
        </span>
        {user && (
          <div className="d-flex align-items-center gap-3">
            <div className="text-light small text-end">
              <div className="fw-semibold">{user.fullName}</div>
              <span
                className={`badge ${
                  user.role === 'ADMIN' ? 'bg-warning text-dark' : 'bg-info text-dark'
                }`}
              >
                {user.role}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
