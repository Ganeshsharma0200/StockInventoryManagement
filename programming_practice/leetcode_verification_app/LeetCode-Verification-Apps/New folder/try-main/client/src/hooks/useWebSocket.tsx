import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface WebSocketOptions {
  onMessage?: (data: any) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (error: Event) => void;
  autoReconnect?: boolean;
}

export function useWebSocket(datasetId?: number, options: WebSocketOptions = {}) {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any>(null);
  const { user } = useAuth();

  const { onMessage, onOpen, onClose, onError, autoReconnect = true } = options;

  // Connect to WebSocket server
  const connect = useCallback(() => {
    if (!user) return; // Only connect if user is authenticated
    
    // Determine WebSocket URL based on current protocol
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      
      // Send authentication message
      ws.send(JSON.stringify({
        type: 'auth',
        userId: user.id
      }));
      
      // If datasetId is provided, subscribe to it
      if (datasetId) {
        ws.send(JSON.stringify({
          type: 'subscribe',
          datasetId
        }));
      }
      
      if (onOpen) onOpen();
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setLastMessage(data);
        if (onMessage) onMessage(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
    
    ws.onclose = (event) => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      setSocket(null);
      
      if (onClose) onClose();
      
      // Auto reconnect if enabled
      if (autoReconnect) {
        setTimeout(() => {
          if (user) connect();
        }, 3000);
      }
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      if (onError) onError(error);
    };
    
    setSocket(ws);
    
    // Clean up function
    return () => {
      ws.close();
    };
  }, [user, datasetId, onMessage, onOpen, onClose, onError, autoReconnect]);

  // Connect on component mount and when dependencies change
  useEffect(() => {
    const cleanup = connect();
    return () => {
      if (cleanup) cleanup();
    };
  }, [connect]);

  // Send message through WebSocket
  const sendMessage = useCallback((data: any) => {
    if (socket && isConnected) {
      socket.send(JSON.stringify(data));
      return true;
    }
    return false;
  }, [socket, isConnected]);

  // Send chat message through WebSocket
  const sendChatMessage = useCallback((content: string, dataset?: number) => {
    if (!user || !socket || !isConnected) return false;
    
    const messageData = {
      type: 'chat',
      content,
      datasetId: dataset || datasetId
    };
    
    return sendMessage(messageData);
  }, [user, socket, isConnected, datasetId, sendMessage]);

  return {
    socket,
    isConnected,
    lastMessage,
    sendMessage,
    sendChatMessage,
    connect
  };
}
