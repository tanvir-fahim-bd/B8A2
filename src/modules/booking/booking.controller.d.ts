import type { Request, Response } from "express";
declare const createBooking: (req: Request, res: Response) => Promise<void>;
declare const getUserBookings: (req: Request, res: Response) => Promise<void>;
declare const cancelBooking: (req: Request, res: Response) => Promise<void>;
export declare const bookingController: {
    createBooking: typeof createBooking;
    getUserBookings: typeof getUserBookings;
    cancelBooking: typeof cancelBooking;
};
export {};
//# sourceMappingURL=booking.controller.d.ts.map