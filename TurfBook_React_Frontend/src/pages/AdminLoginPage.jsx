import { KeyRound, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBanner } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  function updateField(event) {
    const { name, value } = event.target;
    setCredentials((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(credentials.username.trim(), credentials.password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Admin login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-feature">
        <span className="eyebrow light"><ShieldCheck size={16} /> Secure management area</span>
        <h1>Manage turf bookings from one clear dashboard.</h1>
        <p>JWT authentication protects the admin booking list and cancellation action.</p>
        <div className="auth-points">
          <span><ShieldCheck size={18} /> Protected admin routes</span>
          <span><KeyRound size={18} /> Bearer token authentication</span>
          <span><LockKeyhole size={18} /> Token stored in the browser</span>
        </div>
      </section>

      <section className="panel auth-card">
        <span className="auth-icon"><UserRound size={28} /></span>
        <h2>Admin login</h2>
        <p>Sign in using the username and password configured in your backend.</p>
        <ErrorBanner message={error} />
        <form className="booking-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Username</span>
            <input name="username" value={credentials.username} onChange={updateField} autoComplete="username" placeholder="Admin username" required />
          </label>
          <label className="field">
            <span>Password</span>
            <input name="password" type="password" value={credentials.password} onChange={updateField} autoComplete="current-password" placeholder="Admin password" required />
          </label>
          <button className="primary-button full-width" type="submit" disabled={loading}>
            <LockKeyhole size={18} /> {loading ? 'Signing in...' : 'Login securely'}
          </button>
        </form>
      </section>
    </div>
  );
}
