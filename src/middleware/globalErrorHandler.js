"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globalErrorHandler = (err, req, res, next) => {
    console.error(err.stack); // Log the error
    res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
};
exports.default = globalErrorHandler;
//# sourceMappingURL=globalErrorHandler.js.map