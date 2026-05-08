import { useState, useCallback, useEffect } from 'react';
import { queryHuggingFace } from '../utils/api';
import { getItem, setItem } from '../utils/storage';

const MAX_MESSAGES = 30;

export function useChat(getDashboardSummary) {
  const [messages, setMessages] = useState(() => getItem('chat_messages', []));
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Persist messages
  useEffect(() => {
    setItem('chat_messages', messages.slice(-MAX_MESSAGES));
  }, [messages]);

  const sendMessage = useCallback(async (userText) => {
    if (!userText.trim()) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: userText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const dashboardData = getDashboardSummary ? getDashboardSummary() : 'No data available.';

      const systemPrompt = `You are a helpful assistant for a Space Dashboard application. You can ONLY answer questions using the dashboard data provided below. Do NOT use any external knowledge or make up information. If the user asks something that cannot be answered from the dashboard data, politely say: "I can only answer questions about the ISS tracking data and news articles shown on this dashboard."

DASHBOARD DATA:
${dashboardData}

Important rules:
- Only use the data provided above
- Be concise and helpful
- Format numbers nicely
- If asked about ISS, use the ISS data above
- If asked about news, use the news articles above
- Do NOT answer general knowledge questions`;

      const response = await queryHuggingFace(systemPrompt, userText.trim());

      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errorMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Sorry, I encountered an error: ${err.message}. Please try again.`,
        timestamp: new Date().toISOString(),
        isError: true,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  }, [getDashboardSummary]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setItem('chat_messages', []);
  }, []);

  return {
    messages,
    isTyping,
    isOpen,
    setIsOpen,
    sendMessage,
    clearChat,
  };
}
