
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const Notifications = () => {
    const { notifications, markNotificationsAsRead, clearNotifications } = useStore();
    const navigate = useNavigate();

    useEffect(() => {
        // Marcar como leídas al entrar
        return () => {
            markNotificationsAsRead();
        };
    }, []);

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = (now.getTime() - date.getTime()) / 1000;

        if (diff < 60) return 'Ahora mismo';
        if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
        if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'message': return 'chat_bubble';
            case 'offer': return 'payments';
            default: return 'notifications';
        }
    };

    return (
        <div className="min-h-screen bg-bgLight pb-24">
            {/* Header */}
            <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shadow-sm">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="text-slate-500 -ml-1 p-1">
                        <span className="material-symbols-outlined block">arrow_back</span>
                    </button>
                    <h1 className="font-bold text-lg">Notificaciones</h1>
                </div>
                {notifications.length > 0 && (
                    <button
                        onClick={clearNotifications}
                        className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-wider"
                    >
                        Limpiar
                    </button>
                )}
            </div>

            <div className="p-0">
                {notifications.length > 0 ? (
                    <div className="bg-white divide-y divide-slate-50">
                        {notifications.map((notif) => (
                            <div
                                key={notif.id}
                                onClick={() => notif.link && navigate(notif.link)}
                                className={`flex gap-4 p-5 transition-colors cursor-pointer active:bg-slate-50 ${!notif.isRead ? 'bg-blue-50/30' : ''}`}
                            >
                                <div className={`shrink-0 size-12 rounded-2xl flex items-center justify-center ${notif.type === 'message' ? 'bg-green-50 text-green-500' :
                                        notif.type === 'offer' ? 'bg-orange-50 text-orange-500' :
                                            'bg-blue-50 text-blue-500'
                                    }`}>
                                    <span className="material-symbols-outlined">{getIcon(notif.type)}</span>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className={`text-sm ${!notif.isRead ? 'font-bold text-slate-900' : 'font-medium text-slate-600'}`}>
                                            {notif.title}
                                        </h3>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase whitespace-nowrap ml-2">
                                            {formatTime(notif.date)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 leading-snug line-clamp-2">
                                        {notif.message}
                                    </p>
                                </div>

                                {!notif.isRead && (
                                    <div className="shrink-0 flex items-center">
                                        <div className="size-2 bg-primary rounded-full"></div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 px-10 text-center animate-fade-in">
                        <div className="size-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
                            <span className="material-symbols-outlined text-5xl">notifications_off</span>
                        </div>
                        <h2 className="text-lg font-bold text-slate-900 mb-2">Todo en orden por aquí</h2>
                        <p className="text-sm text-slate-500">Aquí aparecerán las actualizaciones sobre tus anuncios y mensajes nuevos.</p>
                        <button
                            onClick={() => navigate('/')}
                            className="mt-8 px-6 py-3 bg-white border border-slate-200 rounded-xl text-primary font-bold text-sm shadow-sm active:bg-slate-50 transition-all"
                        >
                            Ir al inicio
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
