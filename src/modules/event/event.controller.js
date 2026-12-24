"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventController = void 0;
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const event_service_1 = require("./event.service");
const db_1 = require("../../config/db");
const createEvent = async (req, res) => {
    try {
        const result = await event_service_1.eventService.createEventIntoDB(req.body, req.user.id);
        (0, sendResponse_1.default)(res, {
            statusCode: 201,
            success: true,
            message: "Event created successfully",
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
const getAllEvents = async (req, res) => {
    try {
        const result = await event_service_1.eventService.getAllEventsFromDB((req.query.search || "").toLowerCase());
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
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
const getSingleEvent = async (req, res) => {
    try {
        const { id } = req.params;
        if (!Number.isInteger(parseInt(id)) || parseInt(id) <= 0) {
            // throw new Error("Invalid ID");
            (0, sendResponse_1.default)(res, {
                statusCode: 400,
                success: false,
                message: "Invalid ID",
            });
        }
        const eventResult = await db_1.pool.query(`SELECT * FROM events where id=$1`, [
            id,
        ]);
        if (eventResult.rows.length === 0) {
            //   throw new Error("Event not found");
            (0, sendResponse_1.default)(res, {
                statusCode: 404,
                success: false,
                message: "Event not found",
            });
        }
        const result = await event_service_1.eventService.getEventByIdFromDB(parseInt(id));
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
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
const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        if (Object.keys(req.body).length === 0 || req.body === "") {
            return res.status(400).json({ message: "At least one field required to update event" });
        }
        const event = await db_1.pool.query(`SELECT * FROM events where id=$1`, [id]);
        if (event.rows.length === 0) {
            (0, sendResponse_1.default)(res, {
                statusCode: 404,
                success: false,
                message: "Event not found",
            });
        }
        const event_organizer_id = event.rows[0].organizer_id;
        const organizer_id = req.user.id;
        if (event_organizer_id !== organizer_id) {
            (0, sendResponse_1.default)(res, {
                statusCode: 403,
                success: false,
                message: "Not the owner",
            });
        }
        const total_tickets_sold = event.rows[0].total_seats - event.rows[0].available_seats;
        if (req.body.total_seats < total_tickets_sold) {
            (0, sendResponse_1.default)(res, {
                statusCode: 400,
                success: false,
                message: "The new total is lower than the tickets already sold",
            });
        }
        const result = await event_service_1.eventService.updateEventFromDB(req.body, parseInt(id));
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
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
exports.eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
};
//# sourceMappingURL=event.controller.js.map