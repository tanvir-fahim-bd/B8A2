"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const hash = require("crypto");
const db_1 = require("../../config/db");
const bcrypt = require('bcrypt');
const env_1 = __importDefault(require("../../config/env"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_interface_1 = require("./auth.interface");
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
const loginIntoDB = async (payload) => {
    const { email, password } = payload;
    const user = await db_1.pool.query(`SELECT id, name, email, role, password FROM users WHERE email = $1`, [email]);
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
    const token = jsonwebtoken_1.default.sign(jwtPayload, env_1.default.JWT_SECRET, { expiresIn: env_1.default.JWT_EXPIRES_IN });
    // const refreshToken = jwt.sign(jwtPayload, configurations.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    return { token, ...user.rows[0] };
};
const generateTokenNew = async (refreshToken) => {
    if (!refreshToken) {
        throw new Error("Refresh token is required");
    }
    const decoded = jsonwebtoken_1.default.verify(refreshToken, env_1.default.JWT_REFRESH_SECRET);
    const user = await db_1.pool.query(`SELECT * FROM users WHERE email = $1`, [decoded.email]);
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
    const accessToken = jsonwebtoken_1.default.sign(jwtPayload, env_1.default.JWT_SECRET, { expiresIn: '24h' });
    return accessToken;
};
exports.authService = { createUserIntoDB, loginIntoDB, generateTokenNew };
//# sourceMappingURL=auth.service.js.map