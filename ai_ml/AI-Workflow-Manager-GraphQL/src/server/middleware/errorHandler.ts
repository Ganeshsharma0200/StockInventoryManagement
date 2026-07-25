import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export class AppError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public isOperational: boolean = true
    ) {
        super(message);
    }
}

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (err instanceof AppError) {
        logger.error('Operational error:', err);
        return res.status(err.statusCode).json({
            status: 'error',
            message: err.message
        });
    }

    logger.error('Unhandled error:', err);
    return res.status(500).json({
        status: 'error',
        message: 'Internal server error'
    });
};
