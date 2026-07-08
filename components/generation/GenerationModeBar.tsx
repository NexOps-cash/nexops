import React from 'react';
import type { GenerationMode } from '../../types/mcp';

interface GenerationModeBarProps {
  mode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  disabled?: boolean;
}

export const GenerationModeBar: React.FC<GenerationModeBarProps> = ({
  mode,
  onModeChange,
  disabled,
}) => (
  <div className="flex gap-1 p-1 bg-[#111] border border-[#2a2a2a] rounded-md">
    <button
      type="button"
      disabled={disabled}
      onClick={() => onModeChange('fast')}
      className={`flex-1 px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${
        mode === 'fast'
          ? 'bg-nexus-cyan/20 text-nexus-cyan border border-nexus-cyan/30'
          : 'text-gray-500 hover:text-gray-300'
      }`}
    >
      Fast Generate
    </button>
    <button
      type="button"
      disabled={disabled}
      onClick={() => onModeChange('guided')}
      className={`flex-1 px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${
        mode === 'guided'
          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
          : 'text-gray-500 hover:text-gray-300'
      }`}
    >
      Design with NexOps
    </button>
  </div>
);
