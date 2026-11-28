enum FileType { image, audio, document, video }

export default interface File {
    path: string
    file_name: string,
    file_id: string,
    from: string,
    to: string,
    file_type: FileType,
}

