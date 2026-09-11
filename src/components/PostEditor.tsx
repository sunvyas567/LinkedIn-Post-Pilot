import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, Mic, MicOff } from 'lucide-react';

interface PostEditorProps {
  content: string;
  onChange: (html: string) => void;
  onDictateToggle: () => void;
  isListening: boolean;
}

export const PostEditor: React.FC<PostEditorProps> = ({
  content,
  onChange,
  onDictateToggle,
  isListening,
}) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
      {/* Basic Editor Toolbar */}
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-lg text-slate-700 hover:bg-slate-100 ${
            editor.isActive('bold') ? 'bg-slate-200 font-bold' : ''
          }`}
          type="button"
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-lg text-slate-700 hover:bg-slate-100 ${
            editor.isActive('italic') ? 'bg-slate-200 italic' : ''
          }`}
          type="button"
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={onDictateToggle}
          className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold ${
            isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
          type="button"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{isListening ? 'Listening...' : 'Dictate'}</span>
        </button>
      </div>

      <EditorContent
        editor={editor}
        className="prose max-w-none min-h-[220px] focus:outline-none text-slate-800 text-sm"
      />
    </div>
  );
};