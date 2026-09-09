import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DeliverableSelector } from './components/DeliverableSelector';
import { SourceInput } from './components/SourceInput';
import { OutputWorkspace } from './components/OutputWorkspace';
import { DeliverableId, GenerationRecord, PresetConcept } from './types';
import { PRESET_CONCEPTS } from './data/presets';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [selectedDeliverable, setSelectedDeliverable] = useState<DeliverableId>('all');
  const [rawContent, setRawContent] = useState<string>(() => {
    try {
      const savedDraft = localStorage.getItem('media_architect_draft_content');
      if (savedDraft !== null) {
        return savedDraft;
      }
    } catch (e) {
      console.error('Failed to read draft from localStorage', e);
    }
    return PRESET_CONCEPTS[0].content;
  });
  const [customInstructions, setCustomInstructions] = useState<string>(() => {
    try {
      const savedDirectives = localStorage.getItem('media_architect_draft_directives');
      if (savedDirectives !== null) {
        return savedDirectives;
      }
    } catch (e) {
      console.error('Failed to read directives from localStorage', e);
    }
    return '';
  });
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(() => {
    try {
      const savedTime = localStorage.getItem('media_architect_draft_saved_at');
      if (savedTime) {
        return new Date(Number(savedTime));
      }
    } catch (e) {
      // ignore
    }
    return null;
  });
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [currentOutput, setCurrentOutput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerationRecord[]>([]);

  // Automatically save current raw content draft to localStorage every few seconds
  useEffect(() => {
    setIsSavingDraft(true);
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('media_architect_draft_content', rawContent);
        localStorage.setItem('media_architect_draft_directives', customInstructions);
        const now = new Date();
        localStorage.setItem('media_architect_draft_saved_at', String(now.getTime()));
        setLastSavedTime(now);
      } catch (e) {
        console.error('Failed to auto-save draft to localStorage', e);
      } finally {
        setIsSavingDraft(false);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [rawContent, customInstructions]);

  // Synchronous backup on window beforeunload
  useEffect(() => {
    const handleBeforeUnload = () => {
      try {
        localStorage.setItem('media_architect_draft_content', rawContent);
        localStorage.setItem('media_architect_draft_directives', customInstructions);
        localStorage.setItem('media_architect_draft_saved_at', String(Date.now()));
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [rawContent, customInstructions]);

  // Load history from localStorage on initial render
  useEffect(() => {
    try {
      const saved = localStorage.getItem('media_architect_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (record: GenerationRecord) => {
    setHistory((prev) => {
      const updated = [record, ...prev.filter((item) => item.id !== record.id)].slice(0, 15);
      try {
        localStorage.setItem('media_architect_history', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to persist history', e);
      }
      return updated;
    });
  };

  const handleSelectPreset = (preset: PresetConcept) => {
    setRawContent(preset.content);
    setError(null);
  };

  const executeGeneration = async (
    targetType: DeliverableId,
    content: string,
    directives: string,
    historyTitle?: string
  ) => {
    setIsLoading(true);
    setIsStreaming(true);
    setError(null);
    setCurrentOutput('');

    let accumulatedText = '';

    try {
      const response = await fetch('/api/generate-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliverableType: targetType,
          rawContent: content,
          customInstructions: directives,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server error ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Readable stream not supported.');
      }

      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const dataStr = trimmed.slice(6);
            if (dataStr === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                accumulatedText += parsed.text;
                setCurrentOutput(accumulatedText);
              } else if (parsed.error) {
                throw new Error(parsed.error);
              }
            } catch (err) {
              // Ignore non-json or chunk boundaries
            }
          }
        }
      }

      // If we got accumulatedText, save to history
      if (accumulatedText.trim()) {
        const title = historyTitle || content.slice(0, 45).replace(/[#\n]/g, '').trim() || 'Untitled Asset';
        const record: GenerationRecord = {
          id: `gen_${Date.now()}`,
          timestamp: Date.now(),
          title: title.length > 50 ? `${title.slice(0, 47)}...` : title,
          deliverableType: targetType,
          rawContent: content,
          customInstructions: directives,
          outputMarkdown: accumulatedText,
        };
        saveToHistory(record);
      }
    } catch (err: any) {
      console.error('Stream generation failed, trying fallback:', err);
      // Fallback to non-streaming POST
      try {
        const fallbackRes = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            deliverableType: targetType,
            rawContent: content,
            customInstructions: directives,
          }),
        });
        if (!fallbackRes.ok) {
          const errData = await fallbackRes.json().catch(() => ({}));
          throw new Error(errData.error || `Generation error (${fallbackRes.status})`);
        }
        const fallbackData = await fallbackRes.json();
        setCurrentOutput(fallbackData.result);

        const title = historyTitle || content.slice(0, 45).replace(/[#\n]/g, '').trim() || 'Untitled Asset';
        saveToHistory({
          id: `gen_${Date.now()}`,
          timestamp: Date.now(),
          title: title.length > 50 ? `${title.slice(0, 47)}...` : title,
          deliverableType: targetType,
          rawContent: content,
          customInstructions: directives,
          outputMarkdown: fallbackData.result,
        });
      } catch (fallbackErr: any) {
        setError(fallbackErr?.message || err?.message || 'Failed to synthesize deliverables.');
      }
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  const handleGenerate = () => {
    if (!rawContent.trim()) {
      setError('Please provide or load a source draft, topic, or essay.');
      return;
    }
    executeGeneration(selectedDeliverable, rawContent, customInstructions);
  };

  const handleRefine = (refinementText: string) => {
    if (!currentOutput) return;
    const augmentedDirectives = `${customInstructions ? `${customInstructions}\n` : ''}CRITICAL REFINEMENT REQUEST: ${refinementText}\nPrevious draft context:\n${currentOutput.slice(0, 1500)}...`;
    executeGeneration(selectedDeliverable, rawContent, augmentedDirectives, `Refined: ${refinementText.slice(0, 30)}`);
  };

  const handleSelectHistory = (item: GenerationRecord) => {
    setCurrentOutput(item.outputMarkdown);
    setSelectedDeliverable(item.deliverableType);
    setRawContent(item.rawContent);
    setCustomInstructions(item.customInstructions);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Error notification banner */}
        {error && (
          <div className="p-4 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="hover:text-white underline cursor-pointer font-mono ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Deliverable Selector */}
        <DeliverableSelector
          selectedId={selectedDeliverable}
          onSelect={setSelectedDeliverable}
          disabled={isLoading}
        />

        {/* Source Draft Input Section */}
        <SourceInput
          rawContent={rawContent}
          onChangeContent={setRawContent}
          customInstructions={customInstructions}
          onChangeInstructions={setCustomInstructions}
          onSelectPreset={handleSelectPreset}
          onSubmit={handleGenerate}
          isLoading={isLoading}
          lastSavedTime={lastSavedTime}
          isSavingDraft={isSavingDraft}
        />

        {/* Output Workspace */}
        <OutputWorkspace
          currentOutput={currentOutput}
          isStreaming={isStreaming}
          activeDeliverableType={selectedDeliverable}
          history={history}
          onSelectHistory={handleSelectHistory}
          onRefine={handleRefine}
          isLoading={isLoading}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-5 text-center text-xs text-zinc-400 font-mono">
        <p>Digital Content Producer, Copywriter &amp; Media Architect Studio • Autonomous Digital Product Fulfillment</p>
      </footer>
    </div>
  );
}
