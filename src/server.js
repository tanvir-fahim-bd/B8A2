"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const env_1 = __importDefault(require("./config/env"));
const app_1 = __importDefault(require("./app"));
const db_1 = require("./config/db");
const port = env_1.default.port;
const main = async () => {
    (0, db_1.initDB)();
    app_1.default.listen(port, () => {
        console.log(`Example app listening on port ${port}`);
    });
};
main();
//# sourceMappingURL=server.js.map