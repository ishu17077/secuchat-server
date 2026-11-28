import type { Db, MongoClient, ObjectId } from "mongodb";
import type IUploaderRepository from "../../services/iuploader_repository.js";
import type File from "../model/file.js";
import UploaderError from "../../domain/uploader_errors.js";
import { ApiErrorCode, ApiErrorDirectory } from "../../../shared/models/api_error.js";
import type FileSchema from "../model/file_schema.js";

export default class UploaderRepository implements IUploaderRepository {
    constructor(private readonly mongoDatabase: Db) {
        this.mongoDatabase.createIndex("file", { file_id: 'text' }, { name: 'file-id-index' })
    }
    public async create(file: File): Promise<ObjectId> {
        try {
            return (await this.mongoDatabase.collection("file").insertOne(file)).insertedId
        } catch (e) {
            throw new UploaderError({ statusCode: 500, message: "Something went wrong with the upload, try again", options: { code: ApiErrorCode.UPLOAD_ERROR, details: "Server file creation in Database failed" } })
        }
    }
    public async delete(file_id: string): Promise<void> {
        try {
            const file = await this.mongoDatabase.collection('file').findOneAndDelete({ 'file_id': file_id }) as FileSchema
            if (!file) {
                throw new UploaderError({ message: "Resource not available", statusCode: 404, options: { code: ApiErrorCode.RESOURCE_NOT_FOUND, details: ApiErrorDirectory[ApiErrorCode.RESOURCE_NOT_FOUND].description } })
            }
        } catch (e) {
            console.log(e)
            throw new UploaderError({ message: "Something went wrong, please try again", statusCode: 500, options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR, details: ApiErrorDirectory[ApiErrorCode.INTERNAL_SERVER_ERROR].description } })
        }
    }
    public async retrieve(recepient: string, file_id: string): Promise<FileSchema> {
        try {
            const file = await this.mongoDatabase.collection('file').findOne({ 'file_id': file_id }) as FileSchema
            if (!file) {
                throw new UploaderError({ message: "Resource not available", statusCode: 404, options: { code: ApiErrorCode.RESOURCE_NOT_FOUND, details: ApiErrorDirectory[ApiErrorCode.RESOURCE_NOT_FOUND].description } })
            }
            return file
        } catch (e) {
            console.log(e)
            throw new UploaderError({ message: "Something went wrong, please try again", statusCode: 500, options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR, details: ApiErrorDirectory[ApiErrorCode.INTERNAL_SERVER_ERROR].description } })
        }
    }

}