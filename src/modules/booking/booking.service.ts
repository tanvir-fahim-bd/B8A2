import { pool } from "../../config/db";
import sendResponse from "../../utils/sendResponse";
import { IBooking } from "./booking.interface";

const createBookingIntoDB = async (payload: IBooking) => {
  const { event_id, tickets_booked, attendee_id, total_price } = payload;

  const result = await pool.query(
    `INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price) 
    VALUES($1, $2, $3, $4) RETURNING *`,
    [event_id, attendee_id, tickets_booked, total_price],
  );

  return result;
};

const getAllBookingsFromDB = async (id: number) => {
  const result = await pool.query(
    `
    SELECT 
    b.id,
    json_build_object(
      'id', e.id,
      'title', e.title,
      'date', e.date,
      'location', e.location
    ) as event,
    b.tickets_booked,
    b.total_price,
    b.status,
    b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    where b.attendee_id=$1`,
    [id],
  );

  return result;
};

const updateBookingStatusFromDB = async (id: number) => {
  const result = await pool.query(
    `UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *`,
    ["cancelled", id],
  );

  const eventInfo = await pool.query(
    `SELECT 
    b.id,
    json_build_object(
      'id', e.id,
      'title', e.title,
      'date', e.date,
      'location', e.location,
      'total_seats', e.total_seats,
      'available_seats', e.available_seats
    ) as event,
    b.tickets_booked,
    b.total_price,
    b.status,
    b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    where b.id=$1`,
    [id],
  );

  const current_available_seats =  eventInfo.rows[0].tickets_booked + eventInfo.rows[0].event.available_seats;
  const eventID =  eventInfo.rows[0].event.id;
  const eventUpdate = await pool.query(
    `UPDATE events SET available_seats=$1 WHERE id=$2 RETURNING *`,
    [current_available_seats, eventID],
  );

  return result.rows[0];
};

export const bookingService = {
  createBookingIntoDB,
  getAllBookingsFromDB,
  updateBookingStatusFromDB,
};
