import type TokenValidator from "../../helpers/token_validator.js";
import type { Request, Response } from "express";
import type ICloudStorage from "../../services/icloud_storage.js";
import type File from "../../domain/file.js";
import type UploadFileUseCase from "../../usecase/upload_file_usecase.js";
import type RetrieveFileUseCase from "../../usecase/retrieve_file_usecase.js";

export default class UploadController {
    constructor(private readonly uploadFileUseCase: UploadFileUseCase,private readonly retrieveFileUseCase: RetrieveFileUseCase) {

    }

    public async upload(req: Request, res: Response) {
        const { data, file_name, from, to, file_type } = req.body;
        const file: File = req.body as File;
        
    
        await this.uploadFileUseCase.execute(file)
    }
}