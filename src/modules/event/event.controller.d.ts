import type { Request, Response } from "express";
declare const createEvent: (req: Request, res: Response) => Promise<void>;
declare const getAllEvents: (req: Request, res: Response) => Promise<void>;
declare const getSingleEvent: (req: Request, res: Response) => Promise<void>;
declare const updateEvent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const eventController: {
    createEvent: typeof createEvent;
    getAllEvents: typeof getAllEvents;
    getSingleEvent: typeof getSingleEvent;
    updateEvent: typeof updateEvent;
};
export {};
//# sourceMappingURL=event.controller.d.ts.map