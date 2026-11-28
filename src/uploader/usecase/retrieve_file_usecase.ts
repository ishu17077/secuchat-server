import type ICloudStorage from "../services/icloud_storage.js";
import fs from 'fs'

export default class RetrieveFileUseCase {
    constructor(private readonly cloudStorage: ICloudStorage) {
        
    }
    /**
     * @returns file path which is later you can stream to avoid memory conflicts
     */
    public async execute(id: string) {
        const filePath = await this.cloudStorage.retrieve(id)

        return filePath
    }
}