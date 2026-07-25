import prometheus from 'prom-client';
import { Express } from 'express';

const collectDefaultMetrics = prometheus.collectDefaultMetrics;
const register = new prometheus.Registry();

collectDefaultMetrics({ register });

// Custom metrics
const httpRequestDurationMicroseconds = new prometheus.Histogram({
    name: 'http_request_duration_ms',
    help: 'Duration of HTTP requests in ms',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.1, 5, 15, 50, 100, 500]
});

register.registerMetric(httpRequestDurationMicroseconds);

export const setupMonitoring = (app: Express) => {
    app.get('/metrics', async (req, res) => {
        res.set('Content-Type', register.contentType);
        res.end(await register.metrics());
    });

    return (req: any, res: any, next: any) => {
        const start = Date.now();
        res.on('finish', () => {
            const duration = Date.now() - start;
            httpRequestDurationMicroseconds
                .labels(req.method, req.route?.path || req.path, res.statusCode.toString())
                .observe(duration);
        });
        next();
    };
};
