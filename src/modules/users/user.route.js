"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("./user.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const type_1 = require("../../type");
const router = (0, express_1.Router)();
router.post('/signup', user_controller_1.userController.createUser);
router.get('/', (0, auth_1.default)(type_1.USER_ROLE.ATTENDEE, type_1.USER_ROLE.ORGANIZER), user_controller_1.userController.getAllUser);
router.get('/:id', user_controller_1.userController.getSingleUser);
router.put('/:id', user_controller_1.userController.updateUser);
router.delete('/:id', user_controller_1.userController.deleteUser);
exports.default = router;
//# sourceMappingURL=user.route.js.map