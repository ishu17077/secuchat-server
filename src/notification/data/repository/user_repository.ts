import type { Db } from "mongodb";
import type INotificationRepository from "../../domain/inotification_repository.js";
import User from "../../domain/user.js";
import admin from 'firebase-admin'
import { FieldValue, getFirestore, type Firestore } from "firebase-admin/firestore";
import { ApiError, ApiErrorCode } from "../../../shared/models/api_error.js";
import type ICacheService from "../../../shared/services/icache_service.js";

export default class NotificationRepository implements INotificationRepository {
    private readonly firestore: Firestore
    constructor(private readonly admin: admin.App, private readonly cacheService: ICacheService) {
        this.firestore = getFirestore()
    }

    public async findUser(id: string): Promise<User | null> {
        try {
            const userDoc = await this.firestore.collection("users").doc(id).get()
            const userMap = userDoc.data();
            if (!userMap) {
                return null
            }
            const user = User.fromJson(userMap)
            return user
        } catch (e) {
            return null
        }
    }
    public async removeNotificationToken(userId: string, token: string): Promise<void> {
        try {

            const user = await this.findUser(userId)
            if (!user) {
                throw Error("The user cannot be found")
            }
            user.notificationTokens.filter((tok) => tok !== token)
            await this.firestore.collection("users").doc(userId).update({
                notification_tokens: FieldValue.arrayRemove([token])
            })
            this.cacheService.setKey(`user:fcm:${userId}`, user.notificationTokens, { duration: 86400 })
        } catch (e) {
            return;
        }
    }

    public async getUserNotificationToken(userId: string): Promise<string[] | null> {
        try {
            const token = await this.cacheService.getKey(`user:fcm:${userId}`)
            if (!token) {
                const user = await this.findUser(userId)
                if (!user) {
                    console.log(`This user id cannot be found: ${userId}`)
                    throw Error("This user cannot be found")
                }
                //? 1 day duration to expire fcm in cache
                if (user.notificationTokens.length > 0) {
                    await this.cacheService.setKey(`user:fcm:${userId}`, user.notificationTokens, { duration: 86400 })
                    return user.notificationTokens
                }
                return null
            }
            return token as string[]
        } catch (e) {
            throw Error("There was a problem fetching this user")
        }
    }
    public async addNewNotificationToken(userId: string, token: string): Promise<void> {
        try {
            const user = await this.findUser(userId)
            if (!user) {
                throw Error("This user doesn't exist")
            }
            user.notificationTokens.push(token)
            await this.cacheService.setKey(`user:fcm:${user.id}`, user.notificationTokens)
        } catch (e) {
            return;
        }
    }
}