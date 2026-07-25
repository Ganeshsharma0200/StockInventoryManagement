import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
    server: {
        port: process.env.PORT || 3000,
        env: process.env.NODE_ENV || 'development'
    },
    db: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-workflow'
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret',
        expiration: process.env.JWT_EXPIRATION || '30d'
    },
    ai: {
        openai: process.env.OPENAI_API_KEY,
        deepseek: process.env.DEEPSEEK_API_KEY,
        gemini: process.env.GEMINI_API_KEY
    },
    rateLimit: {
        window: process.env.RATE_LIMIT_WINDOW || '15m',
        max: parseInt(process.env.RATE_LIMIT_MAX || '100')
    },
    ws: {
        heartbeat: parseInt(process.env.WS_HEARTBEAT_INTERVAL || '30000')
    }
};
