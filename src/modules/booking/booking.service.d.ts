import { IBooking } from "./booking.interface";
declare const createBookingIntoDB: (payload: IBooking) => Promise<import("pg").QueryResult<any>>;
declare const getAllBookingsFromDB: (id: number) => Promise<import("pg").QueryResult<any>>;
declare const updateBookingStatusFromDB: (id: number) => Promise<any>;
export declare const bookingService: {
    createBookingIntoDB: typeof createBookingIntoDB;
    getAllBookingsFromDB: typeof getAllBookingsFromDB;
    updateBookingStatusFromDB: typeof updateBookingStatusFromDB;
};
export {};
//# sourceMappingURL=booking.service.d.ts.map