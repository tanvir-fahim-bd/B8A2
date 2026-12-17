import {Router} from "express";
import {bookingController} from "./booking.controller";
import auth from "../../middleware/auth";

const router = Router();

router.post('/', auth("organizer", "attendee"), bookingController.createBooking);
// router.get('/', bookingController.getAllBookings);
// router.patch('/:id/cancel', bookingController.cancelBooking);

export default router;