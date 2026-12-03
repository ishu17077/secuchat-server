export default interface ICacheService {
    setKey(id: string, data: string | object, options?: { duration: number }): Promise<void>
    getKey(id: string): Promise<string | object | null>
}