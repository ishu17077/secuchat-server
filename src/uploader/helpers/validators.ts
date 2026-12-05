import { body, header, validationResult } from "express-validator"
import { type Request, type Response, type NextFunction } from "express"
import { ApiError, ApiErrorCode } from "../../shared/models/api_error.js"

const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE)

export const uploadValidation = () => {
    return [
        header("content-type").notEmpty().equals('application/octet-stream'),
        header("content-length").notEmpty().isInt({ min: 1, max: MAX_FILE_SIZE }),
        header("from", "Message sender cannot be empty").notEmpty().trim().matches(/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/),
        header("to", "Message recipient cannot be empty").notEmpty(),
        header("file_type", "Invalid File Type").notEmpty().isIn(["image", "audio", "document", "video"]),
    ]
}

export const validate = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req)

    if (errors.isEmpty()) {
        return next()
    }

    let extractedErrs = ""

    errors.array({ onlyFirstError: true }).map((err: { type: any, msg: any }) => {
        extractedErrs = err.msg
    })


    return next(new ApiError({ statusCode: 422, message: "Something wrong with request", options: { code: ApiErrorCode.UNPROCESSABLE_IDENTITY, details: extractedErrs } }))

}