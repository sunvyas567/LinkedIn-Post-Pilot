import React from 'react';
import { DemoReadOnlyGuard } from '../../../components/auth/DemoReadOnlyGuard';

interface PostEditorProps {
  content: string;
  onChange: (value: string) => void;
}

export const PostEditor: React.FC<PostEditorProps> = ({ content, onChange }) => {
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-white">2. Live Canvas Editor</h3>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span>{wordCount} words</span>
          <span>•</span>
          <span>{content.length} characters</span>
        </div>
      </div>
      
      {/* Canvas Editing Gated for Demo Mode */}
      <DemoReadOnlyGuard fallbackTooltip="Canvas editing locked in Demo Mode">
        <textarea
          value={content}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Your AI-generated post draft will appear here. Edit formatting, line breaks, or add custom hashtags..."
          className="w-full h-[380px] p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500 leading-relaxed resize-none"
        />
      </DemoReadOnlyGuard>
    </div>
  );
};