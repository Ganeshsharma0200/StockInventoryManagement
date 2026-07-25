import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { router as v1Router } from './routes';
import { connectDB } from './database';
import { ModelRegistry } from './services/models';
import { AgentSystem } from './services/agents';
import { setupMonitoring } from './monitoring/metrics';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

// Initialize services
export const modelRegistry = new ModelRegistry();
export const agentSystem = new AgentSystem();

// Security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

app.use(cors());
app.use(express.json());

// API versioning
app.use('/api/v1', v1Router);
app.use('/metrics', setupMonitoring(app));

app.use(express.static('public'));

// WebSocket handling
wss.on('connection', (ws) => {
    ws.on('message', (message) => {
        // Handle real-time collaboration
        wss.clients.forEach(client => {
            if (client !== ws) {
                client.send(message.toString());
            }
        });
    });
});

// Error handling
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});

export { app };
