import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { 
  FiCalendar, 
  FiEdit3, 
  FiUserPlus, 
  FiUserCheck, 
  FiShare2, 
  FiLayers, 
  FiHeart, 
  FiBookmark, 
  FiX 
} from 'react-icons/fi';
import { USER_API_URL, POST_API_URL, getAuthHeader } from '../../api/config';
import { AuthContext } from '../../context/authContext';
import { ProfileSkeleton } from '../../components/common/Skeletons';
import ModernFeedCard from '../../components/feed/ModernFeedCard';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import StoryStatus from '../../components/status/StoryStatus';
import { showToast } from '../../utils/showToast';

export default function ProfilePage() {
  const { userId: viewedId } = useParams();
  const { openLoginModal } = useContext(AuthContext);

  const token = localStorage.getItem('token');
  const ownId = token ? (() => {
    try { return jwtDecode(token).userId; } catch { return null; }
  })() : null;

  const targetUserId = viewedId || ownId;
  const isOwnProfile = !viewedId || (ownId && String(viewedId) === String(ownId));

  const [profile, setProfile] = useState(null);
  const [stories, setStories] = useState([]);
  const [likedStories, setLikedStories] = useState([]);
  const [savedStories, setSavedStories] = useState([]);
  const [activeTab, setActiveTab] = useState('stories'); // 'stories' | 'liked' | 'saved'
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);

  // Network modal
  const [networkModalKind, setNetworkModalKind] = useState(null); // 'followers' | 'following' | null
  const [networkList, setNetworkList] = useState([]);
  const [networkLoading, setNetworkLoading] = useState(false);

  // Edit profile modal
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Status viewer
  const [activeStoryId, setActiveStoryId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [followBusy, setFollowBusy] = useState(false);

  const loadProfile = async () => {
    if (!targetUserId) {
      setError('Please sign in to view your profile.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const headers = getAuthHeader();
      const res = await axios.get(`${USER_API_URL}/profile/${targetUserId}`, { headers });
      const user = res.data.user;
      setProfile(user);
      setStories(res.data.stories || []);
      setIsFollowing(Boolean(res.data.isFollowing));
      setFollowersCount(user?.followers || 0);
      setEditBio(user?.bio || '');
      setEditAvatar(user?.avatar || '');

      // Load liked & saved if own profile
      if (isOwnProfile && token) {
        Promise.allSettled([
          axios.get(`${USER_API_URL}/liked-stories`, { headers }),
          axios.get(`${POST_API_URL}/bookmarkspost`, { headers }),
        ]).then(([likedRes, savedRes]) => {
          if (likedRes.status === 'fulfilled') setLikedStories(likedRes.value.data.data || []);
          if (savedRes.status === 'fulfilled') setSavedStories(savedRes.value.data.data || []);
        });
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [targetUserId]);

  const handleToggleFollow = async () => {
    if (!token) {
      openLoginModal();
      return;
    }
    if (followBusy) return;
    setFollowBusy(true);

    const prevFollowing = isFollowing;
    const prevCount = followersCount;

    // Optimistic
    setIsFollowing(!prevFollowing);
    setFollowersCount(prevFollowing ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const headers = getAuthHeader();
      if (prevFollowing) {
        await axios.delete(`${USER_API_URL}/${targetUserId}/follow`, { headers });
        showToast(`Unfollowed @${profile.username}`, { type: 'info' });
      } else {
        await axios.post(`${USER_API_URL}/${targetUserId}/follow`, {}, { headers });
        showToast(`Following @${profile.username}`, { type: 'success' });
      }
    } catch (err) {
      setIsFollowing(prevFollowing);
      setFollowersCount(prevCount);
      showToast(err?.response?.data?.message || 'Could not update follow status', { type: 'error' });
    } finally {
      setFollowBusy(false);
    }
  };

  const handleOpenNetwork = async (kind) => {
    setNetworkModalKind(kind);
    setNetworkLoading(true);
    try {
      const headers = getAuthHeader();
      const res = await axios.get(`${USER_API_URL}/profile/${targetUserId}/network?kind=${kind}`, { headers });
      setNetworkList(res.data.data || []);
    } catch {
      showToast('Could not load user list', { type: 'error' });
    } finally {
      setNetworkLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const headers = getAuthHeader();
      const res = await axios.patch(
        `${USER_API_URL}/profile`,
        { bio: editBio, avatar: editAvatar },
        { headers }
      );
      setProfile((prev) => ({ ...prev, ...res.data.user }));
      setIsEditingProfile(false);
      showToast('Profile updated successfully!', { type: 'success' });
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to update profile', { type: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleShareProfile = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile?.username} on SwipTory`,
          url,
        });
      } catch (_) {}
    } else {
      await navigator.clipboard.writeText(url);
      showToast('Profile link copied to clipboard!', { type: 'success' });
    }
  };

  if (loading) {
    return (
      <div className="py-4">
        <ProfileSkeleton />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <ErrorState
        title="Creator Profile Unavailable"
        message={error || 'This creator could not be found or may have deactivated.'}
        onRetry={loadProfile}
      />
    );
  }

  const avatarUrl = profile.avatar 
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.username)}&background=7c3aed&color=fff&size=256`;

  const totalReads = stories.reduce((acc, curr) => acc + (curr.viewCount || 0), 0);

  const displayedStories = activeTab === 'stories' 
    ? stories 
    : activeTab === 'liked' 
    ? likedStories 
    : savedStories;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn pb-12">
      {/* Profile Card Header */}
      <div className="overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
        {/* Banner with Vibrant Mesh Gradient */}
        <div className="h-40 sm:h-52 w-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/30" />
        </div>

        {/* Profile Info Container */}
        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-5">
            {/* Avatar */}
            <div className="flex items-end gap-4">
              <div className="relative group">
                <img
                  src={avatarUrl}
                  alt={profile.username}
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover ring-4 ring-white dark:ring-slate-900 shadow-xl bg-slate-100 dark:bg-slate-800"
                />
                {isOwnProfile && (
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="absolute bottom-1 right-1 p-2 rounded-full bg-violet-600 text-white shadow-md hover:bg-violet-700 transition-transform active:scale-90"
                    title="Edit Avatar"
                  >
                    <FiEdit3 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Names and joined */}
              <div className="space-y-1 pb-1">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {profile.username}
                </h1>
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                  @{profile.username.toLowerCase()}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                  <FiCalendar className="w-3.5 h-3.5" />
                  <span>
                    Joined {new Date(profile.createdAt || Date.now()).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 self-start sm:self-end">
              {isOwnProfile ? (
                <button
                  onClick={() => setIsEditingProfile(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-sm"
                >
                  <FiEdit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              ) : (
                <button
                  onClick={handleToggleFollow}
                  disabled={followBusy}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl font-bold text-xs transition-transform active:scale-95 shadow-md ${
                    isFollowing
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                      : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-violet-500/20'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <FiUserCheck className="w-4 h-4 text-emerald-500" />
                      Following
                    </>
                  ) : (
                    <>
                      <FiUserPlus className="w-4 h-4" />
                      Follow
                    </>
                  )}
                </button>
              )}

              <button
                onClick={handleShareProfile}
                aria-label="Share Profile"
                className="p-2.5 rounded-2xl text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <FiShare2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bio snippet */}
          <div className="max-w-2xl mt-4">
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
              {profile.bio || 'Storyteller on SwipTory. Sharing viewpoints, ideas, and visual stories.'}
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 mt-6 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-col items-center sm:items-start p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/50">
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {stories.length}
              </span>
              <span className="text-xs font-semibold text-slate-400">Stories Published</span>
            </div>

            <div className="flex flex-col items-center sm:items-start p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/50">
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {totalReads}
              </span>
              <span className="text-xs font-semibold text-slate-400">Total Reads</span>
            </div>

            <button
              onClick={() => handleOpenNetwork('followers')}
              className="flex flex-col items-center sm:items-start p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/50 hover:bg-violet-50 dark:hover:bg-violet-950/20 transition-colors text-left"
            >
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {followersCount}
              </span>
              <span className="text-xs font-semibold text-slate-400">Followers</span>
            </button>

            <button
              onClick={() => handleOpenNetwork('following')}
              className="flex flex-col items-center sm:items-start p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/50 hover:bg-violet-50 dark:hover:bg-violet-950/20 transition-colors text-left"
            >
              <span className="text-xl font-black text-slate-900 dark:text-white">
                {profile.following || 0}
              </span>
              <span className="text-xs font-semibold text-slate-400">Following</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('stories')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs transition-all ${
            activeTab === 'stories'
              ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FiLayers className="w-4 h-4" />
          <span>Stories ({stories.length})</span>
        </button>

        {isOwnProfile && (
          <>
            <button
              onClick={() => setActiveTab('liked')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs transition-all ${
                activeTab === 'liked'
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FiHeart className="w-4 h-4" />
              <span>Liked ({likedStories.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs transition-all ${
                activeTab === 'saved'
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FiBookmark className="w-4 h-4" />
              <span>Bookmarks ({savedStories.length})</span>
            </button>
          </>
        )}
      </div>

      {/* Stories Grid */}
      {displayedStories.length === 0 ? (
        <EmptyState
          title={
            activeTab === 'stories' 
              ? `${profile.username} hasn't published any stories yet.`
              : activeTab === 'liked'
              ? 'You haven’t liked any stories yet.'
              : 'No saved bookmarks.'
          }
          description="Explore the community feed and discover inspiring content."
          actionLabel={isOwnProfile && activeTab === 'stories' ? 'Create a Story' : 'Explore Stories'}
          actionLink={isOwnProfile && activeTab === 'stories' ? '/addstory' : '/'}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedStories.map((story) => (
            <ModernFeedCard
              key={story._id}
              story={story}
              currentUserId={ownId}
              onOpenStory={(id) => setActiveStoryId(id)}
              onRequireAuth={openLoginModal}
            />
          ))}
        </div>
      )}

      {/* Network Modal (Followers / Following) */}
      {networkModalKind && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-black capitalize text-slate-900 dark:text-white">
                {networkModalKind}
              </h3>
              <button
                onClick={() => setNetworkModalKind(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 max-h-80 overflow-y-auto space-y-3">
              {networkLoading ? (
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3 animate-pulse">
                      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                      <div className="space-y-1 flex-1">
                        <div className="w-24 h-3 rounded bg-slate-200 dark:bg-slate-800" />
                        <div className="w-16 h-2 rounded bg-slate-200 dark:bg-slate-800" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : networkList.length === 0 ? (
                <p className="text-center py-6 text-sm text-slate-400">
                  No {networkModalKind} found.
                </p>
              ) : (
                networkList.map((user) => (
                  <Link
                    key={user._id}
                    to={`/creator/${user._id}`}
                    onClick={() => setNetworkModalKind(null)}
                    className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=7c3aed&color=fff`}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {user.username}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {user.bio || 'Creator on SwipTory'}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Edit Your Profile
              </h3>
              <button
                onClick={() => setIsEditingProfile(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/your-photo.jpg"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Bio (Max 300 characters)
                </label>
                <textarea
                  rows={4}
                  maxLength={300}
                  placeholder="Share a short bio with your community..."
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <span className="block text-right text-[11px] text-slate-400 mt-1">
                  {editBio.length}/300
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 shadow-md shadow-violet-500/20 disabled:opacity-50"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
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
