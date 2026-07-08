import React, { useState } from 'react';
import type { NeedsInputData } from '../../types/mcp';

interface NeedsInputPanelProps {
  data: NeedsInputData;
  onSubmit: (answers: Record<string, unknown>) => void;
}

export const NeedsInputPanel: React.FC<NeedsInputPanelProps> = ({ data, onSubmit }) => {
  const questions = data.clarification_plan?.questions || [];
  const [values, setValues] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const answers: Record<string, unknown> = {};
    for (const q of questions) {
      const key = q.field || q.id || '';
      if (!key) continue;
      const raw = values[key] ?? '';
      answers[key] = raw.includes(',') ? raw.split(',').map((s) => s.trim()) : raw;
    }
    onSubmit(answers);
  };

  return (
    <div className="border border-amber-500/20 rounded-md bg-[#0d0d0a] p-3 space-y-3">
      <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
        Clarification required (interactive generate)
      </div>
      {questions.map((q) => {
        const key = q.field || q.id || q.label || '';
        return (
          <label key={key} className="block">
            <span className="text-[10px] text-gray-500">{q.label || key}</span>
            <input
              className="mt-0.5 w-full bg-[#151515] border border-[#2a2a2a] rounded px-2 py-1 text-xs"
              value={values[key] ?? ''}
              onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
            />
          </label>
        );
      })}
      <button
        type="button"
        onClick={handleSubmit}
        className="text-[10px] px-2 py-1 rounded bg-amber-600/80 text-white font-bold"
      >
        Continue
      </button>
    </div>
  );
};
