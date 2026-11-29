import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiBell, 
  FiHeart, 
  FiMessageSquare, 
  FiUserPlus, 
  FiBookmark, 
  FiShare2, 
  FiCheckCircle 
} from 'react-icons/fi';
import { useNotifications } from '../../context/notificationContext';
import EmptyState from '../../components/common/EmptyState';

const typeIcons = {
  like: { icon: FiHeart, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/40' },
  comment: { icon: FiMessageSquare, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40' },
  follow: { icon: FiUserPlus, color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/40' },
  bookmark: { icon: FiBookmark, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40' },
  share: { icon: FiShare2, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
  post: { icon: FiBell, color: 'text-fuchsia-500 bg-fuchsia-50 dark:bg-fuchsia-950/40' },
};

const words = {
  like: 'liked your story',
  comment: 'commented on your story',
  follow: 'started following you',
  bookmark: 'saved your story to bookmarks',
  share: 'shared your story',
  post: 'published a new story',
};

export default function Notifications() {
  const { 
    notifications: items, 
    ready, 
    connected, 
    hasMore, 
    loadingMore, 
    loadMore, 
    markAllRead 
  } = useNotifications();

  useEffect(() => {
    if (ready) markAllRead().catch(() => {});
  }, [ready, markAllRead]);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Notifications
            </h1>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              connected 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              {connected ? 'Live' : 'Reconnecting'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time updates on likes, comments, bookmarks, and new followers.
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={() => markAllRead().catch(() => {})}
            className="self-start sm:self-auto flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 hover:bg-violet-100 dark:hover:bg-violet-950/60 transition-colors"
          >
            <FiCheckCircle className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications List */}
      {!ready ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse">
              <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-1.5 flex-1">
                <div className="w-48 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="w-24 h-2.5 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={FiBell}
          title="You're all caught up!"
          description="When other storytellers like your stories, save bookmarks, or start following you, you'll see alerts here in real-time."
          actionLabel="Explore Community"
          actionLink="/"
        />
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const config = typeIcons[item.type] || typeIcons.post;
            const Icon = config.icon;
            const targetUrl = item.story 
              ? (item.type === 'post' ? `/post/${item.story}` : `/share/${item.story}`) 
              : (item.actor?._id ? `/creator/${item.actor._id}` : '/');

            return (
              <Link
                key={item._id}
                to={targetUrl}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  item.read
                    ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                    : 'bg-violet-50/70 dark:bg-violet-950/20 border-violet-200 dark:border-violet-900/40'
                }`}
              >
                {/* Avatar with Type Icon Badge */}
                <div className="relative shrink-0">
                  <img
                    src={item.actor?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.actor?.username || 'User')}&background=7c3aed&color=fff`}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-violet-500/20"
                  />
                  <div className={`absolute -bottom-1 -right-1 p-1 rounded-full ${config.color} ring-2 ring-white dark:ring-slate-900 shadow-sm`}>
                    <Icon className="w-3 h-3" />
                  </div>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    <span className="font-bold text-slate-900 dark:text-white mr-1">
                      @{item.actor?.username || 'Someone'}
                    </span>
                    {words[item.type] || item.message}
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                {/* Unread dot */}
                {!item.read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-600 shrink-0" />
                )}
              </Link>
            );
          })}

          {/* Load More */}
          {hasMore && (
            <div className="pt-4 text-center">
              <button
                onClick={() => loadMore().catch(() => {})}
                disabled={loadingMore}
                className="px-6 py-2.5 rounded-full text-xs font-bold text-violet-600 dark:text-violet-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm"
              >
                {loadingMore ? 'Loading older...' : 'Load Older Notifications'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
