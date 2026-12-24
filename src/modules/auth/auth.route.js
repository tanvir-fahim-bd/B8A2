"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const router = (0, express_1.Router)();
router.post('/signup', auth_controller_1.loginController.createUser);
router.post('/login', auth_controller_1.loginController.login);
router.post('/refresh-token', auth_controller_1.loginController.generateToken);
exports.default = router;
//# sourceMappingURL=auth.route.js.map