/// <reference lib="webworker" />
/// <reference lib="es2020" />
/// <reference path="../types/workbox.d.ts" />

declare const self: ServiceWorkerGlobalScope & typeof globalThis;

import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, NetworkFirst } from 'workbox-strategies';
import { Queue } from 'workbox-background-sync';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

interface ExtendedServiceWorkerGlobalScope extends ServiceWorkerGlobalScope {
    __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
}

class ServiceWorkerError extends Error {
    constructor(message: string, public readonly code: string) {
        super(message);
        this.name = 'ServiceWorkerError';
    }
}

interface QueueItem {
    retries: number;
    lastAttempt: number;
}

const requestQueue = new Map<string, QueueItem>();

const backgroundQueue = new Queue('apiQueue', {
    maxRetentionTime: 24 * 60
});

try {
    precacheAndRoute([
        ...((self.__WB_MANIFEST || []) as Array<{ url: string, revision: string | null }>),
        { url: '/offline.html', revision: null }
    ]);
} catch (error) {
    console.error('Precache failed:', error);
    precacheAndRoute([{ url: '/offline.html', revision: null }]);
}

registerRoute(
    ({ url }) => url.pathname.startsWith('/api'),
    new NetworkFirst({
        cacheName: 'api-cache',
        plugins: [
            new CacheableResponsePlugin({
                statuses: [0, 200, 304]
            }),
            new ExpirationPlugin({
                maxEntries: 50,
                maxAgeSeconds: 30 * 24 * 60 * 60
            })
        ]
    })
);

registerRoute(
    ({ request }) => ['image', 'style', 'script', 'font'].includes(request.destination),
    new StaleWhileRevalidate({
        cacheName: 'static-resources',
        plugins: [
            new ExpirationPlugin({
                maxEntries: 100,
                maxAgeSeconds: 7 * 24 * 60 * 60,
                purgeOnQuotaError: true
            })
        ]
    })
);

self.addEventListener('push', (event: PushEvent) => {
    if (!event.data) {
        console.error('Push event received but no data');
        return;
    }

    try {
        const data = event.data.json();
        if (!data?.title) {
            throw new Error('Push notification requires a title');
        }

        const options: NotificationOptions = {
            body: data.body || 'New notification',
            icon: data.icon || '/default-icon.png',
            badge: data.badge || '/default-badge.png',
            data: {
                workflowId: data.workflowId || null,
                timestamp: new Date().toISOString(),
                type: data.type || 'default'
            },
            requireInteraction: true,
            actions: [
                {
                    action: 'view',
                    title: 'View Details'
                },
                {
                    action: 'dismiss',
                    title: 'Dismiss'
                }
            ]
        };

        event.waitUntil(
            (async () => {
                try {
                    // Show notification first
                    await self.registration.showNotification(data.title, options);

                    // Send analytics with proper headers and timeout
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 5000);

                    await fetch('/api/analytics/notification', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-Client-Type': 'service-worker'
                        },
                        body: JSON.stringify({
                            type: 'notification_shown',
                            workflowId: data.workflowId,
                            timestamp: new Date().toISOString()
                        }),
                        signal: controller.signal
                    }).finally(() => clearTimeout(timeoutId));

                } catch (error) {
                    if (error.name === 'AbortError') {
                        console.error('Analytics request timed out');
                    } else {
                        console.error('Failed to handle notification:', error);
                        // Add to background sync queue for retry
                        await backgroundQueue.pushRequest({
                            request: new Request('/api/analytics/notification', {
                                method: 'POST',
                                body: JSON.stringify({
                                    type: 'notification_shown',
                                    workflowId: data.workflowId,
                                    retryAttempt: true
                                })
                            })
                        });
                    }
                }
            })()
        );
    } catch (error) {
        console.error('Failed to process push event:', error);
    }
});

self.addEventListener('notificationclick', (event: NotificationEvent) => {
    event.notification.close();
    const { workflowId, type } = event.notification.data || {};

    event.waitUntil(
        (async () => {
            try {
                const allClients = await clients.matchAll({
                    type: 'window',
                    includeUncontrolled: true
                });

                for (const client of allClients) {
                    if (client.url.includes(workflowId)) {
                        await client.focus();
                        return;
                    }
                }

                await clients.openWindow(`/workflow/${workflowId}`);

                await fetch('/api/analytics/notification-interaction', {
                    method: 'POST',
                    body: JSON.stringify({
                        type: 'notification_clicked',
                        workflowId,
                        action: event.action
                    })
                });
            } catch (error) {
                console.error('Failed to handle notification click:', error);
            }
        })()
    );
});

self.addEventListener('sync', (event: SyncEvent) => {
    if (event.tag === 'update-analytics') {
        event.waitUntil(
            (async () => {
                try {
                    await fetch('/api/analytics/sync');
                } catch (error) {
                    console.error('Periodic sync failed:', error);
                }
            })()
        );
    } else if (event.tag === 'cleanup-request-queue') {
        event.waitUntil(
            (async () => {
                const now = Date.now();
                for (const [url, item] of requestQueue.entries()) {
                    if (now - item.lastAttempt > 24 * 60 * 60 * 1000) {
                        requestQueue.delete(url);
                    }
                }
                console.log('Request queue cleanup done.');
            })()
        );
    }
});

// Optional: Cleanup during activate
self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const now = Date.now();
            for (const [url, item] of requestQueue.entries()) {
                if (now - item.lastAttempt > 24 * 60 * 60 * 1000) {
                    requestQueue.delete(url);
                }
            }
            console.log('Request queue cleaned up during activate.');
        })()
    );
});
