import React from 'react';
import type { SuggestedAlternative } from '../../types/mcp';

interface SuggestedAlternativesProps {
  suggestions: SuggestedAlternative[];
  onSelect: (promptExample: string) => void;
}

export const SuggestedAlternatives: React.FC<SuggestedAlternativesProps> = ({
  suggestions,
  onSelect,
}) => {
  if (!suggestions?.length) return null;

  return (
    <div className="space-y-2">
      <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
        Try instead
      </div>
      <div className="grid gap-2">
        {suggestions.map((s) => (
          <div
            key={s.id}
            className="border border-[#2a2a2a] rounded-md p-3 bg-[#111] hover:border-nexus-cyan/30 transition-colors"
          >
            <div className="font-bold text-sm text-gray-200">{s.label}</div>
            <p className="text-[11px] text-gray-500 mt-1">{s.description}</p>
            <p className="text-[10px] text-gray-600 font-mono mt-2 italic">
              &quot;{s.prompt_example}&quot;
            </p>
            <button
              type="button"
              onClick={() => onSelect(s.prompt_example)}
              className="mt-2 text-[10px] font-bold text-nexus-cyan hover:underline"
            >
              Use this prompt
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
