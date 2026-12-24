import { IUser } from "./auth.interface";
declare const createUserIntoDB: (payload: IUser) => Promise<import("pg").QueryResult<any>>;
declare const loginIntoDB: (payload: {
    email: string;
    password: string;
}) => Promise<any>;
declare const generateTokenNew: (refreshToken: string) => Promise<any>;
export declare const authService: {
    createUserIntoDB: typeof createUserIntoDB;
    loginIntoDB: typeof loginIntoDB;
    generateTokenNew: typeof generateTokenNew;
};
export {};
//# sourceMappingURL=auth.service.d.ts.map