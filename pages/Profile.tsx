
import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

type TabType = 'my_ads' | 'purchases' | 'saved';

const Profile = () => {
    const { user, logout, products, conversations, savedProductIds, updateUser, deleteProduct, verifyUserEmail } = useStore();

    const [activeTab, setActiveTab] = useState<TabType>('my_ads');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editAvatar, setEditAvatar] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (showEditModal && user) {
            setEditName(user.name);
            setEditAvatar(user.avatar);
            setEditPhone(user.phone || '');
        }
    }, [showEditModal, user]);

    if (!user) return null;

    const myProducts = products.filter(p => p.sellerId === user.id);
    const savedProducts = products.filter(p => savedProductIds.includes(p.id));
    const purchasedProducts = products.filter(p => {
        const isSold = p.status === 'Vendido';
        const isNotSeller = p.sellerId !== user.id;
        const hasConversation = conversations.some(c => c.productId === p.id && c.participants.includes(user.id));
        return isSold && isNotSeller && hasConversation;
    });

    const confirmDelete = () => {
        if (showDeleteModal) {
            deleteProduct(showDeleteModal);
            setShowDeleteModal(null);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 2 * 1024 * 1024) {
                alert("La imagen es muy pesada. Intenta con una menor a 2MB.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    setEditAvatar(reader.result);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProfile = () => {
        if (!editName.trim()) return;
        setIsSaving(true);
        setTimeout(() => {
            updateUser({
                name: editName,
                phone: editPhone,
                avatar: editAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(editName)}&background=2b8cee&color=fff`
            });
            setIsSaving(false);
            setShowEditModal(false);
        }, 800);
    };

    const handleVerifyNow = () => {
        setIsVerifying(true);
        setTimeout(() => {
            verifyUserEmail();
            setIsVerifying(false);
        }, 2000);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'my_ads':
                return myProducts.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                        {myProducts.map(p => (
                            <div key={p.id} className="relative group">
                                <ProductCard product={p} />
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowDeleteModal(p.id); }}
                                    className="absolute top-2 left-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity active:scale-90"
                                >
                                    <span className="material-symbols-outlined text-[18px] block">delete</span>
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 border-dashed">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                            <span className="material-symbols-outlined text-4xl">inventory_2</span>
                        </div>
                        <p className="text-slate-500 font-medium">No has publicado nada aún.</p>
                    </div>
                );
            case 'purchases':
                return purchasedProducts.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                        {purchasedProducts.map(p => <ProductCard key={p.id} product={p} />)}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 border-dashed">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                            <span className="material-symbols-outlined text-4xl">shopping_bag</span>
                        </div>
                        <p className="text-slate-500 font-medium">No has comprado nada aún.</p>
                    </div>
                );
            case 'saved':
                return savedProducts.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                        {savedProducts.map(p => <ProductCard key={p.id} product={p} />)}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 border-dashed">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                            <span className="material-symbols-outlined text-4xl">bookmark_border</span>
                        </div>
                        <p className="text-slate-500 font-medium">No tienes artículos guardados.</p>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="min-h-screen bg-bgLight pb-24 relative">
            {/* Profile Info Header */}
            <div className="bg-white p-6 pb-0 rounded-b-[2rem] shadow-sm border-b border-slate-100 mb-4">
                <div className="flex justify-end mb-2">
                    <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1">
                        <span className="text-xs font-medium">Cerrar Sesión</span>
                        <span className="material-symbols-outlined">logout</span>
                    </button>
                </div>

                <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4">
                        <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full object-cover ring-4 ring-slate-50" />
                        <div className={`absolute bottom-0 right-0 w-6 h-6 rounded-full border-4 border-white ${user.isVerified ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                    </div>

                    <div className="flex flex-col items-center gap-1 mb-1">
                        <div className="flex items-center gap-1.5">
                            <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
                            {user.isVerified && <span className="material-symbols-outlined text-blue-500 text-[22px] icon-filled">verified</span>}
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                            <span className="material-symbols-outlined text-[16px]">call</span>
                            <span className="text-xs font-bold tracking-tight">{user.phone}</span>
                        </div>
                    </div>

                    <button onClick={() => setShowEditModal(true)} className="mt-4 mb-6 px-4 py-1.5 rounded-full border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[14px]">edit</span>
                        Editar perfil
                    </button>
                </div>

                {/* Verification Status Card */}
                {!user.isVerified && (
                    <div className="mb-6 bg-blue-50 rounded-2xl p-4 border border-blue-100 flex items-center gap-4 animate-slide-up">
                        <div className="size-10 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm shrink-0">
                            <span className="material-symbols-outlined">security</span>
                        </div>
                        <div className="flex-1">
                            <p className="text-xs font-black text-primary uppercase tracking-widest mb-0.5">Cuenta Limitada</p>
                            <p className="text-[11px] text-blue-600/70 font-medium">Verifica tu email para poder publicar anuncios.</p>
                        </div>
                        <button
                            onClick={handleVerifyNow}
                            disabled={isVerifying}
                            className="bg-primary text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50"
                        >
                            {isVerifying ? <div className="size-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Verificar'}
                        </button>
                    </div>
                )}

                <div className="flex w-full mt-4 border-t border-slate-50">
                    {['my_ads', 'purchases', 'saved'].map((tab) => (
                        <button key={tab} onClick={() => setActiveTab(tab as TabType)} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest relative ${activeTab === tab ? 'text-primary' : 'text-slate-400'}`}>
                            {tab === 'my_ads' ? 'Mis Anuncios' : tab === 'purchases' ? 'Mis Compras' : 'Guardados'}
                            {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full mx-4"></div>}
                        </button>
                    ))}
                </div>
            </div>

            <div className="px-4 animate-fade-in">
                {renderContent()}
            </div>

            {/* Custom Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm px-6 animate-fade-in">
                    <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-xs shadow-2xl animate-slide-up text-center">
                        <div className="size-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="material-symbols-outlined text-4xl">delete_forever</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 mb-2">¿Eliminar anuncio?</h3>
                        <p className="text-slate-500 text-sm mb-8">Esta acción no se puede deshacer. ¿Estás seguro de continuar?</p>
                        <div className="space-y-3">
                            <button
                                onClick={confirmDelete}
                                className="w-full bg-red-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-red-500/20 uppercase tracking-widest text-[11px] active:scale-[0.98]"
                            >
                                Sí, Eliminar
                            </button>
                            <button
                                onClick={() => setShowDeleteModal(null)}
                                className="w-full py-3 text-slate-400 font-bold text-xs uppercase tracking-widest"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Profile Modal */}
            {showEditModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-6 animate-fade-in">
                    <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
                        <h3 className="text-2xl font-black text-slate-900 text-center mb-8 tracking-tighter">Editar Perfil</h3>

                        <div className="flex flex-col items-center mb-8">
                            <div
                                className="relative group cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <img
                                    src={editAvatar}
                                    alt="Vista previa"
                                    className="w-28 h-28 rounded-full object-cover ring-4 ring-slate-50 shadow-md group-hover:opacity-80 transition-opacity"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 rounded-full transition-opacity">
                                    <span className="material-symbols-outlined text-white">photo_camera</span>
                                </div>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                className="hidden"
                                accept="image/*"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-primary"
                            >
                                Cambiar foto
                            </button>
                        </div>

                        <div className="space-y-6 mb-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre Completo</label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    placeholder="Nombre"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 font-bold outline-none focus:border-primary focus:bg-white transition-all text-slate-900"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Teléfono</label>
                                <input
                                    type="tel"
                                    value={editPhone}
                                    onChange={(e) => setEditPhone(e.target.value)}
                                    placeholder="809-555-0123"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 font-bold outline-none focus:border-primary focus:bg-white transition-all text-slate-900"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleSaveProfile}
                                disabled={isSaving || !editName.trim()}
                                className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl active:scale-[0.98] transition-all uppercase tracking-widest text-xs disabled:opacity-50"
                            >
                                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="w-full py-2 text-slate-400 font-bold text-xs uppercase tracking-widest"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
