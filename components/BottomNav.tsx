
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const BottomNav = () => {
    const location = useLocation();

    // Ocultar en páginas donde la acción principal está en el bottom (detalles, login, vender)
    const hiddenPaths = ['/product/', '/login', '/sell'];
    const shouldHide = hiddenPaths.some(path => location.pathname.startsWith(path));

    if (shouldHide) {
        return null;
    }

    const navClass = ({ isActive }: { isActive: boolean }) =>
        `group flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${isActive ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`;

    return (
        <nav className="fixed bottom-0 w-full max-w-[480px] bg-white border-t border-slate-200 z-40 pb-safe">
            <div className="flex items-center justify-around h-16 relative">
                <NavLink to="/" className={navClass}>
                    {({ isActive }) => (
                        <>
                            <span className="material-symbols-outlined transition-transform group-active:scale-90" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>home</span>
                            <span className="text-[10px] font-medium">Inicio</span>
                        </>
                    )}
                </NavLink>

                <NavLink to="/search" className={navClass}>
                    {({ isActive }) => (
                        <>
                            <span className="material-symbols-outlined transition-transform group-active:scale-90" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>search</span>
                            <span className="text-[10px] font-medium">Buscar</span>
                        </>
                    )}
                </NavLink>

                {/* Highlighted Sell Button */}
                <NavLink to="/sell" className="group flex flex-col items-center justify-end w-full h-full pb-1 relative z-10">
                    {({ isActive }) => (
                        <>
                            <div className={`
                absolute -top-6 left-1/2 -translate-x-1/2
                size-14 rounded-full flex items-center justify-center
                bg-gradient-to-tr from-primary to-blue-400
                text-white shadow-xl shadow-blue-500/40
                border-[4px] border-white
                transition-all duration-300 ease-out
                group-hover:scale-110 group-hover:-translate-y-1
                group-active:scale-95 group-active:shadow-sm
              `}>
                                <span className="material-symbols-outlined text-[30px] font-bold">add</span>
                            </div>
                            <span className={`text-[10px] font-bold mt-8 transition-colors ${isActive ? 'text-primary' : 'text-slate-400 group-hover:text-primary'}`}>
                                Vender
                            </span>
                        </>
                    )}
                </NavLink>

                <NavLink to="/messages" className={navClass}>
                    {({ isActive }) => (
                        <>
                            <span className="material-symbols-outlined transition-transform group-active:scale-90" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>chat_bubble</span>
                            <span className="text-[10px] font-medium">Chats</span>
                        </>
                    )}
                </NavLink>

                <NavLink to="/profile" className={navClass}>
                    {({ isActive }) => (
                        <>
                            <span className="material-symbols-outlined transition-transform group-active:scale-90" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>person</span>
                            <span className="text-[10px] font-medium">Perfil</span>
                        </>
                    )}
                </NavLink>
            </div>
        </nav>
    );
};

export default BottomNav;
