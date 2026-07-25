import { WebSocket } from 'ws';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export const secureWebSocket = (ws: WebSocket, req: any) => {
    const token = req.headers['sec-websocket-protocol'];
    
    try {
        const decoded = jwt.verify(token, config.jwt.secret);
        ws.authorized = true;
        ws.user = decoded;
    } catch (error) {
        ws.authorized = false;
        ws.close(1008, 'Invalid token');
    }

    ws.on('message', (message: string) => {
        if (!ws.authorized) {
            ws.close(1008, 'Unauthorized');
            return;
        }
        // Handle message
    });
};
