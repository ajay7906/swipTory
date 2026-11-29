import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { FiSun, FiMoon, FiBell, FiLogIn } from 'react-icons/fi';
import { AuthContext } from '../../context/authContext';
import { useNotifications } from '../../context/notificationContext';
import { useTheme } from '../../context/themeContext';

export default function MobileHeader({ onOpenAuth }) {
  const { isLoggedIns, username } = useContext(AuthContext);
  const { unreadCount } = useNotifications();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="md:hidden sticky top-0 z-30 h-16 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between px-4 transition-colors">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 via-fuchsia-600 to-pink-500 p-[1.5px] shadow-sm">
          <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[10px] flex items-center justify-center font-black text-sm text-transparent bg-clip-text bg-gradient-to-tr from-violet-600 to-pink-500">
            S
          </div>
        </div>
        <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
          Swip<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-500">Tory</span>
        </span>
      </Link>

      <div className="flex items-center gap-2">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isDark ? <FiSun className="w-5 h-5 text-amber-400" /> : <FiMoon className="w-5 h-5 text-slate-600" />}
        </button>

        {/* Notifications */}
        {isLoggedIns && (
          <Link
            to="/notifications"
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <FiBell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
        )}

        {/* User Avatar or Sign In */}
        {isLoggedIns ? (
          <Link to="/profile" className="ml-1">
            <img
              src={username?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(username?.username || 'User')}&background=7c3aed&color=fff`}
              alt=""
              className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-500/40"
            />
          </Link>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-sm"
          >
            <FiLogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
