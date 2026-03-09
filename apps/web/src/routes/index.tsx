import { createFileRoute } from '@tanstack/react-router';
import { useState, useRef, useEffect } from 'react';
import { generateNextSteps } from '../server/ai';
import { Button } from '@repo/core';

export const Route = createFileRoute('/')({
    component: Index,
});

interface ChatMessage {
    role: 'user' | 'model';
    content: string;
    actions?: string[];
}

function Index() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [timelineEvents, setTimelineEvents] = useState<string[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const starterActions = ['Where would you like to go?', 'When is your trip?', 'What is your budget?'];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (text: string) => {
        if (!text.trim() || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', content: text };
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        if (text.length > 5) {
            setTimelineEvents(prev => [...prev, text]);
        }

        // Build history for the API (strip actions, just role+content)
        const history = newMessages.map(m => ({ role: m.role, content: m.content }));

        try {
            const res = await generateNextSteps({ data: { history: history.slice(0, -1), input: text } });
            const modelMessage: ChatMessage = {
                role: 'model',
                content: res.message,
                actions: res.suggestedActions || [],
            };
            setMessages([...newMessages, modelMessage]);
        } catch (e: any) {
            const errorMessage: ChatMessage = {
                role: 'model',
                content: "Oops! We hit a bump in the road. Please try again! (" + e.message + ")",
            };
            setMessages([...newMessages, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    // Find the index of the last model message with actions
    const lastModelWithActionsIdx = messages.reduce(
        (acc, msg, idx) => (msg.role === 'model' && msg.actions && msg.actions.length > 0 ? idx : acc),
        -1
    );

    return (
        <div className="flex h-screen w-full flex-col md:flex-row bg-white">
            {/* Interactive Chat Area */}
            <div className="flex flex-1 flex-col p-6 max-w-3xl mx-auto w-full md:border-r border-brand-100 h-full">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-brand-900 tracking-tight">Let's Plan Your Vacation! 🏖️</h1>
                    <p className="text-brand-600">I'm here to help organize your dream family getaway.</p>
                </div>

                <div className="flex-1 overflow-y-auto w-full pr-4 min-h-0">
                    <div className="space-y-4 pb-4">
                        {messages.length === 0 && (
                            <div className="text-center mt-10 text-brand-400">
                                <p>Type a message or click an action below to start planning.</p>
                            </div>
                        )}
                        {messages.map((msg, i) => (
                            <div key={i}>
                                <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div
                                        className={`max-w-[80%] rounded-2xl px-5 py-3 ${msg.role === 'user'
                                            ? 'bg-brand-500 text-white rounded-br-none shadow-sm'
                                            : 'bg-brand-50 text-brand-900 rounded-bl-none border border-brand-100 shadow-sm'
                                            }`}
                                    >
                                        {msg.content}
                                    </div>
                                </div>
                                {/* Inline action buttons below the latest model response */}
                                {msg.role === 'model' && i === lastModelWithActionsIdx && msg.actions && msg.actions.length > 0 && !isLoading && (
                                    <div className="flex flex-wrap gap-2 mt-2 ml-1">
                                        {msg.actions.map((action, j) => (
                                            <Button
                                                key={j}
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleSubmit(action)}
                                                className="rounded-full !border-brand-200 text-brand-700 hover:bg-brand-50 transition-all"
                                            >
                                                {action}
                                            </Button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-brand-50 rounded-2xl px-5 py-3 rounded-bl-none text-brand-400 animate-pulse border border-brand-100">
                                    Thinking...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Sticky Input Area — flows with content, sticks to bottom on scroll */}
                    <div className="sticky bottom-0 pt-4 pb-2 bg-gradient-to-t from-white via-white to-white/80 backdrop-blur-sm">
                        <div className="flex flex-col gap-3">
                            {/* Show starter actions only when conversation hasn't begun */}
                            {messages.length === 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {starterActions.map((action, i) => (
                                        <Button
                                            key={i}
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleSubmit(action)}
                                            disabled={isLoading}
                                            className="rounded-full !border-brand-200"
                                        >
                                            {action}
                                        </Button>
                                    ))}
                                </div>
                            )}
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleSubmit(input);
                                }}
                                className="flex gap-2"
                            >
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Tell me what you're dreaming of..."
                                    disabled={isLoading}
                                    className="flex-1 rounded-full border border-brand-200 px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                                />
                                <Button type="submit" disabled={isLoading || !input.trim()} size="icon" className="h-[46px] w-[46px] shrink-0">
                                    <span className="sr-only">Send</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Timeline Area */}
            <div className="hidden md:flex w-80 bg-brand-50/50 flex-col p-6 h-full border-l border-brand-100 overflow-y-auto">
                <h2 className="text-xl font-semibold text-brand-900 mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-500"><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="8" rx="2" /><path d="M3 14h18" /></svg>
                    Planning Details
                </h2>

                {timelineEvents.length === 0 ? (
                    <p className="text-sm text-brand-500 italic">No details added yet. Let's chat to build your itinerary!</p>
                ) : (
                    <div className="relative border-l-2 border-brand-200 ml-3 space-y-6">
                        {timelineEvents.map((event, i) => (
                            <div key={i} className="relative pl-6 group">
                                {/* Timeline dot */}
                                <div className="absolute w-4 h-4 rounded-full bg-brand-500 border-4 border-white -left-[9px] top-1"></div>
                                <div className="bg-white p-3 rounded-xl border border-brand-100 shadow-sm text-sm text-brand-800">
                                    {event}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
