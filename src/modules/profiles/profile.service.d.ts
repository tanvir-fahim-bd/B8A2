import { IProfile } from "./profileinterface";
declare const createProfileIntoDB: (payload: IProfile) => Promise<import("pg").QueryResult<any>>;
export declare const profileService: {
    createProfileIntoDB: typeof createProfileIntoDB;
};
export {};
//# sourceMappingURL=profile.service.d.ts.map