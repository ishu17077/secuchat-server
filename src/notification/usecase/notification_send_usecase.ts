import { Timestamp } from "mongodb";
import { ApiError, ApiErrorCode } from "../../shared/models/api_error.js";
import type INotificationRepository from "../domain/inotification_repository.js";
import type INotificationService from "../services/inotification_service.js";

export default class NotificationSendUseCase {
    constructor(private notificationRepository: INotificationRepository, private notificationService: INotificationService) { }

    public async execute(userId: string, to: string): Promise<void> {
        try {
            const tokens = await this.notificationRepository.getUserNotificationToken(userId)

            // if(!token){
            //     throw new ApiError({statusCode: 404, options: {code: ApiErrorCode.NOT_FOUND, details: "The token for the user could not be found"}, message: "The Notification Token could not be found"})
            // }
            await this.notificationService.send({ from: userId, tokens: tokens, to: to })
        } catch (e) {
            if (e instanceof ApiError) {
                throw e
            }
            throw new ApiError({ statusCode: 500, message: "There was error processing your request", options: { code: ApiErrorCode.INTERNAL_SERVER_ERROR, details: "There was an error processing your request" } })
        }
    }
}