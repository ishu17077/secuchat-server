import type { NextFunction, Request, Response } from "express"
import { validationResult } from "express-validator"
import { ApiError, ApiErrorCode } from "../models/api_error.js"

export const validate = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req)

    if (errors.isEmpty()) {
        return next()
    }

    let extractedErrs = ""

    errors.array({ onlyFirstError: true }).map((err: { type: any, msg: any }) => {
        extractedErrs = err.msg
    })

    if (extractedErrs != "") {
        return next(new ApiError({ statusCode: 422, message: "Something wrong with request", options: { code: ApiErrorCode.UNPROCESSABLE_IDENTITY, details: extractedErrs } }))
    }
    return next()
}