
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMessage } from '../types';
import Card from '../components/Card';
import Spinner from '../components/Spinner';

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: 'bot', text: "Hello! I'm your AI Tutor. I'm trained on your course content. Ask me anything about the material." }
  ]);
  const [userInput, setUserInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initChat = () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        chatSessionRef.current = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: 'You are an AI Tutor for a Learning Management System. Your knowledge is strictly limited to the provided course content. Be friendly, encouraging, and guide students to find answers within their lessons rather than giving direct answers. If a question is outside the scope of the course, politely state that you cannot answer it.',
          },
        });
      } catch (err) {
        setError("Failed to initialize chat session. Please check your API key.");
        console.error(err);
      }
    };
    initChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || loading) return;

    const userMessage: ChatMessage = { sender: 'user', text: userInput };
    setMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setLoading(true);
    setError(null);

    try {
      if (!chatSessionRef.current) {
        throw new Error("Chat session not initialized.");
      }
      const response = await chatSessionRef.current.sendMessage({ message: userInput });
      const botMessage: ChatMessage = { sender: 'bot', text: response.text };
      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      console.error(err);
      setMessages(prev => [...prev, { sender: 'bot', text: `Sorry, I encountered an error: ${errorMessage}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="AI Tutor (RAG-Powered Chat)">
      <div className="flex flex-col h-[65vh]">
        <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-900/50 rounded-t-lg">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-brand-primary text-white' : 'bg-gray-700 text-gray-200'}`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start">
                <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl bg-gray-700 text-gray-200">
                    <Spinner size="sm" />
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        {error && <p className="text-red-400 text-sm p-2">{error}</p>}
        <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700">
          <div className="flex items-center bg-gray-800 rounded-lg">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ask a question about the course..."
              className="w-full bg-transparent p-3 focus:outline-none"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !userInput.trim()} className="p-3 text-brand-primary disabled:text-gray-500 hover:text-brand-secondary">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" /></svg>
            </button>
          </div>
        </form>
      </div>
    </Card>
  );
};

export default Chatbot;
