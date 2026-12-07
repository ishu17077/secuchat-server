import { getMessaging, Messaging, type Message } from "firebase-admin/messaging";
import admin from "firebase-admin"
import type Notification from "../../models/notification.js";
import type INotificationService from "../../services/inotification_service.js";

export default class FirebaseNotificationService implements INotificationService {
    private firebaseApp: admin.App
    private firebaseMessaging: Messaging
    constructor(firebaseApp: admin.App) {
        this.firebaseApp = firebaseApp
        this.firebaseMessaging = getMessaging()
    }

    async send(notification: Notification): Promise<void> {
        const message: Message = {
            // notification:{
            // },
            data: {
                
                "message": "New Message",
            },
            android: {},
            topic: notification.to,
            
        }
        try {
            const response = await this.firebaseMessaging.send(message)
            console.log(`[${new Date().toISOString()}] Successfully sent a message: ${response}`)
        } catch (err) {
            console.error(`[${new Date().toISOString()}] Error sending a message: `, err)
            throw err
        }
    }

}