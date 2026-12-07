import { header, param, query, validationResult } from "express-validator"
import { type Request, type Response, type NextFunction } from "express"
import { ApiError, ApiErrorCode } from "../../shared/models/api_error.js"
import { FileType } from "../domain/file.js"

export const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE)
const filetypes = Object.values(FileType).map((ft) => ft.toString())
export const uploadValidation = () => {
    return [
        header("content-type").notEmpty().equals('application/octet-stream'),
        header("content-length").notEmpty().isInt({ min: 1, max: MAX_FILE_SIZE }),
        header("to", "Message recipient cannot be empty").notEmpty().trim().isLength({ min: 1, max: 256 }),
        header("file_type", "Invalid File Type").notEmpty().isIn(filetypes),
        header("file_name", "Invalid File Name").notEmpty().matches(/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/),
    ]
}

export const retrieveValidation = () => {
    return [
        param("id", "file id cannot be empty").isString().isUUID()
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

    if (extractedErrs != "") {
        return next(new ApiError({ statusCode: 422, message: "Something wrong with request", options: { code: ApiErrorCode.UNPROCESSABLE_IDENTITY, details: extractedErrs } }))
    }
    return next()
}