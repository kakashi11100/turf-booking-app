import { CalendarDays, Clock3, Hash, Search, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { ErrorBanner, LoadingState } from '../components/Feedback.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { formatDate, formatTime } from '../utils/date.js';
import { getBookingId, normalizeBooking } from '../utils/normalizers.js';

export default function BookingLookupPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [bookingId, setBookingId] = useState(searchParams.get('id') || '');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function lookup(id = bookingId) {
    const cleanId = String(id).trim();
    if (!cleanId) {
      setError('Enter a booking ID.');
      return;
    }

    setLoading(true);
    setError('');
    setBooking(null);
    setSearchParams({ id: cleanId });

    try {
      const response = await api.getBooking(cleanId);
      setBooking(normalizeBooking(response));
    } catch (requestError) {
      setError(requestError.message || 'Unable to find that booking.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) lookup(id);
    // Run once for an ID already present in the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    lookup();
  }

  return (
    <div className="narrow-page page-stack">
      <section className="page-heading">
        <span className="eyebrow"><Search size={16} /> Public booking lookup</span>
        <h1>Track your booking</h1>
        <p>Enter the ID returned when your booking was created. This uses <code>GET /api/bookings/{'{booking_id}'}</code>.</p>
      </section>

      <section className="panel lookup-panel">
        <form className="lookup-form" onSubmit={handleSubmit}>
          <label className="field grow">
            <span>Booking ID</span>
            <div className="input-with-icon">
              <Hash size={18} />
              <input value={bookingId} onChange={(event) => setBookingId(event.target.value)} placeholder="Enter booking ID" required />
            </div>
          </label>
          <button className="primary-button lookup-button" type="submit" disabled={loading}>
            <Search size={18} /> Find booking
          </button>
        </form>
        <ErrorBanner message={error} />
      </section>

      {loading && <LoadingState label="Finding your booking..." />}

      {booking && !loading && (
        <section className="panel booking-detail-card">
          <div className="booking-detail-header">
            <div>
              <span className="section-kicker">Booking details</span>
              <h2>#{getBookingId(booking) || bookingId}</h2>
            </div>
            <StatusPill status={booking.status || 'Created'} />
          </div>
          <div className="detail-grid">
            <Detail icon={UserRound} label="Name" value={booking.name} />
            <Detail icon={Hash} label="College ID" value={booking.college_id} />
            <Detail icon={CalendarDays} label="Date" value={formatDate(booking.booking_date || booking.date)} />
            <Detail icon={Clock3} label="Time" value={`${formatTime(booking.start_time)} – ${formatTime(booking.end_time)}`} />
          </div>
        </section>
      )}
    </div>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="detail-item">
      <span><Icon size={19} /></span>
      <div>
        <small>{label}</small>
        <strong>{value || '—'}</strong>
      </div>
    </div>
  );
}
