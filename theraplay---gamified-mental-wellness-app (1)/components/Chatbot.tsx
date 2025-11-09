
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { getChatResponse } from '../services/geminiService';
import { SendIcon } from './icons';

interface ChatbotProps {
  chatHistory: ChatMessage[];
  setChatHistory: (history: ChatMessage[]) => void;
}

export const Chatbot: React.FC<ChatbotProps> = ({ chatHistory, setChatHistory }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: input.trim() }] };
    const updatedHistory = [...chatHistory, userMessage];
    setChatHistory(updatedHistory);
    setInput('');
    setIsLoading(true);

    try {
        const responseText = await getChatResponse(chatHistory, input.trim());
        const modelMessage: ChatMessage = { role: 'model', parts: [{ text: responseText }] };
        setChatHistory([...updatedHistory, modelMessage]);
    } catch (error) {
        console.error("Chatbot send error:", error);
        const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "Sorry, something went wrong." }] };
        setChatHistory([...updatedHistory, errorMessage]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen p-4 pb-20 bg-gray-900 max-w-lg mx-auto">
      <header className="text-center mb-4">
        <h2 className="text-2xl font-bold text-purple-300">Chat with Spark</h2>
      </header>
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {chatHistory.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
              <p style={{ whiteSpace: 'pre-wrap' }}>{msg.parts[0].text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-gray-700 text-gray-200 rounded-bl-none">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse-fast"></div>
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse-fast animation-delay-200"></div>
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse-fast animation-delay-400"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
          className="flex-grow bg-gray-800 border border-gray-700 rounded-full px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={isLoading}
          className="bg-purple-600 text-white p-3 rounded-full hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-transform transform hover:scale-110"
        >
          <SendIcon className="w-6 h-6"/>
        </button>
      </div>
    </div>
  );
};
