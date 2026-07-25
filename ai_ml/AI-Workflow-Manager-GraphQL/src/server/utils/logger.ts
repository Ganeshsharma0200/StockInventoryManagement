import winston from 'winston';
import { config } from '../config';

export const logger = winston.createLogger({
    level: config.server.env === 'development' ? 'debug' : 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' })
    ]
});

if (config.server.env === 'development') {
    logger.add(new winston.transports.Console({
        format: winston.format.simple()
    }));
}

export const monitor = {
    trackEvent: (name: string, properties?: any) => {
        logger.info(name, { ...properties, type: 'event' });
    },
    trackError: (error: Error, context?: any) => {
        logger.error(error.message, { 
            stack: error.stack,
            ...context,
            type: 'error'
        });
    }
};
