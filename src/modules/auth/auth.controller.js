"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginController = void 0;
const auth_service_1 = require("./auth.service");
const db_1 = require("../../config/db");
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const createUser = async (req, res) => {
    try {
        const result = await auth_service_1.authService.createUserIntoDB(req.body);
        (0, sendResponse_1.default)(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        });
    }
    catch (error) {
        (0, sendResponse_1.default)(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error
        });
    }
};
const login = async (req, res) => {
    try {
        const result = await auth_service_1.authService.loginIntoDB(req.body);
        // const { refreshToken } = result;
        // res.cookie("refreshToken", refreshToken, {
        //   secure: false,
        //   httpOnly: true,
        //   sameSite: "lax",
        //   // maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        //   path: "/",
        //   domain: "localhost",
        // });
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "Login successful",
            data: result,
        });
    }
    catch (error) {
        (0, sendResponse_1.default)(res, {
            statusCode: 500,
            success: false,
            message: error.message,
        });
    }
};
const generateToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    const accessToken = await auth_service_1.authService.generateTokenNew(refreshToken);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Token generated successfully",
        data: { accessToken },
    });
};
exports.loginController = { createUser, login, generateToken };
//# sourceMappingURL=auth.controller.js.map