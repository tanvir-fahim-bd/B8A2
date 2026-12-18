import {Router} from "express";
import {bookingController} from "./booking.controller";
import auth from "../../middleware/auth";

const router = Router();

router.post('/', auth("organizer", "attendee"), bookingController.createBooking);
router.get('/', auth("organizer", "attendee"), bookingController.getUserBookings);
router.patch('/:id/cancel', auth("organizer", "attendee"), bookingController.cancelBooking);

export default router;