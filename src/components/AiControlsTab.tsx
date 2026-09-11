import React from 'react';
import { Cpu, Zap, Activity } from 'lucide-react';

interface AiControlTabProps {
  selectedModel: string;
  onSelectModel: (model: string) => void;
  characterCount: number;
  isLocalAiReady: boolean;
  onGenerateVariants: () => void;
  isGenerating: boolean;
}

export const AiControlTab: React.FC<AiControlTabProps> = ({
  selectedModel,
  onSelectModel,
  characterCount,
  isLocalAiReady,
  onGenerateVariants,
  isGenerating,
}) => {
  return (
    <div className="space-y-6 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-600" />
          AI Models & Resource Consumption
        </h3>
        <span
          className={`text-xs px-3 py-1 rounded-full font-medium ${
            isLocalAiReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          {isLocalAiReady ? 'Chrome Gemini Nano Ready' : 'Cloud Fallback Enabled'}
        </span>
      </div>

      {/* Model Selection */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-600">Active AI Model</label>
        <select
          value={selectedModel}
          onChange={(e) => onSelectModel(e.target.value)}
          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="chrome-nano">Chrome Gemini Nano (Local / Zero Cost)</option>
          <option value="gemini-1.5-pro">Gemini 1.5 Pro (Cloud SSE Stream)</option>
          <option value="gpt-4o">OpenAI GPT-4o (Cloud API)</option>
          <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Cloud API)</option>
        </select>
      </div>

      {/* Metrics Breakdown */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Character / Token Metric</span>
          </div>
          <p className="text-xl font-bold text-slate-800">{characterCount} / 3000</p>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Activity className="w-4 h-4 text-blue-500" />
            <span>Pipeline Status</span>
          </div>
          <p className="text-xl font-bold text-slate-800">
            {isGenerating ? 'Generating Variants...' : 'Ready'}
          </p>
        </div>
      </div>

      {/* AI Trigger */}
      <button
        onClick={onGenerateVariants}
        disabled={isGenerating}
        className="w-full py-3 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition disabled:opacity-50"
      >
        {isGenerating ? 'Processing AI Models...' : 'Auto-Generate Post Variants'}
      </button>
    </div>
  );
};