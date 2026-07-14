import { CalendarDays, LogOut, Search, ShieldCheck, Trophy } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppShell() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/" aria-label="TurfBook home">
          <span className="brand-mark"><Trophy size={23} /></span>
          <span>
            <strong>TurfBook</strong>
            <small>College Turf Booking</small>
          </span>
        </NavLink>

        <nav className="main-nav" aria-label="Primary navigation">
          <NavLink to="/" end>
            <CalendarDays size={18} /> Book Turf
          </NavLink>
          <NavLink to="/track">
            <Search size={18} /> Track Booking
          </NavLink>
          <NavLink to={isAuthenticated ? '/admin' : '/admin/login'}>
            <ShieldCheck size={18} /> Admin
          </NavLink>
        </nav>

        {isAuthenticated && (
          <button className="icon-button" type="button" onClick={handleLogout} title="Log out">
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        )}
      </header>

      <main className="page-container">
        <Outlet />
      </main>

      <footer className="footer">
        Prototype React frontend connected to the provided turf booking REST API.
      </footer>
    </div>
  );
}
