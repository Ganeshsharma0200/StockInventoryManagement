declare module 'workbox-precaching' {
    export function precacheAndRoute(entries: Array<string | { revision: string | null; url: string }>): void;
}

declare module 'workbox-routing' {
    export function registerRoute(
        match: ({ url, request }: { url: URL; request: Request }) => boolean,
        handler: any
    ): void;
}

declare module 'workbox-strategies' {
    export class NetworkFirst {
        constructor(options?: { cacheName: string; plugins: any[] });
    }
    export class StaleWhileRevalidate {
        constructor(options?: { cacheName: string; plugins: any[] });
    }
}

declare module 'workbox-background-sync' {
    export class Queue {
        constructor(name: string, options?: { maxRetentionTime?: number });
    }
}

declare module 'workbox-expiration' {
    export class ExpirationPlugin {
        constructor(config: {
            maxEntries?: number;
            maxAgeSeconds?: number;
            purgeOnQuotaError?: boolean;
        });
    }
}

declare module 'workbox-cacheable-response' {
    export class CacheableResponsePlugin {
        constructor(config: { statuses: number[] });
    }
}
