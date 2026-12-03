import type { ObjectId } from "mongodb";
import type File from "../domain/file.js";
import type FileSchema from "../data/model/file_schema.js";

export default interface IUploaderRepository {
    create(file: File): Promise<ObjectId>
    delete(file_id: string): Promise<void>
    retrieve(file_id: string): Promise<FileSchema>
}