import React from 'react';

export function StoryCarouselSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden py-3">
      {[...Array(7)].map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-2 shrink-0 w-20">
          <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="w-12 h-3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function FeedCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm animate-pulse">
      <div className="h-56 bg-slate-200 dark:bg-slate-800" />
      <div className="p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1 flex-1">
            <div className="w-24 h-3 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="w-16 h-2 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="w-16 h-5 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="w-3/4 h-5 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="w-full h-3 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="w-2/3 h-3 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="pt-2 flex justify-between items-center border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-3">
            <div className="w-10 h-4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="w-10 h-4 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="w-12 h-4 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
      <div className="h-44 rounded-3xl bg-slate-200 dark:bg-slate-800" />
      <div className="px-6 -mt-16 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-end gap-4">
          <div className="w-28 h-28 rounded-full border-4 border-white dark:border-slate-900 bg-slate-300 dark:bg-slate-700" />
          <div className="space-y-2 pb-2">
            <div className="w-36 h-6 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="w-24 h-3 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
        <div className="w-28 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="grid grid-cols-4 gap-4 max-w-lg mx-auto py-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="text-center space-y-1">
            <div className="w-12 h-6 mx-auto rounded bg-slate-200 dark:bg-slate-800" />
            <div className="w-16 h-3 mx-auto rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
