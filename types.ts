
export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar: string;
    joinedDate: string;
    isVerified?: boolean;
}

export interface Product {
    id: string;
    title: string;
    price: number;
    description: string;
    category: string;
    subcategory?: string;
    condition: 'Nuevo' | 'Usado' | 'Reparar';
    images: string[];
    location: string;
    sellerId: string;
    sellerName: string;
    sellerAvatar: string;
    sellerPhone?: string;
    sellerVerified?: boolean;
    sellerJoinedDate?: string;
    sellerRating?: number;
    postedDate: string;
    createdAt: number;
    views: number;
    likes: number;
    isLiked?: boolean;
    status?: 'Disponible' | 'Vendido';
}

export interface Message {
    id: string;
    senderId: string;
    text: string;
    timestamp: number;
}

export interface Conversation {
    id: string;
    participants: string[];
    productId?: string;
    productName?: string;
    productImage?: string;
    lastMessage: string;
    lastMessageDate: number;
    messages: Message[];
}

export interface AppNotification {
    id: string;
    title: string;
    message: string;
    type: 'message' | 'offer' | 'system';
    date: number;
    isRead: boolean;
    link?: string;
}

export type Category = 'Todas' | 'Vehículos' | 'Hogar' | 'Tecnología' | 'Ropa' | 'Deportes' | 'Mascotas';

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
}
