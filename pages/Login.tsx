
import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';

const MarketoLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 100" className={className}>
        <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#FF9A8B' }} />
                <stop offset="50%" style={{ stopColor: '#FF6A88' }} />
                <stop offset="100%" style={{ stopColor: '#FF99AC' }} />
            </linearGradient>
        </defs>
        <rect width="100" height="100" rx="24" fill="url(#logoGrad)" />
        <path d="M30 45 C30 35 38 30 50 30 C62 30 70 35 70 45 L70 75 C70 78 68 80 65 80 L35 80 C32 80 30 78 30 75 Z" fill="white" />
        <path d="M42 55 L50 65 L58 55 L65 55 L65 72 L58 72 L58 63 L50 72 L42 63 L42 72 L35 72 L35 55 Z" fill="#E91E63" />
        <path d="M40 40 Q50 32 60 40" fill="none" stroke="#E91E63" strokeWidth="3" strokeLinecap="round" />
    </svg>
);

const Login = () => {
    const { login, register, isAuthenticated } = useStore();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');

    // Redirigir si ya está autenticado
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/profile');
        }
    }, [isAuthenticated, navigate]);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isRegistering) {
                if (!phone.trim()) {
                    alert("El número de teléfono es obligatorio.");
                    setLoading(false);
                    return;
                }
                const errorMsg = await register(name, email, password, phone);
                if (errorMsg === null) {
                    // null = success. Email confirmation may be required.
                    alert("¡Cuenta creada! Si ves un correo de confirmación, haz clic en el enlace y luego inicia sesión.");
                    setIsRegistering(false);
                } else {
                    // Show the real Supabase error
                    alert(`Error en el registro: ${errorMsg}`);
                }
            } else {
                const errorMsg = await login(email, password);
                if (errorMsg === null) {
                    // null = success, auth state listener will handle redirect
                    navigate('/profile');
                } else {
                    // Translate common Supabase error messages to Spanish
                    let msg = errorMsg;
                    if (errorMsg.includes('Invalid login credentials')) {
                        msg = 'Correo o contraseña incorrectos.';
                    } else if (errorMsg.includes('Email not confirmed')) {
                        msg = 'Tu correo aún no está confirmado. Revisa tu bandeja de entrada y haz clic en el enlace de confirmación.';
                    } else if (errorMsg.includes('Too many requests')) {
                        msg = 'Demasiados intentos. Espera unos minutos e intenta de nuevo.';
                    }
                    alert(msg);
                }
            }
        } catch (error) {
            console.error("Auth Error:", error);
            alert("Ocurrió un error inesperado. Verifica tu conexión.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white">
            <div className="w-full max-w-sm space-y-8 animate-fade-in">
                <div className="flex flex-col items-center text-center">
                    <MarketoLogo className="w-24 h-24 drop-shadow-2xl mb-4" />
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">MARKETO</h1>
                    <p className="text-slate-500 font-bold text-xs tracking-[0.2em] uppercase">
                        {isRegistering ? 'Crea tu cuenta ahora' : 'Compra-Vende-Conecta'}
                    </p>
                </div>

                <form className="mt-8 space-y-5" onSubmit={handleAuth}>
                    <div className="space-y-4">
                        {isRegistering && (
                            <>
                                <div className="space-y-1 animate-slide-up">
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Nombre</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined text-[20px]">person</span>
                                        <input
                                            type="text" required value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="appearance-none block w-full pl-12 pr-4 py-4 border border-slate-200 bg-slate-50 placeholder-slate-400 text-slate-900 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all font-medium"
                                            placeholder="Tu nombre"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1 animate-slide-up">
                                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Teléfono</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined text-[20px]">call</span>
                                        <input
                                            type="tel" required value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="appearance-none block w-full pl-12 pr-4 py-4 border border-slate-200 bg-slate-50 placeholder-slate-400 text-slate-900 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all font-medium"
                                            placeholder="Ej. 809-555-0123"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Email</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined text-[20px]">mail</span>
                                <input
                                    type="email" required value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="appearance-none block w-full pl-12 pr-4 py-4 border border-slate-200 bg-slate-50 placeholder-slate-400 text-slate-900 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all font-medium"
                                    placeholder="tu@correo.com"
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Contraseña</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 material-symbols-outlined text-[20px]">lock</span>
                                <input
                                    type="password" required value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="appearance-none block w-full pl-12 pr-4 py-4 border border-slate-200 bg-slate-50 placeholder-slate-400 text-slate-900 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all font-medium"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit" disabled={loading}
                        className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold rounded-2xl text-white bg-primary hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98]"
                    >
                        {loading ? 'Cargando...' : (isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión')}
                    </button>

                    {!isRegistering && (
                        <div className="text-center">
                            <button type="button" className="text-sm font-bold text-primary hover:underline">¿Olvidaste tu contraseña?</button>
                        </div>
                    )}
                </form>

                <div className="pt-8 text-center">
                    <p className="text-slate-400 text-sm">
                        {isRegistering ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
                        {' '}
                        <button
                            onClick={() => setIsRegistering(!isRegistering)}
                            className="text-primary font-bold cursor-pointer hover:underline"
                        >
                            {isRegistering ? 'Inicia sesión' : 'Regístrate'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
