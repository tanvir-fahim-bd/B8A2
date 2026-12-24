import type { NextFunction, Request, Response } from "express";
import { Role } from "../type/index";
declare const auth: (...roles: Role[]) => (req: Request, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
export default auth;
//# sourceMappingURL=auth.d.ts.map