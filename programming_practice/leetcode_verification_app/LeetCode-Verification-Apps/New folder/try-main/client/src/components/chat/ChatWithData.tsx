import { useState, useRef, useEffect } from "react";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Bot, User, Send, Mic, Expand, Maximize2 } from "lucide-react";
import Chart from "chart.js/auto";

interface Message {
  id?: number;
  content: string;
  role: 'user' | 'assistant' | 'system';
  timestamp?: Date;
  visualizationData?: any;
}

interface ChatWithDataProps {
  datasetId?: number;
  initialMessages?: Message[];
  fullScreen?: boolean;
  onFullScreenToggle?: () => void;
  suggestedQuestions?: string[];
}

export default function ChatWithData({
  datasetId,
  initialMessages = [],
  fullScreen = false,
  onFullScreenToggle,
  suggestedQuestions = [
    "Show user flow bottlenecks",
    "Compare desktop vs. mobile metrics"
  ]
}: ChatWithDataProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages.length > 0 ? initialMessages : [
    {
      content: "Hello! I'm your data assistant. I can help you analyze your design data and find insights. What would you like to know?",
      role: "assistant",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const chartRefs = useRef<Map<number, HTMLCanvasElement>>(new Map());
  
  // WebSocket connection
  const { sendChatMessage, lastMessage, isConnected } = useWebSocket(datasetId, {
    onMessage: (data) => {
      if (data.type === 'message' && data.message.role === 'assistant') {
        setMessages(prev => [...prev, {
          id: data.message.id,
          content: data.message.content,
          role: data.message.role,
          timestamp: new Date(data.message.timestamp),
          visualizationData: data.message.visualizationData
        }]);
      }
    }
  });

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Create charts for messages with visualization data
  useEffect(() => {
    messages.forEach((message, index) => {
      if (message.visualizationData && chartRefs.current.has(index)) {
        const canvas = chartRefs.current.get(index);
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Check if there's already a chart instance on this canvas
            const chartInstance = Chart.getChart(canvas);
            if (chartInstance) {
              chartInstance.destroy();
            }
            
            // Create new chart
            new Chart(ctx, {
              type: message.visualizationData.type,
              data: message.visualizationData.data,
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    display: false
                  },
                  x: {
                    grid: {
                      display: false
                    }
                  }
                }
              }
            });
          }
        }
      }
    });
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;
    
    // Add user message to the chat
    const newMessage: Message = {
      content: inputValue,
      role: "user",
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    // Send message via WebSocket
    if (isConnected) {
      sendChatMessage(inputValue, datasetId);
    } else {
      // Fallback if WebSocket is not connected
      // Simulate AI response after a short delay
      setTimeout(() => {
        setMessages(prev => [...prev, {
          content: "I'm having trouble connecting to the server. Please try again later.",
          role: "assistant",
          timestamp: new Date()
        }]);
      }, 1000);
    }
    
    // Clear input
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestedQuestionClick = (question: string) => {
    setInputValue(question);
    // Focus the input
    const inputElement = document.getElementById('chat-input');
    if (inputElement) {
      inputElement.focus();
    }
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-neutral-200 flex flex-col h-[620px]">
      <CardHeader className="p-4 border-b border-neutral-200 flex justify-between items-center">
        <div className="flex items-center">
          <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center text-white">
            <Bot size={20} />
          </div>
          <div className="ml-2">
            <h3 className="font-medium text-neutral-800">DataChat AI</h3>
            <p className="text-xs text-neutral-500">Ask questions about your data</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onFullScreenToggle}
        >
          <Maximize2 size={18} />
        </Button>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div key={index} className={`flex items-start ${message.role === 'user' ? 'justify-end' : ''}`}>
            {message.role !== 'user' && (
              <div className="w-8 h-8 rounded-full bg-accent flex-shrink-0 flex items-center justify-center text-white">
                <Bot size={16} />
              </div>
            )}
            
            <div className={`${message.role === 'user' 
              ? 'mr-3 bg-primary p-3 rounded-lg rounded-tr-none max-w-[85%] text-white' 
              : 'ml-3 bg-neutral-100 p-3 rounded-lg rounded-tl-none max-w-[85%] text-neutral-800'}`}
            >
              <p className={`text-sm ${message.role === 'user' ? 'text-white' : 'text-neutral-800'}`}>
                {message.content.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < message.content.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </p>
              
              {/* If there are lists in the message, render them properly */}
              {message.content.includes('1.') && message.role === 'assistant' && (
                <ol className="list-decimal text-sm text-neutral-800 pl-5 mt-2">
                  {message.content.split('\n')
                    .filter(line => /^\d+\./.test(line))
                    .map((line, i) => (
                      <li key={i}>{line.replace(/^\d+\.\s/, '')}</li>
                    ))}
                </ol>
              )}
              
              {/* Render visualization if available */}
              {message.visualizationData && (
                <div className="mt-3 bg-white p-2 border border-neutral-200 rounded-lg">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-medium text-neutral-700">
                      {message.visualizationData.type === 'bar' 
                        ? 'Pain Points by Device Type' 
                        : 'Data Visualization'}
                    </h4>
                    <button className="text-xs text-primary">View Full</button>
                  </div>
                  <div className="h-24 mt-2">
                    <canvas 
                      ref={el => {
                        if (el) chartRefs.current.set(index, el);
                      }}
                    ></canvas>
                  </div>
                </div>
              )}
            </div>
            
            {message.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-neutral-300 flex-shrink-0 flex items-center justify-center">
                <User size={16} className="text-white" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </CardContent>
      
      <CardFooter className="p-4 border-t border-neutral-200">
        <div className="w-full">
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <Input
                id="chat-input"
                type="text"
                placeholder="Ask a question about your data..."
                className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-neutral-300"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <Button 
                variant="ghost" 
                size="icon"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              >
                <Mic size={18} />
              </Button>
            </div>
            <Button 
              className="px-4 py-2.5 rounded-lg bg-accent text-white flex items-center justify-center"
              onClick={handleSendMessage}
            >
              <Send size={18} />
            </Button>
          </div>
          <div className="flex items-center mt-2 text-xs text-neutral-500 justify-between">
            <span>
              Suggested: {suggestedQuestions.map((question, index) => (
                <span key={index}>
                  <button 
                    className="text-accent hover:underline focus:outline-none"
                    onClick={() => handleSuggestedQuestionClick(question)}
                  >
                    {question}
                  </button>
                  {index < suggestedQuestions.length - 1 && ' · '}
                </span>
              ))}
            </span>
            <span>AI powered by <a href="#" className="text-accent">DataInsight GPT</a></span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
