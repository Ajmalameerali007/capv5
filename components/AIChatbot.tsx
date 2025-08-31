import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icons';
import { useCars } from '../hooks/useCars';
import { startChat } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Chat } from '@google/genai';
import { motion, AnimatePresence } from 'framer-motion';

interface AIChatbotProps {
  onViewCarDetails: (carId: string) => void;
}

const AIChatbot: React.FunctionComponent<AIChatbotProps> = ({ onViewCarDetails }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { getCars } = useCars();
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !chatRef.current) {
      chatRef.current = startChat(getCars());
      setMessages([{ role: 'model', content: "Hello! I'm your Capital Cars assistant. How can I help you find the perfect rental today?" }]);
    }
  }, [isOpen, getCars]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || !chatRef.current) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
        const stream = await chatRef.current.sendMessageStream({ message: input });
        let modelResponse = '';
        setMessages(prev => [...prev, { role: 'model', content: '' }]);
        
        for await (const chunk of stream) {
            modelResponse += chunk.text;
            setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1].content = modelResponse;
                return newMessages;
            });
        }

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "I'm sorry, I'm having a little trouble right now. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 right-6 md:bottom-6 z-[90] w-16 h-16 bg-brand-yellow rounded-full shadow-lg flex items-center justify-center text-black animate-pulse transition-transform hover:scale-110"
        aria-label="Open AI Chatbot"
      >
        <Icon name={isOpen ? "x-mark" : "sparkles"} className="w-8 h-8 transition-all" />
      </button>
      
      <AnimatePresence>
        {isOpen && (
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
                className="fixed bottom-40 right-6 md:bottom-24 z-[80] w-[calc(100vw-3rem)] max-w-md h-[70vh] max-h-[600px] bg-white rounded-3xl shadow-2xl flex flex-col border border-black/10"
            >
                <div className="p-4 border-b border-black/10 flex items-center gap-3">
                    <Icon name="sparkles" className="w-6 h-6 text-brand-yellow" />
                    <h3 className="font-bold text-lg">AI Assistant</h3>
                </div>
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-3 rounded-2xl ${msg.role === 'user' ? 'bg-brand-yellow text-black rounded-br-none' : 'bg-black/[.03] text-black rounded-bl-none'}`}>
                                <p className="text-sm whitespace-pre-wrap">{msg.content}{msg.role === 'model' && loading && index === messages.length - 1 ? '...' : ''}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                <form onSubmit={handleSubmit} className="p-4 border-t border-black/10">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything..."
                        disabled={loading}
                        className="w-full px-4 py-3 bg-white border border-black/10 rounded-full text-sm placeholder-gray-500 focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow transition-colors"
                    />
                </form>
            </motion.div>
        )}
       </AnimatePresence>
    </>
  );
};

export default AIChatbot;