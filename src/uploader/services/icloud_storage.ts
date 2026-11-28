import type File from "../data/model/file.js"
import express from "express"
export default interface ICloudStorage {
    /**
     * @returns return a file public id or descriptor
     */
    upload(file: File): Promise<string>
    /**
     * @returns returns location of file in ephemeral storage
    */
    retrieve(id: string): Promise<string>
}