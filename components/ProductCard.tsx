
import React, { useState } from 'react';
import { Product } from '../types';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
    product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const navigate = useNavigate();
    const { toggleLike } = useStore();
    const [isAnimating, setIsAnimating] = useState(false);

    const handleLike = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!product.isLiked) {
            setIsAnimating(true);
            setTimeout(() => setIsAnimating(false), 400);
        }
        toggleLike(product.id);
    };

    const isVideo = product.images[0]?.startsWith('data:video') || product.images[0]?.endsWith('.mp4');

    return (
        <div
            onClick={() => navigate(`/product/${product.id}`)}
            className="group flex flex-col bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer active:scale-[0.98] transition-transform duration-150"
        >
            <div className="relative aspect-square w-full overflow-hidden bg-slate-200">
                {isVideo ? (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center relative">
                        <video src={product.images[0]} className="w-full h-full object-cover opacity-80" muted />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white text-3xl opacity-90 drop-shadow-md">play_circle</span>
                        </div>
                    </div>
                ) : (
                    <div
                        className="h-full w-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                        style={{ backgroundImage: `url("${product.images[0]}")` }}
                    ></div>
                )}

                <button
                    onClick={handleLike}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/70 backdrop-blur-sm text-slate-800 hover:bg-white transition-all shadow-sm"
                >
                    <span
                        className={`material-symbols-outlined text-[20px] block transition-colors ${product.isLiked ? 'text-red-500 font-bold icon-filled' : 'text-slate-600'} ${isAnimating ? 'animate-heart-pop' : ''}`}
                        style={{ fontVariationSettings: product.isLiked ? "'FILL' 1" : "'FILL' 0" }}
                    >
                        favorite
                    </span>
                </button>

                {isVideo && (
                    <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded text-[8px] text-white font-black tracking-widest uppercase">
                        Video
                    </div>
                )}
            </div>
            <div className="flex flex-col p-3 gap-0.5">
                <p className="text-primary text-lg font-bold leading-tight">
                    ${product.price.toLocaleString('es-MX')}
                </p>
                <h4 className="text-slate-900 text-sm font-medium leading-normal line-clamp-2 min-h-[40px]">
                    {product.title}
                </h4>
                <p className="text-slate-500 text-xs mt-1 truncate">
                    {product.location}
                </p>
            </div>
        </div>
    );
};

export default ProductCard;
