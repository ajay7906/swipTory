import React, { useContext, useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiX, FiTrendingUp, FiClock, FiEye } from 'react-icons/fi';
import { getAllPost } from '../../api/post';
import { AuthContext } from '../../context/authContext';
import StoryCarousel from '../../components/story/StoryCarousel';
import CategoryPills from '../../components/explore/CategoryPills';
import ModernFeedCard from '../../components/feed/ModernFeedCard';
import { FeedCardSkeleton } from '../../components/common/Skeletons';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import StoryStatus from '../../components/status/StoryStatus';
import AddStory from '../../components/addStory/AddStory';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isLoggedIns, key, openLoginModal } = useContext(AuthContext);

  const initialCat = searchParams.get('category') || '';
  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // Modal states
  const [activeStoryId, setActiveStoryId] = useState(null);
  const [editingStory, setEditingStory] = useState(null);

  // Debounce search input by 350ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Sync category changes with page reset
  const handleCategorySelect = (newCat) => {
    setCategory(newCat);
    setPage(1);
    if (newCat) {
      setSearchParams({ category: newCat });
    } else {
      setSearchParams({});
    }
  };

  const fetchStories = useCallback(async (pageNum = 1, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);

    try {
      const result = await getAllPost({
        category,
        q: debouncedSearch,
        sort,
        page: pageNum,
        limit: 12,
      });

      const items = result?.data || [];
      if (append) {
        setStories((prev) => [...prev, ...items]);
      } else {
        setStories(items);
      }
      setHasMore(Boolean(result?.hasMore));
    } catch (err) {
      console.error('Failed to fetch stories:', err);
      setError('Could not load stories. Please verify your connection.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [category, debouncedSearch, sort]);

  useEffect(() => {
    fetchStories(1, false);
  }, [fetchStories, key]);

  const handleLoadMore = () => {
    if (!hasMore || loadingMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchStories(nextPage, true);
  };

  const handleClearFilters = () => {
    setCategory('');
    setSearch('');
    setSort('newest');
    setSearchParams({});
    setPage(1);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Interactive Story Carousel */}
      <StoryCarousel />

      {/* Explore & Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Discover Stories
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Explore visual web stories, curated articles, and perspectives from community storytellers.
          </p>
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search stories, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2 rounded-2xl text-xs bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 shadow-sm transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm">
            <button
              onClick={() => { setSort('newest'); setPage(1); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sort === 'newest'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FiClock className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
            <button
              onClick={() => { setSort('popular'); setPage(1); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sort === 'popular'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FiTrendingUp className="w-3.5 h-3.5" />
              <span>Popular</span>
            </button>
            <button
              onClick={() => { setSort('viewed'); setPage(1); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sort === 'viewed'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FiEye className="w-3.5 h-3.5" />
              <span>Views</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="pt-1">
        <CategoryPills
          selectedCategory={category}
          onSelectCategory={handleCategorySelect}
        />
      </div>

      {/* Active Filter Indicators */}
      {(category || debouncedSearch) && (
        <div className="flex items-center gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <span>Active filters:</span>
          {category && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 font-bold">
              Category: {category}
              <button onClick={() => handleCategorySelect('')}><FiX className="w-3 h-3" /></button>
            </span>
          )}
          {debouncedSearch && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 font-bold">
              Search: "{debouncedSearch}"
              <button onClick={() => setSearch('')}><FiX className="w-3 h-3" /></button>
            </span>
          )}
          <button
            onClick={handleClearFilters}
            className="text-xs text-rose-500 hover:underline font-bold ml-1"
          >
            Reset
          </button>
        </div>
      )}

      {/* Stories Feed Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {[...Array(6)].map((_, i) => (
            <FeedCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchStories(1, false)} />
      ) : stories.length === 0 ? (
        <EmptyState
          title="No stories found"
          description={
            category || debouncedSearch
              ? 'No stories match your current filters. Try searching with different keywords or reset your filters.'
              : 'Be the first creator to share an insightful story or quick status!'
          }
          actionLabel={category || debouncedSearch ? 'Clear Filters' : 'Create a Story'}
          onAction={category || debouncedSearch ? handleClearFilters : undefined}
          actionLink={!(category || debouncedSearch) ? '/addstory' : undefined}
        />
      ) : (
        <div className="space-y-8 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((item) => (
              <ModernFeedCard
                key={item._id}
                story={item}
                currentUserId={isLoggedIns ? localStorage.getItem('token') : null}
                onOpenStory={(id) => setActiveStoryId(id)}
                onEditStory={(st) => setEditingStory(st)}
                onRequireAuth={openLoginModal}
              />
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="px-6 py-3 rounded-full font-bold text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition-all active:scale-95 disabled:opacity-50"
              >
                {loadingMore ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    Loading more...
                  </span>
                ) : (
                  'Load More Stories'
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Story Status Viewer Modal */}
      {activeStoryId && (
        <StoryStatus
          postId={activeStoryId}
          closeStoryModal={() => setActiveStoryId(null)}
        />
      )}

      {/* Edit Story Modal */}
      {editingStory && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-md p-4 flex items-center justify-center">
          <div className="w-full max-w-3xl">
            <AddStory
              myStoryEdit={editingStory.stories}
              postId={editingStory._id}
              initialTags={editingStory.tags || []}
              onClose={() => setEditingStory(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
