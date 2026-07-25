import { WebSocket } from 'ws';

export class HeartbeatManager {
    private readonly clients: Map<WebSocket, number> = new Map();
    private readonly interval: number = 30000; // 30 seconds

    constructor() {
        setInterval(() => this.checkHeartbeats(), this.interval);
    }

    addClient(ws: WebSocket) {
        this.clients.set(ws, Date.now());

        ws.on('pong', () => {
            this.clients.set(ws, Date.now());
        });

        ws.on('close', () => {
            this.clients.delete(ws);
        });
    }

    private checkHeartbeats() {
        const now = Date.now();
        this.clients.forEach((lastPing, ws) => {
            if (now - lastPing > this.interval * 2) {
                ws.terminate();
                this.clients.delete(ws);
            } else {
                ws.ping();
            }
        });
    }
}
