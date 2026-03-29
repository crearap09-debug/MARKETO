
import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { CATEGORIES, SUBCATEGORIES } from '../constants';
import { Category, Product } from '../types';
import { useNavigate } from 'react-router-dom';

const MarketoLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 100" className={className}>
        <defs>
            <linearGradient id="logoGradSmall" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#FF9A8B' }} />
                <stop offset="50%" style={{ stopColor: '#FF6A88' }} />
                <stop offset="100%" style={{ stopColor: '#FF99AC' }} />
            </linearGradient>
        </defs>
        <rect width="100" height="100" rx="24" fill="url(#logoGradSmall)" />
        <path d="M30 45 C30 35 38 30 50 30 C62 30 70 35 70 45 L70 75 C70 78 68 80 65 80 L35 80 C32 80 30 78 30 75 Z" fill="white" />
        <path d="M42 55 L50 65 L58 55 L65 55 L65 72 L58 72 L58 63 L50 72 L42 63 L42 72 L35 72 L35 55 Z" fill="#E91E63" />
        <path d="M40 40 Q50 32 60 40" fill="none" stroke="#E91E63" strokeWidth="3" strokeLinecap="round" />
    </svg>
);

const FeaturedCard: React.FC<{ product: Product, tag?: string }> = ({ product, tag }) => {
    const navigate = useNavigate();
    return (
        <div
            onClick={() => navigate(`/product/${product.id}`)}
            className="shrink-0 w-40 bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm snap-start active:scale-95 transition-transform"
        >
            <div className="h-32 w-full relative">
                <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur px-2 py-0.5 rounded-lg text-[10px] font-black text-primary">
                    {tag || 'DESTACADO'}
                </div>
            </div>
            <div className="p-3">
                <p className="text-sm font-bold text-slate-900 line-clamp-1">${product.price.toLocaleString('es-MX')}</p>
                <p className="text-[11px] text-slate-500 line-clamp-1">{product.title}</p>
            </div>
        </div>
    );
};

const Home = () => {
    const { products, notifications } = useStore();
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState<Category>('Todas');
    const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
    const [sortBy, setSortBy] = useState('date_desc');
    const [showIntroVideo, setShowIntroVideo] = useState(false);
    const [videoLoading, setVideoLoading] = useState(true);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    useEffect(() => {
        setSelectedSubcategory('');
    }, [selectedCategory]);

    const featuredProducts = products.slice(0, 5);

    const popularProducts = useMemo(() => {
        return [...products]
            .sort((a, b) => (b.views + b.likes) - (a.views + a.likes))
            .slice(0, 6);
    }, [products]);

    const nearbyProducts = useMemo(() => {
        return products
            .filter(p => p.location.toLowerCase().includes('santo domingo'))
            .slice(0, 6);
    }, [products]);

    const filteredProducts = products.filter(p => {
        const matchesCategory = selectedCategory === 'Todas' ? true : p.category === selectedCategory;
        const matchesSubcategory = selectedSubcategory === '' ? true : p.subcategory === selectedSubcategory;
        return matchesCategory && matchesSubcategory;
    });

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        return b.createdAt - a.createdAt;
    });

    const currentSubcategories = selectedCategory !== 'Todas' ? SUBCATEGORIES[selectedCategory] || [] : [];

    return (
        <div className="flex flex-col pb-24 min-h-screen bg-bgLight">
            {/* Intro Video Modal - Robust Version */}
            {showIntroVideo && (
                <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in touch-none">
                    <button
                        onClick={() => setShowIntroVideo(false)}
                        className="absolute top-8 right-8 text-white bg-white/20 p-3 rounded-full hover:bg-white/30 transition-all active:scale-90 z-[110]"
                    >
                        <span className="material-symbols-outlined block">close</span>
                    </button>

                    <div className="w-full max-w-3xl aspect-video rounded-3xl overflow-hidden shadow-2xl bg-black border border-white/10 relative">
                        {videoLoading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white/50 z-10 pointer-events-none">
                                <div className="size-10 border-4 border-white/20 border-t-primary rounded-full animate-spin"></div>
                                <span className="text-[10px] font-black uppercase tracking-widest leading-none">Cargando Experiencia...</span>
                            </div>
                        )}
                        <iframe
                            src="https://player.vimeo.com/video/370331493?autoplay=1&title=0&byline=0&portrait=0"
                            className="w-full h-full border-0"
                            allow="autoplay; fullscreen; picture-in-picture"
                            allowFullScreen
                            onLoad={() => setVideoLoading(false)}
                        ></iframe>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="sticky top-0 z-30 bg-white shadow-sm border-b border-slate-100">
                <div className="flex items-center justify-between p-4 pb-2">
                    <div className="flex items-center gap-2">
                        <MarketoLogo className="w-9 h-9" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">Marketo</span>
                            <div className="flex items-center gap-0.5 cursor-pointer">
                                <h2 className="text-slate-900 text-sm font-bold truncate">Santo Domingo, RD</h2>
                                <span className="material-symbols-outlined text-primary text-[16px]">expand_more</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => navigate('/notifications')}
                            className="relative flex items-center justify-center rounded-full size-9 bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100 transition-colors"
                        >
                            <span className="material-symbols-outlined text-[20px]">notifications</span>
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 size-4 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center justify-center animate-pulse">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                <div className="px-4 pb-3" onClick={() => navigate('/search')}>
                    <div className="flex items-center gap-3 bg-slate-100 px-4 py-2.5 rounded-2xl text-slate-400 cursor-pointer hover:bg-slate-200 transition-colors">
                        <span className="material-symbols-outlined text-[20px]">search</span>
                        <span className="text-sm font-medium">Buscar en Marketo...</span>
                    </div>
                </div>

                <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar snap-x">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`flex h-9 shrink-0 items-center px-4 rounded-xl text-sm font-bold transition-all snap-start ${selectedCategory === cat
                                ? 'bg-primary text-white shadow-lg shadow-blue-500/20'
                                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {selectedCategory !== 'Todas' && currentSubcategories.length > 0 && (
                    <div className="bg-slate-50/50 py-2.5 border-t border-slate-50">
                        <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar snap-x">
                            <button
                                onClick={() => setSelectedSubcategory('')}
                                className={`flex h-8 shrink-0 items-center px-4 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all snap-start ${selectedSubcategory === ''
                                    ? 'bg-white border-primary text-primary shadow-sm'
                                    : 'bg-transparent border-slate-200 text-slate-400'
                                    }`}
                            >
                                Todo {selectedCategory}
                            </button>
                            {currentSubcategories.map((sub) => (
                                <button
                                    key={sub}
                                    onClick={() => setSelectedSubcategory(sub)}
                                    className={`flex h-8 shrink-0 items-center px-4 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all snap-start ${selectedSubcategory === sub
                                        ? 'bg-white border-primary text-primary shadow-sm'
                                        : 'bg-transparent border-slate-200 text-slate-400'
                                        }`}
                                >
                                    {sub}
                                </button>
                            ))}
                            <div className="shrink-0 w-2 h-8"></div>
                        </div>
                    </div>
                )}
            </header>

            {/* Intro Section */}
            {selectedCategory === 'Todas' && (
                <div className="px-4 mt-6">
                    <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative group">
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-4">
                                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Bienvenido</span>
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 leading-tight mb-2 tracking-tight">Tu nuevo mercado<br />local favorito</h3>
                            <p className="text-slate-500 text-sm font-medium mb-6 max-w-[240px]">Únete a miles de personas que compran y venden cada día en su comunidad.</p>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={() => { setVideoLoading(true); setShowIntroVideo(true); }}
                                    className="flex items-center gap-3 bg-slate-900 text-white px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all"
                                >
                                    <span className="material-symbols-outlined text-[20px] icon-filled">play_circle</span>
                                    Ver video intro
                                </button>
                                <button
                                    onClick={() => navigate('/sell')}
                                    className="flex items-center gap-3 bg-primary/10 text-primary px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-primary/20 transition-all"
                                >
                                    Vender algo
                                </button>
                            </div>
                        </div>

                        <div className="absolute -right-12 -bottom-12 opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-700 pointer-events-none">
                            <span className="material-symbols-outlined text-[280px]">storefront</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Dynamic Sub-sections for 'Todas' category */}
            {selectedCategory === 'Todas' && (
                <>
                    <div className="py-6">
                        <div className="flex items-center justify-between px-4 mb-4">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-orange-500 text-[24px] icon-filled">local_fire_department</span>
                                <h3 className="text-slate-900 text-base font-black tracking-tight uppercase">Populares ahora</h3>
                            </div>
                            <button className="text-primary text-[10px] font-black uppercase tracking-widest">Ver todo</button>
                        </div>
                        <div className="flex gap-4 overflow-x-auto px-4 pb-2 no-scrollbar snap-x snap-mandatory">
                            {popularProducts.map(p => (
                                <FeaturedCard key={`popular-${p.id}`} product={p} tag="HOT 🔥" />
                            ))}
                        </div>
                    </div>

                    <div className="py-2">
                        <div className="flex items-center justify-between px-4 mb-4">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary text-[24px]">near_me</span>
                                <h3 className="text-slate-900 text-base font-black tracking-tight uppercase">Cerca de ti</h3>
                            </div>
                            <button className="text-primary text-[10px] font-black uppercase tracking-widest">Ver todo</button>
                        </div>
                        <div className="flex gap-4 overflow-x-auto px-4 pb-2 no-scrollbar snap-x snap-mandatory">
                            {nearbyProducts.map(p => (
                                <FeaturedCard key={`nearby-${p.id}`} product={p} tag="CERCA 📍" />
                            ))}
                        </div>
                    </div>
                </>
            )}

            <main className="px-4 pb-4 mt-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-slate-900 text-lg font-black tracking-tight uppercase flex items-center gap-2">
                        {selectedCategory === 'Todas' ? 'Recientes' : (
                            <>
                                <span className="text-primary opacity-50">/</span>
                                {selectedCategory}
                                {selectedSubcategory && (
                                    <>
                                        <span className="text-primary opacity-50">/</span>
                                        <span className="text-slate-400 font-bold">{selectedSubcategory}</span>
                                    </>
                                )}
                            </>
                        )}
                    </h3>

                    <div className="relative">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="appearance-none bg-transparent font-bold text-xs text-primary pr-4 outline-none cursor-pointer uppercase tracking-wider"
                        >
                            <option value="date_desc">Recientes</option>
                            <option value="price_asc">Precio: Menor</option>
                            <option value="price_desc">Precio: Mayor</option>
                        </select>
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none material-symbols-outlined text-primary text-[14px]">expand_more</span>
                    </div>
                </div>

                {sortedProducts.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                        {sortedProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <span className="material-symbols-outlined text-4xl text-slate-300">inventory_2</span>
                        </div>
                        <p className="text-slate-500 font-bold">No hay productos aquí</p>
                        <p className="text-slate-400 text-sm mt-1">Sé el primero en publicar algo en {selectedSubcategory || selectedCategory}.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Home;
