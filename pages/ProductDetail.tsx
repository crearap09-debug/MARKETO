
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { products, toggleLike, toggleSave, savedProductIds, isAuthenticated, startConversation, user } = useStore();

    const [isAnimatingLike, setIsAnimatingLike] = useState(false);
    const [isAnimatingSave, setIsAnimatingSave] = useState(false);
    const [showFullscreen, setShowFullscreen] = useState(false);
    const [isFullscreenZoomed, setIsFullscreenZoomed] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    const product = products.find(p => p.id === id);
    const isSaved = product ? savedProductIds.includes(product.id) : false;

    useEffect(() => {
        if (showToast) {
            const timer = setTimeout(() => setShowToast(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [showToast]);

    useEffect(() => {
        if (showFullscreen) {
            document.body.style.overflow = 'hidden';
            setIsFullscreenZoomed(false);
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [showFullscreen]);

    if (!product) {
        return (
            <div className="flex flex-col h-screen items-center justify-center p-6 bg-bgLight">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 text-slate-300">
                    <span className="material-symbols-outlined text-5xl">inventory_2</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Anuncio no disponible</h2>
                <button
                    onClick={() => navigate('/')}
                    className="bg-primary text-white font-black px-10 py-4 rounded-2xl shadow-xl uppercase tracking-widest text-[10px]"
                >
                    Ir al inicio
                </button>
            </div>
        );
    }

    const isMyProduct = product.sellerId === user?.id;
    const productStatus = product.status || 'Disponible';
    const isVideo = (url: string) => url.startsWith('data:video') || url.endsWith('.mp4') || url.endsWith('.webm');

    const triggerToast = (msg: string) => {
        setToastMessage(msg);
        setShowToast(true);
    };

    const handleBack = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.history.length <= 1) {
            navigate('/', { replace: true });
        } else {
            navigate(-1);
        }
    };

    const handleLikeClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!product.isLiked) {
            setIsAnimatingLike(true);
            setTimeout(() => setIsAnimatingLike(false), 400);
        }
        toggleLike(product.id);
    };

    const handleSaveClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isSaved) {
            setIsAnimatingSave(true);
            setTimeout(() => setIsAnimatingSave(false), 400);
        }
        toggleSave(product.id);
    };

    const handleContact = () => {
        if (!isAuthenticated) { navigate('/login'); return; }
        if (isMyProduct) { triggerToast("Es tu propio anuncio"); return; }
        const conversationId = startConversation(product.sellerId, product);
        navigate(`/chat/${conversationId}`);
    };

    const handleWhatsApp = () => {
        if (!product.sellerPhone) { triggerToast("Sin WhatsApp disponible"); return; }
        const cleanPhone = product.sellerPhone.replace(/\D/g, '');
        const message = encodeURIComponent(`Hola ${product.sellerName}, me interesa tu anuncio "${product.title}" en Marketo.`);
        window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
    };

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const scrollLeft = e.currentTarget.scrollLeft;
        const width = e.currentTarget.offsetWidth;
        const newIndex = Math.round(scrollLeft / width);
        if (newIndex !== activeImageIndex) setActiveImageIndex(newIndex);
    };

    return (
        <div className="flex flex-col min-h-screen bg-white pb-64 relative overflow-x-hidden">
            {showToast && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] animate-slide-up w-[90%] max-w-xs">
                    <div className="bg-slate-900 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl flex items-center gap-3 border border-white/10">
                        <span className="material-symbols-outlined text-[18px] text-primary icon-filled">check_circle</span>
                        {toastMessage}
                    </div>
                </div>
            )}

            {/* Fullscreen Visor */}
            {showFullscreen && (
                <div className="fixed inset-0 z-[500] bg-black flex flex-col animate-fade-in">
                    <div className="flex items-center justify-between p-6 z-[510]">
                        <div className="text-white text-[10px] font-black uppercase tracking-widest bg-white/10 px-4 py-2 rounded-full border border-white/10">
                            {activeImageIndex + 1} / {product.images.length}
                        </div>
                        <button onClick={() => setShowFullscreen(false)} className="size-10 bg-white/10 text-white rounded-full flex items-center justify-center border border-white/10">
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>
                    <div className="flex-1 relative flex items-center justify-center overflow-hidden">
                        {isVideo(product.images[activeImageIndex]) ? (
                            <video src={product.images[activeImageIndex]} controls autoPlay className="max-w-full max-h-full" />
                        ) : (
                            <img
                                src={product.images[activeImageIndex]}
                                className={`max-w-full max-h-full transition-transform duration-300 ${isFullscreenZoomed ? 'scale-150' : 'object-contain'}`}
                                onClick={() => setIsFullscreenZoomed(!isFullscreenZoomed)}
                                alt="Full"
                            />
                        )}
                    </div>
                </div>
            )}

            {/* Header Actions */}
            <div className="fixed top-0 left-0 right-0 z-[100] p-4 flex justify-between items-start pointer-events-none max-w-[480px] mx-auto">
                <button
                    onClick={handleBack}
                    className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-full size-12 text-slate-900 shadow-xl border border-slate-100 flex items-center justify-center active:scale-90 active:bg-slate-200 transition-all"
                >
                    <span className="material-symbols-outlined text-[26px]">arrow_back</span>
                </button>
                <div className="flex flex-col gap-3 items-end">
                    <button className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-full size-12 shadow-xl border border-slate-100 flex items-center justify-center active:scale-90 transition-all" onClick={handleLikeClick}>
                        <span className={`material-symbols-outlined text-[24px] ${product.isLiked ? 'text-red-500 icon-filled' : 'text-slate-600'} ${isAnimatingLike ? 'animate-heart-pop' : ''}`}>favorite</span>
                    </button>
                    <button className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-full size-12 shadow-xl border border-slate-100 flex items-center justify-center active:scale-90 transition-all" onClick={handleSaveClick}>
                        <span className={`material-symbols-outlined text-[24px] ${isSaved ? 'text-blue-500 icon-filled' : 'text-slate-600'} ${isAnimatingSave ? 'animate-heart-pop' : ''}`}>bookmark</span>
                    </button>
                </div>
            </div>

            {/* Media Slider */}
            <div className="relative w-full aspect-square sm:aspect-[4/3] bg-slate-100">
                <div className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar" onScroll={handleScroll}>
                    {product.images.map((url, idx) => (
                        <div key={idx} className="w-full h-full shrink-0 snap-start bg-slate-200" onClick={() => setShowFullscreen(true)}>
                            {isVideo(url) ? (
                                <video src={url} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                            ) : (
                                <img src={url} className="w-full h-full object-cover" alt="Product" />
                            )}
                        </div>
                    ))}
                </div>
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
                    {product.images.map((_, idx) => (
                        <div key={idx} className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeImageIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/40'}`}></div>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 -mt-8 bg-white rounded-t-[2.5rem] relative z-20 shadow-2xl border-t border-slate-50">
                <div className="mb-6">
                    <h1 className="text-2xl font-black text-slate-900 leading-tight mb-2 tracking-tight">{product.title}</h1>
                    <div className="flex gap-2">
                        <span className="bg-slate-50 border border-slate-100 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest">{product.category}</span>
                        <span className="bg-slate-50 border border-slate-100 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest">{product.postedDate}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between mb-8">
                    <p className="text-3xl font-black text-primary tracking-tighter">
                        ${product.price.toLocaleString('es-MX')}
                    </p>
                    {productStatus === 'Vendido' && (
                        <span className="bg-red-50 text-red-500 font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl border border-red-100">Vendido</span>
                    )}
                </div>

                {/* Seller Info */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-8">
                    <div className="flex items-center gap-3">
                        <img src={product.sellerAvatar} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" alt="Avatar" />
                        <div>
                            <h3 className="font-bold text-slate-900 text-base leading-tight flex items-center gap-1">
                                {product.sellerName}
                                {product.sellerVerified && (
                                    <span className="material-symbols-outlined text-blue-500 text-[20px] icon-filled">verified</span>
                                )}
                            </h3>
                            <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 mt-1 uppercase">
                                <span className="text-yellow-500">★</span> {product.sellerRating || '5.0'} • Vendedor
                            </div>
                        </div>
                    </div>
                    <button onClick={() => navigate(`/user/${product.sellerId}`)} className="text-[10px] font-black text-primary uppercase tracking-widest px-3 py-1.5 bg-white rounded-lg border border-slate-200">Ver Perfil</button>
                </div>

                <h3 className="font-black text-sm text-slate-400 mb-2 uppercase tracking-widest">Descripción</h3>
                <p className="text-slate-600 leading-relaxed text-sm font-medium mb-10 whitespace-pre-wrap">
                    {product.description}
                </p>

                {/* Static Map View */}
                <div className="mb-10">
                    <h3 className="font-black text-sm text-slate-400 mb-4 uppercase tracking-widest flex items-center justify-between">
                        Ubicación
                        <span className="text-primary text-[10px] flex items-center gap-1 bg-primary/5 px-2 py-0.5 rounded-full">
                            <span className="material-symbols-outlined text-[12px]">location_on</span>
                            {product.location}
                        </span>
                    </h3>

                    <div className="relative w-full h-72 bg-slate-100 rounded-3xl overflow-hidden border border-slate-100 shadow-inner group">
                        <iframe
                            title="Product Location"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            loading="lazy"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                            className="w-full h-full"
                            src={`https://maps.google.com/maps?q=${encodeURIComponent(product.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                        ></iframe>
                    </div>
                </div>
            </div>

            {/* Sticky Bottom Actions */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-xl border-t border-slate-100 z-[100] max-w-[480px] mx-auto pb-safe shadow-2xl">
                <div className="flex flex-col gap-2">
                    {!isMyProduct ? (
                        <>
                            <div className="flex gap-2">
                                <button onClick={() => { }} disabled={productStatus === 'Vendido'} className="flex-1 py-4 rounded-2xl border-2 border-primary text-primary font-black uppercase tracking-widest text-[10px] active:bg-primary/5 disabled:opacity-30">Ofertar</button>
                                <button onClick={handleContact} disabled={productStatus === 'Vendido'} className="flex-[1.5] py-4 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[11px] shadow-xl shadow-primary/20 active:scale-[0.98] disabled:opacity-30">Enviar Mensaje</button>
                            </div>
                            <button onClick={handleWhatsApp} disabled={productStatus === 'Vendido'} className="w-full py-4 rounded-2xl bg-[#25D366] text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-green-500/20 active:scale-95 disabled:opacity-30 flex items-center justify-center gap-2">
                                <span className="material-symbols-outlined text-[18px]">chat</span>
                                Contactar por WhatsApp
                            </button>
                        </>
                    ) : (
                        <div className="flex gap-2">
                            <button onClick={() => navigate('/sell', { state: { editProduct: product } })} className="flex-1 py-4 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] active:scale-95">Editar Anuncio</button>
                            <button onClick={() => triggerToast("Función próximamente")} className="px-6 py-4 rounded-2xl bg-red-50 text-red-500 border border-red-100 font-black text-[10px] uppercase">Eliminar</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
