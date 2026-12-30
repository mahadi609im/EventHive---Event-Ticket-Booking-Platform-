import { pool } from '../../config/db';
import type {
  ICreateEventPayload,
  IUpdatedPayload,
} from '../../types/event.type';

const createEventIntoDB = async (payLoad: ICreateEventPayload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payLoad;

  const available_seats = total_seats;

  const result = await pool.query(
    `
    INSERT INTO events (
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *

  `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );

  return result;
};

const getEventIntoDB = async (search?: string) => {
  if (search && search.trim()) {
    const result = await pool.query(
      `
      SELECT * FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC
    `,
      [`%${search?.trim()}%`],
    );

    return result;
  }

  const result = await pool.query(
    `
      SELECT * FROM events
      ORDER BY created_at DESC
    `,
    [],
  );

  return result;
};

const getSingleEventIntoDB = async (id: string) => {
  const result = await pool.query(
    `
      SELECT * FROM events WHERE id=$1
    `,
    [id],
  );

  if (!result.rowCount) {
    return { status: 'NOT_FOUND' as const };
  }

  const event = result.rows[0];

  const organizerRes = await pool.query(
    `
    SELECT id, name, email FROM users WHERE id = $1
  `,
    [event.organizer_id],
  );

  return {
    status: 'OK' as const,
    data: {
      ...event,
      organizer: organizerRes.rows[0] || null,
    },
  };
};

const updateEventsIntoDB = async (
  payLoad: IUpdatedPayload,
  id: string,
  userId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payLoad;

  const existing = await pool.query(
    `
      SELECT * FROM events WHERE id=$1
    `,
    [id],
  );

  if (!existing.rowCount) {
    return { status: 'NOT_FOUND' as const };
  }

  if (existing.rows[0].organizer_id !== userId) {
    return { status: 'FORBIDDEN' as const };
  }

  let nextAvailableSeats: number | null = null;

  if (total_seats !== undefined) {
    const bookedRes = await pool.query(
      `
      SELECT COALESCE(SUM(tickets_booked), 0)::int AS booked_seats FROM bookings WHERE event_id = $1 AND status = 'confirmed'
    `,
      [id],
    );

    const bookedSeats = bookedRes.rows[0].booked_seats;

    if (total_seats < bookedSeats) {
      return { status: 'INVALID_SEATS' as const };
    }

    nextAvailableSeats = total_seats - bookedSeats;
  }

  const result = await pool.query(
    `
      UPDATE events SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      price = COALESCE($7, price),
      available_seats = COALESCE($8, available_seats),
      updated_at = NOW()

      WHERE id=$8 RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      nextAvailableSeats,
      id,
    ],
  );

  return { status: 'OK' as const, data: result.rows[0] };
};

const deleteEventsIntoDB = async (id: string, userId: number) => {
  const existing = await pool.query(
    `
      SELECT * FROM events WHERE id=$1
    `,
    [id],
  );

  if (!existing.rowCount) {
    return { status: 'NOT_FOUND' as const };
  }

  if (existing.rows[0].organizer_id !== userId) {
    return { status: 'FORBIDDEN' as const };
  }

  const bookingRes = await pool.query(
    `
    SELECT id FROM bookings
    WHERE event_id = $1 AND status = 'confirmed' LIMIT 1
  `,
    [id],
  );

  if (bookingRes.rowCount) {
    return { status: 'HAS_CONFIRMED_BOOKINGS' as const };
  }

  await pool.query(
    `
    DELETE FROM events WHERE id=$1
  `,
    [id],
  );

  return { status: 'OK' as const };
};

export const eventService = {
  createEventIntoDB,
  getEventIntoDB,
  getSingleEventIntoDB,
  updateEventsIntoDB,
  deleteEventsIntoDB,
};
