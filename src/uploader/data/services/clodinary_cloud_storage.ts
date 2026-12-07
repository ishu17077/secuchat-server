import type File from "../../domain/file.js";
import type ICloudStorage from "../../services/icloud_storage.js";
import cld, { type UploadApiErrorResponse } from 'cloudinary'
import fs from 'fs'
import axios, { type AxiosInstance } from "axios";
import { randomUUID } from "crypto";
import UploaderError from "../../domain/uploader_errors.js";
import { ApiErrorCode, ApiErrorDirectory } from "../../../shared/models/api_error.js";
import type { FileUploadReq } from "../../domain/file.js";



export default class CloudinaryCloudStorage implements ICloudStorage {
    private readonly MAX_SIZE_BYTE: number
    private readonly expiresAt = Math.floor(Date.now() / 1000) + 3600;
    constructor(private readonly cloudinary: cld.ConfigOptions, private readonly axiosClient: AxiosInstance, { MAX_SIZE_BYTE }: { MAX_SIZE_BYTE: number } = { MAX_SIZE_BYTE: 50 * 1024 * 1024 }) {
        fs.mkdir("./uploads", { recursive: true }, (error) => {
            if (error) {
                throw Error(`Cannot create uploads directory, fatal error encountered: ${error}`)
            }
        });
        this.MAX_SIZE_BYTE = MAX_SIZE_BYTE
    }
    public async upload(file: FileUploadReq, filePath: string): Promise<string> {
        try {
            let path
            return new Promise((resolve, reject) => {
                const uploadStream = cld.v2.uploader.upload_stream({ resource_type: "raw", type: "private", folder: "uploads", }, (error, result) => {
                    if (error) return reject(error)
                    resolve(result!.url)
                });
                fs.createReadStream(filePath).on('error', (err) => { reject(new UploaderError({ message: "Unprocessable Entity", options: { code: ApiErrorCode.UPLOAD_ERROR, details: "Unable to process this file, something went wrong, please try again" }, statusCode: 502 })) }).pipe(uploadStream)
            })
        } catch (e) {
            console.log(e)
            return Promise.reject(new UploaderError({ message: "Service temperory unavailable", options: { code: ApiErrorCode.TEMPERORILY_UNAVAILABLE, details: "The requested service might be unavailable or down for maintainance" }, statusCode: 503 }))
        }
    }
    public async retrieve(id: string): Promise<string> {
        try {
            const uploadUrl = cld.v2.utils.private_download_url(id, "", { resource_type: 'raw', expires_at: this.expiresAt, attachment: true, type: "upload" })
            // const resp = await this.axiosClient.get(uploadUrl, { responseType: 'stream', headers: { "Content-Type": 'raw', } })
            // const fileWriter = fs.createWriteStream(`./uploads/${randomUUID()}.raw`)
            // resp.data.pipe(fileWriter)

            // return new Promise((resolve, reject) => {
            //     fileWriter.on('finish', () => resolve(fileWriter.path as string))
            //     fileWriter.on('error', () => reject(new UploaderError({ message: "Internal Server Error", options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR, details: "Something went wrong in processing your file" }, statusCode: 500 })))
            // })
            return uploadUrl
        } catch (e) {
            throw new UploaderError({ statusCode: 503, message: "Something went wrong, try again once more", options: { code: ApiErrorCode.TEMPERORILY_UNAVAILABLE, details: ApiErrorDirectory[ApiErrorCode.TEMPERORILY_UNAVAILABLE].description } })
        }
    }

    public async delete(id: string): Promise<void> {
        try {
            await cld.v2.uploader.destroy(id)
        } catch (e) {
            throw new UploaderError({ message: "Something went wrong, please try again", options: { code: ApiErrorCode.UNKNOWN_ERROR }, statusCode: 503 })
        }
    }
}