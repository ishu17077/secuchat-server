import type ServiceAccount from "./shared/models/service_account.js"
import FirebaseNotificationService from "./notification/data/services/firebase_notification_service.js"
import FirebaseNotifications from "./notification/helpers/firebase_notifications.js"
import type INotificationService from "./notification/services/inotification_service.js"
import FirebaseTokenService from "./shared/data/service/firebase_token_service.js"
import UploadRouter from "./uploader/entrypoint/routers/upload_router.js"
import TokenValidator from "./shared/helper/token_validator.js"
import type ICloudStorage from "./uploader/services/icloud_storage.js"
import type ITokenService from "./shared/services/itoken_service.js"
import type { Router } from "express"
import { v2 as cld } from 'cloudinary'
import admin from "firebase-admin"
import CloudinaryCloudStorage from "./uploader/data/services/clodinary_cloud_storage.js"
import axios from "axios"
import FirebaseAdminService from "./shared/services/firebase_admin_service.js"
import { getFirestore } from "firebase-admin/firestore"
import UploaderRepository from "./uploader/data/repository/uploader_repository.js"
import mongo, { MongoClient } from "mongodb"

export default class CompositionRoot {
    private static firebaseAdminService: FirebaseAdminService
    private static tokenService: ITokenService
    private static cloudStorage: ICloudStorage
    private static mongoClient: MongoClient

    public static configure(): void {
        Env.configure()
        this.firebaseAdminService = new FirebaseAdminService()
        const serviceAccount: ServiceAccount = {
            client_email: Env.firebaseClientEmail,
            client_id: Env.firebaseClientId,
            private_key: Env.firebasePrivateKey,
            private_key_id: Env.firebasePrivateKeyId,
            project_id: Env.firebaseProjectId,
        }
        this.firebaseAdminService.configure(serviceAccount)
        this.tokenService = new FirebaseTokenService(this.firebaseAdminService.firebaseApp!)
        this.cloudStorage = new CloudinaryCloudStorage(cld.config({
            api_key: Env.cloudinaryApiKey,
            cloud_name: Env.cloudinaryCloudName,
            api_secret: Env.cloudinaryApiSecret,
        }), axios.create())
        this.mongoClient = new MongoClient(Env.mongoDbUri)

    }

    public static uploadRouter(): Router {
        const tokenValidator = new TokenValidator(this.tokenService)
        const uploaderRepository = new UploaderRepository(this.mongoClient.db("uploads"))
        return UploadRouter.configure(tokenValidator, this.cloudStorage, uploaderRepository)
    }

    // public static startNotificationService(): void {
    //     const notificationService: INotificationService = new FirebaseNotificationService(this.firebaseAdminService.firebaseApp!)
    //     const firebaseNotification = new FirebaseNotifications(notificationService, getFirestore())
    //     firebaseNotification.start()
    // }
}

class Env {
    private static _isInitialized: boolean = false
    private static _mongoUri: string
    private static _firebaseClientEmail: string
    private static _firebaseClientId: string
    private static _firebasePrivateKey: string
    private static _firebasePrivateKeyId: string
    private static _firebaseProjectId: string
    private static _redisUri: string
    private static _cloudinaryApiKey: string
    private static _cloudinaryApiSecret: string
    private static _cloudinaryCloudName: string

    public static configure(): void {
        const redisUri = process.env.REDIS_URI
        if (!redisUri) {
            throw new Error("REDIS_URI not set in env")
        }
        this._redisUri = redisUri

        const mongoUri = process.env.MONGODB_URI
        if (!mongoUri) {
            throw new Error("MONGODB_URI not set in env")
        }
        this._mongoUri = mongoUri

        const firebaseClientEmail = process.env.FIREBASE_CLIENT_EMAIL
        if (!firebaseClientEmail) {
            throw new Error("FIREBASE_CLIENT_EMAIL not set in env")
        }
        this._firebaseClientEmail = firebaseClientEmail

        const firebaseClientId = process.env.FIREBASE_CLIENT_ID
        if (!firebaseClientId) {
            throw new Error("FIREBASE_CLIENT_ID not set in env")
        }
        this._firebaseClientId = firebaseClientId

        const firebasePrivateKey = process.env.FIREBASE_PRIVATE_KEY
        if (!firebasePrivateKey) {
            throw new Error("FIREBASE_PRIVATE_KEY not set in env")
        }
        this._firebasePrivateKey = firebasePrivateKey

        const firebasePrivateKeyId = process.env.FIREBASE_PRIVATE_KEY_ID
        if (!firebasePrivateKeyId) {
            throw new Error("FIREBASE_PRIVATE_KEY_ID not set in env")
        }
        this._firebasePrivateKeyId = firebasePrivateKeyId

        const firebaseProjectId = process.env.FIREBASE_PROJECT_ID
        if (!firebaseProjectId) {
            throw new Error("FIREBASE_PROJECT_ID not set in env")
        }
        this._firebaseProjectId = firebaseProjectId

        const cloudinaryApiKey = process.env.CLOUDINARY_API_KEY
        if (!cloudinaryApiKey) {
            throw new Error("CLOUDINARY_API_KEY not set in env")
        }
        this._cloudinaryApiKey = cloudinaryApiKey

        const cloudinaryApiSecret = process.env.CLOUDINARY_API_SECRET
        if (!cloudinaryApiSecret) {
            throw new Error("CLOUDINARY_API_SECRET not set in env")
        }
        this._cloudinaryApiSecret = cloudinaryApiSecret

        const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME
        if (!cloudinaryCloudName) {
            throw new Error("CLOUDINARY_CLOUD_NAME not set in env")
        }
        this._cloudinaryCloudName = cloudinaryCloudName

        this._isInitialized = true
    }

    public static get isInitialized(): boolean {
        this._checkInitialized()
        return this._isInitialized
    }

    public static get mongoDbUri(): string {
        this._checkInitialized()
        return this._mongoUri
    }

    public static get firebaseClientEmail(): string {
        this._checkInitialized()
        return this._firebaseClientEmail
    }
    public static get firebaseClientId(): string {
        this._checkInitialized()
        return this._firebaseClientId
    }
    public static get firebasePrivateKey(): string {
        this._checkInitialized()
        return this._firebasePrivateKey
    }
    public static get firebasePrivateKeyId(): string {
        this._checkInitialized()
        return this._firebasePrivateKeyId
    }
    public static get firebaseProjectId(): string {
        this._checkInitialized()
        return this._firebaseProjectId
    }
    public static get redisUri(): string {
        this._checkInitialized()
        return this._redisUri
    }
    public static get cloudinaryApiKey(): string {
        this._checkInitialized()
        return this._cloudinaryApiKey
    }
    public static get cloudinaryApiSecret(): string {
        this._checkInitialized()
        return this._cloudinaryApiSecret
    }
    public static get cloudinaryCloudName(): string {
        this._checkInitialized()
        return this._cloudinaryCloudName
    }

    private static _checkInitialized(): void {
        if (!this._isInitialized) {
            throw new Error("Env.configure() not called, all the configure method for initialization")
        }
    }

    private constructor() { }

}