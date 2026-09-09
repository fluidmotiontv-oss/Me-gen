import React from 'react';
import { Layers, Sparkles, BookOpen, ShoppingBag, Clapperboard, Share2 } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-950/50 border border-cyan-400/30">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Media Architect Studio
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/80 text-[10px] font-mono uppercase tracking-wider font-semibold">
                Core Engine
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Digital Content Producer, Copywriter &amp; Media Architect
            </p>
          </div>
        </div>

        {/* 4 Core Pillars Indicators */}
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>E-Book Packaging</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800">
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
            <span>Storefront Copy</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800">
            <Clapperboard className="w-3.5 h-3.5 text-amber-400" />
            <span>Media Scripts</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800">
            <Share2 className="w-3.5 h-3.5 text-purple-400" />
            <span>Social Snippets</span>
          </div>
        </div>
      </div>
    </header>
  );
};
