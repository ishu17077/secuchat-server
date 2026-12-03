export class ApiSuccess<T> {
    public readonly success: boolean
    public readonly message: string
    public readonly data: T
    public readonly status_code: number
    constructor({ message = "Success", data, statusCode = 200, success = true }: { message: string, data: T, statusCode: number, success?: boolean }) {
        this.message = message
        this.data = data
        this.status_code = statusCode
        this.success = success
    }
}