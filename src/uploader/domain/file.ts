enum FileType { image, audio, document, video }

export default interface File {
    file_name: string,
    file_id: string,
    from: string,
    to: string,
    file_type: FileType,
}

export interface FileUploadReq extends Omit<File, "file_id"> { }