import type ServiceAccount from "../../shared/models/service_account.js"

export default interface ITokenService {
    validate(token: string): Promise<string>
}