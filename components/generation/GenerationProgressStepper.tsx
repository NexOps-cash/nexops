import React from 'react';
import { Loader2 } from 'lucide-react';
import type { MCPUpdateMessage } from '../../types/mcp';

interface GenerationProgressStepperProps {
  update?: MCPUpdateMessage;
}

export const GenerationProgressStepper: React.FC<GenerationProgressStepperProps> = ({ update }) => {
  if (!update) return null;
  return (
    <div className="flex items-center gap-3 bg-[#0a0a0a] border border-nexus-cyan/20 p-2.5 rounded border-l-2 border-l-nexus-cyan">
      <Loader2 size={14} className="animate-spin text-nexus-cyan shrink-0" />
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest truncate">
          {update.stage || 'Generator'}
        </span>
        <span className="text-yellow-500/90 font-mono text-[11px] mt-0.5 truncate">
          {update.message}
          {update.attempt != null ? ` (attempt ${update.attempt})` : ''}
        </span>
      </div>
    </div>
  );
};
