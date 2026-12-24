"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileController = void 0;
const profile_service_1 = require("./profile.service");
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const createProfile = async (req, res) => {
    try {
        const result = await profile_service_1.profileService.createProfileIntoDB(req.body);
        (0, sendResponse_1.default)(res, {
            statusCode: 201,
            success: true,
            message: "Profile created successfully",
            data: result.rows[0]
        });
    }
    catch (error) {
        (0, sendResponse_1.default)(res, {
            statusCode: 500,
            success: false,
            message: error.message || "Error creating profile"
        });
    }
};
exports.profileController = { createProfile };
//# sourceMappingURL=profile.controller.js.map