import { param } from "express-validator"

export const notifyValidationRules = () => {
    return [
        param("to").isString().isLength({ min: 3, max: 10 })
    ]
} 