import React, { useState, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useVoiceDictation } from '../hooks/useVoiceDictation';
import { DemoReadOnlyGuard } from '../../../components/auth/DemoReadOnlyGuard';

interface AiControlsTabProps {
  onGenerate: (data: { topic: string; transcript?: string; tone?: string }) => void;
  isGenerating: boolean;
  dailyCount: number;
  maxFreeDaily: number;
}

export const AiControlsTab: React.FC<AiControlsTabProps> = ({
  onGenerate,
  isGenerating,
  dailyCount,
  maxFreeDaily,
}) => {
  const { isPro, isDemo } = useAuth();
  const [topic, setTopic] = useState('');
  const [selectedTone, setSelectedTone] = useState('Professional');
  const [voiceTranscript, setVoiceTranscript] = useState('');

  // 1. Callback passed to the hook to receive streaming speech text
  const handleTranscript = useCallback((text: string) => {
    setVoiceTranscript(text);
  }, []);

  // 2. Consume hook with correct signature and returned properties
  const { isListening, toggleListening, isSupported } = useVoiceDictation(handleTranscript);

  const tones = ['Professional', 'Thought Leadership', 'Storytelling', 'Casual', 'Analytical'];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-xl">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-white">1. Post Inputs</h3>
        <span className="text-[11px] font-semibold text-slate-400">
          {isPro ? '⚡ Unlimited Pro' : `Daily Quota: ${dailyCount} / ${maxFreeDaily}`}
        </span>
      </div>

      {/* Topic Prompt */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1.5">Topic or Core Concept</label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          disabled={isDemo}
          placeholder="e.g. 5 lessons learned from migrating microservices to event-driven architectures..."
          className="w-full h-24 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500 disabled:opacity-50 resize-none"
        />
      </div>

      {/* Tone Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1.5">Desired Tone</label>
        <div className="flex flex-wrap gap-1.5">
          {tones.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTone(t)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                selectedTone === t
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Voice Dictation (Pro Guarded) */}
      <DemoReadOnlyGuard fallbackTooltip="Voice & Audio Tone Dictation requires Pro Pilot" requiredTier='pro'>
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-300">🎙️ Voice Dictation</span>
            {isListening && <span className="text-[10px] text-red-400 animate-pulse font-bold">● Recording</span>}
          </div>
          
          <button
            type="button"
            onClick={toggleListening}
            disabled={!isSupported}
            className={`w-full py-2 rounded-lg text-xs font-bold transition ${
              isListening 
                ? 'bg-red-950/80 border border-red-800/60 text-red-300' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-50'
            }`}
          >
            {!isSupported 
              ? 'Speech API Not Supported' 
              : isListening 
                ? 'Stop Recording' 
                : 'Start Voice Input'}
          </button>

          {voiceTranscript && (
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-400">Recorded Transcript:</span>
                <button
                  type="button"
                  onClick={() => setVoiceTranscript('')}
                  className="text-[10px] text-slate-500 hover:text-slate-300"
                >
                  Clear
                </button>
              </div>
              <p className="text-[11px] text-slate-300 italic bg-slate-900 p-2 rounded border border-slate-800 break-words">
                "{voiceTranscript}"
              </p>
            </div>
          )}
        </div>
      </DemoReadOnlyGuard>

      <button
        type="button"
        onClick={() => onGenerate({ topic, transcript: voiceTranscript, tone: selectedTone })}
        disabled={isGenerating}
        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs transition shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2"
      >
        {isGenerating ? 'Generating Post...' : '✨ Generate Post'}
      </button>
    </div>
  );
};