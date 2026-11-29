import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiHeart, 
  FiBookmark, 
  FiShare2, 
  FiEye, 
  FiMessageSquare, 
  FiEdit2 
} from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { likePost, unlikePost, bookMarkPost, unbookMarkPost, trackShare } from '../../api/post';
import { showToast } from '../../utils/showToast';

export default function ModernFeedCard({ 
  story, 
  currentUserId, 
  onOpenStory, 
  onEditStory,
  onRequireAuth 
}) {
  const navigate = useNavigate();
  const firstSlide = story?.stories?.[0] || {};
  const title = story?.title || firstSlide.heading || 'Untitled Story';
  const preview = story?.body || firstSlide.description || '';
  const coverImage = story?.coverImage || firstSlide.image;
  const category = story?.chooseCategory || firstSlide.chooseCategory || 'General';
  const author = story?.author;
  const authorId = author?._id || story?.postedBy;
  const isOwner = currentUserId && String(currentUserId) === String(authorId);

  // Likes & Bookmarks local optimistic state
  const [likesCount, setLikesCount] = useState(story?.likes?.length || 0);
  const [isLiked, setIsLiked] = useState(() => {
    if (!currentUserId || !story?.likes) return false;
    return story.likes.some((id) => String(id) === String(currentUserId));
  });

  const [isBookmarked, setIsBookmarked] = useState(() => {
    if (!currentUserId || !story?.bookmarkedBy) return false;
    return story.bookmarkedBy.some((id) => String(id) === String(currentUserId));
  });

  const [isLikeBusy, setIsLikeBusy] = useState(false);
  const [isBookmarkBusy, setIsBookmarkBusy] = useState(false);

  const handleCardClick = (e) => {
    // If status, open in StoryStatus viewer modal; otherwise navigate to post detail
    if (story?.postType === 'status') {
      onOpenStory?.(story._id);
    } else {
      navigate(`/post/${story._id}`);
    }
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!currentUserId) {
      onRequireAuth?.();
      return;
    }
    if (isLikeBusy) return;
    setIsLikeBusy(true);

    const prevLiked = isLiked;
    const prevCount = likesCount;

    // Optimistic update
    setIsLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      if (prevLiked) {
        await unlikePost(story._id);
      } else {
        await likePost(story._id);
      }
    } catch (err) {
      // Revert on error
      setIsLiked(prevLiked);
      setLikesCount(prevCount);
      showToast('Could not update like', { type: 'error' });
    } finally {
      setIsLikeBusy(false);
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!currentUserId) {
      onRequireAuth?.();
      return;
    }
    if (isBookmarkBusy) return;
    setIsBookmarkBusy(true);

    const prevBookmarked = isBookmarked;
    setIsBookmarked(!prevBookmarked);

    try {
      if (prevBookmarked) {
        await unbookMarkPost(story._id);
        showToast('Removed from bookmarks', { type: 'info' });
      } else {
        await bookMarkPost(story._id);
        showToast('Saved to bookmarks', { type: 'success' });
      }
    } catch (err) {
      setIsBookmarked(prevBookmarked);
      showToast('Could not update bookmark', { type: 'error' });
    } finally {
      setIsBookmarkBusy(false);
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/post/${story._id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: preview,
          url: shareUrl,
        });
        trackShare(story._id).catch(() => {});
      } catch (_) {}
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Link copied to clipboard!', { type: 'success' });
        trackShare(story._id).catch(() => {});
      } catch (_) {
        showToast('Failed to copy link', { type: 'error' });
      }
    }
  };

  const authorAvatar = author?.avatar 
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(author?.username || 'Creator')}&background=7c3aed&color=fff`;

  return (
    <article
      onClick={handleCardClick}
      className="group cursor-pointer flex flex-col justify-between overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <div>
        {/* Cover Media Image */}
        <div className="relative h-56 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src={coverImage || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&auto=format&fit=crop'}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />

          {/* Top Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Category Chip */}
          <div className="absolute top-4 left-4 z-10">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-white/90 dark:bg-slate-900/90 text-violet-700 dark:text-violet-400 backdrop-blur-md shadow-sm">
              {category}
            </span>
          </div>

          {/* Status or Multi-Slide Indicator */}
          {story?.postType === 'status' ? (
            <div className="absolute top-4 right-4 z-10">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-pink-500/90 text-white backdrop-blur-md">
                Status
              </span>
            </div>
          ) : (story?.stories?.length > 1 && (
            <div className="absolute top-4 right-4 z-10">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/60 text-white backdrop-blur-md flex items-center gap-1">
                📑 {story.stories.length} slides
              </span>
            </div>
          ))}

          {/* Title on cover */}
          <div className="absolute bottom-4 inset-x-4 z-10">
            <h3 className="text-lg font-bold text-white leading-tight line-clamp-2 drop-shadow-sm group-hover:text-violet-200 transition-colors">
              {title}
            </h3>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5">
          {/* Creator Header */}
          <div className="flex items-center justify-between mb-3">
            <Link
              to={`/creator/${authorId}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2.5 group/creator"
            >
              <img
                src={authorAvatar}
                alt=""
                className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-500/20 group-hover/creator:ring-violet-500 transition-all"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover/creator:text-violet-600 dark:group-hover/creator:text-violet-400 truncate">
                  {author?.username || 'Creator'}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  {new Date(story?.createdAt || Date.now()).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </Link>

            {isOwner && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEditStory?.(story);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-slate-800 transition-colors"
                title="Edit Story"
              >
                <FiEdit2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Preview snippet */}
          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3">
            {preview}
          </p>

          {/* Tags */}
          {Array.isArray(story?.tags) && story.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {story.tags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-850/40 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          {/* Like */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 font-bold transition-transform active:scale-125 ${
              isLiked ? 'text-rose-500' : 'hover:text-rose-500'
            }`}
          >
            {isLiked ? <FaHeart className="w-4 h-4" /> : <FiHeart className="w-4 h-4" />}
            <span>{likesCount}</span>
          </button>

          {/* Comments count */}
          <div className="flex items-center gap-1 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
            <FiMessageSquare className="w-4 h-4" />
            <span>{story?.comments?.length || 0}</span>
          </div>

          {/* View Count */}
          <div className="flex items-center gap-1">
            <FiEye className="w-4 h-4" />
            <span>{story?.viewCount || 0}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Bookmark */}
          <button
            onClick={handleBookmark}
            aria-label="Bookmark"
            className={`p-1.5 rounded-lg transition-transform active:scale-125 ${
              isBookmarked 
                ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40' 
                : 'hover:text-violet-600 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FiBookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            aria-label="Share"
            className="p-1.5 rounded-lg hover:text-violet-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <FiShare2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
