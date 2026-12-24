import { IEvent } from "./event.interface";
declare const createEventIntoDB: (payload: IEvent, organizer_id: number) => Promise<import("pg").QueryResult<any>>;
declare const getAllEventsFromDB: (searchTerm?: string) => Promise<import("pg").QueryResult<any>>;
declare const getEventByIdFromDB: (id: number) => Promise<any>;
declare const updateEventFromDB: (payload: Partial<IEvent>, id: number) => Promise<any>;
export declare const eventService: {
    createEventIntoDB: typeof createEventIntoDB;
    getAllEventsFromDB: typeof getAllEventsFromDB;
    getEventByIdFromDB: typeof getEventByIdFromDB;
    updateEventFromDB: typeof updateEventFromDB;
};
export {};
//# sourceMappingURL=event.service.d.ts.map