import type { Request, Response, NextFunction } from "express";
import type NotificationSendUseCase from "../../usecase/notification_send_usecase.js";
import { ApiSuccess } from "../../../shared/models/api_success.js";

export default class NotificationController {
    constructor(private readonly notificationSendUseCase: NotificationSendUseCase) { }

    //! remember as infra grows this will be a queue later
    public async notify(req: Request, res: Response, next: NextFunction) {
        const userId = req.userId!
        const to = req.params["to"]! as string
        await this.notificationSendUseCase.execute(userId, to)
        return res.status(200).json(new ApiSuccess({ message: "Notification sent successfully", data: null, statusCode: 200, success: true }))
    }
}