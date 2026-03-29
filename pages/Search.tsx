
import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { CATEGORIES, SUBCATEGORIES } from '../constants';

const Search = () => {
    const { products } = useStore();

    // Clave para persistencia en localStorage
    const STORAGE_KEY = 'mp_search_filters';

    // Carga inicial desde el almacenamiento local
    const [initialFilters] = useState(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : {};
    });

    const [query, setQuery] = useState(initialFilters.query || '');
    const [sortBy, setSortBy] = useState(initialFilters.sortBy || 'date_desc');
    const [selectedCategory, setSelectedCategory] = useState(initialFilters.category || 'Todas');
    const [selectedSubcategory, setSelectedSubcategory] = useState(initialFilters.subcategory || '');
    const [locationFilter, setLocationFilter] = useState(initialFilters.location || '');
    const [minPrice, setMinPrice] = useState(initialFilters.minPrice || '');
    const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice || '');
    const [selectedConditions, setSelectedConditions] = useState<string[]>(initialFilters.conditions || []);

    const [showFilters, setShowFilters] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [showLocationToast, setShowLocationToast] = useState(false);
    const [searchMode, setSearchMode] = useState<'products' | 'places'>('products');
    const [loadingAi, setLoadingAi] = useState(false);
    const [aiResult, setAiResult] = useState<{ text: string, places: any[] } | null>(null);

    // Efecto para guardar filtros cada vez que cambian
    useEffect(() => {
        const filters = {
            query,
            sortBy,
            category: selectedCategory,
            subcategory: selectedSubcategory,
            location: locationFilter,
            minPrice,
            maxPrice,
            conditions: selectedConditions
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
    }, [query, sortBy, selectedCategory, selectedSubcategory, locationFilter, minPrice, maxPrice, selectedConditions]);

    // Limpiar subcategoría si cambia la categoría principal
    useEffect(() => {
        if (selectedCategory !== initialFilters.category) {
            setSelectedSubcategory('');
        }
    }, [selectedCategory]);

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesQuery = p.title.toLowerCase().includes(query.toLowerCase()) ||
                p.description.toLowerCase().includes(query.toLowerCase());

            const matchesCategory = selectedCategory === 'Todas' ? true : p.category === selectedCategory;

            const matchesSubcategory = selectedSubcategory === '' ? true :
                (p.subcategory === selectedSubcategory ||
                    p.title.toLowerCase().includes(selectedSubcategory.toLowerCase()));

            const matchesLocation = !locationFilter.trim() ||
                p.location.toLowerCase().includes(locationFilter.toLowerCase());

            const matchesMinPrice = !minPrice || p.price >= Number(minPrice);
            const matchesMaxPrice = !maxPrice || p.price <= Number(maxPrice);

            const matchesCondition = selectedConditions.length === 0 ||
                selectedConditions.includes(p.condition);

            return matchesQuery && matchesCategory && matchesSubcategory &&
                matchesLocation && matchesMinPrice && matchesMaxPrice && matchesCondition;
        });
    }, [products, query, selectedCategory, selectedSubcategory, locationFilter, minPrice, maxPrice, selectedConditions]);

    const sortedProducts = useMemo(() => {
        return [...filteredProducts].sort((a, b) => {
            if (sortBy === 'price_asc') return a.price - b.price;
            if (sortBy === 'price_desc') return b.price - a.price;
            return b.createdAt - a.createdAt;
        });
    }, [filteredProducts, sortBy]);

    const handleMyLocation = () => {
        if (!navigator.geolocation) {
            alert("La geolocalización no es compatible con este navegador.");
            return;
        }

        setIsLocating(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    // Geocodificación inversa usando Nominatim
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10`);
                    const data = await response.json();

                    let detectedLocation = "Ubicación actual";
                    if (data && data.address) {
                        const city = data.address.city || data.address.town || data.address.village || data.address.state || "Ubicación detectada";
                        const country = data.address.country || "";
                        detectedLocation = `${city}${country ? ', ' + country : ''}`;
                    }

                    setLocationFilter(detectedLocation);

                    // Feedback visual
                    setShowLocationToast(true);
                    setTimeout(() => setShowLocationToast(false), 2000);

                } catch (error) {
                    console.error("Geocoding error:", error);
                    setLocationFilter("Mi ubicación");
                } finally {
                    setIsLocating(false);
                }
            },
            (error) => {
                setIsLocating(false);
                let errorMsg = "No se pudo obtener la ubicación.";
                if (error.code === 1) errorMsg = "Por favor, permite el acceso a la ubicación.";
                alert(errorMsg);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    };

    const clearAllFilters = () => {
        setQuery('');
        setSortBy('date_desc');
        setSelectedCategory('Todas');
        setSelectedSubcategory('');
        setLocationFilter('');
        setMinPrice('');
        setMaxPrice('');
        setSelectedConditions([]);
    };

    const activeFiltersCount = [
        selectedCategory !== 'Todas',
        selectedSubcategory !== '',
        locationFilter !== '',
        minPrice !== '',
        maxPrice !== '',
        selectedConditions.length > 0
    ].filter(Boolean).length;

    const currentSubcategories = selectedCategory !== 'Todas' ? SUBCATEGORIES[selectedCategory] || [] : [];

    return (
        <div className="flex flex-col min-h-screen pb-24 bg-bgLight">
            {/* Toast de ubicación */}
            {showLocationToast && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] animate-slide-up">
                    <div className="bg-slate-900 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-2xl flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[16px] icon-filled">check_circle</span>
                        Ubicación actualizada
                    </div>
                </div>
            )}

            {/* Advanced Filters Drawer */}
            {showFilters && (
                <div className="fixed inset-0 z-[100] flex justify-end">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowFilters(false)}></div>
                    <div className="relative w-full max-w-[320px] bg-white h-full shadow-2xl animate-fade-in flex flex-col">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-black text-slate-900 tracking-tighter">FILTROS</h2>
                            <button onClick={() => setShowFilters(false)} className="text-slate-400 p-1"><span className="material-symbols-outlined">close</span></button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-8">
                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Rango de Precio</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                        <input
                                            type="number" placeholder="Mín" value={minPrice}
                                            onChange={(e) => setMinPrice(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 pl-7 pr-3 text-sm font-bold outline-none focus:border-primary"
                                        />
                                    </div>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                        <input
                                            type="number" placeholder="Máx" value={maxPrice}
                                            onChange={(e) => setMaxPrice(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 pl-7 pr-3 text-sm font-bold outline-none focus:border-primary"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Estado</label>
                                <div className="flex flex-wrap gap-2">
                                    {['Nuevo', 'Usado', 'Reparar'].map(cond => {
                                        const isSelected = selectedConditions.includes(cond);
                                        return (
                                            <button
                                                key={cond}
                                                onClick={() => {
                                                    setSelectedConditions(prev =>
                                                        prev.includes(cond) ? prev.filter(c => c !== cond) : [...prev, cond]
                                                    );
                                                }}
                                                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${isSelected ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}
                                            >
                                                {cond}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Ordenar por</label>
                                <div className="space-y-2">
                                    {[
                                        { id: 'date_desc', label: 'Más recientes' },
                                        { id: 'price_asc', label: 'Menor precio' },
                                        { id: 'price_desc', label: 'Mayor precio' }
                                    ].map(option => (
                                        <button
                                            key={option.id}
                                            onClick={() => setSortBy(option.id)}
                                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium border transition-all flex justify-between items-center ${sortBy === option.id ? 'bg-blue-50 border-primary text-primary' : 'bg-white border-slate-100 text-slate-600'}`}
                                        >
                                            {option.label}
                                            {sortBy === option.id && <span className="material-symbols-outlined text-[18px]">check_circle</span>}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                            <div className="flex gap-3">
                                <button onClick={clearAllFilters} className="flex-1 py-3.5 text-slate-500 font-bold text-xs uppercase tracking-wider">Limpiar</button>
                                <button onClick={() => setShowFilters(false)} className="flex-[2] bg-slate-900 text-white font-black py-3.5 rounded-2xl shadow-xl active:scale-95 transition-all text-xs uppercase tracking-widest">Ver Resultados</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header Sticky */}
            <div className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
                <div className="p-4 pb-2">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-xl font-black tracking-tight">EXPLORAR</h1>
                        <button
                            onClick={() => setShowFilters(true)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${activeFiltersCount > 0 ? 'bg-primary/5 border-primary text-primary' : 'border-slate-200 text-slate-500'}`}
                        >
                            <span className="material-symbols-outlined text-[18px]">tune</span>
                            <span className="text-[10px] font-black uppercase tracking-widest">Filtros</span>
                            {activeFiltersCount > 0 && <span className="size-4 bg-primary text-white text-[8px] flex items-center justify-center rounded-full">{activeFiltersCount}</span>}
                        </button>
                    </div>

                    <div className="flex bg-slate-100 p-1 rounded-xl mb-4 text-center">
                        <button onClick={() => setSearchMode('products')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${searchMode === 'products' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}>Productos</button>
                        <button onClick={() => setSearchMode('places')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${searchMode === 'places' ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}><span className="material-symbols-outlined text-[16px]">explore</span>Mapa IA</button>
                    </div>

                    <div className="space-y-3">
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">{searchMode === 'places' ? 'explore' : 'search'}</span>
                            <input
                                type="text" placeholder={searchMode === 'places' ? "Ej. Cafeterías para trabajar..." : "¿Qué buscas hoy?"}
                                value={query} onChange={(e) => setQuery(e.target.value)}
                                className="w-full bg-slate-100 rounded-xl py-3.5 pl-10 pr-12 outline-none focus:ring-2 focus:ring-primary/50 transition-all text-slate-900 placeholder-slate-500 font-medium"
                            />
                        </div>

                        {searchMode === 'products' && (
                            <div className="relative animate-fade-in">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-primary text-[20px]">location_on</span>
                                <input
                                    type="text" placeholder="Ubicación..." value={locationFilter}
                                    onChange={(e) => setLocationFilter(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-40 outline-none focus:border-primary transition-all text-slate-900 placeholder-slate-400 text-sm font-medium"
                                />
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    {locationFilter && (
                                        <button onClick={() => setLocationFilter('')} className="p-1 text-slate-300"><span className="material-symbols-outlined text-[18px] block">cancel</span></button>
                                    )}
                                    <button onClick={handleMyLocation} disabled={isLocating} className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-primary hover:bg-slate-50 transition-colors ${isLocating ? 'animate-pulse' : ''}`}>
                                        <span className="material-symbols-outlined text-[18px]">{isLocating ? 'hourglass_top' : 'my_location'}</span>
                                        <span className="text-[10px] font-black uppercase tracking-tight">{isLocating ? 'Buscando...' : 'Mi Ubicación Actual'}</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {searchMode === 'products' && (
                    <div className="mt-2">
                        <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
                            {CATEGORIES.map((cat) => (
                                <button key={cat} onClick={() => setSelectedCategory(cat)} className={`flex h-8 shrink-0 items-center px-4 rounded-full text-xs font-bold transition-all ${selectedCategory === cat ? 'bg-primary text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {currentSubcategories.length > 0 && (
                            <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar animate-slide-up">
                                <button onClick={() => setSelectedSubcategory('')} className={`flex h-7 shrink-0 items-center px-3 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all ${selectedSubcategory === '' ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-slate-200 text-slate-400'}`}>Todos</button>
                                {currentSubcategories.map((sub) => (
                                    <button key={sub} onClick={() => setSelectedSubcategory(sub)} className={`flex h-7 shrink-0 items-center px-3 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all ${selectedSubcategory === sub ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-slate-200 text-slate-400'}`}>{sub}</button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Results Area */}
            <div className="p-4">
                {searchMode === 'products' ? (
                    <>
                        <div className="mb-4 flex justify-between items-center px-1">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{sortedProducts.length} Resultados</span>
                        </div>
                        {sortedProducts.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3">
                                {sortedProducts.map(product => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-24 text-center">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-200 border border-slate-100">
                                    <span className="material-symbols-outlined text-4xl">search_off</span>
                                </div>
                                <p className="font-bold text-slate-700">Sin coincidencias</p>
                                <p className="text-sm text-slate-400 max-w-[200px] mx-auto mt-1">Intenta ajustando los filtros o la ubicación.</p>
                                <button onClick={clearAllFilters} className="mt-6 text-primary font-bold text-sm underline">Limpiar todo</button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-primary">
                            <span className="material-symbols-outlined text-3xl">auto_awesome</span>
                        </div>
                        <p className="font-bold text-slate-700">Mapa IA</p>
                        <p className="text-sm text-slate-400 max-w-[240px] mx-auto mt-1">Usa la IA para encontrar lugares específicos en el mapa. Próximamente disponible.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Search;
