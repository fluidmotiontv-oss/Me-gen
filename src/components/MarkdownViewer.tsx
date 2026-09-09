import React from 'react';
import Markdown from 'react-markdown';
import { Volume2, Video, Gauge, Copy, Check, FileDown } from 'lucide-react';

interface MarkdownViewerProps {
  content: string;
  onCopyAll?: () => void;
  isCopied?: boolean;
}

export const MarkdownViewer: React.FC<MarkdownViewerProps> = ({ content, onCopyAll, isCopied }) => {
  // Function to render text with highlighted bracketed cues
  const renderFormattedText = (text: string) => {
    // Match [Audio Cue: ...], [Visual Cue: ...], [Pacing Cue: ...], [Scene: ...]
    const parts = text.split(/(\[(?:Audio Cue|Visual Cue|Pacing Cue|Scene Cue|Audio|Visual|Pacing):[^\]]+\])/gi);

    if (parts.length === 1) return text;

    return parts.map((part, index) => {
      if (/^\[Audio/i.test(part)) {
        return (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 my-0.5 mx-1 rounded bg-cyan-950/70 border border-cyan-700/60 text-cyan-300 text-xs font-mono font-medium tracking-wide shadow-sm"
          >
            <Volume2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>{part.slice(1, -1)}</span>
          </span>
        );
      }
      if (/^\[Visual/i.test(part)) {
        return (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 my-0.5 mx-1 rounded bg-amber-950/70 border border-amber-700/60 text-amber-300 text-xs font-mono font-medium tracking-wide shadow-sm"
          >
            <Video className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{part.slice(1, -1)}</span>
          </span>
        );
      }
      if (/^\[Pacing/i.test(part)) {
        return (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 my-0.5 mx-1 rounded bg-purple-950/70 border border-purple-700/60 text-purple-300 text-xs font-mono font-medium tracking-wide shadow-sm"
          >
            <Gauge className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span>{part.slice(1, -1)}</span>
          </span>
        );
      }
      return part;
    });
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `media_architect_deliverable_${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative text-zinc-100">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800 text-xs text-zinc-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block"></span>
            Audio Cues
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>
            Visual Cues
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-purple-400 inline-block"></span>
            Pacing Cues
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onCopyAll && (
            <button
              id="copy-markdown-btn"
              onClick={onCopyAll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition cursor-pointer border border-zinc-700/70"
              title="Copy raw markdown to clipboard"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
              <span>{isCopied ? 'Copied' : 'Copy All'}</span>
            </button>
          )}

          <button
            id="download-markdown-btn"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition cursor-pointer border border-zinc-700/70"
            title="Download markdown file"
          >
            <FileDown className="w-3.5 h-3.5 text-zinc-400" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      <div className="prose prose-invert max-w-none space-y-4 leading-relaxed font-sans text-sm text-zinc-200">
        <Markdown
          components={{
            h1: ({ children }) => (
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-6 mb-3 pb-2 border-b border-zinc-800/80 flex items-center gap-2">
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-100 mt-6 mb-2.5 flex items-center gap-2">
                <span className="w-1.5 h-4 rounded-full bg-cyan-500 inline-block"></span>
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-base font-semibold text-zinc-200 mt-4 mb-2">
                {children}
              </h3>
            ),
            h4: ({ children }) => (
              <h4 className="text-sm font-semibold text-zinc-300 mt-3 mb-1.5 uppercase tracking-wider text-xs">
                {children}
              </h4>
            ),
            p: ({ children }) => {
              if (typeof children === 'string') {
                return <p className="mb-3 text-zinc-300 leading-relaxed">{renderFormattedText(children)}</p>;
              }
              return <p className="mb-3 text-zinc-300 leading-relaxed">{children}</p>;
            },
            li: ({ children }) => {
              return (
                <li className="text-zinc-300 my-1 ml-4 list-disc pl-1 marker:text-cyan-500">
                  {Array.isArray(children)
                    ? children.map((item, idx) =>
                        typeof item === 'string' ? (
                          <React.Fragment key={idx}>{renderFormattedText(item)}</React.Fragment>
                        ) : (
                          item
                        )
                      )
                    : typeof children === 'string'
                    ? renderFormattedText(children)
                    : children}
                </li>
              );
            },
            table: ({ children }) => (
              <div className="overflow-x-auto my-4 rounded-lg border border-zinc-800 bg-zinc-900/60 shadow-inner">
                <table className="w-full text-left text-xs border-collapse divide-y divide-zinc-800">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className="bg-zinc-800/80 text-zinc-200 uppercase font-mono text-[11px] tracking-wider">
                {children}
              </thead>
            ),
            th: ({ children }) => (
              <th className="px-4 py-2.5 font-semibold border-b border-zinc-800 text-zinc-300">{children}</th>
            ),
            td: ({ children }) => (
              <td className="px-4 py-2.5 text-zinc-300 border-b border-zinc-800/50">
                {typeof children === 'string' ? renderFormattedText(children) : children}
              </td>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-2 border-cyan-500/80 pl-4 py-1 italic my-3 text-zinc-300 bg-cyan-950/20 rounded-r-md">
                {children}
              </blockquote>
            ),
            code: ({ children, className }) => {
              const isInline = !className;
              if (isInline) {
                return (
                  <code className="px-1.5 py-0.5 rounded bg-zinc-800 text-cyan-300 text-xs font-mono border border-zinc-700/60">
                    {children}
                  </code>
                );
              }
              return (
                <div className="my-3 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-300">
                  <code>{children}</code>
                </div>
              );
            },
          }}
        >
          {content}
        </Markdown>
      </div>
    </div>
  );
};
