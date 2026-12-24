"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = void 0;
const user_service_1 = require("../users./auth/user.service");
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const createUser = async (req, res) => {
    try {
        const result = await user_service_1.userService.createUserIntoDB(req.body);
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
const getAllUser = async (req, res) => {
    try {
        const result = await user_service_1.userService.getAllUsersFromDB();
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "All user data get successfully",
            data: result.rows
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
const getSingleUser = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await user_service_1.userService.getSingleUserFromDB(id);
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "User data get successfully",
            data: result.rows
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
const updateUser = async (req, res) => {
    try {
        const result = await user_service_1.userService.updateUserFromDB({ ...req.body, id: req.params.id });
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "User data updated successfully",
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
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await user_service_1.userService.deleteUserFromDB(id);
        if (result.rowCount === 0) {
            (0, sendResponse_1.default)(res, {
                statusCode: 404,
                success: false,
                message: "User not found",
            });
            return;
        }
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "User data deleted successfully",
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
exports.userController = { createUser, getAllUser, getSingleUser, updateUser, deleteUser };
//# sourceMappingURL=user.controller.js.map