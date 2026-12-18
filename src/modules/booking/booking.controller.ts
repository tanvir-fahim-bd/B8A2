import sendResponse from "../../utils/sendResponse";
import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import { pool } from "../../config/db";
import {eventService} from "../event/event.service";

const createBooking = async (req: Request, res: Response) => {
  try {
    const { event_id } = req.body;
    const eventInfo = await pool.query(`SELECT * FROM events where id= $1`, [
      event_id,
    ]);

    if (eventInfo.rows.length === 0) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
    }

    if (eventInfo.rows[0].organizer_id === req.user.id) {
      sendResponse(res, {
        statusCode: 403,
        success: false,
        message: "Organizers cannot book their own events",
      });
    }

    const currentTime = Date.now();
    const eventDate = new Date(eventInfo.rows[0].date).getTime();

    if (currentTime > eventDate) {
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Event expired",
      });
    }

    if (eventInfo.rows[0].organizer_id === req.user.id) {
      sendResponse(res, {
        statusCode: 403,
        success: false,
        message: "Organizers cannot book their own events",
      });
    }

    const available_seats = eventInfo.rows[0].available_seats;
    const seat_request_total = req.body.tickets_booked;
    if (seat_request_total > available_seats) {
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Insufficient seats",
      });
    }

    const event_price = eventInfo.rows[0].price;
    const total_price = seat_request_total * event_price;

    const attendee_id = req.user.id;
    req.body.attendee_id = attendee_id;
    req.body.total_price = total_price;

    const result = await bookingService.createBookingIntoDB(req.body);

    const remain_avilable_seats = available_seats-seat_request_total;

    eventService.updateEventFromDB({available_seats: remain_avilable_seats},event_id)

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getUserBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getAllBookingsFromDB(req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params! as { id: string };

    if(Object.keys(req.body).length === 0 || req.body === "" ){
        return res.status(400).json({ message: "At least one field required to update event" });
    }

    const event = await pool.query(`SELECT * FROM events where id=$1`, [id]);
    if (event.rows.length === 0) {
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
    }

    const event_organizer_id = event.rows[0].organizer_id;
    const organizer_id = req.user.id;

    if(event_organizer_id !== organizer_id){
      sendResponse(res, {
        statusCode: 403,
        success: false,
        message: "Not the owner",
      });
    }

    const total_tickets_sold = event.rows[0].total_seats - event.rows[0].available_seats;

    if(req.body.total_seats < total_tickets_sold){
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "The new total is lower than the tickets already sold",
      });
    }

    const result = await bookingService.updateBookingStatusFromDB("", parseInt(id));

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking
};
