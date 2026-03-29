
import { Product, User, Category } from './types';

export const CURRENT_USER: User = {
    id: 'u_1',
    name: 'Carlos Rodríguez',
    email: 'carlos@example.com',
    phone: '809-555-0123',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150',
    joinedDate: 'Enero 2023',
    isVerified: false
};

const NOW = Date.now();
const DAY_MS = 24 * 60 * 60 * 1000;

export const INITIAL_PRODUCTS: Product[] = [
    {
        id: 'p_1',
        title: 'Bicicleta de Montaña Trek 2021 Pro',
        price: 12500,
        description: 'Vendo mi bicicleta Trek modelo 2021 por falta de uso. Está en excelentes condiciones mecánicas y estéticas. Ideal para rutas largas o ciudad.',
        category: 'Deportes',
        subcategory: 'Bicicletas',
        condition: 'Usado',
        status: 'Disponible',
        images: [
            'https://images.unsplash.com/photo-1532298229144-0ee0c9e9ad58?auto=format&fit=crop&q=80&w=800'
        ],
        location: 'Piantini, Santo Domingo',
        sellerId: 'u_1',
        sellerName: 'Carlos R.',
        sellerAvatar: CURRENT_USER.avatar,
        sellerPhone: '8095550123',
        sellerVerified: false,
        sellerJoinedDate: 'Enero 2023',
        sellerRating: 4.5,
        postedDate: 'hace 2 días',
        createdAt: NOW - (2 * DAY_MS),
        views: 124,
        likes: 15,
        isLiked: false
    },
    {
        id: 'p_2',
        title: 'iPhone 15 Pro Max 256GB Titanium',
        price: 21500,
        description: 'Prácticamente nuevo, solo 3 meses de uso. 100% de batería. Incluye caja y cable original.',
        category: 'Tecnología',
        subcategory: 'Celulares',
        condition: 'Nuevo',
        status: 'Disponible',
        images: ['https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800'],
        location: 'Bella Vista, Santo Domingo',
        sellerId: 'u_2',
        sellerName: 'Maria G.',
        sellerAvatar: 'https://ui-avatars.com/api/?name=Maria+G&background=random',
        sellerPhone: '8295559988',
        sellerVerified: true,
        sellerJoinedDate: 'Junio 2022',
        sellerRating: 4.9,
        postedDate: 'hace 5 horas',
        createdAt: NOW - (5 * 60 * 60 * 1000),
        views: 85,
        likes: 4,
        isLiked: true
    },
    {
        id: 'p_3',
        title: 'MacBook Pro M3 14" (Nuevo Sellado)',
        price: 32000,
        description: 'Recién traída de USA. Sellada en caja. Color Space Black. Garantía de un año con Apple.',
        category: 'Tecnología',
        subcategory: 'Computadoras',
        condition: 'Nuevo',
        status: 'Disponible',
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800'],
        location: 'Evaristo Morales, Santo Domingo',
        sellerId: 'u_3',
        sellerName: 'Roberto D.',
        sellerAvatar: 'https://ui-avatars.com/api/?name=Roberto+D&background=random',
        sellerPhone: '8495551122',
        sellerVerified: true,
        sellerJoinedDate: 'Marzo 2021',
        sellerRating: 5.0,
        postedDate: 'hace 1 día',
        createdAt: NOW - (1 * DAY_MS),
        views: 342,
        likes: 45,
        isLiked: false
    },
    {
        id: 'p_4',
        title: 'Honda Civic 2018 Touring',
        price: 315000,
        description: 'Un solo dueño, servicios de agencia. Piel, quemacocos, pantalla táctil. Muy cuidado.',
        category: 'Vehículos',
        subcategory: 'Autos',
        condition: 'Usado',
        status: 'Vendido',
        images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800'],
        location: 'Naco, Santo Domingo',
        sellerId: 'u_4',
        sellerName: 'Ana L.',
        sellerAvatar: 'https://ui-avatars.com/api/?name=Ana+L&background=random',
        sellerPhone: '8095554433',
        sellerVerified: false,
        sellerJoinedDate: 'Septiembre 2023',
        sellerRating: 4.2,
        postedDate: 'hace 3 días',
        createdAt: NOW - (3 * DAY_MS),
        views: 1550,
        likes: 32,
        isLiked: false
    }
];

export const CATEGORIES: Category[] = ['Todas', 'Vehículos', 'Hogar', 'Tecnología', 'Ropa', 'Deportes', 'Mascotas'];

export const SUBCATEGORIES: Record<string, string[]> = {
    'Vehículos': ['Autos', 'Motos', 'Camionetas', 'Refacciones', 'Otros'],
    'Hogar': ['Muebles', 'Decoración', 'Jardín', 'Electrodomésticos', 'Otros'],
    'Tecnología': ['Celulares', 'Computadoras', 'TV & Video', 'Audio', 'Videojuegos'],
    'Ropa': ['Mujer', 'Hombre', 'Niños', 'Zapatos', 'Accesorios'],
    'Deportes': ['Gym', 'Bicicletas', 'Futbol', 'Camping', 'Otros'],
    'Mascotas': ['Perros', 'Gatos', 'Accesorios', 'Alimento']
};
