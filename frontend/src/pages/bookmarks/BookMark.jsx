import React, { useEffect, useState, useContext } from 'react';
import { FiBookmark, FiSearch } from 'react-icons/fi';
import { getBookmarkedPosts } from '../../api/post';
import { AuthContext } from '../../context/authContext';
import ModernFeedCard from '../../components/feed/ModernFeedCard';
import { FeedCardSkeleton } from '../../components/common/Skeletons';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import StoryStatus from '../../components/status/StoryStatus';

export default function BookMark() {
  const { isLoggedIns, openLoginModal } = useContext(AuthContext);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [activeStoryId, setActiveStoryId] = useState(null);

  const fetchBookmarks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getBookmarkedPosts();
      setBookmarks(res?.data || []);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.errorMessage || 'Could not load bookmarks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIns) {
      fetchBookmarks();
    } else {
      setLoading(false);
    }
  }, [isLoggedIns]);

  if (!isLoggedIns) {
    return (
      <EmptyState
        icon={FiBookmark}
        title="Sign in to view your bookmarks"
        description="Save your favorite web stories and articles so you can revisit them anytime."
        actionLabel="Sign In"
        onAction={openLoginModal}
      />
    );
  }

  const filtered = bookmarks.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const title = (item.title || item.stories?.[0]?.heading || '').toLowerCase();
    const cat = (item.chooseCategory || item.stories?.[0]?.chooseCategory || '').toLowerCase();
    return title.includes(q) || cat.includes(q);
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400">
              <FiBookmark className="w-5 h-5 fill-current" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Saved Bookmarks
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {bookmarks.length} {bookmarks.length === 1 ? 'story' : 'stories'} saved to your personal library.
          </p>
        </div>

        {bookmarks.length > 0 && (
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Filter saved stories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-2xl text-xs bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 shadow-sm"
            />
          </div>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {[...Array(6)].map((_, i) => (
            <FeedCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchBookmarks} />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={FiBookmark}
          title="No bookmarks yet"
          description="Browse stories in the community feed and tap the bookmark icon to save them here."
          actionLabel="Explore Feed"
          actionLink="/"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching bookmarks"
          description={`No saved stories match "${search}". Try searching with a different keyword.`}
          actionLabel="Clear Search"
          onAction={() => setSearch('')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <ModernFeedCard
              key={item._id}
              story={item}
              currentUserId={localStorage.getItem('token')}
              onOpenStory={(id) => setActiveStoryId(id)}
              onRequireAuth={openLoginModal}
            />
          ))}
        </div>
      )}

      {/* Story Status Modal */}
      {activeStoryId && (
        <StoryStatus
          postId={activeStoryId}
          closeStoryModal={() => setActiveStoryId(null)}
        />
      )}
    </div>
  );
}
