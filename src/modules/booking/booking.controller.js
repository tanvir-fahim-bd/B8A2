"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingController = void 0;
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const booking_service_1 = require("./booking.service");
const db_1 = require("../../config/db");
const event_service_1 = require("../event/event.service");
const createBooking = async (req, res) => {
    try {
        const { event_id } = req.body;
        const eventInfo = await db_1.pool.query(`SELECT * FROM events where id= $1`, [
            event_id,
        ]);
        if (eventInfo.rows.length === 0) {
            (0, sendResponse_1.default)(res, {
                statusCode: 404,
                success: false,
                message: "Event not found",
            });
        }
        if (eventInfo.rows[0].organizer_id === req.user.id) {
            (0, sendResponse_1.default)(res, {
                statusCode: 403,
                success: false,
                message: "Organizers cannot book their own events",
            });
        }
        const currentTime = Date.now();
        const eventDate = new Date(eventInfo.rows[0].date).getTime();
        if (currentTime > eventDate) {
            (0, sendResponse_1.default)(res, {
                statusCode: 400,
                success: false,
                message: "Event expired",
            });
        }
        if (eventInfo.rows[0].organizer_id === req.user.id) {
            (0, sendResponse_1.default)(res, {
                statusCode: 403,
                success: false,
                message: "Organizers cannot book their own events",
            });
        }
        const available_seats = eventInfo.rows[0].available_seats;
        const seat_request_total = req.body.tickets_booked;
        if (seat_request_total > available_seats) {
            (0, sendResponse_1.default)(res, {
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
        const result = await booking_service_1.bookingService.createBookingIntoDB(req.body);
        const remain_avilable_seats = available_seats - seat_request_total;
        event_service_1.eventService.updateEventFromDB({ available_seats: remain_avilable_seats }, event_id);
        (0, sendResponse_1.default)(res, {
            statusCode: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0],
        });
    }
    catch (error) {
        (0, sendResponse_1.default)(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error,
        });
    }
};
const getUserBookings = async (req, res) => {
    try {
        const result = await booking_service_1.bookingService.getAllBookingsFromDB(req.user.id);
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result.rows,
        });
    }
    catch (error) {
        (0, sendResponse_1.default)(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error,
        });
    }
};
const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const bookingsInfo = await db_1.pool.query(`SELECT 
    b.id,
    json_build_object(
      'id', e.id,
      'title', e.title,
      'date', e.date,
      'location', e.location
    ) as event,
    b.attendee_id,
    b.tickets_booked,
    b.total_price,
    b.status,
    b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    where b.id=$1`, [id]);
        const bookingsResultInfo = bookingsInfo.rows[0];
        if (bookingsInfo.rows.length === 0) {
            (0, sendResponse_1.default)(res, {
                statusCode: 404,
                success: false,
                message: "Booking not found",
            });
        }
        const currentDate = Date.now();
        const bookingServiceDate = new Date(bookingsResultInfo.event.date).getTime();
        if (currentDate > bookingServiceDate) {
            (0, sendResponse_1.default)(res, {
                statusCode: 400,
                success: false,
                message: "A booking cannot be cancelled after the event has started",
            });
        }
        console.log(bookingsResultInfo.attendee_id);
        console.log(req.user.id);
        if (bookingsResultInfo.attendee_id !== req.user.id) {
            (0, sendResponse_1.default)(res, {
                statusCode: 403,
                success: false,
                message: "Booking belongs to another user",
            });
        }
        if (bookingsResultInfo.status === "cancelled") {
            (0, sendResponse_1.default)(res, {
                statusCode: 409,
                success: false,
                message: "Already cancelled",
            });
        }
        const result = await booking_service_1.bookingService.updateBookingStatusFromDB(parseInt(id));
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: result,
        });
    }
    catch (error) {
        (0, sendResponse_1.default)(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error,
        });
    }
};
exports.bookingController = {
    createBooking,
    getUserBookings,
    cancelBooking
};
//# sourceMappingURL=booking.controller.js.map