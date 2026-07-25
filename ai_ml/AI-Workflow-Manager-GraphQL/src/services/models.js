export class ModelRegistry {
    constructor() {
        this.models = new Map();
    }

    registerModel(config) {
        const { name, endpoint, type, apiKey } = config;
        
        this.models.set(name, {
            endpoint,
            type,
            apiKey,
            status: 'active',
            lastUsed: null,
            metrics: {
                totalCalls: 0,
                successRate: 100,
                averageLatency: 0
            }
        });
    }

    async callModel(name, input) {
        const model = this.models.get(name);
        if (!model) throw new Error(`Model ${name} not found`);

        const startTime = Date.now();
        try {
            const response = await fetch(model.endpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${model.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(input)
            });

            model.metrics.totalCalls++;
            model.metrics.averageLatency = 
                (model.metrics.averageLatency * (model.metrics.totalCalls - 1) + 
                (Date.now() - startTime)) / model.metrics.totalCalls;
            
            model.lastUsed = new Date();
            return await response.json();
        } catch (error) {
            model.metrics.successRate = 
                ((model.metrics.successRate * model.metrics.totalCalls) - 1) / 
                model.metrics.totalCalls;
            throw error;
        }
    }
}
