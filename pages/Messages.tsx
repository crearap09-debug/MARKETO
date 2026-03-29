
import React from 'react';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';

const Messages = () => {
    const { user, conversations } = useStore();
    const navigate = useNavigate();

    if (!user) return null;

    // Filter conversations where the current user is a participant
    const myConversations = conversations.filter(c => c.participants.includes(user.id));

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();

        // If today, show time
        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        // If this week, show day name
        if (now.getTime() - date.getTime() < 7 * 24 * 60 * 60 * 1000) {
            return date.toLocaleDateString([], { weekday: 'short' });
        }
        // Otherwise show date
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <div className="min-h-screen bg-bgLight pb-24">
            <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
                <h1 className="text-xl font-bold">Mensajes</h1>
            </div>

            <div className="p-0">
                {myConversations.length > 0 ? (
                    <ul className="divide-y divide-slate-100 bg-white">
                        {myConversations.map(conversation => (
                            <li
                                key={conversation.id}
                                onClick={() => navigate(`/chat/${conversation.id}`)}
                                className="flex items-center gap-3 p-4 hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
                            >
                                <div className="relative shrink-0">
                                    <img
                                        src={conversation.productImage || 'https://ui-avatars.com/api/?name=User&background=random'}
                                        alt="product"
                                        className="w-14 h-14 rounded-xl object-cover border border-slate-100"
                                    />
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-0.5">
                                        <h3 className="font-bold text-slate-900 truncate pr-2">{conversation.productName || 'Articulo'}</h3>
                                        <span className="text-xs text-slate-400 font-medium whitespace-nowrap">{formatTime(conversation.lastMessageDate)}</span>
                                    </div>
                                    <p className="text-sm text-slate-500 truncate">{conversation.lastMessage}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
                        <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                            <span className="material-symbols-outlined text-4xl text-slate-400">chat_bubble_outline</span>
                        </div>
                        <h3 className="font-bold text-slate-700 text-lg mb-1">Sin mensajes</h3>
                        <p className="text-sm text-slate-500 max-w-[200px]">Tus conversaciones con vendedores o compradores aparecerán aquí.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Messages;
