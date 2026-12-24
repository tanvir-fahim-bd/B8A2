"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const profile_controller_1 = require("./profile.controller");
const router = (0, express_1.Router)();
// create profile
router.post('/', profile_controller_1.profileController.createProfile);
exports.default = router;
//# sourceMappingURL=profile.route.js.map