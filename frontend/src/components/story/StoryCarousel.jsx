import React, { useEffect, useState, useRef, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiPlus } from 'react-icons/fi';
import { getStatuses } from '../../api/post';
import StoryStatus from '../status/StoryStatus';
import { AuthContext } from '../../context/authContext';
import { StoryCarouselSkeleton } from '../common/Skeletons';

export default function StoryCarousel() {
  const { isLoggedIns, username } = useContext(AuthContext);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStoryId, setActiveStoryId] = useState(null);
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getStatuses()
      .then((res) => {
        if (isMounted) setStatuses(res?.data || []);
      })
      .catch((err) => {
        console.error('Failed to load statuses:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isLoggedIns]);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 5);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [statuses]);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const offset = direction === 'left' ? -280 : 280;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    setTimeout(checkScroll, 300);
  };

  // Group stories by creator
  const grouped = [...new Map(statuses.map((item) => [String(item.postedBy), item])).values()];

  if (loading) {
    return (
      <div className="mb-6 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <StoryCarouselSkeleton />
      </div>
    );
  }

  return (
    <div className="relative mb-8 p-4 sm:p-5 rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
      <div className="flex items-center justify-between mb-3 px-1">
        <div>
          <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Stories</span>
            <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Recent moments from you and creators you follow</p>
        </div>
        <Link
          to="/addstory"
          className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 flex items-center gap-1"
        >
          <FiPlus className="w-3.5 h-3.5" />
          Add Story
        </Link>
      </div>

      {/* Scroll Left Button */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 active:scale-95 transition-transform"
        >
          <FiChevronLeft className="w-5 h-5" />
        </button>
      )}

      {/* Stories Rail */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-4 overflow-x-auto pb-2 pt-1 scrollbar-none scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {/* Current User Story Item */}
        <Link
          to="/addstory"
          className="flex flex-col items-center gap-1.5 shrink-0 w-[74px] group"
        >
          <div className="relative w-16 h-16 rounded-full p-[2px] border-2 border-dashed border-violet-400/60 dark:border-violet-500/50 group-hover:border-violet-600 transition-colors">
            <img
              src={username?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(username?.username || 'You')}&background=7c3aed&color=fff`}
              alt="Your story"
              className="w-full h-full rounded-full object-cover"
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-slate-900">
              <FiPlus className="w-3 h-3 stroke-[3]" />
            </div>
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[70px]">
            Your Story
          </span>
        </Link>

        {/* Followed Creators Stories */}
        {grouped.map((status) => {
          const avatarUrl = status.author?.avatar 
            || status.coverImage 
            || status.stories?.[0]?.image 
            || `https://ui-avatars.com/api/?name=${encodeURIComponent(status.author?.username || 'Story')}&background=ec4899&color=fff`;
          const creatorName = status.author?.username || 'Creator';

          return (
            <button
              key={status._id}
              onClick={() => setActiveStoryId(status._id)}
              className="flex flex-col items-center gap-1.5 shrink-0 w-[74px] group focus:outline-none"
            >
              <div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-pink-500 via-fuchsia-500 to-violet-600 group-hover:scale-105 active:scale-95 transition-transform shadow-sm">
                <div className="w-full h-full rounded-full p-[2px] bg-white dark:bg-slate-900">
                  <img
                    src={avatarUrl}
                    alt={creatorName}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-[70px]">
                {creatorName}
              </span>
            </button>
          );
        })}

        {/* Empty state hint when only 'Your Story' is there */}
        {grouped.length === 0 && (
          <div className="flex items-center px-4 py-2 text-xs text-slate-400 dark:text-slate-500 italic">
            Follow creators or post your first story to light up this rail!
          </div>
        )}
      </div>

      {/* Scroll Right Button */}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white dark:bg-slate-800 shadow-lg border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 active:scale-95 transition-transform"
        >
          <FiChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* Story Status Modal Viewer */}
      {activeStoryId && (
        <StoryStatus
          postId={activeStoryId}
          closeStoryModal={() => setActiveStoryId(null)}
        />
      )}
    </div>
  );
}
