"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = __importDefault(require("../config/env"));
const db_1 = require("../config/db");
const index_1 = require("../type/index");
const auth = (...roles) => {
    return async (req, res, next) => {
        try {
            let token = req.headers.authorization;
            if (!token) {
                return res.status(401).json({ message: "Unauthorized" });
            }
            if (token.startsWith("Bearer")) {
                token = token.split(" ")[1];
            }
            const decoded = jsonwebtoken_1.default.verify(token, env_1.default.JWT_SECRET);
            const user = await db_1.pool.query(`SELECT * FROM users WHERE id = $1`, [decoded.id]);
            if (roles.length && !roles.includes(user.rows[0].role)) {
                return res.status(403).json({ message: "Forbidden" });
            }
            req.user = decoded;
            next();
        }
        catch (error) {
            res.status(401).json({
                success: false,
                message: "Unauthorized",
                error: error
            });
        }
    };
};
exports.default = auth;
//# sourceMappingURL=auth.js.map