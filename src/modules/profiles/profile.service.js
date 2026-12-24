"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileService = void 0;
const db_1 = require("../../config/db");
const profileinterface_1 = require("./profileinterface");
const createProfileIntoDB = async (payload) => {
    const { user_id, bio, address, phone, gender } = payload;
    const user = await db_1.pool.query(`SELECT * from users WHERE id = $1`, [user_id]);
    if (user.rowCount === 0) {
        throw new Error("User not found");
    }
    const result = await db_1.pool.query(`INSERT INTO profiles(user_id, bio, address, phone, gender) 
            VALUES($1, $2, $3, $4, $5) RETURNING *`, [user_id, bio, address, phone, gender]);
    return result;
};
exports.profileService = { createProfileIntoDB };
//# sourceMappingURL=profile.service.js.map