"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const event_controller_1 = require("./event.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const router = (0, express_1.Router)();
router.post('/', (0, auth_1.default)("organizer"), event_controller_1.eventController.createEvent);
router.get('/', event_controller_1.eventController.getAllEvents);
router.get('/:id', event_controller_1.eventController.getSingleEvent);
router.patch('/:id', (0, auth_1.default)("organizer"), event_controller_1.eventController.updateEvent);
exports.default = router;
//# sourceMappingURL=event.route.js.map