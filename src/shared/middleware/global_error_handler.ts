import type { ErrorRequestHandler } from "express";
import { ApiError, ApiErrorCode, ApiErrorDirectory } from "../models/api_error.js";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
    if (err instanceof ApiError) {
        return res.status(err.status_code).json({
            status_code: err.status_code,
            message: err.message,
            error: {
                code: err.code,
                message: err.message,
                details: err.details
            },
            meta: {
                path: req.originalUrl,
                method: req.method,
                timestamp: (new Date()).toISOString(),
            }
        })
    } else {
        return res.status(500).json({
            status_code: 500,
            message: "Something went wrong, please try again",
            err: {
                code: ApiErrorDirectory[ApiErrorCode.UNKNOWN_ERROR].code,
                message: "Something went wrong, please try again",
                details: "We can't seem to figure out what this error is, but we will be working on it"
            },
            meta: {
                path: req.originalUrl,
                method: req.method,
                timestamp: (new Date()).toISOString(),
            }
        })
    }
}


