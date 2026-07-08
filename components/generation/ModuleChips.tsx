import React from 'react';
import type { CompositionSupportAssessment } from '../../types/mcp';

interface ModuleChipsProps {
  support: CompositionSupportAssessment;
}

export const ModuleChips: React.FC<ModuleChipsProps> = ({ support }) => {
  const suppressed = new Set(support.suppressed_modules || []);
  const modules = support.selected_modules || [];

  if (!modules.length) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {modules.map((mod) => (
        <span
          key={mod}
          className={`text-[9px] px-2 py-0.5 rounded border font-mono ${
            suppressed.has(mod)
              ? 'border-red-500/20 bg-red-900/10 text-red-400/60 line-through'
              : 'border-green-500/20 bg-green-900/10 text-green-400'
          }`}
        >
          {mod}
        </span>
      ))}
    </div>
  );
};
