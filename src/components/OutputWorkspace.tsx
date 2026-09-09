import React, { useState, useMemo } from 'react';
import { MarkdownViewer } from './MarkdownViewer';
import { DeliverableId, GenerationRecord } from '../types';
import { detectEmotionalTone } from '../utils/toneDetector';
import {
  Sparkles,
  BookOpen,
  ShoppingBag,
  Clapperboard,
  Share2,
  RefreshCw,
  Send,
  History,
  Check,
  Copy,
  ChevronRight,
  Download,
  FileDown,
  Activity,
} from 'lucide-react';

interface OutputWorkspaceProps {
  currentOutput: string;
  isStreaming: boolean;
  activeDeliverableType: DeliverableId;
  history: GenerationRecord[];
  onSelectHistory: (item: GenerationRecord) => void;
  onRefine: (refinementText: string) => void;
  isLoading: boolean;
}

export const OutputWorkspace: React.FC<OutputWorkspaceProps> = ({
  currentOutput,
  isStreaming,
  activeDeliverableType,
  history,
  onSelectHistory,
  onRefine,
  isLoading,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'ebook' | 'storefront' | 'script' | 'social'>('all');
  const [refineInput, setRefineInput] = useState('');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [exportedExt, setExportedExt] = useState<'md' | 'txt' | null>(null);

  // Extract sections if user wants to filter by module
  const extractSection = (content: string, type: 'ebook' | 'storefront' | 'script' | 'social'): string => {
    if (!content) return '';

    // Regex patterns for each section
    if (type === 'ebook') {
      const match = content.match(/(?:#+\s*1[\.\s]|#+\s*E-Book)([\s\S]*?)(?=(?:#+\s*2[\.\s]|#+\s*Storefront|$))/i);
      return match ? match[0].trim() : content;
    }
    if (type === 'storefront') {
      const match = content.match(/(?:#+\s*2[\.\s]|#+\s*Storefront)([\s\S]*?)(?=(?:#+\s*3[\.\s]|#+\s*Media|$))/i);
      return match ? match[0].trim() : content;
    }
    if (type === 'script') {
      const match = content.match(/(?:#+\s*3[\.\s]|#+\s*Media Script)([\s\S]*?)(?=(?:#+\s*4[\.\s]|#+\s*Social|$))/i);
      return match ? match[0].trim() : content;
    }
    if (type === 'social') {
      const match = content.match(/(?:#+\s*4[\.\s]|#+\s*Social)([\s\S]*?)$/i);
      return match ? match[0].trim() : content;
    }

    return content;
  };

  const displayedContent = activeTab === 'all' ? currentOutput : extractSection(currentOutput, activeTab);

  const detectedTone = useMemo(() => {
    return detectEmotionalTone(displayedContent || currentOutput);
  }, [displayedContent, currentOutput]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(label);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleExportFile = (extension: 'md' | 'txt') => {
    if (!displayedContent) return;
    const mimeType = extension === 'md' ? 'text/markdown;charset=utf-8;' : 'text/plain;charset=utf-8;';
    const blob = new Blob([displayedContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    link.href = url;
    link.setAttribute('download', `media_architect_${activeTab}_${timestamp}.${extension}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportedExt(extension);
    setTimeout(() => setExportedExt(null), 2000);
  };

  const handleQuickRefine = (prompt: string) => {
    onRefine(prompt);
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInput.trim() || isLoading) return;
    onRefine(refineInput.trim());
    setRefineInput('');
  };

  if (!currentOutput && !isStreaming) {
    return (
      <div className="bg-zinc-900/40 border border-dashed border-zinc-800 rounded-2xl p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center mx-auto text-zinc-400 shadow-sm">
          <Sparkles className="w-6 h-6 text-cyan-400/70" />
        </div>
        <div className="max-w-md mx-auto space-y-1.5">
          <h3 className="text-sm font-semibold text-zinc-300">
            Awaiting Concept Input or Draft
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Select a preset concept above (e.g. Dragon9 54-Minute Hour, Fluid Media Frameworks) or paste your raw draft to architect your digital product assets.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Output Header with Tab Filtering and History Toggle */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white font-mono">
                Architected Deliverables
              </h2>
            </div>

            {/* Emotional Tone Indicator Tag */}
            {detectedTone && (
              <div
                id="detected-tone-tag"
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border ${detectedTone.badgeBg} ${detectedTone.badgeBorder} ${detectedTone.badgeColor} shadow-sm transition`}
                title={`Emotional Tone: ${detectedTone.tone} — ${detectedTone.description}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${detectedTone.dotColor}`}></span>
                <span className="text-[10px] uppercase tracking-wider opacity-60 font-semibold">Tone:</span>
                <span>{detectedTone.tone}</span>
              </div>
            )}

            {isStreaming && (
              <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] font-mono animate-pulse">
                Streaming Output...
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View tabs */}
            <div className="inline-flex p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono">
              <button
                id="tab-view-all"
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-zinc-800 text-white font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                All Modules
              </button>
              <button
                id="tab-view-ebook"
                type="button"
                onClick={() => setActiveTab('ebook')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  activeTab === 'ebook'
                    ? 'bg-zinc-800 text-indigo-300 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                E-Book
              </button>
              <button
                id="tab-view-storefront"
                type="button"
                onClick={() => setActiveTab('storefront')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  activeTab === 'storefront'
                    ? 'bg-zinc-800 text-emerald-300 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Storefront
              </button>
              <button
                id="tab-view-script"
                type="button"
                onClick={() => setActiveTab('script')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  activeTab === 'script'
                    ? 'bg-zinc-800 text-amber-300 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Media Script
              </button>
              <button
                id="tab-view-social"
                type="button"
                onClick={() => setActiveTab('social')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  activeTab === 'social'
                    ? 'bg-zinc-800 text-purple-300 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Social
              </button>
            </div>

            {/* Export File Action Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                id="export-markdown-btn"
                type="button"
                onClick={() => handleExportFile('md')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-700 bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-mono font-medium transition cursor-pointer shadow-sm"
                title="Export currently generated text as .md file"
              >
                {exportedExt === 'md' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Exported .md</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Export .md</span>
                  </>
                )}
              </button>

              <button
                id="export-text-btn"
                type="button"
                onClick={() => handleExportFile('txt')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-700 bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-mono font-medium transition cursor-pointer shadow-sm"
                title="Export currently generated text as .txt file"
              >
                {exportedExt === 'txt' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Exported .txt</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Export .txt</span>
                  </>
                )}
              </button>
            </div>

            {/* History toggle */}
            {history.length > 0 && (
              <button
                id="toggle-history-btn"
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono transition cursor-pointer ${
                  showHistory
                    ? 'bg-zinc-800 border-zinc-600 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>History ({history.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* History drawer if active */}
        {showHistory && history.length > 0 && (
          <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800/80 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Previous Architecture Generations
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {history.map((record) => (
                <button
                  id={`history-item-${record.id}`}
                  key={record.id}
                  type="button"
                  onClick={() => {
                    onSelectHistory(record);
                    setShowHistory(false);
                  }}
                  className="text-left p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-cyan-500 hover:bg-zinc-900/90 transition cursor-pointer text-xs space-y-1"
                >
                  <div className="font-semibold text-zinc-200 truncate">{record.title}</div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                    <span className="uppercase">{record.deliverableType}</span>
                    <span>{new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Markdown Content */}
        <div className="pt-2 min-h-[350px]">
          <MarkdownViewer
            content={displayedContent}
            onCopyAll={() => handleCopy(displayedContent, 'all')}
            isCopied={copiedSection === 'all'}
          />
        </div>
      </div>

      {/* Refinement & Iteration Console */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Refine &amp; Enhance Deliverable</span>
          </label>
          <span className="text-[11px] text-zinc-400 font-mono">Real-time Architecture Tuning</span>
        </div>

        {/* Quick Refine Chips */}
        <div className="flex flex-wrap gap-1.5">
          <button
            id="quick-refine-pricing"
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickRefine('Add a Payhip / Gumroad tiered breakdown including a $19 eBook, $49 Architect Bundle with Notion templates, and $199 Mastermind license.')}
            className="px-2.5 py-1 rounded-lg text-xs bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 transition cursor-pointer flex items-center gap-1"
          >
            <span>+ Tiered Gumroad/Payhip Pricing</span>
          </button>
          <button
            id="quick-refine-cinematic"
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickRefine('Enhance the Media Script with more vivid [Audio Cue: ...] and [Visual Cue: ...] brackets, specifying dark ambient synth pads and 4K vector motion graphics.')}
            className="px-2.5 py-1 rounded-lg text-xs bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 transition cursor-pointer flex items-center gap-1"
          >
            <span>+ Cinematic Audio/Visual Cues</span>
          </button>
          <button
            id="quick-refine-benefits"
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickRefine('Sharpen the Storefront Copy benefits bullet points to emphasize cognitive autonomy, user agency, and instant digital download fulfillment.')}
            className="px-2.5 py-1 rounded-lg text-xs bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 transition cursor-pointer flex items-center gap-1"
          >
            <span>+ Sharpen User Agency &amp; UVP</span>
          </button>
          <button
            id="quick-refine-social"
            type="button"
            disabled={isLoading}
            onClick={() => handleQuickRefine('Generate 3 provocative counter-intuitive teaser hooks for X/Twitter specifically challenging legacy 60-minute industrial time management.')}
            className="px-2.5 py-1 rounded-lg text-xs bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 transition cursor-pointer flex items-center gap-1"
          >
            <span>+ 3 High-Friction Social Hooks</span>
          </button>
        </div>

        {/* Custom Refinement Input */}
        <form onSubmit={handleRefineSubmit} className="flex gap-2">
          <input
            id="refinement-text-input"
            type="text"
            value={refineInput}
            onChange={(e) => setRefineInput(e.target.value)}
            placeholder="Type custom refinement directive (e.g. 'Make the voiceover 60 seconds with ambient sub-bass cues', 'Add chapter 7 on circadian algorithms')..."
            disabled={isLoading}
            className="flex-1 bg-zinc-950 px-3.5 py-2 text-xs text-zinc-200 rounded-xl border border-zinc-800 focus:outline-none focus:border-cyan-500 font-mono"
          />
          <button
            id="submit-refinement-btn"
            type="submit"
            disabled={isLoading || !refineInput.trim()}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
              isLoading || !refineInput.trim()
                ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed border border-zinc-800'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-950/50'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Refine</span>
          </button>
        </form>
      </div>
    </div>
  );
};
