
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Sell from './pages/Sell';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Search from './pages/Search';
import Messages from './pages/Messages';
import Chat from './pages/Chat';
import Notifications from './pages/Notifications';
import PublicProfile from './pages/PublicProfile';

// ProtectedRoute component to wrap authenticated paths
const ProtectedRoute = ({ children }: { children?: React.ReactNode }) => {
    const { isAuthenticated } = useStore();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
};

const App = () => {
    return (
        <StoreProvider>
            <div className="app-container">
                <HashRouter>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/product/:id" element={<ProductDetail />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/search" element={<Search />} />
                        <Route path="/user/:userId" element={<PublicProfile />} />

                        {/* Protected Routes */}
                        <Route path="/sell" element={
                            <ProtectedRoute>
                                <Sell />
                            </ProtectedRoute>
                        } />
                        <Route path="/profile" element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        } />
                        <Route path="/messages" element={
                            <ProtectedRoute>
                                <Messages />
                            </ProtectedRoute>
                        } />
                        <Route path="/chat/:conversationId" element={
                            <ProtectedRoute>
                                <Chat />
                            </ProtectedRoute>
                        } />
                        <Route path="/notifications" element={
                            <ProtectedRoute>
                                <Notifications />
                            </ProtectedRoute>
                        } />

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                    <BottomNav />
                </HashRouter>
            </div>
        </StoreProvider>
    );
};

export default App;
