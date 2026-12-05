export default interface File {
    file_name: string,
    file_id: string,
    from: string,
    to: string,
    file_type: FileType,
}

export interface FileUploadReq extends Omit<File, "file_id"> { }

export enum FileType {
    image = "image",
    audio = "audio",
    document = "document",
    video = "video",
    gif = "gif",
}

export namespace FileType {
    export function fromString(value: string | undefined | null): FileType {
        if (!value) {
            return FileType.document
        }

        return (Object.values(FileType).find((val): val is FileType => typeof val === "string" && val.toString() == value)) ?? FileType.document
    }
}
