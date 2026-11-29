import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiX, FiUpload, FiFileText, FiZap } from 'react-icons/fi';
import { createPost, updatePostById } from '../../api/post';
import { showToast } from '../../utils/showToast';
import { AuthContext } from '../../context/authContext';

const categories = ['Fruits', 'Sports', 'World', 'India', 'Education', 'Technology', 'Travel', 'Food', 'Lifestyle', 'Art'];

export default function AddStoryPage({ myStoryEdit, myStoryHomeEdits, postId, initialTags = [], onClose }) {
  const navigate = useNavigate();
  const { upDateNewStory } = useContext(AuthContext);
  const editing = Array.isArray(myStoryEdit) || Array.isArray(myStoryHomeEdits);
  const existing = Array.isArray(myStoryEdit) ? myStoryEdit : myStoryHomeEdits;
  const first = existing?.[0] || {};

  const [postType, setPostType] = useState('article');
  const [title, setTitle] = useState(first.heading || '');
  const [body, setBody] = useState(existing?.map((slide) => slide.description).filter(Boolean).join('\n\n') || '');
  const [image, setImage] = useState(first.image || '');
  const [category, setCategory] = useState(first.chooseCategory || '');
  const [tags, setTags] = useState(initialTags.join(', '));
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    if (onClose) onClose();
    else navigate(-1);
  };

  const uploadImage = (file) => {
    if (!file) return;
    if (file.size > 1_000_000) return showToast('Please choose an image under 1 MB', { type: 'error' });
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  };

  const save = async (draft) => {
    if (!title.trim() || !body.trim() || !category || (postType === 'article' && !image.trim())) {
      showToast('Add a title, content, category, and an article cover image', { type: 'error' });
      return;
    }

    setLoading(true);
    const slide = {
      heading: title.trim(),
      description: body.trim(),
      image: image.trim(),
      chooseCategory: category
    };
    const metadata = {
      postType,
      title: slide.heading,
      body: slide.description,
      coverImage: slide.image,
      tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      isDraft: draft
    };

    try {
      if (editing) {
        await updatePostById(postId, [slide], metadata);
      } else {
        await createPost([slide], metadata);
      }
      upDateNewStory?.();
      showToast(draft ? 'Draft saved successfully' : `${postType === 'status' ? 'Status' : 'Story'} published!`, { type: 'success' });
      handleClose();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Could not save your story', { type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fadeIn py-6">
      <div className="overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl transition-colors">
        {/* Header */}
        <header className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 p-6 sm:p-8 text-white relative">
          <button
            onClick={handleClose}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
          <span className="text-[11px] font-black uppercase tracking-widest text-violet-100">
            {editing ? 'Edit Mode' : 'Create Mode'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">
            {editing ? 'Edit Your Content' : 'Share a New Story'}
          </h1>
          <p className="text-xs sm:text-sm text-violet-100 mt-1">
            Publish an interactive 24h status or a thoughtful long-form category article.
          </p>
        </header>

        {/* Content Type Picker */}
        <div className="grid grid-cols-2 gap-3 p-6 sm:px-8 border-b border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setPostType('status')}
            className={`p-4 rounded-2xl border text-left transition-all ${
              postType === 'status'
                ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/30 ring-2 ring-violet-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <FiZap className="w-5 h-5 text-pink-500" />
              <span className="font-bold text-sm text-slate-900 dark:text-white">Quick Status</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Appears in the story carousel tray for 24 hours.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setPostType('article')}
            className={`p-4 rounded-2xl border text-left transition-all ${
              postType === 'article'
                ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/30 ring-2 ring-violet-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <FiFileText className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              <span className="font-bold text-sm text-slate-900 dark:text-white">Story / Article</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Permanent visual story displayed across the feed.
            </p>
          </button>
        </div>

        {/* Form */}
        <form
          className="p-6 sm:p-8 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            save(false);
          }}
        >
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {postType === 'status' ? 'Status Headline' : 'Story Title'}
            </label>
            <input
              type="text"
              maxLength={180}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give it a catchy, memorable headline"
              className="w-full px-4 py-3 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            />
          </div>

          {/* Body */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {postType === 'status' ? 'Status Details' : 'Content / Story Body'}
            </label>
            <textarea
              rows={postType === 'status' ? 4 : 8}
              maxLength={postType === 'status' ? 1000 : 30000}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                postType === 'status'
                  ? 'What is happening right now?'
                  : 'Write your story, thoughts, or insightful perspectives...'
              }
              className="w-full px-4 py-3 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-y"
            />
            <span className="block text-right text-[11px] text-slate-400 mt-1">
              {body.length} / {postType === 'status' ? 1000 : 30000}
            </span>
          </div>

          {/* Category & Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="">Select a Category</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Tags <span className="font-normal text-slate-400">(comma-separated)</span>
              </label>
              <input
                type="text"
                placeholder="tech, travel, nature"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Media Image */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {postType === 'status' ? 'Image (Optional)' : 'Cover Image URL'}
            </label>
            <div className="space-y-3">
              <input
                type="url"
                value={image.startsWith('data:') ? '' : image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/cover-image.jpg"
                className="w-full px-4 py-3 rounded-2xl text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />

              <div className="flex items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40 hover:bg-violet-100 dark:hover:bg-violet-950/60 transition-colors">
                  <FiUpload className="w-3.5 h-3.5" />
                  Upload from Device (&lt; 1MB)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadImage(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {image && (
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Remove image
                  </button>
                )}
              </div>

              {image && (
                <div className="relative rounded-2xl overflow-hidden max-h-64 border border-slate-200 dark:border-slate-700">
                  <img src={image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={loading}
              onClick={() => save(true)}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 hover:opacity-95 shadow-md shadow-violet-500/20 disabled:opacity-50 transition-transform active:scale-95"
            >
              {loading ? 'Publishing...' : postType === 'status' ? 'Publish Status' : 'Publish Story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
