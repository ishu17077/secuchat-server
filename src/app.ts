import express from "express"
import dotenv from "dotenv"
import morgan from "morgan"
import CompositionRoot from "./composition_root.js"
import { ApiSuccess } from "./shared/models/api_success.js"
import { ApiError, ApiErrorCode, ApiErrorDirectory } from "./shared/models/api_error.js"
import { errorHandler } from "./shared/middleware/global_error_handler.js"

dotenv.config()

const PORT = process.env.PORT ?? 3000
const app = express()

app.use(morgan("combined"))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
CompositionRoot.configure()

app.get("/", (_req, res) => {
    res.status(200).json(new ApiSuccess({ message: "All good", statusCode: 200, success: true, data: { status: "ok", service: "secuchat-uploader-service" } }))
})

app.get("/health", (_req, res) => {
    res.status(200).json(new ApiSuccess({ data: { status: "healthy" }, message: "All functions operational", statusCode: 200, success: true }))
})

app.use("/api", CompositionRoot.uploadRouter())


app.all("/{*splat}", (_req, _res, next) => {
    next(new ApiError({ message: "Error 404", options: { code: ApiErrorCode.NOT_FOUND }, statusCode: 404 }))
})

app.use(errorHandler)

// CompositionRoot.startNotificationService()

app.listen(PORT, (err: any) => {
    if (err) {
        return console.error("Error starting the server:", err)
    }
    console.log(`[${new Date().toISOString()}] Listening to port: ${PORT}`)
})


console.log(`[${new Date().toLocaleString()}] Notification service started`)
