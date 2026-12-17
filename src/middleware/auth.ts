import type {NextFunction, Request, Response} from "express";
import jwt from "jsonwebtoken";
import type {JwtPayload} from "jsonwebtoken";
import configurations from '../config/env';
import { pool } from "../config/db";
import {Role} from "../type/index";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try{
        let token = req.headers.authorization;
        if (!token) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if(token.startsWith("Bearer")){
          token = token.split(" ")[1];
        }

        const decoded = jwt.verify(token as string, configurations.JWT_SECRET) as JwtPayload;
        
        const user = await pool.query(
          `SELECT * FROM users WHERE id = $1`,
          [decoded.id]
        );

        if (roles.length && !roles.includes(user.rows[0].role)) {
          return res.status(403).json({ message: "Forbidden" });
        }

        req.user = decoded;

        next();
    }catch(error){
        res.status(401).json({
            success: false,
            message: "Unauthorized",
            error: error
        })
    }
  }
}

export default auth;