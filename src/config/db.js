"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDB = exports.pool = void 0;
const pg = require("pg");
const env_1 = __importDefault(require("./env"));
exports.pool = new pg.Pool({
    connectionString: env_1.default.connection_string,
});
const initDB = async () => {
    try {
        await exports.pool.query(`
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
        await exports.pool.query(`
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
        await exports.pool.query(`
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
        console.log('db connected');
    }
    catch (error) {
        console.log(error);
    }
};
exports.initDB = initDB;
//# sourceMappingURL=db.js.map