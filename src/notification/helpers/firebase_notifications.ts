import type INotificationService from "../services/inotification_service.js";
import type Message from "../data/models/message.js";
import type Notification from "../models/notification.js";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { token } from "morgan";
import type NotificationSendUseCase from "../usecase/notification_send_usecase.js";

export default class FirebaseNotifications {
    private firestore: Firestore
    private readonly notificationSendUseCase: NotificationSendUseCase
    constructor(notificationSendUseCase: NotificationSendUseCase, firestore: Firestore) {
        this.notificationSendUseCase = notificationSendUseCase
        this.firestore = firestore
    }

    public start(): void {
        console.log(`[${new Date().toISOString()}] Starting Firestore message listener`)
        this.firestore.collection("messages").onSnapshot((snapshot) => {
            snapshot.docChanges().forEach(async (docChange) => {
                if (docChange.type == "added" || docChange.type == "modified") {
                    const message: Message = docChange.doc.data() as Message
                    this.notificationSendUseCase.execute(message.from, message.to)
                }
            })
        }, (err) => {
            console.error(`[${new Date().toISOString()}] Firestore listener error:`, err)
        })
    }

}