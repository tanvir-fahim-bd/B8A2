import { pool } from "../../config/db";
import sendResponse from "../../utils/sendResponse";
import { IBooking } from "./booking.interface";

const createBookingIntoDB = async (payload: IBooking, attendee_id: number) => {
  // req.body.attendee_id
  // req.body.total_price

  const { event_id, tickets_booked } = payload;
  // total_price


  // const result = await pool.query(
  //   `INSERT INTO events(event_id, attendee_id, tickets_booked, total_price) 
  //   VALUES($1, $2, $3, $4) RETURNING *`,
  //   [event_id, attendee_id, tickets_booked, total_price],
  // );

  // return result;
};

// const getAllEventsFromDB = async (searchTerm: string = "") => {
//   const result = await pool.query(
//     `SELECT * FROM events where description ILIKE $1 or title ILIKE $2 ORDER BY created_at DESC`,
//     [`%${searchTerm}%`, `%${searchTerm}%`],
//   );
//   return result;
// };

// const getEventByIdFromDB = async (id: number) => {
//   const result = await pool.query(`SELECT * FROM events where id=$1`, [id]);

//   const organizerResult = await pool.query(
//     `SELECT id, name, email FROM users where id=$1`,
//     [result.rows[0].organizer_id],
//   );

//   const newResult = result.rows[0];
//   const created_at = newResult.created_at;
//   const updated_at = newResult.updated_at;
//   delete newResult.created_at;
//   delete newResult.updated_at;
//   const data = {
//     ...newResult,
//     organizer: organizerResult.rows[0],
//     created_at,
//     updated_at
//   }

//   return data;
// };

// const updateEventFromDB = async (payload: Partial<IBooking>, id: number) => {
//   const fields = [
//     "title",
//     "description",
//     "category",
//     "date",
//     "location",
//     "total_seats",
//     "available_seats",
//     "price"
//   ];

//   const updatesFiels: string[] = [];
//   const values: any[] = [];

//   fields.forEach((field, index) => {
//     if (payload[field as keyof IBooking] !== undefined) {
//       updatesFiels.push(`${field}=$${values.length + 1}`);
//       values.push(payload[field as keyof IBooking]);
//     }
//   });

//   const result = await pool.query(`UPDATE events SET ${updatesFiels.join(", ")} WHERE id=$${values.length + 1} RETURNING *`, [
//     ...values,
//     id
//   ]);

//   return result.rows[0];
// };

export const bookingService = {
  createBookingIntoDB,
  // getAllEventsFromDB,
  // getEventByIdFromDB,
  // updateEventFromDB
};
