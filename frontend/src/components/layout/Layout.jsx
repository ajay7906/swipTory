import React, { useState, useContext } from 'react';
import Sidebar from '../navigation/Sidebar';
import MobileHeader from '../navigation/MobileHeader';
import MobileBottomNav from '../navigation/MobileBottomNav';
import AuthModal from '../auth/AuthModal';
import { AuthContext } from '../../context/authContext';

export default function Layout({ children }) {
  const { showLoginModal, closeLoginModal, openLoginModal } = useContext(AuthContext);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleCloseAuth = () => {
    setAuthModalOpen(false);
    closeLoginModal();
  };

  const isModalVisible = authModalOpen || showLoginModal;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors selection:bg-violet-500 selection:text-white">
      {/* Desktop Sidebar */}
      <Sidebar onOpenAuth={() => handleOpenAuth('login')} />

      {/* Mobile Top Header */}
      <MobileHeader onOpenAuth={() => handleOpenAuth('login')} />

      {/* Main Content Area */}
      <main className="md:pl-64 lg:pl-72 pb-20 md:pb-12 min-h-screen transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav onOpenAuth={() => handleOpenAuth('login')} />

      {/* Global Auth Modal */}
      <AuthModal
        isOpen={isModalVisible}
        onClose={handleCloseAuth}
        initialMode={authMode}
      />
    </div>
  );
}
