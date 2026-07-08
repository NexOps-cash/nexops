import React from 'react';
import type { CompositionSupportAssessment, ContractSpecification } from '../../types/mcp';
import { CompositionSupportBanner } from './CompositionSupportBanner';
import { SuggestedAlternatives } from './SuggestedAlternatives';

interface UnsupportedCompositionPanelProps {
  compositionSupport: CompositionSupportAssessment;
  specification?: ContractSpecification;
  onSaveSpec?: () => void;
  onBackToEdit?: () => void;
  onSelectSuggestion?: (prompt: string) => void;
}

export const UnsupportedCompositionPanel: React.FC<UnsupportedCompositionPanelProps> = ({
  compositionSupport,
  onSaveSpec,
  onBackToEdit,
  onSelectSuggestion,
}) => (
  <div className="border border-red-500/30 rounded-md bg-[#0d0808] p-3 space-y-3">
    <div className="text-[10px] font-black uppercase tracking-widest text-red-400">
      Composition not supported
    </div>
    <CompositionSupportBanner support={compositionSupport} />

    {compositionSupport.supported_subset?.length > 0 && (
      <div>
        <div className="text-[9px] uppercase text-gray-600 font-bold mb-1">Supported today</div>
        <ul className="text-[11px] text-gray-400 list-disc list-inside">
          {compositionSupport.supported_subset.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    )}

    {compositionSupport.suppressed_modules?.length > 0 && (
      <div>
        <div className="text-[9px] uppercase text-gray-600 font-bold mb-1">Will not be generated</div>
        <ul className="text-[11px] text-red-400/80 list-disc list-inside">
          {compositionSupport.suppressed_modules.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
    )}

    {onSelectSuggestion && compositionSupport.suggestions && (
      <SuggestedAlternatives
        suggestions={compositionSupport.suggestions}
        onSelect={onSelectSuggestion}
      />
    )}

    <div className="flex gap-2 pt-2">
      {compositionSupport.can_save_spec && onSaveSpec && (
        <button
          type="button"
          onClick={onSaveSpec}
          className="text-[10px] px-2 py-1 rounded border border-[#2a2a2a] text-gray-300"
        >
          Save specification
        </button>
      )}
      {onBackToEdit && (
        <button
          type="button"
          onClick={onBackToEdit}
          className="text-[10px] px-2 py-1 rounded border border-[#2a2a2a] text-gray-400"
        >
          Back to edit
        </button>
      )}
    </div>
  </div>
);
