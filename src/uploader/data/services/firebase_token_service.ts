import admin from "firebase-admin"
import type ITokenService from "../../services/itoken_service.js";
import { FirebaseAuthError, getAuth, type Auth } from "firebase-admin/auth";
import { ApiError, ApiErrorCode } from "../../../shared/models/api_error.js";

export default class FirebaseTokenService implements ITokenService {
    private firebaseApp: admin.App
    private firebaseAuth: Auth
    private encoder: TextEncoder = new TextEncoder()
    constructor(firebaseApp: admin.App) {
        this.firebaseApp = firebaseApp
        this.firebaseAuth = getAuth()
    }
    public async validate(token: string): Promise<string> {
        try {
            if (!this.validTokenLength(token)) {
                throw new ApiError({ message: "Invalid Token", options: { code: ApiErrorCode.UNAUTHORIZED, details: "Provided token exceeded the acceptable byte count" }, statusCode: 413 })
            }
            const decodedToken = await this.firebaseAuth.verifyIdToken(token)
            return Promise.resolve(decodedToken.uid)
        } catch (e) {
            if (e instanceof FirebaseAuthError) {
                if (e.code === "invalid-credential") {
                    throw new ApiError({ message: "The token is invalid or expired", options: { code: ApiErrorCode.UNAUTHORIZED }, statusCode: 401 })
                } else if (e.code === "user-disabled") {
                    throw new ApiError({ message: "Action forbidden", options: { code: ApiErrorCode.UNAUTHORIZED, details: "The user account is disabled" }, statusCode: 403 })
                }
                throw new ApiError({ message: "Insufficient privileges", options: { code: ApiErrorCode.UNAUTHORIZED, details: "Access forbidden" }, statusCode: 400 })
            }
            throw new ApiError({ message: "Unable to authenticate your request", options: { code: ApiErrorCode.UNAUTHORIZED, details: "Something wrong with our auth provider, please try again later" }, statusCode: 503  })
        }
    }
    
    private validTokenLength(token: string): boolean {
        return this.encoder.encode(token).length < 1000
    }
}