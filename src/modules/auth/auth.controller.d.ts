import type { Request, Response } from "express";
declare const createUser: (req: Request, res: Response) => Promise<void>;
declare const login: (req: Request, res: Response) => Promise<void>;
declare const generateToken: (req: Request, res: Response) => Promise<void>;
export declare const loginController: {
    createUser: typeof createUser;
    login: typeof login;
    generateToken: typeof generateToken;
};
export {};
//# sourceMappingURL=auth.controller.d.ts.map