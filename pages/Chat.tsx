
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const Chat = () => {
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const { user, conversations, sendMessage } = useStore();
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const conversation = conversations.find(c => c.id === conversationId);

    // Auto-scroll to bottom — all hooks must come before any early returns
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [conversation?.messages]);

    if (!user) return null;

    if (!conversation) {
        return <div className="flex h-screen items-center justify-center">Conversación no encontrada</div>;
    }

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        sendMessage(conversation.id, inputText);
        setInputText('');
    };

    return (
        <div className="flex flex-col h-screen bg-slate-100">
            {/* Header */}
            <div className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-200 shadow-sm">
                <button onClick={() => navigate('/messages')} className="text-slate-500 -ml-2 p-2">
                    <span className="material-symbols-outlined block">arrow_back</span>
                </button>

                <div className="flex items-center gap-3 flex-1 overflow-hidden">
                    <img
                        src={conversation.productImage || 'https://ui-avatars.com/api/?name=U&background=random'}
                        alt="prod"
                        className="w-10 h-10 rounded-full object-cover border border-slate-100 shrink-0"
                    />
                    <div className="flex flex-col overflow-hidden">
                        <h2 className="font-bold text-slate-900 truncate leading-tight">{conversation.productName}</h2>
                        <span className="text-xs text-green-600 font-medium">En línea</span>
                    </div>
                </div>

                <button className="text-slate-400 p-2">
                    <span className="material-symbols-outlined">more_vert</span>
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="text-center text-xs text-slate-400 py-2">
                    Inicio de la conversación • {new Date(conversation.lastMessageDate).toLocaleDateString()}
                </div>

                {conversation.messages.map((msg) => {
                    const isMe = msg.senderId === user.id;
                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div
                                className={`max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed ${isMe
                                        ? 'bg-primary text-white rounded-br-none'
                                        : 'bg-white text-slate-800 rounded-bl-none border border-slate-200'
                                    }`}
                            >
                                {msg.text}
                                <div className={`text-[10px] mt-1 text-right opacity-70 ${isMe ? 'text-blue-100' : 'text-slate-400'}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-slate-200 pb-safe">
                <form onSubmit={handleSend} className="flex gap-2 items-center">
                    <button type="button" className="p-2 text-slate-400 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined">add_circle</span>
                    </button>
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Escribe un mensaje..."
                        className="flex-1 bg-slate-100 text-slate-900 rounded-full px-4 py-3 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="p-3 bg-primary text-white rounded-full shadow-md shadow-primary/30 disabled:opacity-50 disabled:shadow-none transition-all active:scale-90"
                    >
                        <span className="material-symbols-outlined block text-[20px]">send</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chat;
