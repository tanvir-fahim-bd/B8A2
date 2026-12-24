"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = void 0;
const db_1 = require("../../config/db");
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const user_interface_1 = require("./user.interface");
const bcrypt = require("bcrypt");
const createUserIntoDB = async (payload) => {
    const { name, email, password, role } = payload;
    const user = await db_1.pool.query(`SELECT * FROM users WHERE email = $1`, [
        email,
    ]);
    if (user.rows.length > 0) {
        throw new Error("Email already registered");
    }
    if (role !== "attendee" && role !== "organizer") {
        throw new Error("Invalid role. Role must be either 'attendee' or 'organizer'");
    }
    const hash = await bcrypt.hash(password, 10);
    const result = await db_1.pool.query(`INSERT INTO users(name, email, password, role) 
    VALUES($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *`, [name, email, hash, role]);
    delete result.rows[0].password;
    return result;
};
const getAllUsersFromDB = async () => {
    const result = await db_1.pool.query("SELECT id, name, email, age, role, is_active FROM users");
    return result;
};
const getSingleUserFromDB = async (id) => {
    const result = await db_1.pool.query(`SELECT id, name, email, age, role, is_active FROM users where id = $1`, [id]);
    return result;
};
const updateUserFromDB = async (payload) => {
    const { id, name, password, age, is_active } = payload;
    const result = db_1.pool.query(`
            UPDATE users 
            SET
            name = COALESCE($1, name),
            password = COALESCE($2, password),
            age = COALESCE($3, age),
            is_active = COALESCE($4, is_active)
            where id = $5 RETURNING *`, [name ?? null, password ?? null, age ?? null, is_active ?? null, id]);
    return result;
};
const deleteUserFromDB = async (id) => {
    const result = await db_1.pool.query(`
            DELETE FROM users 
            where id = $1 RETURNING *`, [id]);
    return result;
};
exports.userService = {
    createUserIntoDB,
    getAllUsersFromDB,
    getSingleUserFromDB,
    updateUserFromDB,
    deleteUserFromDB,
};
//# sourceMappingURL=user.service.js.map