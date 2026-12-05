import type TokenValidator from "../../helpers/token_validator.js";
import type { Request, Response } from "express";
import type ICloudStorage from "../../services/icloud_storage.js";
import type File from "../../domain/file.js";
import type UploadFileUseCase from "../../usecase/upload_file_usecase.js";
import type RetrieveFileUseCase from "../../usecase/retrieve_file_usecase.js";
import fs from 'fs'
import type { FileUploadReq } from "../../domain/file.js";
import { start } from "repl";

export default class UploadController {
    constructor(private readonly uploadFileUseCase: UploadFileUseCase, private readonly retrieveFileUseCase: RetrieveFileUseCase) {

    }

    public async upload(req: Request, res: Response) {
        const { file_name, from, to, file_type }: { file_name: string, from: string, to: string, file_type: string } = req.headers as Record<string, string>
        const file: FileUploadReq = { file_name, from, to, file_type }
        const filePath = await this.fileSave(req)

        await this.uploadFileUseCase.execute(file, filePath)
    }

    /**
     * @returns file path: string
     */
    private async fileSave(req: Request): Promise<string> {

    }

    private async deleteFile(filePath: string): Promise<void> {
        fs.unlink(filePath, (err) => {
            if (err) {
                console.log(err)
            }
        })
    }
}