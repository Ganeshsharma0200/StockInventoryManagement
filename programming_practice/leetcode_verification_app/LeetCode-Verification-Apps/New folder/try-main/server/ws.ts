import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import { storage } from "./storage";

interface WSClient {
  ws: WebSocket;
  userId: number | null;
  datasetId: number | null;
}

export function setupWebSocketServer(httpServer: Server) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients: WSClient[] = [];
  
  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    
    // Add new client with default unidentified state
    const client: WSClient = {
      ws,
      userId: null,
      datasetId: null
    };
    
    clients.push(client);
    
    // Handle messages from clients
    ws.on('message', async (message: string) => {
      try {
        const data = JSON.parse(message);
        
        // Handle authentication
        if (data.type === 'auth') {
          client.userId = data.userId;
          console.log(`Client authenticated with userId: ${client.userId}`);
        }
        
        // Handle dataset subscription
        if (data.type === 'subscribe' && data.datasetId && client.userId) {
          // Verify user has access to this dataset
          const dataset = await storage.getDataset(data.datasetId);
          if (dataset && dataset.userId === client.userId) {
            client.datasetId = data.datasetId;
            console.log(`Client subscribed to dataset: ${client.datasetId}`);
          }
        }
        
        // Handle chat messages
        if (data.type === 'chat' && client.userId && client.datasetId) {
          // Create message in storage
          const message = await storage.createMessage({
            userId: client.userId,
            content: data.content,
            role: 'user',
            datasetId: client.datasetId,
          });
          
          // Broadcast to all clients viewing this dataset
          broadcastToDataset(client.datasetId, {
            type: 'message',
            message
          });
          
          // Generate AI response (in a real system, this would call an AI service)
          setTimeout(async () => {
            const aiResponse = generateAIResponse(data.content);
            
            // Store AI response
            const aiMessage = await storage.createMessage({
              userId: client.userId,
              content: aiResponse.content,
              role: 'assistant',
              datasetId: client.datasetId,
              visualizationData: aiResponse.visualizationData,
            });
            
            // Broadcast AI response
            broadcastToDataset(client.datasetId, {
              type: 'message',
              message: aiMessage
            });
          }, 1000);
        }
        
        // Handle insight creation (when AI generates insight)
        if (data.type === 'insight' && client.userId && client.datasetId) {
          const insight = await storage.createInsight({
            type: data.insightType,
            description: data.description,
            confidence: data.confidence,
            datasetId: client.datasetId,
            source: data.source,
            starred: false
          });
          
          // Broadcast new insight to all clients viewing this dataset
          broadcastToDataset(client.datasetId, {
            type: 'insight',
            insight
          });
        }
      } catch (err) {
        console.error('Error processing WebSocket message:', err);
      }
    });
    
    // Handle client disconnection
    ws.on('close', () => {
      const index = clients.findIndex(c => c.ws === ws);
      if (index !== -1) {
        clients.splice(index, 1);
        console.log('WebSocket client disconnected');
      }
    });
    
    // Send welcome message
    ws.send(JSON.stringify({
      type: 'system',
      message: 'Connected to DataInsight WebSocket server'
    }));
  });
  
  // Function to broadcast message to all clients viewing a specific dataset
  function broadcastToDataset(datasetId: number, data: any) {
    clients.forEach(client => {
      if (client.datasetId === datasetId && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(data));
      }
    });
  }
  
  // Mock AI response generator
  function generateAIResponse(userMessage: string): { content: string, visualizationData?: any } {
    // Simple keyword-based response
    if (userMessage.toLowerCase().includes('pain points')) {
      return {
        content: "Based on your latest usability testing data, the top 3 pain points reported by users were:\n\n1. Navigation confusion in the checkout process (mentioned by 68% of users)\n2. Difficulty finding product filters on mobile (mentioned by 52% of users)\n3. Form validation errors are not clearly communicated (mentioned by 47% of users)\n\nWould you like me to suggest potential solutions based on these findings?",
      };
    } else if (userMessage.toLowerCase().includes('suggest solution') || userMessage.toLowerCase().includes('visualization')) {
      return {
        content: "Here are my recommended solutions:\n\n1. Checkout Navigation: Implement a progress indicator with clear steps. Testing shows this improves completion rates by ~24%.\n\n2. Mobile Filters: Add a persistent filter button that remains visible during scrolling. Similar implementations increased filter usage by 38%.\n\n3. Form Validation: Implement inline validation with clear error states. This reduced form abandonment by 17% in similar cases.",
        visualizationData: {
          type: 'bar',
          data: {
            labels: ['Desktop', 'Mobile', 'Tablet'],
            datasets: [
              {
                label: 'Navigation Issues',
                data: [42, 68, 48],
                backgroundColor: '#3B82F6'
              },
              {
                label: 'Filter Problems',
                data: [28, 52, 35],
                backgroundColor: '#10B981'
              },
              {
                label: 'Form Validation',
                data: [47, 45, 39],
                backgroundColor: '#8B5CF6'
              }
            ]
          }
        }
      };
    } else if (userMessage.toLowerCase().includes('user engagement') || userMessage.toLowerCase().includes('metrics')) {
      return {
        content: "Looking at your user engagement metrics, I notice a few interesting patterns:\n\n- User engagement peaks on Tuesdays and Wednesdays, dropping 32% on weekends\n- Session duration is highest between 2-4pm local time\n- Mobile users spend 24% less time but complete tasks 12% faster than desktop users\n\nWould you like me to analyze any specific aspect of these metrics in more detail?",
        visualizationData: {
          type: 'line',
          data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
              {
                label: 'User Engagement',
                data: [78, 92, 94, 85, 73, 58, 63],
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
              }
            ]
          }
        }
      };
    } else {
      return {
        content: "I'm here to help analyze your design data. You can ask me about user metrics, usability testing results, design performance, or any patterns in your data. What would you like to know?"
      };
    }
  }

  return wss;
}
