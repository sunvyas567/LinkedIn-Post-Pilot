import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { saasClient } from '../../../platform/client';

interface PostPreviewProps {
  content: string;
}

export const PostPreview: React.FC<PostPreviewProps> = ({ content }) => {
  const { isPro, user, openUpgradeModal } = useAuth();

  const handlePublish = async () => {
    if (!isPro) {
      openUpgradeModal();
      return;
    }

    if (!content.trim()) {
      alert('Cannot publish an empty post.');
      return;
    }

    try {
      await saasClient.post('/api/v1/posts/publish', { content });
      alert('🎉 Post published successfully to LinkedIn!');
    } catch (err: any) {
      alert(err.message || 'Direct publishing failed. Ensure LinkedIn account is connected.');
    }
  };

  const handleCopy = () => {
    if (!content.trim()) return;
    navigator.clipboard.writeText(content);
    alert('Copied post to clipboard!');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between min-h-[460px] space-y-4 shadow-xl">
      <div>
        <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3">
          <h3 className="text-sm font-bold text-white">3. LinkedIn Feed Preview</h3>
        </div>
        
        {/* Mock LinkedIn Feed Card */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 min-h-[300px]">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
              {user?.name ? user.name[0].toUpperCase() : 'IN'}
            </div>
            <div>
              <p className="text-xs font-bold text-white">{user?.name || 'LinkedIn Author'}</p>
              <p className="text-[10px] text-slate-400">Enterprise AI Architect • Just now</p>
            </div>
          </div>
          <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
            {content || 'Preview of how your draft will render in the LinkedIn feed...'}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex gap-2 pt-2 border-t border-slate-800">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!content.trim()}
          className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-bold text-xs transition"
        >
          📋 Copy Text
        </button>

        <button
          type="button"
          onClick={handlePublish}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1 ${
            isPro
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
              : 'bg-slate-800 text-amber-300 border border-amber-500/30'
          }`}
        >
          {isPro ? '🚀 1-Click Publish' : '🔒 Unlock Direct Publish'}
        </button>
      </div>
    </div>
  );
};