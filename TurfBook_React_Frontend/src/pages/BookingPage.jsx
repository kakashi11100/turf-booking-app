import {
  CalendarCheck2,
  CalendarDays,
  Check,
  Clock3,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, api } from '../api/client.js';
import { ErrorBanner, LoadingState, SuccessBanner } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import { formatDate, formatTime, todayValue, tomorrowValue } from '../utils/date.js';
import { getBookingId, normalizeBooking, normalizeSlots } from '../utils/normalizers.js';

const emptyForm = {
  name: '',
  college_id: '',
  phone: '',
};

export default function BookingPage() {
  const [selectedDate, setSelectedDate] = useState(todayValue());
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);

  const availableCount = useMemo(
    () => slots.filter((slot) => slot.available).length,
    [slots],
  );

  async function loadSlots(date = selectedDate) {
    setLoadingSlots(true);
    setError('');
    setSelectedSlot(null);

    try {
      const response = await api.getSlots(date);
      setSlots(normalizeSlots(response));
    } catch (requestError) {
      setSlots([]);
      setError(requestError.message || 'Unable to load slots.');
    } finally {
      setLoadingSlots(false);
    }
  }

  useEffect(() => {
    loadSlots(selectedDate);
    // selectedDate is the only trigger; loadSlots is intentionally local.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selectedSlot) {
      setError('Select an available time slot before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.createBooking({
        name: form.name.trim(),
        college_id: form.college_id.trim(),
        phone: form.phone.trim(),
        booking_date: selectedDate,
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time,
      });
      const booking = normalizeBooking(response);
      setCreatedBooking(booking);
      setSuccess('Your booking request was created successfully.');
      setForm(emptyForm);
      setSelectedSlot(null);
      await loadSlots(selectedDate);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) {
        setError('That slot was just booked by someone else. Please choose another slot.');
        await loadSlots(selectedDate);
      } else {
        setError(requestError.message || 'Unable to create the booking.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const createdBookingId = getBookingId(createdBooking);

  return (
    <div className="page-stack">
      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={16} /> Fast, simple and transparent</span>
          <h1>Reserve the college turf in a few clicks.</h1>
          <p>
            Select a date, check live slot availability and submit your booking details.
            Bookings are accepted only for today and tomorrow by the backend.
          </p>
          <div className="hero-actions">
            <button className="primary-button" type="button" onClick={() => document.getElementById('slots')?.scrollIntoView({ behavior: 'smooth' })}>
              <CalendarCheck2 size={18} /> View available slots
            </button>
            <Link className="secondary-button" to="/track">
              Track an existing booking
            </Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="pitch-lines">
            <span className="center-circle" />
            <span className="ball">⚽</span>
          </div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Booking overview">
        <StatCard icon={CalendarDays} label="Selected date" value={formatDate(selectedDate)} hint="Today or tomorrow" />
        <StatCard icon={Clock3} label="Available slots" value={availableCount} hint={`${slots.length} total slots`} />
        <StatCard icon={ShieldCheck} label="Booking access" value="Public" hint="No login required" />
      </section>

      <section className="content-grid" id="slots">
        <article className="panel slots-panel">
          <div className="panel-header">
            <div>
              <span className="section-kicker">Step 1</span>
              <h2>Choose a slot</h2>
              <p>Availability is loaded from <code>GET /api/slots</code>.</p>
            </div>
            <button className="icon-button compact" type="button" onClick={() => loadSlots()} disabled={loadingSlots}>
              <RefreshCw size={17} className={loadingSlots ? 'spin' : ''} /> Refresh
            </button>
          </div>

          <label className="field date-field">
            <span>Booking date</span>
            <input
              type="date"
              min={todayValue()}
              max={tomorrowValue()}
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              required
            />
          </label>

          <ErrorBanner message={error} />
          <SuccessBanner message={success} />

          {loadingSlots ? (
            <LoadingState label="Checking available slots..." />
          ) : slots.length === 0 ? (
            <div className="empty-state">
              <Clock3 size={30} />
              <h3>No slots returned</h3>
              <p>The backend did not return any time slots for this date.</p>
            </div>
          ) : (
            <div className="slot-grid">
              {slots.map((slot) => {
                const selected = selectedSlot?.id === slot.id;
                return (
                  <button
                    className={`slot-card ${slot.available ? 'available' : 'unavailable'} ${selected ? 'selected' : ''}`}
                    type="button"
                    key={slot.id}
                    disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    <span className="slot-icon"><Clock3 size={20} /></span>
                    <span className="slot-time">
                      {formatTime(slot.start_time)} <small>to</small> {formatTime(slot.end_time)}
                    </span>
                    <span className="slot-status">
                      {selected ? <><Check size={15} /> Selected</> : slot.available ? 'Available' : 'Booked'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </article>

        <article className="panel form-panel">
          <div className="panel-header">
            <div>
              <span className="section-kicker">Step 2</span>
              <h2>Enter booking details</h2>
              <p>The form sends the exact fields required by <code>POST /api/bookings</code>.</p>
            </div>
            <span className="avatar-badge"><UserRound size={22} /></span>
          </div>

          {selectedSlot && (
            <div className="selected-summary">
              <CalendarCheck2 size={20} />
              <div>
                <strong>{formatDate(selectedDate)}</strong>
                <span>{formatTime(selectedSlot.start_time)} – {formatTime(selectedSlot.end_time)}</span>
              </div>
            </div>
          )}

          <form className="booking-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Full name</span>
              <input name="name" value={form.name} onChange={updateField} placeholder="Enter your full name" autoComplete="name" required />
            </label>
            <label className="field">
              <span>College ID</span>
              <input name="college_id" value={form.college_id} onChange={updateField} placeholder="Example: NCE23CS101" required />
            </label>
            <label className="field">
              <span>Phone number</span>
              <input name="phone" value={form.phone} onChange={updateField} placeholder="10-digit mobile number" inputMode="tel" pattern="[-0-9+ ]{7,15}" autoComplete="tel" required />
            </label>
            <button className="primary-button full-width" type="submit" disabled={submitting || !selectedSlot}>
              {submitting ? <><RefreshCw className="spin" size={18} /> Creating booking...</> : <><CalendarCheck2 size={18} /> Confirm booking</>}
            </button>
          </form>

          {createdBooking && (
            <div className="confirmation-card">
              <Check size={22} />
              <div>
                <strong>Booking created</strong>
                {createdBookingId ? (
                  <p>Booking ID: <b>{createdBookingId}</b>. <Link to={`/track?id=${encodeURIComponent(createdBookingId)}`}>Track status</Link></p>
                ) : (
                  <p>The backend confirmed the booking. Use the returned reference to track it.</p>
                )}
              </div>
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
