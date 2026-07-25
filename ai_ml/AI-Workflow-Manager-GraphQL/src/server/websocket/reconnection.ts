export class WSReconnectionManager {
    private ws: WebSocket | null = null;
    private retryCount = 0;
    private maxRetries = 5;
    private baseDelay = 1000;
    private url: string;

    constructor(url: string) {
        this.url = url;
        this.connect();
    }

    private connect() {
        this.ws = new WebSocket(this.url);
        this.ws.onclose = this.handleClose.bind(this);
        this.ws.onerror = this.handleError.bind(this);
    }

    private handleClose() {
        if (this.retryCount < this.maxRetries) {
            const delay = this.baseDelay * Math.pow(2, this.retryCount);
            setTimeout(() => {
                this.retryCount++;
                this.connect();
            }, delay);
        }
    }

    private handleError(error: Event) {
        console.error('WebSocket error:', error);
    }

    public reset() {
        this.retryCount = 0;
    }
}
