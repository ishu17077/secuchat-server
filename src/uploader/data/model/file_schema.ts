import type { ObjectId } from "mongodb";
import type File from "../../domain/file.js";

export default interface FileSchema extends File {
    _id: ObjectId
}