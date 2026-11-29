import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FiFileText, FiEdit2 } from 'react-icons/fi';
import { getAllUserPost } from '../../api/post';
import AddStoryPage from '../../components/addStory/AddStory';
import { AuthContext } from '../../context/authContext';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

export default function Drafts() {
  const { isLoggedIns, openLoginModal } = useContext(AuthContext);
  const [drafts, setDrafts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDrafts = () => {
    setLoading(true);
    setError('');
    getAllUserPost()
      .then((res) => {
        setDrafts((res?.stories || []).filter((s) => s.isDraft));
      })
      .catch(() => {
        setError('Sign in to view and manage your drafts.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isLoggedIns) loadDrafts();
    else setLoading(false);
  }, [isLoggedIns]);

  if (editing) {
    return (
      <AddStoryPage
        postId={editing._id}
        myStoryEdit={editing.stories}
        initialTags={editing.tags || []}
        onClose={() => {
          setEditing(null);
          loadDrafts();
        }}
      />
    );
  }

  if (!isLoggedIns) {
    return (
      <EmptyState
        icon={FiFileText}
        title="Sign in to view your drafts"
        description="Save your in-progress ideas and stories to work on them across devices."
        actionLabel="Sign In"
        onAction={openLoginModal}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400">
              <FiFileText className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Drafts
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pick up where you left off and publish your stories when ready.
          </p>
        </div>

        <Link
          to="/addstory"
          className="px-4 py-2 rounded-full font-bold text-xs text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-sm"
        >
          New Story
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse h-36" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadDrafts} />
      ) : drafts.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No drafts saved"
          description="When you create a story or article, you can choose 'Save as draft' to continue editing later."
          actionLabel="Create a Story"
          actionLink="/addstory"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {drafts.map((draft) => {
            const first = draft.stories?.[0] || {};
            const title = draft.title || first.heading || 'Untitled Draft';
            const cover = draft.coverImage || first.image;

            return (
              <article
                key={draft._id}
                className="flex gap-4 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className="w-24 h-28 rounded-2xl shrink-0 bg-slate-100 dark:bg-slate-800 bg-cover bg-center overflow-hidden"
                  style={{ backgroundImage: cover ? `url(${cover})` : 'none' }}
                />

                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
                      Draft · {draft.stories?.length || 1} {draft.stories?.length === 1 ? 'slide' : 'slides'}
                    </span>
                    <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white truncate">
                      {title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                      {first.description || draft.body || 'No description yet'}
                    </p>
                  </div>

                  <button
                    onClick={() => setEditing(draft)}
                    className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 hover:bg-violet-100 dark:hover:bg-violet-950/70 transition-colors mt-2"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                    Continue Editing
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
