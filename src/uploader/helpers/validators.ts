import { header, param, query, validationResult } from "express-validator"
import { FileType } from "../domain/file.js"

export const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE)
const filetypes = Object.values(FileType).map((ft) => ft.toString())
export const uploadValidation = () => {
    return [
        header("content-type").notEmpty().equals('application/octet-stream'),
        header("content-length").notEmpty().isInt({ min: 1, max: MAX_FILE_SIZE }),
        header("to", "Message recipient cannot be empty").notEmpty().trim().isLength({ min: 1, max: 256 }),
        header("file_type", "Invalid File Type").isString().toLowerCase().notEmpty().isIn(filetypes),
        header("file_name", "Invalid File Name").notEmpty().matches(/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/),
    ]
}

export const retrieveValidation = () => {
    return [
        param("id", "file id cannot be empty").isString().isUUID()
    ]
}
