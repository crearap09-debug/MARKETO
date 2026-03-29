
import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

const PublicProfile = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { products, user: currentUser } = useStore();

    // Encontrar productos de este vendedor
    const sellerProducts = useMemo(() =>
        products.filter(p => p.sellerId === userId),
        [products, userId]
    );

    // Si no hay productos, no podemos obtener info del vendedor de forma sencilla en este mock
    // así que tomamos la info del primer producto encontrado
    const sellerInfo = sellerProducts[0];

    if (!sellerInfo) {
        return (
            <div className="flex flex-col h-screen items-center justify-center p-6 bg-bgLight text-center">
                <span className="material-symbols-outlined text-6xl text-slate-200 mb-4">person_off</span>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Usuario no encontrado</h2>
                <p className="text-slate-500 text-sm mb-8">Este usuario no tiene anuncios activos en este momento.</p>
                <button onClick={() => navigate(-1)} className="bg-primary text-white font-black px-8 py-3 rounded-xl shadow-lg">Volver</button>
            </div>
        );
    }

    const isMe = currentUser?.id === userId;

    return (
        <div className="min-h-screen bg-bgLight pb-24">
            {/* Header con botón de atrás */}
            <div className="bg-white p-4 border-b border-slate-100 sticky top-0 z-30 flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="text-slate-600 material-symbols-outlined">arrow_back</button>
                <h1 className="text-sm font-black uppercase tracking-widest text-slate-400">Perfil del Vendedor</h1>
            </div>

            {/* Perfil Info */}
            <div className="bg-white p-6 rounded-b-[2.5rem] shadow-sm mb-6">
                <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4">
                        <img
                            src={sellerInfo.sellerAvatar}
                            alt={sellerInfo.sellerName}
                            className="w-24 h-24 rounded-full object-cover ring-4 ring-slate-50 shadow-md"
                        />
                        {sellerInfo.sellerVerified && (
                            <div className="absolute bottom-1 right-1 bg-blue-500 text-white size-6 rounded-full border-4 border-white flex items-center justify-center">
                                <span className="material-symbols-outlined text-[12px] icon-filled">verified</span>
                            </div>
                        )}
                    </div>

                    <h2 className="text-2xl font-black text-slate-900 mb-1 flex items-center gap-1.5">
                        {sellerInfo.sellerName}
                        {sellerInfo.sellerVerified && <span className="material-symbols-outlined text-blue-500 text-[20px] icon-filled">verified</span>}
                    </h2>

                    <div className="flex items-center gap-1 text-slate-500 mb-6">
                        <span className="material-symbols-outlined text-[18px] text-yellow-400 icon-filled">star</span>
                        <span className="text-sm font-bold">{sellerInfo.sellerRating?.toFixed(1) || '5.0'}</span>
                        <span className="mx-2 text-slate-200">•</span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Miembro desde {sellerInfo.sellerJoinedDate || '2023'}</span>
                    </div>

                    <div className="grid grid-cols-2 w-full gap-3">
                        <div className="bg-slate-50 rounded-2xl p-3 flex flex-col items-center border border-slate-100">
                            <span className="text-xl font-black text-slate-900">{sellerProducts.length}</span>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Anuncios</span>
                        </div>
                        <div className="bg-slate-50 rounded-2xl p-3 flex flex-col items-center border border-slate-100">
                            <span className="text-xl font-black text-slate-900">100%</span>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Confianza</span>
                        </div>
                    </div>

                    {!isMe && (
                        <button
                            onClick={() => navigate(`/messages`)}
                            className="mt-6 w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl shadow-primary/20 uppercase tracking-widest text-[11px] active:scale-95 transition-all"
                        >
                            Enviar Mensaje
                        </button>
                    )}
                </div>
            </div>

            {/* Lista de Anuncios */}
            <div className="px-5">
                <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                    Anuncios Activos
                    <span className="size-5 bg-slate-900 text-white rounded-full flex items-center justify-center text-[10px]">{sellerProducts.length}</span>
                </h3>

                <div className="grid grid-cols-2 gap-4 animate-fade-in">
                    {sellerProducts.map(p => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PublicProfile;
