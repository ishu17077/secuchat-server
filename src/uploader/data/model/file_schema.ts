import type { ObjectId } from "mongodb";
import type File from "./file.js";

export default interface FileSchema extends File {
    _id: ObjectId
}