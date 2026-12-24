"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// import userRouter from "./modules/users/user.route";
const auth_route_1 = __importDefault(require("./modules/auth/auth.route"));
const event_route_1 = __importDefault(require("./modules/event/event.route"));
const booking_route_1 = __importDefault(require("./modules/booking/booking.route"));
const express = require("express");
const globalErrorHandler_1 = __importDefault(require("./middleware/globalErrorHandler"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
var corsOptions = {
    origin: ['http://localhost:5000'],
    optionsSuccessStatus: 200
};
const app = express();
app.use((0, cookie_parser_1.default)());
app.use((0, cors_1.default)(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use('/api/v1/auth', auth_route_1.default);
app.use('/api/v1/events', event_route_1.default);
app.use('/api/v1/bookings', booking_route_1.default);
app.use(globalErrorHandler_1.default);
exports.default = app;
//# sourceMappingURL=app.js.map