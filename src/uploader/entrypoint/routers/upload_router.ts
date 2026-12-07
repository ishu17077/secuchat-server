import express, { type NextFunction } from "express"
import UploadController from "../controllers/upload_controller.js"
import { retrieveValidation, uploadValidation, validate } from "../../helpers/validators.js"
import TokenValidator from "../../helpers/token_validator.js"
import FirebaseTokenService from "../../data/services/firebase_token_service.js"
import type ServiceAccount from "../../../shared/models/service_account.js"
import type ITokenService from "../../services/itoken_service.js"
import type ICloudStorage from "../../services/icloud_storage.js"
import UploadFileUseCase from "../../usecase/upload_file_usecase.js"
import RetrieveFileUseCase from "../../usecase/retrieve_file_usecase.js"
import type IUploaderRepository from "../../services/iuploader_repository.js"

export default class UploadRouter {
    public static configure(tokenValidator: TokenValidator, cloudStorage: ICloudStorage, uploaderRepository: IUploaderRepository): express.Router {
        const router = express.Router()
        let controller = UploadRouter.composeController(cloudStorage, uploaderRepository)
        router.post("/upload", uploadValidation(), validate,
            (req: express.Request, res: express.Response, next: express.NextFunction) => tokenValidator.validate(req, res, next),
            (req: express.Request, res: express.Response, next: NextFunction) => controller.upload(req, res, next))
        router.get("/retrieve/:id", retrieveValidation(), validate, (req: express.Request, res: express.Response, next: express.NextFunction) => tokenValidator.validate(req, res, next), (req: express.Request, res: express.Response, next: express.NextFunction) => controller.retrieve(req, res, next))
        return router
    }

    private static composeController(cloudStorage: ICloudStorage, uploaderRepository: IUploaderRepository): UploadController {
        const uploadFileUseCase = new UploadFileUseCase(cloudStorage, uploaderRepository)
        const retrieveFileUseCase = new RetrieveFileUseCase(cloudStorage, uploaderRepository)
        const controller = new UploadController(uploadFileUseCase, retrieveFileUseCase)
        return controller
    }
}