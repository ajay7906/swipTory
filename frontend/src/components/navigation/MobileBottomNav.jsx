import React, { useContext } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { FiHome, FiCompass, FiPlus, FiBookmark, FiUser } from 'react-icons/fi';
import { AuthContext } from '../../context/authContext';

export default function MobileBottomNav({ onOpenAuth }) {
  const { isLoggedIns } = useContext(AuthContext);

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-around px-3 transition-colors shadow-lg shadow-black/5">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `flex flex-col items-center justify-center gap-1 w-12 py-1 text-xs font-semibold transition-colors ${
            isActive
              ? 'text-violet-600 dark:text-violet-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`
        }
      >
        <FiHome className="w-5 h-5" />
        <span className="text-[10px]">Home</span>
      </NavLink>

      <NavLink
        to="/?tab=explore"
        className={({ isActive }) =>
          `flex flex-col items-center justify-center gap-1 w-12 py-1 text-xs font-semibold transition-colors ${
            isActive
              ? 'text-violet-600 dark:text-violet-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`
        }
      >
        <FiCompass className="w-5 h-5" />
        <span className="text-[10px]">Explore</span>
      </NavLink>

      {/* Floating Add Story Button */}
      <Link
        to={isLoggedIns ? '/addstory' : '#'}
        onClick={(e) => {
          if (!isLoggedIns) {
            e.preventDefault();
            onOpenAuth();
          }
        }}
        className="-mt-5 w-12 h-12 rounded-full bg-gradient-to-tr from-violet-600 via-fuchsia-600 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-violet-500/35 active:scale-90 transition-transform"
      >
        <FiPlus className="w-6 h-6 stroke-[2.5]" />
      </Link>

      {isLoggedIns ? (
        <NavLink
          to="/bookmarks"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-12 py-1 text-xs font-semibold transition-colors ${
              isActive
                ? 'text-violet-600 dark:text-violet-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`
          }
        >
          <FiBookmark className="w-5 h-5" />
          <span className="text-[10px]">Saved</span>
        </NavLink>
      ) : (
        <button
          onClick={onOpenAuth}
          className="flex flex-col items-center justify-center gap-1 w-12 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400"
        >
          <FiBookmark className="w-5 h-5" />
          <span className="text-[10px]">Saved</span>
        </button>
      )}

      {isLoggedIns ? (
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 w-12 py-1 text-xs font-semibold transition-colors ${
              isActive
                ? 'text-violet-600 dark:text-violet-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`
          }
        >
          <FiUser className="w-5 h-5" />
          <span className="text-[10px]">Profile</span>
        </NavLink>
      ) : (
        <button
          onClick={onOpenAuth}
          className="flex flex-col items-center justify-center gap-1 w-12 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400"
        >
          <FiUser className="w-5 h-5" />
          <span className="text-[10px]">Sign In</span>
        </button>
      )}
    </nav>
  );
}
