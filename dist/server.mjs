
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    
var __getOwnPropNames = Object.getOwnPropertyNames;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
var configurations, env_default;
var init_env = __esm({
  "src/config/env.ts"() {
    "use strict";
    dotenv.config({
      path: path.join(process.cwd(), ".env")
    });
    configurations = {
      port: process.env.PORT,
      connection_string: process.env.DATABASE_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
      JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN
    };
    env_default = configurations;
  }
});

// src/config/db.ts
var pg, pool, initDB;
var init_db = __esm({
  "src/config/db.ts"() {
    "use strict";
    init_env();
    pg = __require("pg");
    pool = new pg.Pool({
      connectionString: env_default.connection_string
    });
    initDB = async () => {
      try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(255) default 'attendee' CHECK (role IN ('attendee', 'organizer')),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `);
        await pool.query(`
            CREATE TABLE IF NOT EXISTS events(
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description VARCHAR(255) NOT NULL,
                category VARCHAR(255) NOT NULL,
                date TIMESTAMP NOT NULL,
                location VARCHAR(255) NOT NULL,
                total_seats INTEGER NOT NULL CHECK (total_seats >= 0),
                available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
                price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
                organizer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `);
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings(
                id SERIAL PRIMARY KEY,
                event_id INT REFERENCES events(id) ON DELETE RESTRICT,
                attendee_id INT REFERENCES users(id) ON DELETE CASCADE,
                tickets_booked INTEGER NOT NULL CHECK (tickets_booked >= 0),
                total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
                status VARCHAR(255) NOT NULL default 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `);
        console.log("db connected");
      } catch (error) {
        console.log(error);
      }
    };
  }
});

// src/modules/auth/auth.service.ts
import jwt from "jsonwebtoken";
var hash, bcrypt, createUserIntoDB, loginIntoDB, generateTokenNew, authService;
var init_auth_service = __esm({
  "src/modules/auth/auth.service.ts"() {
    "use strict";
    init_db();
    init_env();
    hash = __require("crypto");
    bcrypt = __require("bcrypt");
    createUserIntoDB = async (payload) => {
      const { name, email, password, role } = payload;
      const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [
        email
      ]);
      if (user.rows.length > 0) {
        throw new Error(
          "Email already registered"
        );
      }
      if (role !== "attendee" && role !== "organizer") {
        throw new Error(
          "Invalid role. Role must be either 'attendee' or 'organizer'"
        );
      }
      const hash2 = await bcrypt.hash(password, 10);
      const result = await pool.query(
        `INSERT INTO users(name, email, password, role) 
    VALUES($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *`,
        [name, email, hash2, role]
      );
      delete result.rows[0].password;
      return result;
    };
    loginIntoDB = async (payload) => {
      const { email, password } = payload;
      const user = await pool.query(
        `SELECT id, name, email, role, password FROM users WHERE email = $1`,
        [email]
      );
      if (!user.rows[0]) {
        throw new Error("User not found");
      }
      const isMatch = await bcrypt.compare(password, user.rows[0].password);
      if (!isMatch) {
        throw new Error("Invalid credentials");
      }
      delete user.rows[0].password;
      const jwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
      };
      const token = jwt.sign(jwtPayload, env_default.JWT_SECRET, { expiresIn: env_default.JWT_EXPIRES_IN });
      return { token, ...user.rows[0] };
    };
    generateTokenNew = async (refreshToken) => {
      if (!refreshToken) {
        throw new Error("Refresh token is required");
      }
      const decoded = jwt.verify(refreshToken, env_default.JWT_REFRESH_SECRET);
      const user = await pool.query(
        `SELECT * FROM users WHERE email = $1`,
        [decoded.email]
      );
      if (!user.rows[0]) {
        throw new Error("User not found");
      }
      if (!user.rows[0].is_active) {
        throw new Error("User is not active");
      }
      delete user.rows[0].password;
      const jwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
      };
      const accessToken = jwt.sign(jwtPayload, env_default.JWT_SECRET, { expiresIn: "24h" });
      return accessToken;
    };
    authService = { createUserIntoDB, loginIntoDB, generateTokenNew };
  }
});

// src/utils/sendResponse.ts
var sendResponse, sendResponse_default;
var init_sendResponse = __esm({
  "src/utils/sendResponse.ts"() {
    "use strict";
    sendResponse = (res, data) => {
      res.status(data.statusCode).json({
        success: data.success,
        message: data.message,
        data: data.data,
        error: data.error
      });
    };
    sendResponse_default = sendResponse;
  }
});

// src/modules/auth/auth.controller.ts
var createUser, login, generateToken, loginController;
var init_auth_controller = __esm({
  "src/modules/auth/auth.controller.ts"() {
    "use strict";
    init_auth_service();
    init_db();
    init_sendResponse();
    createUser = async (req, res) => {
      try {
        const result = await authService.createUserIntoDB(req.body);
        sendResponse_default(res, {
          statusCode: 201,
          success: true,
          message: "User registered successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    login = async (req, res) => {
      try {
        const result = await authService.loginIntoDB(req.body);
        sendResponse_default(res, {
          statusCode: 200,
          success: true,
          message: "Login successful",
          data: result
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error.message
        });
      }
    };
    generateToken = async (req, res) => {
      const refreshToken = req.cookies.refreshToken;
      const accessToken = await authService.generateTokenNew(refreshToken);
      sendResponse_default(res, {
        statusCode: 200,
        success: true,
        message: "Token generated successfully",
        data: { accessToken }
      });
    };
    loginController = { createUser, login, generateToken };
  }
});

// src/modules/auth/auth.route.ts
import { Router } from "express";
var router, auth_route_default;
var init_auth_route = __esm({
  "src/modules/auth/auth.route.ts"() {
    "use strict";
    init_auth_controller();
    router = Router();
    router.post("/signup", loginController.createUser);
    router.post("/login", loginController.login);
    router.post("/refresh-token", loginController.generateToken);
    auth_route_default = router;
  }
});

// src/modules/event/event.service.ts
var createEventIntoDB, getAllEventsFromDB, getEventByIdFromDB, updateEventFromDB, eventService;
var init_event_service = __esm({
  "src/modules/event/event.service.ts"() {
    "use strict";
    init_db();
    init_sendResponse();
    createEventIntoDB = async (payload, organizer_id) => {
      const { title, description, category, date, location, total_seats, price } = payload;
      const available_seats = total_seats;
      const result = await pool.query(
        `INSERT INTO events(title, description, category, date, location, total_seats, available_seats, price, organizer_id) 
    VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [
          title,
          description,
          category,
          date,
          location,
          total_seats,
          available_seats,
          price,
          organizer_id
        ]
      );
      return result;
    };
    getAllEventsFromDB = async (searchTerm = "") => {
      const result = await pool.query(
        `SELECT * FROM events where description ILIKE $1 or title ILIKE $2 ORDER BY created_at DESC`,
        [`%${searchTerm}%`, `%${searchTerm}%`]
      );
      return result;
    };
    getEventByIdFromDB = async (id) => {
      const result = await pool.query(`SELECT * FROM events where id=$1`, [id]);
      const organizerResult = await pool.query(
        `SELECT id, name, email FROM users where id=$1`,
        [result.rows[0].organizer_id]
      );
      const newResult = result.rows[0];
      const created_at = newResult.created_at;
      const updated_at = newResult.updated_at;
      delete newResult.created_at;
      delete newResult.updated_at;
      const data = {
        ...newResult,
        organizer: organizerResult.rows[0],
        created_at,
        updated_at
      };
      return data;
    };
    updateEventFromDB = async (payload, id) => {
      const fields = [
        "title",
        "description",
        "category",
        "date",
        "location",
        "total_seats",
        "available_seats",
        "price"
      ];
      const updatesFiels = [];
      const values = [];
      fields.forEach((field, index) => {
        if (payload[field] !== void 0) {
          updatesFiels.push(`${field}=$${values.length + 1}`);
          values.push(payload[field]);
        }
      });
      const result = await pool.query(`UPDATE events SET ${updatesFiels.join(", ")} WHERE id=$${values.length + 1} RETURNING *`, [
        ...values,
        id
      ]);
      return result.rows[0];
    };
    eventService = {
      createEventIntoDB,
      getAllEventsFromDB,
      getEventByIdFromDB,
      updateEventFromDB
    };
  }
});

// src/modules/event/event.controller.ts
var createEvent, getAllEvents, getSingleEvent, updateEvent, eventController;
var init_event_controller = __esm({
  "src/modules/event/event.controller.ts"() {
    "use strict";
    init_sendResponse();
    init_event_service();
    init_db();
    createEvent = async (req, res) => {
      try {
        const result = await eventService.createEventIntoDB(req.body, req.user.id);
        sendResponse_default(res, {
          statusCode: 201,
          success: true,
          message: "Event created successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    getAllEvents = async (req, res) => {
      try {
        const result = await eventService.getAllEventsFromDB(
          (req.query.search || "").toLowerCase()
        );
        sendResponse_default(res, {
          statusCode: 200,
          success: true,
          message: "Events retrieved successfully",
          data: result.rows
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    getSingleEvent = async (req, res) => {
      try {
        const { id } = req.params;
        if (!Number.isInteger(parseInt(id)) || parseInt(id) <= 0) {
          sendResponse_default(res, {
            statusCode: 400,
            success: false,
            message: "Invalid ID"
          });
        }
        const eventResult = await pool.query(`SELECT * FROM events where id=$1`, [
          id
        ]);
        if (eventResult.rows.length === 0) {
          sendResponse_default(res, {
            statusCode: 404,
            success: false,
            message: "Event not found"
          });
        }
        const result = await eventService.getEventByIdFromDB(parseInt(id));
        sendResponse_default(res, {
          statusCode: 200,
          success: true,
          message: "Event retrieved successfully",
          data: result
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    updateEvent = async (req, res) => {
      try {
        const { id } = req.params;
        if (Object.keys(req.body).length === 0 || req.body === "") {
          return res.status(400).json({ message: "At least one field required to update event" });
        }
        const event = await pool.query(`SELECT * FROM events where id=$1`, [id]);
        if (event.rows.length === 0) {
          sendResponse_default(res, {
            statusCode: 404,
            success: false,
            message: "Event not found"
          });
        }
        const event_organizer_id = event.rows[0].organizer_id;
        const organizer_id = req.user.id;
        if (event_organizer_id !== organizer_id) {
          sendResponse_default(res, {
            statusCode: 403,
            success: false,
            message: "Not the owner"
          });
        }
        const total_tickets_sold = event.rows[0].total_seats - event.rows[0].available_seats;
        if (req.body.total_seats < total_tickets_sold) {
          sendResponse_default(res, {
            statusCode: 400,
            success: false,
            message: "The new total is lower than the tickets already sold"
          });
        }
        const result = await eventService.updateEventFromDB(req.body, parseInt(id));
        sendResponse_default(res, {
          statusCode: 200,
          success: true,
          message: "Event updated successfully",
          data: result
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    eventController = {
      createEvent,
      getAllEvents,
      getSingleEvent,
      updateEvent
    };
  }
});

// src/type/index.ts
var init_type = __esm({
  "src/type/index.ts"() {
    "use strict";
  }
});

// src/middleware/auth.ts
import jwt2 from "jsonwebtoken";
var auth, auth_default;
var init_auth = __esm({
  "src/middleware/auth.ts"() {
    "use strict";
    init_env();
    init_db();
    init_type();
    auth = (...roles) => {
      return async (req, res, next) => {
        try {
          let token = req.headers.authorization;
          if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
          }
          if (token.startsWith("Bearer")) {
            token = token.split(" ")[1];
          }
          const decoded = jwt2.verify(token, env_default.JWT_SECRET);
          const user = await pool.query(
            `SELECT * FROM users WHERE id = $1`,
            [decoded.id]
          );
          if (roles.length && !roles.includes(user.rows[0].role)) {
            return res.status(403).json({ message: "Forbidden" });
          }
          req.user = decoded;
          next();
        } catch (error) {
          res.status(401).json({
            success: false,
            message: "Unauthorized",
            error
          });
        }
      };
    };
    auth_default = auth;
  }
});

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";
var router2, event_route_default;
var init_event_route = __esm({
  "src/modules/event/event.route.ts"() {
    "use strict";
    init_event_controller();
    init_auth();
    router2 = Router2();
    router2.post("/", auth_default("organizer"), eventController.createEvent);
    router2.get("/", eventController.getAllEvents);
    router2.get("/:id", eventController.getSingleEvent);
    router2.patch("/:id", auth_default("organizer"), eventController.updateEvent);
    event_route_default = router2;
  }
});

// src/modules/booking/booking.service.ts
var createBookingIntoDB, getAllBookingsFromDB, updateBookingStatusFromDB, bookingService;
var init_booking_service = __esm({
  "src/modules/booking/booking.service.ts"() {
    "use strict";
    init_db();
    init_sendResponse();
    createBookingIntoDB = async (payload) => {
      const { event_id, tickets_booked, attendee_id, total_price } = payload;
      const result = await pool.query(
        `INSERT INTO bookings(event_id, attendee_id, tickets_booked, total_price) 
    VALUES($1, $2, $3, $4) RETURNING *`,
        [event_id, attendee_id, tickets_booked, total_price]
      );
      return result;
    };
    getAllBookingsFromDB = async (id) => {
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
        [id]
      );
      return result;
    };
    updateBookingStatusFromDB = async (id) => {
      const result = await pool.query(
        `UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *`,
        ["cancelled", id]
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
        [id]
      );
      const current_available_seats = eventInfo.rows[0].tickets_booked + eventInfo.rows[0].event.available_seats;
      const eventID = eventInfo.rows[0].event.id;
      const eventUpdate = await pool.query(
        `UPDATE events SET available_seats=$1 WHERE id=$2 RETURNING *`,
        [current_available_seats, eventID]
      );
      return result.rows[0];
    };
    bookingService = {
      createBookingIntoDB,
      getAllBookingsFromDB,
      updateBookingStatusFromDB
    };
  }
});

// src/modules/booking/booking.controller.ts
var createBooking, getUserBookings, cancelBooking, bookingController;
var init_booking_controller = __esm({
  "src/modules/booking/booking.controller.ts"() {
    "use strict";
    init_sendResponse();
    init_booking_service();
    init_db();
    init_event_service();
    createBooking = async (req, res) => {
      try {
        const { event_id } = req.body;
        const eventInfo = await pool.query(`SELECT * FROM events where id= $1`, [
          event_id
        ]);
        if (eventInfo.rows.length === 0) {
          sendResponse_default(res, {
            statusCode: 404,
            success: false,
            message: "Event not found"
          });
        }
        if (eventInfo.rows[0].organizer_id === req.user.id) {
          sendResponse_default(res, {
            statusCode: 403,
            success: false,
            message: "Organizers cannot book their own events"
          });
        }
        const currentTime = Date.now();
        const eventDate = new Date(eventInfo.rows[0].date).getTime();
        if (currentTime > eventDate) {
          sendResponse_default(res, {
            statusCode: 400,
            success: false,
            message: "Event expired"
          });
        }
        if (eventInfo.rows[0].organizer_id === req.user.id) {
          sendResponse_default(res, {
            statusCode: 403,
            success: false,
            message: "Organizers cannot book their own events"
          });
        }
        const available_seats = eventInfo.rows[0].available_seats;
        const seat_request_total = req.body.tickets_booked;
        if (seat_request_total > available_seats) {
          sendResponse_default(res, {
            statusCode: 400,
            success: false,
            message: "Insufficient seats"
          });
        }
        const event_price = eventInfo.rows[0].price;
        const total_price = seat_request_total * event_price;
        const attendee_id = req.user.id;
        req.body.attendee_id = attendee_id;
        req.body.total_price = total_price;
        const result = await bookingService.createBookingIntoDB(req.body);
        const remain_avilable_seats = available_seats - seat_request_total;
        eventService.updateEventFromDB({ available_seats: remain_avilable_seats }, event_id);
        sendResponse_default(res, {
          statusCode: 201,
          success: true,
          message: "Tickets booked successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    getUserBookings = async (req, res) => {
      try {
        const result = await bookingService.getAllBookingsFromDB(req.user.id);
        sendResponse_default(res, {
          statusCode: 200,
          success: true,
          message: "Bookings retrieved successfully",
          data: result.rows
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    cancelBooking = async (req, res) => {
      try {
        const { id } = req.params;
        const bookingsInfo = await pool.query(`SELECT 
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
          sendResponse_default(res, {
            statusCode: 404,
            success: false,
            message: "Booking not found"
          });
        }
        const currentDate = Date.now();
        const bookingServiceDate = new Date(bookingsResultInfo.event.date).getTime();
        if (currentDate > bookingServiceDate) {
          sendResponse_default(res, {
            statusCode: 400,
            success: false,
            message: "A booking cannot be cancelled after the event has started"
          });
        }
        console.log(bookingsResultInfo.attendee_id);
        console.log(req.user.id);
        if (bookingsResultInfo.attendee_id !== req.user.id) {
          sendResponse_default(res, {
            statusCode: 403,
            success: false,
            message: "Booking belongs to another user"
          });
        }
        if (bookingsResultInfo.status === "cancelled") {
          sendResponse_default(res, {
            statusCode: 409,
            success: false,
            message: "Already cancelled"
          });
        }
        const result = await bookingService.updateBookingStatusFromDB(parseInt(id));
        sendResponse_default(res, {
          statusCode: 200,
          success: true,
          message: "Booking cancelled successfully",
          data: result
        });
      } catch (error) {
        sendResponse_default(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    bookingController = {
      createBooking,
      getUserBookings,
      cancelBooking
    };
  }
});

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";
var router3, booking_route_default;
var init_booking_route = __esm({
  "src/modules/booking/booking.route.ts"() {
    "use strict";
    init_booking_controller();
    init_auth();
    router3 = Router3();
    router3.post("/", auth_default("organizer", "attendee"), bookingController.createBooking);
    router3.get("/", auth_default("organizer", "attendee"), bookingController.getUserBookings);
    router3.patch("/:id/cancel", auth_default("organizer", "attendee"), bookingController.cancelBooking);
    booking_route_default = router3;
  }
});

// src/middleware/globalErrorHandler.ts
var globalErrorHandler, globalErrorHandler_default;
var init_globalErrorHandler = __esm({
  "src/middleware/globalErrorHandler.ts"() {
    "use strict";
    globalErrorHandler = (err, req, res, next) => {
      console.error(err.stack);
      res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error"
      });
    };
    globalErrorHandler_default = globalErrorHandler;
  }
});

// src/app.ts
import cors from "cors";
import cookieParser from "cookie-parser";
var express, corsOptions, app, app_default;
var init_app = __esm({
  "src/app.ts"() {
    "use strict";
    init_auth_route();
    init_event_route();
    init_booking_route();
    init_globalErrorHandler();
    express = __require("express");
    corsOptions = {
      origin: ["http://localhost:5000"],
      optionsSuccessStatus: 200
    };
    app = express();
    app.use(cookieParser());
    app.use(cors(corsOptions));
    app.use(express.json());
    app.use(express.text());
    app.use(express.urlencoded({ extended: true }));
    app.use("/api/v1/auth", auth_route_default);
    app.use("/api/v1/events", event_route_default);
    app.use("/api/v1/bookings", booking_route_default);
    app.use(globalErrorHandler_default);
    app_default = app;
  }
});

// src/server.ts
var require_server = __commonJS({
  "src/server.ts"() {
    init_env();
    init_app();
    init_db();
    var port = env_default.port;
    var main = async () => {
      initDB();
      app_default.listen(port, () => {
        console.log(`Example app listening on port ${port}`);
      });
    };
    main();
  }
});
export default require_server();
//# sourceMappingURL=server.mjs.map