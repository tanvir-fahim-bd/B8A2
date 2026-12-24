"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventService = void 0;
const db_1 = require("../../config/db");
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const event_interface_1 = require("./event.interface");
const createEventIntoDB = async (payload, organizer_id) => {
    const { title, description, category, date, location, total_seats, price } = payload;
    const available_seats = total_seats;
    const result = await db_1.pool.query(`INSERT INTO events(title, description, category, date, location, total_seats, available_seats, price, organizer_id) 
    VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`, [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
    ]);
    return result;
};
const getAllEventsFromDB = async (searchTerm = "") => {
    const result = await db_1.pool.query(`SELECT * FROM events where description ILIKE $1 or title ILIKE $2 ORDER BY created_at DESC`, [`%${searchTerm}%`, `%${searchTerm}%`]);
    return result;
};
const getEventByIdFromDB = async (id) => {
    const result = await db_1.pool.query(`SELECT * FROM events where id=$1`, [id]);
    const organizerResult = await db_1.pool.query(`SELECT id, name, email FROM users where id=$1`, [result.rows[0].organizer_id]);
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
const updateEventFromDB = async (payload, id) => {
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
        if (payload[field] !== undefined) {
            updatesFiels.push(`${field}=$${values.length + 1}`);
            values.push(payload[field]);
        }
    });
    const result = await db_1.pool.query(`UPDATE events SET ${updatesFiels.join(", ")} WHERE id=$${values.length + 1} RETURNING *`, [
        ...values,
        id
    ]);
    return result.rows[0];
};
exports.eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getEventByIdFromDB,
    updateEventFromDB
};
//# sourceMappingURL=event.service.js.map