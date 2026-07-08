import React, { useEffect, useState } from 'react';
import type { SpecTurnData } from '../../types/mcp';
import {
  buildAllSuggestedAnswers,
  buildAnswersFromForm,
} from '../../utils/specFieldParsing';

interface SpecClarificationPanelProps {
  data: SpecTurnData;
  onSubmitAnswers: (answers: Record<string, unknown>) => void;
  onSubmitMessage: (message: string) => void;
}

function formatDefaultHint(value: unknown): string {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object' && value !== null) return JSON.stringify(value);
  return String(value);
}

export const SpecClarificationPanel: React.FC<SpecClarificationPanelProps> = ({
  data,
  onSubmitAnswers,
  onSubmitMessage,
}) => {
  const [values, setValues] = useState<Record<string, string>>({});
  const missing = data.still_missing || [];
  const suggested = data.suggested_default;

  useEffect(() => {
    setValues({});
  }, [data.message, missing.join('|')]);

  const applyAllDefaults = () => {
    const answers = buildAllSuggestedAnswers(missing, suggested);
    if (Object.keys(answers).length > 0) {
      onSubmitAnswers(answers);
      return;
    }
    onSubmitMessage('yes');
  };

  const applyFieldDefault = (field: string) => {
    const def = suggested?.[field];
    if (def === undefined) return;
    setValues((v) => ({ ...v, [field]: formatDefaultHint(def) }));
    onSubmitAnswers({ [field]: def });
  };

  const handleSubmit = () => {
    const answers = buildAnswersFromForm(missing, values, suggested);
    if (Object.keys(answers).length === 0) return;
    onSubmitAnswers(answers);
  };

  const hasSuggested = suggested && Object.keys(suggested).length > 0;

  return (
    <div className="border border-purple-500/20 rounded-md bg-[#0d0d12] p-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[10px] font-black uppercase tracking-widest text-purple-400">
          Contract Architect
        </div>
        {data.progress && (
          <span className="text-[9px] text-gray-500 font-mono shrink-0">{data.progress}</span>
        )}
      </div>

      <p className="text-[10px] text-gray-500">
        Reply in the chat, or fill in structured fields below. Signers: comma-separated names
        (e.g. <span className="font-mono text-gray-400">alice, bob, carol</span>).
      </p>

      {missing.length > 0 && (
        <div className="space-y-2 border border-[#2a2a2a] rounded p-2 bg-[#0a0a0a]">
          <div className="text-[9px] uppercase text-gray-600 font-bold">Still needed</div>
          {missing.map((field) => {
            const hint = suggested?.[field];
            return (
              <div key={field} className="space-y-1">
                <label className="block">
                  <span className="text-[10px] text-gray-500 font-mono">{field}</span>
                  <input
                    className="mt-0.5 w-full bg-[#151515] border border-[#2a2a2a] rounded px-2 py-1 text-xs text-gray-200"
                    value={values[field] ?? ''}
                    onChange={(e) => setValues((v) => ({ ...v, [field]: e.target.value }))}
                    placeholder={hint != null ? formatDefaultHint(hint) : undefined}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSubmit();
                    }}
                  />
                </label>
                {hint !== undefined && (
                  <button
                    type="button"
                    onClick={() => applyFieldDefault(field)}
                    className="text-[9px] text-purple-400/90 hover:text-purple-300"
                  >
                    Use standard: {formatDefaultHint(hint)}
                  </button>
                )}
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2 pt-2">
            {hasSuggested && (
              <>
                <button
                  type="button"
                  onClick={applyAllDefaults}
                  className="text-[10px] px-2 py-1 rounded border border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                >
                  Use all standard defaults
                </button>
                <button
                  type="button"
                  onClick={() => onSubmitMessage('yes')}
                  className="text-[10px] px-2 py-1 rounded border border-[#2a2a2a] text-gray-400 hover:text-white"
                >
                  Reply &quot;yes&quot; in chat
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              className="text-[10px] px-2 py-1 rounded bg-purple-600/80 text-white font-bold"
            >
              Submit answers
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
