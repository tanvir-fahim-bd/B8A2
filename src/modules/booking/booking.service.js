"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingService = void 0;
const db_1 = require("../../config/db");
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const booking_interface_1 = require("./booking.interface");
const createBookingIntoDB = async (payload) => {
    const { event_id, tickets_booked, attendee_id, total_price } = payload;
    const result = await db_1.pool.query(`INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price) 
    VALUES($1, $2, $3, $4) RETURNING *`, [event_id, attendee_id, tickets_booked, total_price]);
    return result;
};
const getAllBookingsFromDB = async (id) => {
    const result = await db_1.pool.query(`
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
    where b.attendee_id=$1`, [id]);
    return result;
};
const updateBookingStatusFromDB = async (id) => {
    const result = await db_1.pool.query(`UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *`, ["cancelled", id]);
    const eventInfo = await db_1.pool.query(`SELECT 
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
    where b.id=$1`, [id]);
    const current_available_seats = eventInfo.rows[0].tickets_booked + eventInfo.rows[0].event.available_seats;
    const eventID = eventInfo.rows[0].event.id;
    const eventUpdate = await db_1.pool.query(`UPDATE events SET available_seats=$1 WHERE id=$2 RETURNING *`, [current_available_seats, eventID]);
    return result.rows[0];
};
exports.bookingService = {
    createBookingIntoDB,
    getAllBookingsFromDB,
    updateBookingStatusFromDB,
};
//# sourceMappingURL=booking.service.js.map