// import userRouter from "./modules/users/user.route";
import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";
import express = require("express");
import type {Application} from "express";
import globalErrorHandler  from "./middleware/globalErrorHandler";
import cors from "cors";
import cookieParser from "cookie-parser";

var corsOptions = {
  origin: ['http://localhost:5000'],
  optionsSuccessStatus: 200
} 

const app: Application = express();
app.use(cookieParser());
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended: true}));

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/events', eventRouter); 
app.use('/api/v1/bookings', bookingRouter); 

app.use(globalErrorHandler);

export default app;