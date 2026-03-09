import React, { useState, useEffect, useRef } from 'react';
import { ChatBubbleIcon, SparklesIcon } from './icons';
import { sendMessageToChat } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface Message {
    sender: 'user' | 'ai';
    text: string;
}

const ChatBot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { sender: 'ai', text: 'Hello! I am MaintPro AI. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const stream = await sendMessageToChat(input);
            
            setMessages(prev => [...prev, { sender: 'ai', text: '' }]);

            for await (const chunk of stream) {
                const chunkText = chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage.sender === 'ai') {
                        lastMessage.text += chunkText;
                    }
                    return newMessages;
                });
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-indigo-600 rounded-full text-white shadow-lg flex items-center justify-center hover:bg-indigo-700 transition-transform transform hover:scale-110"
                aria-label="Toggle Chat"
            >
                <ChatBubbleIcon className="w-8 h-8" />
            </button>
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-full max-w-sm h-[60vh] bg-white dark:bg-gray-800 rounded-lg shadow-2xl flex flex-col border dark:border-gray-700">
                    <header className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 border-b dark:border-gray-600 rounded-t-lg">
                        <div className="flex items-center">
                            <SparklesIcon className="w-6 h-6 mr-2 text-indigo-500" />
                            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">MaintPro AI</h2>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">&times;</button>
                    </header>
                    <main className="flex-1 p-4 overflow-y-auto space-y-4">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-lg ${msg.sender === 'user' ? 'bg-indigo-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}>
                                    <div className="prose prose-sm dark:prose-invert max-w-none">
                                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                                    </div>
                                </div>
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex justify-start">
                                <div className="p-3 bg-gray-200 dark:bg-gray-700 rounded-lg">
                                    <div className="flex items-center space-x-1">
                                       <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                                       <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" style={{animationDelay: '75ms'}}></span>
                                       <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" style={{animationDelay: '150ms'}}></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </main>
                    <footer className="p-4 border-t dark:border-gray-600">
                        <form onSubmit={handleSendMessage} className="flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder="Ask anything..."
                                className="flex-grow px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <button type="submit" disabled={isLoading} className="ml-3 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                Send
                            </button>
                        </form>
                    </footer>
                </div>
            )}
        </>
    );
};

export default ChatBot;