import React from 'react';
import { DeliverableId } from '../types';
import { DELIVERABLE_CONFIGS } from '../data/presets';
import { Sparkles, BookOpen, ShoppingBag, Clapperboard, Share2 } from 'lucide-react';

interface DeliverableSelectorProps {
  selectedId: DeliverableId;
  onSelect: (id: DeliverableId) => void;
  disabled?: boolean;
}

export const DeliverableSelector: React.FC<DeliverableSelectorProps> = ({
  selectedId,
  onSelect,
  disabled = false,
}) => {
  const getIcon = (id: DeliverableId) => {
    switch (id) {
      case 'ebook':
        return <BookOpen className="w-4 h-4 text-indigo-400" />;
      case 'storefront':
        return <ShoppingBag className="w-4 h-4 text-emerald-400" />;
      case 'media_script':
        return <Clapperboard className="w-4 h-4 text-amber-400" />;
      case 'social':
        return <Share2 className="w-4 h-4 text-purple-400" />;
      case 'all':
      default:
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-1.5">
          <span>Target Architecture Deliverable</span>
        </label>
        <span className="text-[11px] text-zinc-400 font-mono">Select Output Focus</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {DELIVERABLE_CONFIGS.map((config) => {
          const isSelected = selectedId === config.id;
          return (
            <button
              id={`select-deliverable-${config.id}`}
              key={config.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(config.id)}
              className={`text-left p-3 rounded-xl border transition-all relative flex flex-col justify-between ${
                isSelected
                  ? 'bg-zinc-900 border-cyan-500 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-500/50'
                  : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/90 text-zinc-400'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {getIcon(config.id)}
                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-zinc-300'}`}>
                      {config.label}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-400 line-clamp-2 leading-snug">
                  {config.description}
                </p>
              </div>

              <div className="mt-2 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono">
                <span className="text-zinc-400">{config.badge}</span>
                {isSelected && <span className="text-cyan-400 font-bold">● Active</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
