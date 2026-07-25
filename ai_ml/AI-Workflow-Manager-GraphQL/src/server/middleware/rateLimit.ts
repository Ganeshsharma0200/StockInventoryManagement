import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redis } from '../services/cache';

export const createRateLimiter = (endpoint: string, options: any) => {
    return rateLimit({
        store: new RedisStore({
            prefix: `rate-limit:${endpoint}:`,
            client: redis
        }),
        windowMs: options.windowMs || 15 * 60 * 1000, // 15 minutes
        max: options.max || 100,
        message: {
            error: `Too many requests for ${endpoint}, please try again later`
        },
        keyGenerator: (req) => {
            return req.user?.id || req.ip;
        }
    });
};

export const rateLimiters = {
    '/api/workflow/execute': createRateLimiter('workflow-execute', {
        windowMs: 60 * 1000, // 1 minute
        max: 5
    }),
    '/api/models': createRateLimiter('models', {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100
    })
};
