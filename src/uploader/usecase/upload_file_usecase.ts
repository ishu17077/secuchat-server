import type File from "../domain/file.js";
import type FileSchema from "../data/model/file_schema.js";
import type ICloudStorage from "../services/icloud_storage.js";
import type IUploaderRepository from "../services/iuploader_repository.js";
import type { FileUploadReq } from "../domain/file.js";
import { ApiError, ApiErrorCode } from "../../shared/models/api_error.js";

export default class UploadFileUseCase {
    constructor(private readonly cloudStorage: ICloudStorage, private readonly uploaderRepository: IUploaderRepository) { }

    public async execute(file: FileUploadReq, filePath: string): Promise<FileSchema> {
        let fileId
        let fileA: File = { ...file, file_id: "" }
        try {
            fileId = await this.cloudStorage.upload(file, filePath)
            fileA.file_id = fileId
        } catch (e) {
            if (e instanceof ApiError) {
                throw e
            } else {
                throw new ApiError({ message: "Something went wrong, please try again", options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR }, statusCode: 500 })
            }
        }
        try {
            const fileRet = await this.uploaderRepository.create(fileA)
            return { ...fileA, _id: fileRet }
        } catch (e) {
            await this.cloudStorage.delete(fileId)
            if (e instanceof ApiError) {
                throw e
            } else {
                throw new ApiError({ message: "Something went wrong, please try again", options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR }, statusCode: 500 })
            }
        }
    }
}