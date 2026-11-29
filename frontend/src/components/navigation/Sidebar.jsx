import React, { useContext } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  FiHome, 
  FiCompass, 
  FiUsers, 
  FiBell, 
  FiBookmark, 
  FiFileText, 
  FiUser, 
  FiPlusCircle, 
  FiSun, 
  FiMoon, 
  FiLogOut,
  FiLogIn
} from 'react-icons/fi';
import { AuthContext } from '../../context/authContext';
import { useNotifications } from '../../context/notificationContext';
import { useTheme } from '../../context/themeContext';

export default function Sidebar({ onOpenAuth }) {
  const { isLoggedIns, username, logout } = useContext(AuthContext);
  const { unreadCount } = useNotifications();
  const { theme, toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: FiHome, end: true },
    { to: '/?tab=explore', label: 'Explore', icon: FiCompass },
    { to: '/following', label: 'Following', icon: FiUsers, authRequired: true },
    { 
      to: '/notifications', 
      label: 'Notifications', 
      icon: FiBell, 
      authRequired: true,
      badge: unreadCount > 0 ? (unreadCount > 99 ? '99+' : unreadCount) : null 
    },
    { to: '/bookmarks', label: 'Bookmarks', icon: FiBookmark, authRequired: true },
    { to: '/drafts', label: 'Drafts', icon: FiFileText, authRequired: true },
    { to: '/profile', label: 'Profile', icon: FiUser, authRequired: true },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 lg:w-72 fixed inset-y-0 left-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800/80 transition-colors">
      {/* Brand Header */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800/60">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 via-fuchsia-600 to-pink-500 p-[2px] shadow-md shadow-violet-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[14px] flex items-center justify-center font-black text-xl text-transparent bg-clip-text bg-gradient-to-tr from-violet-600 to-pink-500">
              S
            </div>
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
              Swip<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-500">Tory</span>
            </span>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500">Stories & Ideas</span>
          </div>
        </Link>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isDark ? <FiSun className="w-5 h-5 text-amber-400" /> : <FiMoon className="w-5 h-5 text-slate-600" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navLinks.map((item) => {
          if (item.authRequired && !isLoggedIns) {
            return (
              <button
                key={item.label}
                onClick={onOpenAuth}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 font-medium text-sm transition-all group"
              >
                <div className="flex items-center gap-3.5">
                  <item.icon className="w-5 h-5 text-slate-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors" />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3 rounded-2xl font-semibold text-sm transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3.5">
                    <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-2 py-0.5 text-xs font-black rounded-full ${
                      isActive ? 'bg-white text-violet-700' : 'bg-rose-500 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        {/* Create Button */}
        <div className="pt-4">
          <Link
            to={isLoggedIns ? '/addstory' : '#'}
            onClick={(e) => {
              if (!isLoggedIns) {
                e.preventDefault();
                onOpenAuth();
              }
            }}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 hover:opacity-95 shadow-lg shadow-violet-500/25 transition-transform active:scale-95"
          >
            <FiPlusCircle className="w-5 h-5" />
            <span>Create Story</span>
          </Link>
        </div>
      </nav>

      {/* User / Authentication Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/60">
        {isLoggedIns ? (
          <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <Link to="/profile" className="flex items-center gap-3 min-w-0">
              <img
                src={username?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(username?.username || 'User')}&background=7c3aed&color=fff`}
                alt=""
                className="w-10 h-10 rounded-full object-cover ring-2 ring-violet-500/30"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                  {username?.username || 'Creator'}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                  @{username?.username?.toLowerCase() || 'creator'}
                </p>
              </div>
            </Link>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            >
              <FiLogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              onClick={onOpenAuth}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <FiLogIn className="w-4 h-4" />
              Sign In / Register
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
