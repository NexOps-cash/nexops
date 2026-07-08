import React from 'react';
import type { SpecReviewData, CompositionSupportAssessment } from '../../types/mcp';
import { CompositionSupportBanner } from './CompositionSupportBanner';
import { ModuleChips } from './ModuleChips';
import { SuggestedAlternatives } from './SuggestedAlternatives';

interface SpecReviewPanelProps {
  data: SpecReviewData;
  compositionSupport?: CompositionSupportAssessment;
  onConfirm?: () => void;
  onModify?: () => void;
  onSaveSpecOnly?: () => void;
  onSelectSuggestion?: (prompt: string) => void;
  generateDisabled?: boolean;
}

export const SpecReviewPanel: React.FC<SpecReviewPanelProps> = ({
  data,
  compositionSupport,
  onConfirm,
  onModify,
  onSaveSpecOnly,
  onSelectSuggestion,
  generateDisabled,
}) => {
  const support = compositionSupport || data.composition_support;
  const sections = data.review?.sections || {};
  const canProceed = support ? support.can_proceed : true;

  return (
    <div className="border border-[#2a2a2a] rounded-md bg-[#0a0a0a] p-3 space-y-3 max-h-[420px] overflow-y-auto custom-scrollbar">
      <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">
        Specification Review
      </div>

      {support && <CompositionSupportBanner support={support} />}
      {support && <ModuleChips support={support} />}

      {Object.entries(sections).map(([title, lines]) => (
        <div key={title}>
          <div className="text-[9px] font-bold uppercase text-gray-600 mb-1">{title}</div>
          <ul className="text-[11px] text-gray-400 space-y-0.5 list-disc list-inside">
            {lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      ))}

      {data.review?.utxo_architecture?.contracts && (
        <div>
          <div className="text-[9px] font-bold uppercase text-gray-600 mb-1">UTXO Architecture</div>
          <ul className="text-[10px] font-mono text-gray-500">
            {data.review.utxo_architecture.contracts.map((c) => (
              <li key={c.id}>
                {c.id}: {c.type}
              </li>
            ))}
          </ul>
        </div>
      )}

      {support?.suggestions && onSelectSuggestion && (
        <SuggestedAlternatives suggestions={support.suggestions} onSelect={onSelectSuggestion} />
      )}

      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#2a2a2a]">
        {onModify && (
          <button
            type="button"
            onClick={onModify}
            className="text-[10px] px-2 py-1 rounded border border-[#2a2a2a] text-gray-400"
          >
            Modify
          </button>
        )}
        {support?.can_save_spec && onSaveSpecOnly && (
          <button
            type="button"
            onClick={onSaveSpecOnly}
            className="text-[10px] px-2 py-1 rounded border border-[#2a2a2a] text-gray-400"
          >
            Save spec only
          </button>
        )}
        {onConfirm && (
          <button
            type="button"
            disabled={generateDisabled || (support && !canProceed)}
            onClick={onConfirm}
            className="text-[10px] px-2 py-1 rounded bg-nexus-cyan/20 text-nexus-cyan font-bold disabled:opacity-40"
          >
            Confirm &amp; Generate
          </button>
        )}
      </div>
    </div>
  );
};
