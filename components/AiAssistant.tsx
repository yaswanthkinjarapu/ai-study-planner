
import React, { useState, useRef, useEffect } from 'react';
import type { AiAssistantMessage } from '../types';
import { getAiAssistance } from '../services/geminiService';
import { AssistantIcon, SendIcon, TrashIcon, UploadIcon, DocumentIcon, CloseIcon } from './icons';
import { Content } from '@google/genai';

interface AiAssistantProps {
    user: { name: string, avatarUrl: string };
}

const INITIAL_MESSAGE: AiAssistantMessage = { 
    role: 'assistant', 
    content: "Hello! I'm your AI study assistant. I can help you summarize documents, explain complex topics, or create study guides. Upload a PDF or text file to get started!" 
};

const HISTORY_LIMIT = 10; // Keep the last 10 messages for context

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = (error) => reject(error);
    });
};

const AiAssistant: React.FC<AiAssistantProps> = ({ user }) => {
    const [messages, setMessages] = useState<AiAssistantMessage[]>([INITIAL_MESSAGE]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<{ file: File, base64: string } | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);
    
    const handleClearChat = () => {
        setMessages([INITIAL_MESSAGE]);
        setSelectedFile(null);
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            // Simple validation
            if (file.type !== 'application/pdf' && !file.type.startsWith('text/')) {
                alert('Please upload a PDF or text file.');
                return;
            }
            try {
                const base64 = await fileToBase64(file);
                setSelectedFile({ file, base64 });
            } catch (err) {
                console.error("Error reading file", err);
                alert("Failed to read file.");
            }
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSend = async () => {
        if ((input.trim() === '' && !selectedFile) || isLoading) return;

        const currentAttachment = selectedFile ? {
            name: selectedFile.file.name,
            mimeType: selectedFile.file.type,
            data: selectedFile.base64
        } : undefined;

        const userMessage: AiAssistantMessage = { 
            role: 'user', 
            content: input,
            attachment: currentAttachment
        };

        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');
        setSelectedFile(null); // Clear file after sending
        setIsLoading(true);

        // Prepare history for the API
        // We map our UI messages to the specific format required by the SDK/API
        const historyForApi: Content[] = newMessages.slice(-HISTORY_LIMIT).map(msg => {
            const role: 'user' | 'model' = msg.role === 'user' ? 'user' : 'model';
            
            const parts = [];
            
            // Add text part if it exists
            if (msg.content) {
                parts.push({ text: msg.content });
            }

            // Add attachment part if it exists
            if (msg.attachment) {
                parts.push({
                    inlineData: {
                        mimeType: msg.attachment.mimeType,
                        data: msg.attachment.data
                    }
                });
            }
            
            // If for some reason both are empty (shouldn't happen), default to empty string
            if (parts.length === 0) {
                parts.push({ text: "" });
            }

            return {
                role,
                parts,
            };
        });

        // The last message we just added is technically "new", so we remove it from history 
        // passed to create() and send it via sendMessage() instead to ensure it triggers a response.
        // However, geminiService expects the *previous* history and the *new* prompt.
        const historyExcludingLast = historyForApi.slice(0, -1);
        const lastMsg = userMessage;

        try {
            const response = await getAiAssistance(
                lastMsg.content, 
                historyExcludingLast, 
                lastMsg.attachment ? { mimeType: lastMsg.attachment.mimeType, data: lastMsg.attachment.data } : undefined
            );
            
            const assistantMessage: AiAssistantMessage = { role: 'assistant', content: response };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            const errorMessage: AiAssistantMessage = { role: 'assistant', content: "Sorry, I'm having trouble connecting right now. Please try again later." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 md:p-8 h-full flex flex-col animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-3xl font-bold">AI Assistant</h1>
                <button 
                    onClick={handleClearChat} 
                    className="btn btn-ghost btn-sm text-base-content/70 hover:bg-error/20 hover:text-error flex items-center gap-2"
                    aria-label="Clear chat history"
                >
                    <TrashIcon className="w-5 h-5" />
                    Clear Chat
                </button>
            </div>
            <div className="flex-grow glass rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                <div className="flex-grow p-6 space-y-6 overflow-y-auto">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-3 animate-slide-in-up ${msg.role === 'user' ? 'justify-end' : ''}`}>
                            {msg.role === 'assistant' && (
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-content shadow-lg shadow-primary/30">
                                    <AssistantIcon className="w-6 h-6"/>
                                </div>
                            )}
                            <div className={`flex flex-col gap-2 max-w-lg ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                {msg.attachment && (
                                    <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${msg.role === 'user' ? 'bg-primary-focus text-primary-content' : 'bg-base-200 text-base-content'}`}>
                                        <DocumentIcon className="w-5 h-5 opacity-70"/>
                                        <span className="truncate max-w-[150px]">{msg.attachment.name}</span>
                                    </div>
                                )}
                                <div className={`p-4 rounded-2xl shadow-md ${msg.role === 'user' ? 'bg-primary text-primary-content rounded-br-none' : 'bg-base-300 text-base-content rounded-bl-none'}`}>
                                    <p className="whitespace-pre-wrap">{msg.content}</p>
                                </div>
                            </div>
                            {msg.role === 'user' && <img src={user.avatarUrl} alt={user.name} className="flex-shrink-0 w-10 h-10 rounded-full shadow-lg" />}
                        </div>
                    ))}
                     {isLoading && (
                        <div className="flex items-start gap-3 animate-slide-in-up">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-content shadow-lg shadow-primary/30"><AssistantIcon className="w-6 h-6"/></div>
                            <div className="p-4 rounded-2xl max-w-lg bg-base-300 text-base-content rounded-bl-none shadow-md">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce delay-75"></span>
                                    <span className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce delay-200"></span>
                                    <span className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce delay-300"></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                
                <div className="p-4 bg-base-200/50 border-t border-white/10">
                    {selectedFile && (
                        <div className="flex items-center gap-3 mb-3 bg-base-100/60 p-2 rounded-lg w-fit border border-primary/30 animate-fade-in">
                            <div className="p-2 bg-primary/10 rounded-md">
                                <DocumentIcon className="w-5 h-5 text-primary"/>
                            </div>
                            <div className="flex flex-col overflow-hidden">
                                <span className="text-sm font-medium truncate max-w-[200px]">{selectedFile.file.name}</span>
                                <span className="text-xs text-base-content/60">{(selectedFile.file.size / 1024).toFixed(1)} KB</span>
                            </div>
                            <button onClick={handleRemoveFile} className="p-1 hover:bg-error/10 rounded-full text-base-content/50 hover:text-error transition-colors">
                                <CloseIcon className="w-4 h-4"/>
                            </button>
                        </div>
                    )}
                    
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="btn btn-ghost btn-circle bg-base-100/50 hover:bg-primary/20 text-base-content/70 hover:text-primary transition-colors"
                            title="Upload Document"
                            disabled={isLoading}
                        >
                            <UploadIcon className="w-6 h-6" />
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept=".pdf,text/*,application/json,application/javascript,application/typescript"
                            onChange={handleFileSelect}
                        />
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={selectedFile ? "Ask questions about this document..." : "Ask me anything..."}
                            className="w-full bg-base-100/50 border-transparent rounded-lg p-3 focus:ring-2 focus:ring-primary focus:border-transparent transition"
                            disabled={isLoading}
                        />
                        <button 
                            onClick={handleSend} 
                            disabled={isLoading || (input.trim() === '' && !selectedFile)} 
                            className="btn btn-primary bg-primary hover:bg-primary-focus text-primary-content p-3 rounded-full shrink-0 shadow-lg shadow-primary/30 disabled:opacity-50 disabled:shadow-none"
                        >
                            <SendIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AiAssistant;