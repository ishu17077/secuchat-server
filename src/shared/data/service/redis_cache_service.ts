
import type ICacheService from "../../services/icache_service.js";
import type { RedisClientType } from "@redis/client";

export default class RedisCacheService implements ICacheService {
    constructor(private readonly redisClient: RedisClientType) { }
    public async setKey(id: string, data: string | object, options?: { duration: number }): Promise<void> {
        await this.redisClient.SET(id, typeof data === "string" ? data : JSON.stringify(data), options ? { expiration: { type: "EX", value: options.duration } } : {})
    }
    public async getKey(id: string): Promise<string | object | null> {
        try{
        const data = await this.redisClient.get(id)
        if (data == null) {
            return null
        }
        return JSON.parse(data)
        }catch(e){
            return null;
        }
    }

}