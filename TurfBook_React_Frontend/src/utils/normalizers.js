export function unwrapData(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data;
  }
  return payload;
}

export function normalizeSlots(payload) {
  const data = unwrapData(payload);
  const rawSlots = Array.isArray(data)
    ? data
    : data?.slots || data?.time_slots || [];

  return rawSlots.map((slot, index) => {
    const startTime = slot.start_time ?? slot.start ?? slot.from ?? '';
    const endTime = slot.end_time ?? slot.end ?? slot.to ?? '';
    const status = String(slot.status ?? '').toLowerCase();
    const available =
      typeof slot.available === 'boolean'
        ? slot.available
        : typeof slot.is_available === 'boolean'
          ? slot.is_available
          : !['booked', 'unavailable', 'cancelled', 'expired'].includes(status);

    return {
      ...slot,
      id: slot.id ?? `${startTime}-${endTime}-${index}`,
      start_time: startTime,
      end_time: endTime,
      available,
    };
  });
}

export function normalizeBooking(payload) {
  const data = unwrapData(payload) || {};
  if (data.booking && typeof data.booking === 'object') return data.booking;
  return data;
}

export function normalizeBookings(payload) {
  const data = unwrapData(payload);
  if (Array.isArray(data)) return data;
  return data?.bookings || data?.results || [];
}

export function extractToken(payload) {
  const data = unwrapData(payload) || {};
  return data.access_token || data.token || data.jwt || '';
}

export function getBookingId(booking) {
  return booking?.booking_id ?? booking?.id ?? booking?.reference ?? '';
}
