import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { 
  FiArrowLeft, 
  FiHeart, 
  FiBookmark, 
  FiShare2, 
  FiMessageSquare, 
  FiEye, 
  FiCalendar, 
  FiSend 
} from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { 
  addComment, 
  bookMarkPost, 
  getArticleById, 
  getComments, 
  likePost, 
  trackShare, 
  unlikePost, 
  unbookMarkPost 
} from '../../api/post';
import { showToast } from '../../utils/showToast';

export default function ArticleDetail() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorNotice, setErrorNotice] = useState('');

  const token = localStorage.getItem('token');
  const userId = (() => {
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).userId;
    } catch {
      return null;
    }
  })();

  const liked = Boolean(article?.likes?.some((id) => String(id) === String(userId)));
  const saved = Boolean(article?.bookmarkedBy?.some((id) => String(id) === String(userId)));

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getArticleById(postId), getComments(postId)])
      .then(([data, commentData]) => {
        if (!active) return;
        setArticle(data);
        setComments(commentData?.data || []);
      })
      .catch(() => {
        if (active) setErrorNotice('This post could not be loaded. It may have been removed or made private.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [postId]);

  const toggleLike = async () => {
    if (!token) return showToast('Please sign in to like this story', { type: 'info' });
    try {
      const result = liked ? await unlikePost(postId) : await likePost(postId);
      if (result?.data) {
        setArticle((item) => ({ ...item, likes: result.data.likes }));
      }
    } catch {
      showToast('Could not update like', { type: 'error' });
    }
  };

  const toggleSave = async () => {
    if (!token) return showToast('Please sign in to save this story', { type: 'info' });
    try {
      if (saved) {
        await unbookMarkPost(postId);
        setArticle((item) => ({
          ...item,
          bookmarkedBy: item.bookmarkedBy.filter((id) => String(id) !== String(userId))
        }));
        showToast('Removed from bookmarks', { type: 'info' });
      } else {
        await bookMarkPost(postId);
        setArticle((item) => ({
          ...item,
          bookmarkedBy: [...(item.bookmarkedBy || []), userId]
        }));
        showToast('Saved to bookmarks', { type: 'success' });
      }
    } catch {
      showToast('Could not update saved status', { type: 'error' });
    }
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: article?.title || article?.stories?.[0]?.heading, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast('Link copied to clipboard!', { type: 'success' });
      }
      await trackShare(postId);
    } catch (error) {
      if (error?.name !== 'AbortError') showToast('Could not share this post', { type: 'error' });
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!token) return showToast('Please sign in to comment', { type: 'info' });
    if (!commentText.trim()) return;

    setBusy(true);
    try {
      const result = await addComment(postId, commentText.trim());
      setComments((items) => [...items, result.comment]);
      setCommentText('');
      showToast('Comment posted!', { type: 'success' });
    } catch {
      showToast('Could not post your comment', { type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 animate-pulse space-y-6">
        <div className="w-28 h-6 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="w-3/4 h-10 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="w-full h-80 rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-3 pt-4">
          <div className="w-full h-4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="w-5/6 h-4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="w-2/3 h-4 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (errorNotice || !article) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Post Unavailable</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {errorNotice || 'The article you are looking for does not exist or has been deleted.'}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs text-white bg-violet-600 hover:bg-violet-700 shadow-md transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const title = article.title || article.stories?.[0]?.heading || 'Untitled Post';
  const body = article.body || article.stories?.map((slide) => slide.description).filter(Boolean).join('\n\n') || '';
  const cover = article.coverImage || article.stories?.[0]?.image;
  const authorAvatar = article.author?.avatar 
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(article.author?.username || 'Creator')}&background=7c3aed&color=fff`;

  return (
    <article className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-16">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Article Container */}
      <div className="overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
        {/* Header Section */}
        <header className="p-6 sm:p-10 space-y-5">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-violet-100 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300">
            {article.chooseCategory || article.stories?.[0]?.chooseCategory || 'Article'}
          </span>

          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {title}
          </h1>

          {/* Author attribution row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <Link
              to={article.author?._id ? `/creator/${article.author._id}` : '#'}
              className="flex items-center gap-3 group"
            >
              <img
                src={authorAvatar}
                alt=""
                className="w-10 h-10 rounded-full object-cover ring-2 ring-violet-500/30 group-hover:ring-violet-500 transition-all"
              />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400">
                  @{article.author?.username || 'Creator'}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <FiCalendar className="w-3.5 h-3.5" />
                  <span>
                    {new Date(article.createdAt).toLocaleDateString(undefined, {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-1 text-xs text-slate-400">
              <FiEye className="w-4 h-4" />
              <span>{article.viewCount || 0} views</span>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {cover && (
          <div className="w-full max-h-[500px] overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img src={cover} alt="" className="w-full h-full object-cover" />
          </div>
        )}

        {/* Article Body */}
        <div className="p-6 sm:p-10">
          <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words">
            {body}
          </div>

          {/* Tags */}
          {article.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between gap-3 mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-transform active:scale-95 ${
                  liked
                    ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/20'
                }`}
              >
                {liked ? <FaHeart className="w-4 h-4 text-rose-500" /> : <FiHeart className="w-4 h-4" />}
                <span>{article.likes?.length || 0}</span>
              </button>

              <button
                onClick={toggleSave}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs transition-transform active:scale-95 ${
                  saved
                    ? 'bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-950/20'
                }`}
              >
                <FiBookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <button
              onClick={share}
              className="flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <FiShare2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>

          {/* Comments Section */}
          <section className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiMessageSquare className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Discussion
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {comments.length} comments
              </span>
            </div>

            {/* Comment Form */}
            <form onSubmit={submitComment} className="space-y-3">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Share your perspective on this story..."
                className="w-full p-4 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none transition-all"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy || !commentText.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 shadow-md shadow-violet-500/20 disabled:opacity-50 transition-all active:scale-95"
                >
                  <FiSend className="w-3.5 h-3.5" />
                  <span>{busy ? 'Posting...' : 'Post Comment'}</span>
                </button>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-3 pt-4">
              {comments.length === 0 ? (
                <p className="text-center py-6 text-xs text-slate-400 dark:text-slate-500 italic">
                  No comments yet. Start the conversation!
                </p>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment._id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-100 dark:border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        @{comment.author?.username || 'Reader'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {comment.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
