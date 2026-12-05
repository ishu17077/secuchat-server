export class ApiError extends Error {
    public readonly status_code: number
    public readonly code: string
    public readonly message: string
    public readonly details: string

    constructor({ statusCode = 400, options, message }: { statusCode: number, message: string, options: ApiErrorOptions }) {
        super(message)
        options.details ??= ApiErrorDirectory[options.code].description ?? "Something went wrong, please try again"
        this.message = message
        this.status_code = statusCode
        this.code = ApiErrorDirectory[options.code].code
        this.details = options.details
        Error.captureStackTrace(this, this.constructor)
    }
}


interface ApiErrorOptions {
    code: ApiErrorCode
    details?: string
}

export enum ApiErrorCode {
    UNAUTHORIZED,
    INTERNAL_SERVER_ERROR,
    FILE_SIZE_LIMIT_EXCEEDED,
    TEMPERORILY_UNAVAILABLE,
    FILE_NOT_SUPPORTED,
    UPLOAD_ERROR,
    RESOURCE_FORBIDDEN,
    UNKNOWN_ERROR,
    UNPROCESSABLE_IDENTITY,
    RESOURCE_NOT_FOUND,
    NOT_FOUND,
    BAD_REQUEST,
}


interface ApiErrorInterface {
    code: string
    description: string
}

export const ApiErrorDirectory: Record<ApiErrorCode, ApiErrorInterface> = {
    [ApiErrorCode.FILE_NOT_SUPPORTED]: {
        code: "FILE_NOT_SUPPORTED",
        description: "This type of file is not supported in app",
    },
    [ApiErrorCode.FILE_SIZE_LIMIT_EXCEEDED]: {
        code: "FILE_SIZE_LIMIT_EXCEEDED",
        description: "The file size limit of this file exceeded",
    },
    [ApiErrorCode.INTERNAL_SERVER_ERROR]: {
        code: "INTERNAL_SERVER_ERROR",
        description: "Something went wrong, please try again",
    },
    [ApiErrorCode.UPLOAD_ERROR]: {
        code: "UPLOAD_ERROR",
        description: "Upload failed, please try again",
    },
    [ApiErrorCode.UNKNOWN_ERROR]: {
        code: "UNKNOWN_ERROR",
        description: "Something occurred, we have logged it, and will be actively working on it",
    },
    [ApiErrorCode.TEMPERORILY_UNAVAILABLE]: {
        code: "TEMPERORILY_UNAVAILABLE",
        description: "The requested service is not available right now, please try again",
    },
    [ApiErrorCode.RESOURCE_NOT_FOUND]: {
        code: "RESOURCE_NOT_FOUND",
        description: "The requested resource could not be found"
    },
    [ApiErrorCode.UNAUTHORIZED]: {
        code: "UNAUTHORIZED",
        description: "Not authorized to perform this action",
    },
    [ApiErrorCode.NOT_FOUND]: {
        code: "NOT_FOUND",
        description: "Address or path not found",
    },
    [ApiErrorCode.RESOURCE_FORBIDDEN]: {
        code: "RESOURCE_FORBIDDEN",
        description: "The asked resource is not available to you"
    },
    [ApiErrorCode.UNPROCESSABLE_IDENTITY]: {
        code: "UNPROCESSABLE_IDENTITY",
        description: "The request is not well defined",
    },
    [ApiErrorCode.BAD_REQUEST]: {
        code: "BAD_REQUEST",
        description: "The request is malformed"
    }
}