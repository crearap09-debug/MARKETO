
import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { CATEGORIES } from '../constants';
import { Product, Category } from '../types';
import { GoogleGenerativeAI } from "@google/generative-ai";

interface MediaItem {
    id: string;
    url: string;
    type: 'image' | 'video';
    status: 'uploading' | 'success' | 'error';
    progress: number;
}

const Sell = () => {
    const { addProduct, updateProduct, user, verifyUserEmail } = useStore();
    const navigate = useNavigate();
    const location = useLocation();

    const editProduct: Product | undefined = location.state?.editProduct;

    const [form, setForm] = useState({
        title: '',
        price: '',
        description: '',
        category: 'Hogar' as Category,
        condition: 'Nuevo' as 'Nuevo' | 'Usado' | 'Reparar',
        location: 'Santo Domingo',
        postedDate: '',
    });

    const [media, setMedia] = useState<MediaItem[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showVerificationModal, setShowVerificationModal] = useState(false);

    useEffect(() => {
        if (editProduct) {
            setForm({
                title: editProduct.title,
                price: editProduct.price.toString(),
                description: editProduct.description,
                category: editProduct.category as Category,
                condition: editProduct.condition,
                location: editProduct.location,
                postedDate: editProduct.postedDate,
            });
            setMedia((editProduct.images || []).map((url, i) => ({
                id: `old_${i}`,
                url,
                type: url.startsWith('data:video') || url.endsWith('.mp4') ? 'video' : 'image',
                status: 'success',
                progress: 100
            })));
        }
    }, [editProduct]);

    // Simulador de API de carga de archivos
    const uploadFileToCloud = async (file: File, id: string) => {
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                let currentProgress = 0;
                const interval = setInterval(() => {
                    currentProgress += Math.random() * 30;
                    if (currentProgress >= 100) {
                        clearInterval(interval);
                        setMedia(prev => prev.map(m => m.id === id ? { ...m, progress: 100, status: 'success' } : m));
                        resolve(reader.result as string);
                    } else {
                        setMedia(prev => prev.map(m => m.id === id ? { ...m, progress: Math.floor(currentProgress) } : m));
                    }
                }, 200);
            };
            reader.onerror = () => reject("Error de lectura");
        });
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
        const file = e.target.files?.[0];
        if (!file) return;

        const MAX_SIZE = type === 'video' ? 10 * 1024 * 1024 : 5 * 1024 * 1024; // 10MB Video, 5MB Image
        if (file.size > MAX_SIZE) {
            alert(`Archivo demasiado grande. Límite: ${type === 'video' ? '10MB' : '5MB'}`);
            return;
        }

        const tempId = `tmp_${Date.now()}`;
        const newMedia: MediaItem = {
            id: tempId,
            url: URL.createObjectURL(file),
            type,
            status: 'uploading',
            progress: 0
        };

        setMedia(prev => [...prev, newMedia]);
        e.target.value = '';

        try {
            const finalUrl = await uploadFileToCloud(file, tempId);
            setMedia(prev => prev.map(m => m.id === tempId ? { ...m, url: finalUrl, status: 'success' } : m));
        } catch (error) {
            setMedia(prev => prev.map(m => m.id === tempId ? { ...m, status: 'error' } : m));
        }
    };

    const analyzeWithVision = async () => {
        const images = media.filter(m => m.type === 'image' && m.status === 'success');
        if (images.length === 0) return alert("Sube al menos una imagen para analizar");

        setIsAnalyzing(true);
        try {
            const apiKey = (process.env.GEMINI_API_KEY || (import.meta as any).env?.VITE_GEMINI_API_KEY || "") as string;
            if (!apiKey) throw new Error("API Key de Gemini no detectada en el cliente.");

            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const imageParts = await Promise.all(images.map(async (img) => {
                const response = await fetch(img.url);
                const blob = await response.blob();
                const base64 = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
                    reader.readAsDataURL(blob);
                });
                return {
                    inlineData: {
                        data: base64,
                        mimeType: blob.type
                    }
                };
            }));

            const prompt = `Analiza estas imágenes de un producto para vender en un marketplace dominicano y devuelve un objeto JSON con:
            - title: Título atractivo (máx 40 chars).
            - price: Precio sugerido en RD$ (solo número sin signos).
            - description: Descripción completa.
            - category: Una de estas: ${CATEGORIES.filter(c => c !== 'Todas').join(', ')}.
            - condition: 'Nuevo' o 'Usado'.
            RESPONDE ÚNICAMENTE EL JSON.`;

            console.log("MARKETO: Llamando a Gemini 1.5 Flash...");
            const result = await model.generateContent([prompt, ...imageParts]);
            const response = await result.response;
            const text = response.text();
            console.log("MARKETO: Respuesta de IA:", text);

            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) throw new Error("La IA no devolvió un formato válido.");
            const data = JSON.parse(jsonMatch[0]);

            setForm(prev => ({
                ...prev,
                title: data.title || prev.title,
                price: data.price?.toString() || prev.price,
                description: data.description || prev.description,
                category: (CATEGORIES.includes(data.category) ? data.category : prev.category) as Category,
                condition: (data.condition === 'Nuevo' ? 'Nuevo' : 'Usado') as any
            }));

        } catch (error) {
            console.error("AI Analysis Error:", error);
            alert(`Error en la IA: ${error instanceof Error ? error.message : "Error desconocido"}`);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSubmit = () => {
        if (media.filter(m => m.status === 'success').length === 0) return alert("Sube al menos un archivo válido");
        if (!form.title.trim() || !form.price) return alert("Completa los campos obligatorios");

        if (!user?.isVerified) {
            setShowVerificationModal(true);
        } else {
            processFinalSubmit();
        }
    };

    const processFinalSubmit = async () => {
        setIsSubmitting(true);
        const productData: any = {
            ...form,
            id: editProduct?.id || `p_${Date.now()}`,
            price: Number(form.price),
            images: media.filter(m => m.status === 'success').map(m => m.url),
            sellerId: user?.id,
            sellerName: user?.name,
            sellerAvatar: user?.avatar,
            postedDate: 'Hoy',
            createdAt: Date.now(),
            views: editProduct?.views || 0,
            likes: editProduct?.likes || 0,
            status: editProduct?.status || 'Disponible'
        };

        const success = editProduct ? await updateProduct(productData) : await addProduct(productData);
        if (success) navigate('/profile');
        setIsSubmitting(false);
    };

    return (
        <div className="flex flex-col min-h-screen bg-white pb-40">
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 p-4 flex items-center justify-between">
                <button onClick={() => navigate(-1)} className="text-slate-500 material-symbols-outlined p-2 -ml-2">arrow_back</button>
                <h1 className="font-black text-slate-900 text-xs tracking-[0.2em] uppercase">{editProduct ? 'Editar Anuncio' : 'Vender Artículo'}</h1>
                <div className="size-8"></div>
            </header>

            <div className="p-5 space-y-8 animate-fade-in">
                {/* Multimedia Area */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex flex-col">
                            <h3 className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Multimedia ({media.length}/5)</h3>
                            <p className="text-[8px] text-slate-300 font-bold uppercase tracking-tighter">Sube fotos para usar la IA</p>
                        </div>
                        <button
                            onClick={analyzeWithVision}
                            disabled={isAnalyzing || media.filter(m => m.type === 'image' && m.status === 'success').length === 0}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100 active:scale-95 disabled:opacity-50 transition-all shadow-sm"
                        >
                            <span className="material-symbols-outlined text-[16px] animate-pulse">auto_awesome</span>
                            <span className="text-[9px] font-black uppercase tracking-wider">{isAnalyzing ? 'Analizando...' : 'Completar con IA'}</span>
                        </button>
                    </div>

                    <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-1 px-1 items-center">
                        {media.length < 5 && (
                            <>
                                <label className="shrink-0 w-28 aspect-square rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all hover:border-primary/50 text-center">
                                    <input type="file" onChange={(e) => handleFileUpload(e, 'image')} className="hidden" accept="image/*" />
                                    <span className="material-symbols-outlined text-slate-300 text-2xl">add_a_photo</span>
                                    <span className="text-[8px] text-slate-400 font-black uppercase">Foto</span>
                                </label>

                                <label className="shrink-0 w-28 aspect-square rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all hover:border-primary/50 text-center">
                                    <input type="file" onChange={(e) => handleFileUpload(e, 'video')} className="hidden" accept="video/*" />
                                    <span className="material-symbols-outlined text-slate-300 text-2xl">videocam</span>
                                    <span className="text-[8px] text-slate-400 font-black uppercase">Video</span>
                                </label>
                            </>
                        )}

                        {media.map((item) => (
                            <div key={item.id} className="shrink-0 w-28 aspect-square rounded-3xl overflow-hidden relative border border-slate-100 shadow-sm group bg-black">
                                {item.type === 'video' ? (
                                    <video
                                        src={item.url}
                                        className={`w-full h-full object-cover transition-all ${item.status === 'uploading' ? 'opacity-40' : ''}`}
                                        muted loop playsInline
                                    />
                                ) : (
                                    <img
                                        src={item.url}
                                        className={`w-full h-full object-cover transition-all ${item.status === 'uploading' ? 'opacity-40 scale-110 blur-sm' : ''}`}
                                        alt="prev"
                                    />
                                )}

                                {item.type === 'video' && (
                                    <div className="absolute bottom-1 right-1 bg-black/50 px-1.5 py-0.5 rounded text-[8px] font-bold text-white uppercase tracking-wider">
                                        Video
                                    </div>
                                )}

                                {item.status === 'uploading' && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20">
                                        <div className="relative size-12 mb-2">
                                            <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                                                <circle cx="18" cy="18" r="16" fill="none" className="stroke-white/20" strokeWidth="3"></circle>
                                                <circle cx="18" cy="18" r="16" fill="none" className="stroke-white transition-all duration-300" strokeWidth="3" strokeDasharray="100" strokeDashoffset={100 - item.progress}></circle>
                                            </svg>
                                            <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold">{item.progress}%</span>
                                        </div>
                                    </div>
                                )}

                                <button
                                    onClick={() => setMedia(prev => prev.filter(m => m.id !== item.id))}
                                    className="absolute top-2 right-2 size-6 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <span className="material-symbols-outlined text-[16px]">close</span>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form Sections */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Título del anuncio</label>
                        <input
                            type="text" value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="¿Qué estás vendiendo?"
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 font-bold outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Precio (RD$)</label>
                            <input
                                type="number" value={form.price}
                                onChange={(e) => setForm({ ...form, price: e.target.value })}
                                placeholder="0.00"
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 font-bold outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoría</label>
                            <select
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 font-bold outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all appearance-none"
                            >
                                {CATEGORIES.filter(c => c !== 'Todas').map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Estado del Producto</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['Nuevo', 'Usado', 'Reparar'].map((cond) => (
                                <button
                                    key={cond}
                                    type="button"
                                    onClick={() => setForm({ ...form, condition: cond as any })}
                                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${form.condition === cond
                                        ? 'bg-slate-900 border-slate-900 text-white shadow-lg'
                                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'
                                        }`}
                                >
                                    {cond}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descripción Detallada</label>
                        <textarea
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            rows={4}
                            placeholder="Describe tu artículo..."
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all resize-none leading-relaxed"
                        />
                    </div>
                </div>
            </div>

            {/* FIXED FOOTER */}
            <div className="fixed bottom-0 left-0 right-0 p-5 bg-white/95 backdrop-blur-xl border-t border-slate-100 z-[100] max-w-[480px] mx-auto pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full bg-slate-900 text-white font-black py-5 rounded-[2rem] shadow-2xl active:scale-[0.98] transition-all uppercase tracking-[0.2em] text-[12px] disabled:opacity-50 flex items-center justify-center gap-3"
                >
                    {isSubmitting ? 'Publicando...' : (editProduct ? 'Guardar Cambios' : 'Publicar mi Anuncio')}
                </button>
            </div>

            {showVerificationModal && (
                <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white rounded-[3rem] p-10 w-full max-w-sm shadow-2xl animate-slide-up text-center">
                        <div className="size-20 bg-blue-50 text-primary rounded-3xl flex items-center justify-center mb-6 mx-auto">
                            <span className="material-symbols-outlined text-5xl">verified_user</span>
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tighter">Casi listo</h3>
                        <p className="text-slate-500 text-sm mb-8 leading-relaxed">Solo necesitamos verificar tu cuenta para activar tu anuncio.</p>
                        <button
                            onClick={() => { verifyUserEmail(); setShowVerificationModal(false); processFinalSubmit(); }}
                            className="w-full bg-primary text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-primary/20 active:scale-95"
                        >
                            Confirmar ahora
                        </button>
                        <button onClick={() => setShowVerificationModal(false)} className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Cerrar</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sell;
