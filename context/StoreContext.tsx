
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Product, User, Conversation, AppNotification } from '../types';
import { INITIAL_PRODUCTS, CURRENT_USER } from '../constants';
import { supabase } from '../lib/supabase';

interface StoreContextType {
    products: Product[];
    user: User | null;
    isAuthenticated: boolean;
    conversations: Conversation[];
    savedProductIds: string[];
    notifications: AppNotification[];
    login: (email: string, password: string) => Promise<string | null>;
    register: (name: string, email: string, password: string, phone: string) => Promise<string | null>;
    logout: () => Promise<void>;
    addProduct: (product: Product) => Promise<boolean>;
    updateProduct: (product: Product) => Promise<boolean>;
    deleteProduct: (productId: string) => Promise<void>;
    toggleLike: (productId: string) => void;
    toggleSave: (productId: string) => void;
    startConversation: (sellerId: string, product: Product) => string;
    sendMessage: (conversationId: string, text: string, isAutoReply?: boolean) => void;
    verifyUserEmail: () => void;
    updateUser: (updates: Partial<User>) => Promise<void>;
    addNotification: (notification: Omit<AppNotification, 'id' | 'date' | 'isRead'>) => void;
    markNotificationsAsRead: () => void;
    clearNotifications: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [savedProductIds, setSavedProductIds] = useState<string[]>([]);
    const [notifications, setNotifications] = useState<AppNotification[]>([]);

    const isAuthenticated = !!user;

    // --- Auth State Change Listener ---
    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            if (session?.user) {
                const su = session.user;

                // Try to fetch profile — but don't block login if it fails
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', su.id)
                    .single();

                // Use profile data if available, fall back to metadata from signUp
                const meta = su.user_metadata || {};
                setUser({
                    id: su.id,
                    name: profile?.name || meta.name || su.email?.split('@')[0] || 'Usuario',
                    email: su.email || '',
                    phone: profile?.phone || meta.phone || '',
                    avatar: profile?.avatar
                        || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.name || meta.name || 'U')}&background=2b8cee&color=fff`,
                    joinedDate: profile?.joined_date
                        || new Date(su.created_at).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
                    isVerified: profile?.is_verified ?? false
                });
            } else {
                setUser(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);


    // --- Initial Data Load ---
    useEffect(() => {
        fetchProducts();

        // Load local storage items
        const storedSaved = localStorage.getItem('mp_saved_products');
        if (storedSaved) setSavedProductIds(JSON.parse(storedSaved));

        const storedNotifs = localStorage.getItem('mp_notifications');
        if (storedNotifs) setNotifications(JSON.parse(storedNotifs));

        const storedConvs = localStorage.getItem('mp_conversations');
        if (storedConvs) setConversations(JSON.parse(storedConvs));
    }, []);

    const fetchProducts = async () => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

        if (data && !error) {
            setProducts(data);
        } else if (error) {
            console.error("Error fetching products:", error);
            // Fallback to initial products if table doesn't exist yet
        }
    };

    // --- Sync local storage ---
    useEffect(() => {
        localStorage.setItem('mp_saved_products', JSON.stringify(savedProductIds));
    }, [savedProductIds]);

    useEffect(() => {
        localStorage.setItem('mp_notifications', JSON.stringify(notifications));
    }, [notifications]);

    useEffect(() => {
        localStorage.setItem('mp_conversations', JSON.stringify(conversations));
    }, [conversations]);

    // --- Actions ---
    // Returns null on success, or the error message string on failure
    const login = async (email: string, password: string): Promise<string | null> => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return error.message;
        return null;
    };

    const register = async (name: string, email: string, password: string, phone: string): Promise<string | null> => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name,
                    phone
                }
            }
        });

        if (error) return error.message;

        if (data.user) {
            // Create profile record (best-effort — table may not exist yet)
            await supabase
                .from('profiles')
                .insert([{
                    id: data.user.id,
                    name,
                    phone,
                    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2b8cee&color=fff`,
                    joined_date: new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
                    is_verified: false
                }])
                .select();
            // null = success (email may need confirmation)
            return null;
        }

        return 'No se pudo crear la cuenta. Intenta de nuevo.';
    };

    const logout = async () => {
        await supabase.auth.signOut();
        setUser(null);
    };

    const addProduct = async (newProduct: Product): Promise<boolean> => {
        const enhancedProduct = {
            ...newProduct,
            sellerId: user?.id || 'anonymous',
            sellerName: user?.name || 'Vendedor',
            sellerAvatar: user?.avatar || '',
            sellerPhone: user?.phone || ''
        };

        const { error } = await supabase
            .from('products')
            .insert([enhancedProduct]);

        if (!error) {
            setProducts(prev => [enhancedProduct, ...prev]);
            addNotification({
                title: 'Anuncio Publicado',
                message: `Tu artículo "${enhancedProduct.title}" ya está disponible.`,
                type: 'system',
                link: `/product/${enhancedProduct.id}`
            });
            return true;
        }
        return false;
    };

    const updateProduct = async (updatedProduct: Product): Promise<boolean> => {
        const { error } = await supabase
            .from('products')
            .update(updatedProduct)
            .eq('id', updatedProduct.id);

        if (!error) {
            setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
            return true;
        }
        return false;
    };

    const deleteProduct = async (productId: string) => {
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', productId);

        if (!error) {
            setProducts(prev => prev.filter(p => p.id !== productId));
        }
    };

    const toggleLike = (productId: string) => {
        setProducts(prev => prev.map(p => {
            if (p.id === productId) {
                const nextLiked = !p.isLiked;
                return { ...p, isLiked: nextLiked, likes: nextLiked ? p.likes + 1 : p.likes - 1 };
            }
            return p;
        }));
    };

    const toggleSave = (productId: string) => {
        setSavedProductIds(prev =>
            prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
        );
    };

    const addNotification = (notif: Omit<AppNotification, 'id' | 'date' | 'isRead'>) => {
        const newNotif: AppNotification = { ...notif, id: `n_${Date.now()}`, date: Date.now(), isRead: false };
        setNotifications(prev => [newNotif, ...prev].slice(0, 50));
    };

    const markNotificationsAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    const clearNotifications = () => setNotifications([]);

    const startConversation = (sellerId: string, product: Product): string => {
        if (!user) return '';
        const existing = conversations.find(c =>
            c.productId === product.id && c.participants.includes(user.id) && c.participants.includes(sellerId)
        );
        if (existing) return existing.id;

        const newConversation: Conversation = {
            id: `c_${Date.now()}`,
            participants: [user.id, sellerId],
            productId: product.id,
            productName: product.title,
            productImage: product.images[0],
            lastMessage: 'Inició una conversación',
            lastMessageDate: Date.now(),
            messages: []
        };

        setConversations(prev => [newConversation, ...prev]);
        return newConversation.id;
    };

    const sendMessage = (conversationId: string, text: string, isAutoReply: boolean = false) => {
        const conversation = conversations.find(c => c.id === conversationId);
        if (!conversation) return;

        const senderId = isAutoReply
            ? (conversation.participants.find(p => p !== (user?.id || '')) || 'system')
            : (user?.id || 'system');

        const newMessage = { id: `m_${Date.now()}`, senderId, text, timestamp: Date.now() };

        setConversations(prev => prev.map(c => {
            if (c.id === conversationId) {
                return { ...c, messages: [...c.messages, newMessage], lastMessage: text, lastMessageDate: Date.now() };
            }
            return c;
        }));
    };

    const updateUser = async (updates: Partial<User>) => {
        if (!user) return;

        // Update profile table
        const { error } = await supabase
            .from('profiles')
            .update({
                name: updates.name,
                phone: updates.phone,
                avatar: updates.avatar,
                is_verified: updates.isVerified
            })
            .eq('id', user.id);

        if (!error) {
            setUser({ ...user, ...updates });
        }
    };

    const verifyUserEmail = () => {
        if (!user) return;
        updateUser({ isVerified: true });
    };

    return (
        <StoreContext.Provider value={{
            products, user, isAuthenticated, conversations, savedProductIds, notifications,
            login, register, logout, addProduct, updateProduct, deleteProduct, toggleLike, toggleSave,
            startConversation, sendMessage, verifyUserEmail, updateUser,
            addNotification, markNotificationsAsRead, clearNotifications
        }}>
            {children}
        </StoreContext.Provider>
    );
};

export const useStore = () => {
    const context = useContext(StoreContext);
    if (!context) throw new Error('useStore must be used within a StoreProvider');
    return context;
};
