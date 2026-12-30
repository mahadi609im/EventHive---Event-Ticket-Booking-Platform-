import { pool } from '../../config/db';
import type { ICreateBookingPayload } from './booking.interface';

const createBookingIntoDB = async (
  payload: ICreateBookingPayload,
  userId: number,
) => {
  const { event_id, tickets_booked } = payload;

  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    return { status: 'INVALID_SEATS' as const };
  }
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const eventRes = await client.query(
      `
      SELECT * FROM events WHERE id=$1 FOR UPDATE
    `,
      [event_id],
    );

    if (!eventRes.rowCount) {
      await client.query('ROLLBACK');
      return { status: 'NOT_FOUND' as const };
    }
    const event = eventRes.rows[0];

    if (event.organizer_id === userId) {
      await client.query('ROLLBACK');
      return { status: 'FORBIDDEN' as const };
    }

    if (event.status === 'cancelled') {
      await client.query('ROLLBACK');
      return { status: 'EVENT_CANCELLED' as const };
    }

    if (new Date(event.date) < new Date()) {
      await client.query('ROLLBACK');
      return { status: 'EVENT_PASSED' as const };
    }

    if (event.available_seats < tickets_booked) {
      await client.query('ROLLBACK');
      return { status: 'INSUFFICIENT_SEATS' as const };
    }

    const total_price = Number(
      (Number(event.price) * tickets_booked).toFixed(2),
    );

    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats - $1, updated_at = NOW()
      WHERE id=$2
    `,
      [tickets_booked, event_id],
    );

    const result = await client.query(
      `
      INSERT INTO bookings (
      event_id, attendee_id, tickets_booked, total_price, status
      )

      VALUES ($1, $2, $3, $4, 'confirmed') RETURNING *
    `,
      [event_id, userId, tickets_booked, total_price],
    );

    await client.query('COMMIT');

    return { status: 'OK' as const, data: result.rows[0] };
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (error) {}
    throw error;
  } finally {
    client.release();
  }
};

const getBookingIntoDB = async (userId: number) => {
  const result = await pool.query(
    `
      SELECT bookings.id,
      bookings.tickets_booked,
      bookings.total_price,
      bookings.status,
      bookings.created_at,
      events.id AS event_id,
      events.title AS event_title,
      events.date AS event_date,
      events.location AS event_location
      FROM bookings
      JOIN events ON bookings.event_id = events.id
      WHERE bookings.attendee_id = $1
      ORDER BY bookings.created_at DESC

    `,
    [userId],
  );

  const formattedRows = result.rows.map(row => ({
    id: row.id,
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
  }));

  return formattedRows;
};

const cancelBookingIntoDB = async (id: string, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const bookingRes = await client.query(
      `
      SELECT * FROM bookings WHERE id=$1 FOR UPDATE
    `,
      [id],
    );

    if (!bookingRes.rowCount) {
      await client.query('ROLLBACK');
      return { status: 'NOT_FOUND' as const };
    }
    const bookings = bookingRes.rows[0];

    if (bookings.attendee_id !== userId) {
      await client.query('ROLLBACK');
      return { status: 'FORBIDDEN' as const };
    }

    if (bookings.status === 'cancelled') {
      await client.query('ROLLBACK');
      return { status: 'ALREADY_CANCELLED' as const };
    }

    const eventRes = await client.query(
      `
      SELECT * FROM events WHERE id=$1 FOR UPDATE
    `,
      [bookings.event_id],
    );

    if (!eventRes.rowCount) {
      await client.query('ROLLBACK');
      return { status: 'NOT_FOUND' as const };
    }

    const event = eventRes.rows[0];

    if (new Date(event.date) < new Date()) {
      await client.query('ROLLBACK');
      return { status: 'EVENT_PASSED' as const };
    }

    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1, updated_at = NOW()
      WHERE id=$2
    `,
      [bookings.tickets_booked, bookings.event_id],
    );

    const result = await client.query(
      `
      UPDATE bookings
      SET status = 'cancelled', updated_at = NOW()
      WHERE id=$1 RETURNING *
    `,
      [id],
    );

    await client.query('COMMIT');

    return { status: 'OK' as const, data: result.rows[0] };
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (error) {}
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
  getBookingIntoDB,
  cancelBookingIntoDB,
};
