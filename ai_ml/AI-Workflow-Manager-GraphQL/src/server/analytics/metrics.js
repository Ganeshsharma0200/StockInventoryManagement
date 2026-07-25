import { EventEmitter } from 'events';

class MetricsCollector extends EventEmitter {
    constructor() {
        super();
        this.metrics = {
            modelUsage: new Array(20).fill(0),
            successRate: 0,
            totalCalls: 0
        };
        this.startCollection();
    }

    startCollection() {
        setInterval(() => {
            this.collectMetrics();
        }, 2000);
    }

    async collectMetrics() {
        try {
            // Simulate metrics collection
            const newUsage = Math.floor(Math.random() * 100);
            this.metrics.modelUsage.push(newUsage);
            this.metrics.modelUsage = this.metrics.modelUsage.slice(-20);
            
            this.emit('metrics_update', {
                currentUsage: newUsage,
                metrics: this.metrics
            });
        } catch (error) {
            console.error('Metrics collection failed:', error);
        }
    }
}

export const metricsCollector = new MetricsCollector();
