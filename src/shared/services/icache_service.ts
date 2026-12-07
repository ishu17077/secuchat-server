export default interface ICacheService {
    /**
     * 
     * @param id 
     * @param data 
     * @param options.duration - duration to expire in seconds
     */
    setKey(id: string, data: string | object, options?: { duration: number }): Promise<void>
    getKey(id: string): Promise<string | object | null>
}