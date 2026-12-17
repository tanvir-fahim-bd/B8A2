import type { Request, Response } from "express";
import { authService } from "./auth.service";
import { pool } from "../../config/db";
import sendResponse from "../../utils/sendResponse";


const createUser = async (req: Request, res: Response) => {
    try{        
        const result = await authService.createUserIntoDB(req.body);
         
        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        })

    } catch (error: any) {
        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}


const login = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginIntoDB(req.body);

    // const { refreshToken } = result;

    // res.cookie("refreshToken", refreshToken, {
    //   secure: false,
    //   httpOnly: true,
    //   sameSite: "lax",
    //   // maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    //   path: "/",
    //   domain: "localhost",
    // });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error.message,
    });
  }
};


const generateToken = async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refreshToken;
  const accessToken = await authService.generateTokenNew(refreshToken);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Token generated successfully",
    data: { accessToken },
  });
};

export const loginController = { createUser, login, generateToken };
