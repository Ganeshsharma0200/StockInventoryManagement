export class AnalyticsService {
    constructor(wsConnection) {
        this.wsConnection = wsConnection;
        this.charts = new Map();
    }

    startMonitoring(interval = 5000) {
        setInterval(() => this.updateMetrics(), interval);
    }

    async updateMetrics() {
        try {
            const response = await fetch('/api/analytics/real-time');
            const data = await response.json();
            this.wsConnection.send(JSON.stringify({
                type: 'analytics_update',
                data
            }));
        } catch (error) {
            console.error('Analytics update failed:', error);
        }
    }
}
