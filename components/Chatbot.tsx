import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { useTranslation } from '../contexts/LanguageContext';

interface ChatbotProps {
    productContext: any;
}

interface Message {
    sender: 'user' | 'bot';
    text: string;
}

const Chatbot: React.FC<ChatbotProps> = ({ productContext }) => {
    const { t, language } = useTranslation();
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initChat = () => {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const productInfo = `
                    Product: ${productContext.herbName}
                    Batch ID: ${productContext.batchId}
                    General Location: ${productContext.farmerRecord.farmLocation}
                    GPS Coordinates: Lat: ${productContext.farmerRecord.farmGps?.lat}, Lng: ${productContext.farmerRecord.farmGps?.lng}
                    Harvest Date: ${productContext.farmerRecord.herbData.harvestDate}
                    QA Status: ${productContext.testerRecord.status}
                    Moisture Level: ${productContext.testerRecord.labReport.moisture}%
                    Pesticide Level: ${productContext.testerRecord.labReport.pesticideLevels} ppm
                `;

                const newChat = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                        systemInstruction: t('chatbotSystemInstruction', { productInfo }),
                    },
                });
                setChat(newChat);
                 setMessages([{ sender: 'bot', text: t('chatbotGreeting', { herbName: productContext.herbName }) }]);
            } catch (error) {
                console.error("Failed to initialize AI Chat:", error);
                setMessages([{ sender: 'bot', text: t('chatbotErrorConnect') }]);
            }
        };
        initChat();
    }, [productContext, language, t]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || !chat || isLoading) return;

        const newUserMessage: Message = { sender: 'user', text: userInput };
        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            const responseStream = await chat.sendMessageStream({ message: userInput });
            
            let firstChunk = true;
            for await (const chunk of responseStream) {
                const chunkText = chunk.text;
                if (firstChunk) {
                    setMessages(prev => [...prev, { sender: 'bot', text: chunkText }]);
                    firstChunk = false;
                } else {
                    setMessages(prev => {
                        const newMessages = [...prev];
                        newMessages[newMessages.length - 1].text += chunkText;
                        return newMessages;
                    });
                }
            }
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages(prev => [...prev, { sender: 'bot', text: t('chatbotErrorResponse') }]);
        } finally {
            setIsLoading(false);
        }
    }, [userInput, chat, isLoading, t]);

    return (
        <div className="h-full flex flex-col bg-gray-800/50 border border-gray-700 rounded-xl">
            <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-bold text-white text-center">{t('aiAssistantTitle')}</h3>
            </div>
            <div className="flex-grow p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md lg:max-w-sm xl:max-w-md px-4 py-2 rounded-xl ${msg.sender === 'user' ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-200'}`}>
                           <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex justify-start">
                        <div className="max-w-xs md:max-w-md lg:max-w-sm xl:max-w-md px-4 py-2 rounded-xl bg-gray-700 text-gray-200 flex items-center">
                            <span className="animate-pulse">●</span>
                            <span className="animate-pulse delay-150">●</span>
                            <span className="animate-pulse delay-300">●</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-700">
                <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder={t('askAQuestion')}
                        disabled={isLoading || !chat}
                        className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400 disabled:opacity-50"
                    />
                    <button type="submit" disabled={isLoading || !chat || !userInput.trim()} className="p-2 bg-teal-500 text-white rounded-full hover:bg-teal-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chatbot;