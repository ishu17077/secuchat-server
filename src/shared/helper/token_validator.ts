import * as admin from "firebase-admin"
import type ITokenService from "../services/itoken_service.js";
import { type Request, type Response, type NextFunction } from "express"
import UploaderError from "../../uploader/domain/uploader_errors.js";
import { ApiErrorCode, ApiErrorDirectory } from "../models/api_error.js";


export default class TokenValidator {
    constructor(private readonly tokenService: ITokenService) {
    }
    public async validate(req: Request, res: Response, next: NextFunction): Promise<void> {
        const authHeader = req.headers.authorization
        if (!authHeader) {
            throw new UploaderError({ message: "Authentication Required", options: { code: ApiErrorCode.UNAUTHORIZED, details: ApiErrorDirectory[ApiErrorCode.UNAUTHORIZED].description }, statusCode: 401 })
        }
        const uid: string | null = await this.tokenService.validate(authHeader).catch((err) => null)
        if (!uid) {
            throw new UploaderError({ message: "Authentication Required", options: { code: ApiErrorCode.UNAUTHORIZED, details: ApiErrorDirectory[ApiErrorCode.UNAUTHORIZED].description }, statusCode: 401 })
        }
        req.body.uid = uid
        return next()
    }
}