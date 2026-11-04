import { AppError } from "../utils/AppError";
import type { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";

export function governmentApiAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    const apiKey = process.env.GOVERNMENT_MOCK_API_KEY;

    if (!apiKey || req.header("x-government-api-key") !== apiKey) {
        return next(
            new AppError(
                httpStatus.UNAUTHORIZED,
                "Unauthorized government API request.",
            ),
        );
    }

    next();
}