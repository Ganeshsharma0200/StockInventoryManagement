import Redis from 'ioredis';
import { logger } from '../utils/logger';

export class CacheService {
    private redis: Redis;
    private defaultTTL: number = 3600; // 1 hour

    constructor() {
        this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
        this.redis.on('error', (error) => logger.error('Redis error:', error));
    }

    async get(key: string) {
        try {
            const data = await this.redis.get(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            logger.error('Cache get error:', error);
            return null;
        }
    }

    async set(key: string, value: any, ttl: number = this.defaultTTL) {
        try {
            await this.redis.setex(key, ttl, JSON.stringify(value));
        } catch (error) {
            logger.error('Cache set error:', error);
        }
    }
}
