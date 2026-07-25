/**
 * MadyAI – WebSocket Service
 *
 * Manages the WebSocket connection to the Python FastAPI backend with
 * automatic reconnection and an event-emitter interface.
 */

import { WS_URL, RECONNECT_MAX_DELAY, RECONNECT_INITIAL_DELAY } from '../utils/constants';

export interface WsOutgoingMessage {
  type: 'chat' | 'voice' | 'command' | 'state';
  data: any;
  timestamp: string;
}

export interface WsIncomingMessage {
  type: 'chunk' | 'done' | 'error' | 'state' | 'audio';
  data: any;
}

type MessageHandler = (msg: WsIncomingMessage) => void;
type VoidHandler = () => void;

export class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectDelay: number = RECONNECT_INITIAL_DELAY;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = true;

  private messageHandlers: Set<MessageHandler> = new Set();
  private connectHandlers: Set<VoidHandler> = new Set();
  private disconnectHandlers: Set<VoidHandler> = new Set();

  constructor(url: string = WS_URL) {
    this.url = url;
  }

  /* ---- Connection ---- */

  connect(): void {
    this.shouldReconnect = true;
    this.createSocket();
  }

  disconnect(): void {
    this.shouldReconnect = false;
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /* ---- Send ---- */

  send(type: WsOutgoingMessage['type'], data: any): void {
    if (!this.isConnected()) {
      console.warn('[WS] Cannot send – not connected');
      return;
    }
    const msg: WsOutgoingMessage = {
      type,
      data,
      timestamp: new Date().toISOString(),
    };
    this.ws!.send(JSON.stringify(msg));
  }

  sendChat(message: string): void {
    this.send('chat', { message });
  }

  /* ---- Event Registration ---- */

  onMessage(callback: MessageHandler): void {
    this.messageHandlers.add(callback);
  }

  offMessage(callback: MessageHandler): void {
    this.messageHandlers.delete(callback);
  }

  onConnect(callback: VoidHandler): void {
    this.connectHandlers.add(callback);
  }

  onDisconnect(callback: VoidHandler): void {
    this.disconnectHandlers.add(callback);
  }

  /* ---- Internal ---- */

  private createSocket(): void {
    try {
      this.ws = new WebSocket(this.url);
    } catch (err) {
      console.error('[WS] Failed to create WebSocket:', err);
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      console.log('[WS] Connected');
      this.reconnectDelay = RECONNECT_INITIAL_DELAY;
      this.connectHandlers.forEach((h) => h());
    };

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const msg: WsIncomingMessage = JSON.parse(event.data);
        this.messageHandlers.forEach((h) => h(msg));
      } catch (err) {
        console.error('[WS] Failed to parse message:', err);
      }
    };

    this.ws.onerror = (err: Event) => {
      console.error('[WS] Error:', err);
    };

    this.ws.onclose = () => {
      console.log('[WS] Disconnected');
      this.ws = null;
      this.disconnectHandlers.forEach((h) => h());
      this.scheduleReconnect();
    };
  }

  private scheduleReconnect(): void {
    if (!this.shouldReconnect) return;

    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
    }

    console.log(`[WS] Reconnecting in ${this.reconnectDelay}ms …`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.createSocket();
    }, this.reconnectDelay);

    // Exponential backoff capped at max.
    this.reconnectDelay = Math.min(this.reconnectDelay * 2, RECONNECT_MAX_DELAY);
  }
}
