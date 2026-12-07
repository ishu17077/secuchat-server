import type User from "./user.js";

export default interface INotificationRepository {
    findUser(id: string): Promise<User | null>
    removeNotificationToken(userId: string, token: string): Promise<void>
    addNewNotificationToken(userId: string, token: string): Promise<void>
    getUserNotificationToken(userId: string): Promise<string[] | null>
}