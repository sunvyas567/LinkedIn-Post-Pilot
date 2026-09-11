import React from 'react';
import { PostData } from '../types/linkedin';
import { ThumbsUp, MessageSquare, Share2, Send, Copy, ExternalLink, Globe } from 'lucide-react';

interface PostPreviewProps {
  post: PostData;
  onCopyDraft: () => void;
  onOpenLinkedIn: () => void;
  onPublishApi: () => void;
  isPublishing?: boolean;
}

export const PostPreview: React.FC<PostPreviewProps> = ({
  post,
  onCopyDraft,
  onOpenLinkedIn,
  onPublishApi,
  isPublishing = false,
}) => {
  return (
    <div className="space-y-4">
      {/* Moved Action Controls: Copy, Open LinkedIn & Publish Direct API */}
      <div className="flex flex-wrap items-center gap-2.5 p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
        <button
          onClick={onCopyDraft}
          className="flex-1 min-w-[130px] flex items-center justify-center gap-2 bg-slate-100 text-slate-800 border border-slate-300 px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-slate-200 transition"
        >
          <Copy size={14} />
          <span>Copy Draft</span>
        </button>

        <button
          onClick={onOpenLinkedIn}
          className="flex-1 min-w-[130px] flex items-center justify-center gap-2 bg-slate-100 text-slate-800 border border-slate-300 px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-slate-200 transition"
        >
          <ExternalLink size={14} />
          <span>Open LinkedIn</span>
        </button>

        <button
          onClick={onPublishApi}
          disabled={isPublishing}
          className="flex-1 min-w-[150px] flex items-center justify-center gap-2 bg-blue-600 text-white px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
        >
          <Globe size={14} />
          <span>{isPublishing ? 'Publishing...' : 'Publish Direct API'}</span>
        </button>
      </div>

      {/* Post Canvas Preview Card */}
      <div className="max-w-[555px] mx-auto border border-slate-200 rounded-xl bg-white shadow-sm font-sans text-sm overflow-hidden">
        <div className="p-4 flex items-center gap-3">
          <img
            src={post.authorAvatarUrl || 'https://via.placeholder.com/48'}
            alt={post.authorName}
            className="w-11 h-11 rounded-full object-cover"
          />
          <div>
            <h4 className="font-semibold text-slate-900 leading-tight">{post.authorName}</h4>
            <p className="text-xs text-slate-500">{post.authorTitle}</p>
          </div>
        </div>

        <div className="px-4 pb-3 whitespace-pre-wrap text-slate-800 leading-relaxed min-h-[80px]">
          {post.unicodeText || 'Your post preview will appear here...'}
        </div>

        {post.imageUrl && (
          <div className="mb-3 border-y border-slate-100">
            <img src={post.imageUrl} alt="Attachment" className="w-full max-h-[350px] object-cover" />
          </div>
        )}

        <div className="border-t border-slate-100 px-2 py-1.5 flex justify-between text-slate-600 text-xs font-semibold">
          <button className="flex items-center gap-1.5 p-2 hover:bg-slate-100 rounded-lg">
            <ThumbsUp className="w-4 h-4" /> Like
          </button>
          <button className="flex items-center gap-1.5 p-2 hover:bg-slate-100 rounded-lg">
            <MessageSquare className="w-4 h-4" /> Comment
          </button>
          <button className="flex items-center gap-1.5 p-2 hover:bg-slate-100 rounded-lg">
            <Share2 className="w-4 h-4" /> Repost
          </button>
          <button className="flex items-center gap-1.5 p-2 hover:bg-slate-100 rounded-lg">
            <Send className="w-4 h-4" /> Send
          </button>
        </div>
      </div>
    </div>
  );
};