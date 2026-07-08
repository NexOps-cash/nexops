import React from 'react';
import type { CompositionSupportAssessment } from '../../types/mcp';
import { CompositionSupportBanner } from './CompositionSupportBanner';

interface ExperimentalCompositionGateProps {
  compositionSupport: CompositionSupportAssessment;
  message?: string;
  onCancel?: () => void;
  onProceed?: () => void;
}

export const ExperimentalCompositionGate: React.FC<ExperimentalCompositionGateProps> = ({
  compositionSupport,
  message,
  onCancel,
  onProceed,
}) => (
  <div className="border border-amber-500/30 rounded-md bg-[#0d0d08] p-3 space-y-3">
    <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
      Experimental composition
    </div>
    <CompositionSupportBanner support={compositionSupport} />
    {message && <p className="text-xs text-gray-400">{message}</p>}
    <p className="text-[10px] text-gray-500">
      First-pass quality may be below production standard.
    </p>
    <div className="flex gap-2">
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="text-[10px] px-2 py-1 rounded border border-[#2a2a2a] text-gray-400"
        >
          Cancel
        </button>
      )}
      {onProceed && (
        <button
          type="button"
          onClick={onProceed}
          className="text-[10px] px-2 py-1 rounded bg-amber-600/80 text-white font-bold"
        >
          Generate anyway
        </button>
      )}
    </div>
  </div>
);
