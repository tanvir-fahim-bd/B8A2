import hash = require("crypto");
import { pool } from "../../config/db";
const bcrypt = require('bcrypt');
import configurations from '../../config/env';
import jwt from "jsonwebtoken";
import {IUser} from "./auth.interface";
 
const createUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);

  if (user.rows.length > 0) {
    throw new Error(
      "Email already registered",
    );
  }

  if (role !== "attendee" && role !== "organizer") {
    throw new Error(
      "Invalid role. Role must be either 'attendee' or 'organizer'",
    );
  }

  const hash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users(name, email, password, role) 
    VALUES($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *`,
    [name, email, hash, role],
  );

  delete result.rows[0].password;

  return result;
};


const loginIntoDB = async (payload: {email: string, password: string}) => {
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
  }

  const token = jwt.sign(jwtPayload, configurations.JWT_SECRET, { expiresIn: configurations.JWT_EXPIRES_IN });
  // const refreshToken = jwt.sign(jwtPayload, configurations.JWT_REFRESH_SECRET, { expiresIn: '7d' });

  return { token, ...user.rows[0] };

};


const generateTokenNew = async (refreshToken: string) => {
  if(!refreshToken) {
    throw new Error("Refresh token is required");
  }

  const decoded = jwt.verify(refreshToken, configurations.JWT_REFRESH_SECRET as string);

  const user = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [decoded.email]
  );

  if (!user.rows[0]) {
    throw new Error("User not found");
  }
 
  if(!user.rows[0].is_active) {
    throw new Error("User is not active");
  }

  delete user.rows[0].password;

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role
  }

  const accessToken = jwt.sign(jwtPayload, configurations.JWT_SECRET, { expiresIn: '24h' });

  return accessToken;
}

export const authService = { createUserIntoDB, loginIntoDB, generateTokenNew};
