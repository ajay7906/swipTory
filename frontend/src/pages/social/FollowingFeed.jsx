import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { FiUsers, FiCompass } from 'react-icons/fi';
import { USER_API_URL, getAuthHeader } from '../../api/config';
import { AuthContext } from '../../context/authContext';
import ModernFeedCard from '../../components/feed/ModernFeedCard';
import { FeedCardSkeleton } from '../../components/common/Skeletons';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import StoryStatus from '../../components/status/StoryStatus';

export default function FollowingFeed() {
  const { isLoggedIns, openLoginModal } = useContext(AuthContext);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeStoryId, setActiveStoryId] = useState(null);

  const fetchFollowing = async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = getAuthHeader();
      const res = await axios.get(`${USER_API_URL}/feed/following`, { headers });
      setStories(res.data.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Sign in and follow creators to build your personal circle.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIns) {
      fetchFollowing();
    } else {
      setLoading(false);
    }
  }, [isLoggedIns]);

  if (!isLoggedIns) {
    return (
      <EmptyState
        icon={FiUsers}
        title="Follow Creators to Personalize Your Feed"
        description="Sign in to follow creators and see their newest visual stories and articles in one place."
        actionLabel="Sign In"
        onAction={openLoginModal}
      />
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-2xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/20">
            <FiUsers className="w-5 h-5" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Following Feed
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Recent stories and articles published by creators in your circle.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {[...Array(6)].map((_, i) => (
            <FeedCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchFollowing} />
      ) : stories.length === 0 ? (
        <EmptyState
          icon={FiCompass}
          title="Your feed is waiting for inspiration"
          description="You aren't following anyone yet or the creators you follow haven't posted recently."
          actionLabel="Discover Creators"
          actionLink="/"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {stories.map((story) => (
            <ModernFeedCard
              key={story._id}
              story={story}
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
