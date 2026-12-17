import sendResponse from "../../utils/sendResponse";
import type { Request, Response } from "express";
import { eventService } from "./event.service";
import { pool } from "../../config/db";


const createEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventService.createEventIntoDB(req.body, req.user.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAllEventsFromDB(
      ((req.query.search as string) || "").toLowerCase(),
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!Number.isInteger(parseInt(id)) || parseInt(id) <= 0) {
      // throw new Error("Invalid ID");
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid ID",
      });
    }

    const eventResult = await pool.query(`SELECT * FROM events where id=$1`, [
      id,
    ]);

    if (eventResult.rows.length === 0) {
    //   throw new Error("Event not found");
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
    }

    const result = await eventService.getEventByIdFromDB(parseInt(id));

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params! as { id: string };

    if(Object.keys(req.body).length === 0 || req.body === "" ){ 
        return res.status(400).json({ message: "At least one field required to update event" });
    }

    const event = await pool.query(`SELECT * FROM events where id=$1`, [id]);
    if (event.rows.length === 0) { 
      sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
    }

    const event_organizer_id = event.rows[0].organizer_id;
    const organizer_id = req.user.id;

    if(event_organizer_id !== organizer_id){
      sendResponse(res, {
        statusCode: 403,
        success: false,
        message: "Not the owner",
      });
    }

    const total_tickets_sold = event.rows[0].total_seats - event.rows[0].available_seats; 

    if(req.body.total_seats < total_tickets_sold){
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "The new total is lower than the tickets already sold",
      });
    } 

    const result = await eventService.updateEventFromDB(req.body, parseInt(id)); 

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
};
