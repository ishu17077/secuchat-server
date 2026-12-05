import type { FileUploadReq } from "../domain/file.js"
import type File from "../domain/file.js"
import express from "express"
export default interface ICloudStorage {
    /**
     * @returns return a file public id or descriptor
     */
    upload(file: FileUploadReq, filePath: string): Promise<string>
    /**
     * @returns returns location of file in ephemeral storage
    */
    retrieve(id: string): Promise<string>
    /**
     * @returns returns nothing :p
     */
    delete(id: string): Promise<void>
}