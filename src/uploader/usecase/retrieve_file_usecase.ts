import type ICloudStorage from "../services/icloud_storage.js";
import fs from 'fs'
import type IUploaderRepository from "../services/iuploader_repository.js";
import { ApiError, ApiErrorCode } from "../../shared/models/api_error.js";

export default class RetrieveFileUseCase {
    constructor(private readonly cloudStorage: ICloudStorage, private readonly uploaderRepository: IUploaderRepository) {

    }
    /**
     * @returns file along with url
     */
    public async execute(fileId: string, userId: string) {
        try {
            const file = await this.uploaderRepository.retrieve(fileId)
            if (file.to !== userId) {
                throw new ApiError({ message: "Resource not accessible", options: { code: ApiErrorCode.RESOURCE_FORBIDDEN }, statusCode: 403 })
            }
            const file_url = await this.cloudStorage.retrieve(file.file_id)

            return { ...file, fileUrl: file_url }
        } catch (e) {
            if (e instanceof ApiError) {
                throw e
            } else {
                throw new ApiError({ message: "Something went wrong, please try again", options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR }, statusCode: 500 })
            }
        }
    }
}