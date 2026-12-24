"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const booking_controller_1 = require("./booking.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = (0, express_1.Router)();
router.post('/', (0, auth_1.default)("organizer", "attendee"), booking_controller_1.bookingController.createBooking);
router.get('/', (0, auth_1.default)("organizer", "attendee"), booking_controller_1.bookingController.getUserBookings);
router.patch('/:id/cancel', (0, auth_1.default)("organizer", "attendee"), booking_controller_1.bookingController.cancelBooking);
exports.default = router;
//# sourceMappingURL=booking.route.js.map