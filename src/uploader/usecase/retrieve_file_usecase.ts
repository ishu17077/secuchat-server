import type ICloudStorage from "../services/icloud_storage.js";
import fs from 'fs'
import type IUploaderRepository from "../services/iuploader_repository.js";
import { ApiError, ApiErrorCode } from "../../shared/models/api_error.js";

export default class RetrieveFileUseCase {
    constructor(private readonly cloudStorage: ICloudStorage, private readonly uploaderRepository: IUploaderRepository) {

    }
    /**
     * @returns file path which is later you can stream to avoid memory conflicts
     */
    public async execute(fileId: string, userId: string) {
        const file = await this.uploaderRepository.retrieve(fileId)
        if (file.to !== userId) {
            throw new ApiError({ message: "Resource not accessible", options: { code: ApiErrorCode.RESOURCE_FORBIDDEN }, statusCode: 403 })
        }
        const filePath = await this.cloudStorage.retrieve(file.file_id)
        
        return filePath
    }
}