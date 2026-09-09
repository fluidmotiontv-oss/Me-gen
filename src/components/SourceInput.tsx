import React, { useRef } from 'react';
import { PRESET_CONCEPTS } from '../data/presets';
import { PresetConcept } from '../types';
import { Upload, FileText, Trash2, ArrowRight, Wand2, Sliders, Check, Clock } from 'lucide-react';

interface SourceInputProps {
  rawContent: string;
  onChangeContent: (val: string) => void;
  customInstructions: string;
  onChangeInstructions: (val: string) => void;
  onSelectPreset: (preset: PresetConcept) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onStop?: () => void;
  lastSavedTime?: Date | null;
  isSavingDraft?: boolean;
}

export const SourceInput: React.FC<SourceInputProps> = ({
  rawContent,
  onChangeContent,
  customInstructions,
  onChangeInstructions,
  onSelectPreset,
  onSubmit,
  isLoading,
  onStop,
  lastSavedTime,
  isSavingDraft = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showDirectives, setShowDirectives] = React.useState(false);

  const wordCount = rawContent.trim() ? rawContent.trim().split(/\s+/).length : 0;
  const charCount = rawContent.length;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        onChangeContent(text);
      }
    };
    reader.readAsText(file);
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        onChangeContent(text);
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
      {/* Top bar: Presets and file upload */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200 font-mono">
            Source Essay, Topic, or Raw Draft
          </span>
        </div>

        {/* Concept Preset Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-zinc-400 font-mono mr-1">Load Concept:</span>
          {PRESET_CONCEPTS.map((preset) => (
            <button
              id={`preset-btn-${preset.id}`}
              key={preset.id}
              type="button"
              disabled={isLoading}
              onClick={() => onSelectPreset(preset)}
              className="px-2 py-1 rounded-md text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700/80 transition cursor-pointer"
              title={preset.summary}
            >
              {preset.title.split(':')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Textarea with Drag & Drop */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="relative rounded-xl border border-zinc-800 bg-zinc-950/90 focus-within:border-cyan-500 focus-within:ring-1 focus-within:ring-cyan-500 transition-all"
      >
        <textarea
          id="raw-content-input"
          value={rawContent}
          onChange={(e) => onChangeContent(e.target.value)}
          placeholder="Paste raw drafts, academic thesis, concept outlines (e.g. alternative temporal systems, Dragon9 54-minute hour, fluid media frameworks)... or drag & drop a .txt/.md file here"
          rows={7}
          disabled={isLoading}
          className="w-full bg-transparent p-3.5 text-sm text-zinc-200 placeholder:text-zinc-400 focus:outline-none resize-y leading-relaxed font-mono"
        />

        {/* Bottom bar of textarea */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-t border-zinc-800/80 bg-zinc-950/50 text-[11px] text-zinc-400 font-mono">
          <div className="flex items-center gap-3">
            <span>{wordCount} words</span>
            <span>•</span>
            <span>{charCount} characters</span>
            <span className="hidden sm:inline">•</span>
            <div className="hidden sm:flex items-center gap-1.5" id="draft-autosave-status">
              {isSavingDraft ? (
                <span className="text-amber-400 flex items-center gap-1 animate-pulse">
                  <Clock className="w-3 h-3" /> Saving draft...
                </span>
              ) : lastSavedTime ? (
                <span className="text-emerald-400/90 flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Draft saved {lastSavedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </span>
              ) : (
                <span className="text-zinc-500 flex items-center gap-1">
                  <Check className="w-3 h-3 text-zinc-500" />
                  <span>Autosave to local storage enabled</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".txt,.md,.markdown"
              className="hidden"
            />
            <button
              id="upload-file-btn"
              type="button"
              disabled={isLoading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 hover:text-zinc-200 cursor-pointer transition"
              title="Upload text or markdown file"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Draft</span>
            </button>

            {rawContent && (
              <button
                id="clear-content-btn"
                type="button"
                disabled={isLoading}
                onClick={() => onChangeContent('')}
                className="inline-flex items-center gap-1 hover:text-red-400 cursor-pointer transition ml-2"
                title="Clear input text"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Toggle Directives */}
      <div>
        <div className="flex items-center justify-between">
          <button
            id="toggle-directives-btn"
            type="button"
            onClick={() => setShowDirectives(!showDirectives)}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition cursor-pointer font-mono"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {showDirectives ? 'Hide Production Directives' : '+ Add Custom Production Directives / Constraints (Optional)'}
            </span>
          </button>
        </div>

        {showDirectives && (
          <div className="mt-2.5 p-3 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-2">
            <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
              Additional Directives (e.g. Payhip pricing targets, ambient music genre, target audience profile):
            </label>
            <input
              id="custom-instructions-input"
              type="text"
              value={customInstructions}
              onChange={(e) => onChangeInstructions(e.target.value)}
              placeholder="e.g., Emphasize Gumroad $47 tier with Figma/Notion templates; specify dark ambient soundtrack with cinematic sub-bass."
              className="w-full bg-zinc-900 px-3 py-2 text-xs text-zinc-200 rounded-lg border border-zinc-700/80 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
        )}
      </div>

      {/* Action Submit */}
      <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="text-xs text-zinc-400 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
          <span>Zero-fluff output • Production ready bracketed cues</span>
        </div>

        <button
          id="architect-deliverable-btn"
          type="button"
          onClick={onSubmit}
          disabled={isLoading || !rawContent.trim()}
          className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-lg cursor-pointer ${
            isLoading
              ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed border border-zinc-700'
              : !rawContent.trim()
              ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed border border-zinc-800'
              : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-cyan-950/60 hover:shadow-cyan-900/80 active:scale-[0.99]'
          }`}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
              <span>Synthesizing Architecture...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              <span>Architect Deliverable</span>
              <ArrowRight className="w-4 h-4 opacity-70" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
