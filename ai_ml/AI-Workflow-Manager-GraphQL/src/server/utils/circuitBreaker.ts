import CircuitBreaker from 'opossum';
import { logger } from './logger';

export const createCircuitBreaker = (operation: Function, options = {}) => {
    const defaultOptions = {
        timeout: 3000,
        errorThresholdPercentage: 50,
        resetTimeout: 30000,
        name: 'defaultBreaker'
    };

    const breaker = new CircuitBreaker(operation, {
        ...defaultOptions,
        ...options
    });

    breaker.on('open', () => {
        logger.warn(`Circuit Breaker ${breaker.name} is open`);
    });

    breaker.on('halfOpen', () => {
        logger.info(`Circuit Breaker ${breaker.name} is half open`);
    });

    breaker.on('close', () => {
        logger.info(`Circuit Breaker ${breaker.name} is closed`);
    });

    return breaker;
};
