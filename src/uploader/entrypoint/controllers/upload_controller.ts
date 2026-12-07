import type TokenValidator from "../../../shared/helper/token_validator.js";
import type { NextFunction, Request, Response } from "express";
import type ICloudStorage from "../../services/icloud_storage.js";
import type File from "../../domain/file.js";
import type UploadFileUseCase from "../../usecase/upload_file_usecase.js";
import type RetrieveFileUseCase from "../../usecase/retrieve_file_usecase.js";
import fs from 'fs'
import { FileType, type FileUploadReq } from "../../domain/file.js";
import path from "path";
import { pipeline } from "stream/promises";
import { ApiError, ApiErrorCode } from "../../../shared/models/api_error.js";
import { ApiSuccess } from "../../../shared/models/api_success.js";

export default class UploadController {
    constructor(private readonly uploadFileUseCase: UploadFileUseCase, private readonly retrieveFileUseCase: RetrieveFileUseCase) { }

    public async upload(req: Request, res: Response, next: NextFunction) {
        let filePath = null
        try {
            const { file_name, to, file_type } = req.headers as any as Record<string, string>
            const file: FileUploadReq = { file_name: file_name!, from: req.userId!, to: to!, file_type: FileType.fromString(file_type!) }
            filePath = await this.fileSave(req)
            const fileRet = await this.uploadFileUseCase.execute(file, filePath)
            return res.status(200).json(new ApiSuccess({ message: "File Uploaded Successfully", data: { file: { server_id: fileRet._id, from: fileRet.from, to: fileRet.to, file_type: fileRet.file_type, } }, statusCode: 200, success: true }))
        } catch (e) {
            if (filePath) {
                this.deleteFile(filePath)
            }
            next(e)
        }
    }

    public async retrieve(req: Request, res: Response, next: NextFunction) {
        try {
            const file_id = req.params["id"]! as string
            const file = await this.retrieveFileUseCase.execute(file_id, req.userId!)
            return res.status(200).json(new ApiSuccess({ message: "File retrieved successful", data: file, statusCode: 200, success: true }))
        } catch (e) {
            next(e)
        }
    }

    /**
     * The function creates a write stream for a file to not overload the memory
     * @returns file path: string
     */
    private async fileSave(req: Request): Promise<string> {
        const filePath = path.join(__dirname, "uploads", `user-attachment-${Date.now()}-${crypto.randomUUID()}`)
        try {
            const fileWriteStream = fs.createWriteStream(filePath)
            await pipeline(req, fileWriteStream)
            return filePath
        } catch (e) {
            throw new ApiError({ message: "Something went wrong, please try again", options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR, details: "Error uploading your file" }, statusCode: 500 })
        }
    }

    private async deleteFile(filePath: string): Promise<void> {
        fs.unlink(filePath, (err) => {
            if (err) {
                console.log(err)
            }
        })
    }
}