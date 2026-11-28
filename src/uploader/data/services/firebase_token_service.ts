import admin from "firebase-admin"
import type ITokenService from "../../services/itoken_service.js";
import { getAuth, type Auth } from "firebase-admin/auth";

export default class FirebaseTokenService implements ITokenService {
    private firebaseApp: admin.App
    private firebaseAuth: Auth
    constructor(firebaseApp: admin.App) {
        this.firebaseApp = firebaseApp
        this.firebaseAuth = getAuth()
    }
    async validate(token: string): Promise<string> {
        try {
            const decodedToken = await this.firebaseAuth.verifyIdToken(token)
            return Promise.resolve(decodedToken.uid)
        } catch (e) {
            return Promise.reject("Invalid or expired token");
        }
    }

}