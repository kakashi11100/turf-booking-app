import {
  Ban,
  CalendarCheck2,
  CalendarDays,
  ListChecks,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, api } from '../api/client.js';
import { ErrorBanner, LoadingState, SuccessBanner } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, formatTime } from '../utils/date.js';
import { getBookingId, normalizeBookings } from '../utils/normalizers.js';

export default function AdminDashboardPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/admin/login', { replace: true });
  }, [logout, navigate]);

  const loadBookings = useCallback(async (date = '') => {
    setLoading(true);
    setError('');

    try {
      const response = await api.getAdminBookings(token, date);
      setBookings(normalizeBookings(response));
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        handleUnauthorized();
        return;
      }
      setBookings([]);
      setError(requestError.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized, token]);

  useEffect(() => {
    loadBookings('');
  }, [loadBookings]);

  const statistics = useMemo(() => {
    const cancelled = bookings.filter((booking) => String(booking.status).toLowerCase() === 'cancelled').length;
    return {
      total: bookings.length,
      active: bookings.length - cancelled,
      cancelled,
    };
  }, [bookings]);

  async function cancelBooking(booking) {
    const id = getBookingId(booking);
    if (!id) {
      setError('This booking does not contain an ID.');
      return;
    }

    const confirmed = window.confirm(`Cancel booking #${id}? This will set its status to cancelled.`);
    if (!confirmed) return;

    setCancellingId(String(id));
    setError('');
    setSuccess('');

    try {
      await api.cancelAdminBooking(token, id);
      setSuccess(`Booking #${id} was cancelled.`);
      await loadBookings(dateFilter);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(requestError.message || 'Unable to cancel the booking.');
    } finally {
      setCancellingId('');
    }
  }

  function handleFilter(event) {
    event.preventDefault();
    loadBookings(dateFilter);
  }

  return (
    <div className="page-stack">
      <section className="dashboard-heading">
        <div>
          <span className="eyebrow"><ShieldCheck size={16} /> JWT-protected dashboard</span>
          <h1>Admin booking management</h1>
          <p>View every booking, filter by date and cancel bookings through the provided admin API.</p>
        </div>
        <button className="primary-button" type="button" onClick={() => loadBookings(dateFilter)} disabled={loading}>
          <RefreshCw size={18} className={loading ? 'spin' : ''} /> Refresh data
        </button>
      </section>

      <section className="stats-grid">
        <StatCard icon={ListChecks} label="Total bookings" value={statistics.total} hint="Current result set" />
        <StatCard icon={CalendarCheck2} label="Active bookings" value={statistics.active} hint="Not cancelled" />
        <StatCard icon={Ban} label="Cancelled" value={statistics.cancelled} hint="Soft-deleted records" />
      </section>

      <section className="panel admin-panel">
        <div className="panel-header admin-toolbar">
          <div>
            <span className="section-kicker">Booking records</span>
            <h2>All bookings</h2>
          </div>
          <form className="filter-form" onSubmit={handleFilter}>
            <label className="field compact-field">
              <span>Filter by date</span>
              <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
            </label>
            <button className="secondary-button" type="submit"><Search size={17} /> Apply</button>
            {dateFilter && (
              <button className="text-button" type="button" onClick={() => { setDateFilter(''); loadBookings(''); }}>
                Clear
              </button>
            )}
          </form>
        </div>

        <ErrorBanner message={error} />
        <SuccessBanner message={success} />

        {loading ? (
          <LoadingState label="Loading admin bookings..." />
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={30} />
            <h3>No bookings found</h3>
            <p>There are no records for the selected filter.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>College ID</th>
                  <th>Date & time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking, index) => {
                  const id = getBookingId(booking);
                  const cancelled = String(booking.status).toLowerCase() === 'cancelled';
                  return (
                    <tr key={id || index}>
                      <td><strong>#{id || '—'}</strong></td>
                      <td>
                        <strong>{booking.name || '—'}</strong>
                        <small>{booking.phone || ''}</small>
                      </td>
                      <td>{booking.college_id || '—'}</td>
                      <td>
                        <strong>{formatDate(booking.booking_date || booking.date)}</strong>
                        <small>{formatTime(booking.start_time)} – {formatTime(booking.end_time)}</small>
                      </td>
                      <td><StatusPill status={booking.status || 'Active'} /></td>
                      <td>
                        <button
                          className="danger-button"
                          type="button"
                          disabled={cancelled || cancellingId === String(id)}
                          onClick={() => cancelBooking(booking)}
                        >
                          <Trash2 size={16} />
                          {cancellingId === String(id) ? 'Cancelling...' : cancelled ? 'Cancelled' : 'Cancel'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
