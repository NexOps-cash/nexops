import React from 'react';
import type { GenerateSuccessData } from '../../types/mcp';

interface FastGenerateResultProps {
  data: GenerateSuccessData;
}

export const FastGenerateResult: React.FC<FastGenerateResultProps> = ({ data }) => {
  const features = data.intent_model?.features?.join(' · ') || data.intent_model?.contract_type || '';
  const converged = data.synthesis?.converged !== false;
  const score = data.toll_gate?.structural_score;

  return (
    <div className="border border-[#2a2a2a] rounded-md bg-[#0a0a0a] overflow-hidden">
      <div className="px-3 py-2 border-b border-[#2a2a2a] flex flex-wrap gap-2 items-center">
        <span className="text-[10px] font-bold text-green-400 uppercase">Generated</span>
        <span className="text-[10px] text-gray-500">{data.contract_name}</span>
        {features && (
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#1a2235] text-nexus-cyan border border-nexus-cyan/20">
            {features}
          </span>
        )}
        <span
          className={`text-[9px] px-1.5 py-0.5 rounded ${
            converged ? 'bg-green-900/30 text-green-400' : 'bg-amber-900/30 text-amber-400'
          }`}
        >
          {converged ? 'Converged' : 'Partial'}
        </span>
        {score != null && (
          <span className="text-[9px] text-gray-500 ml-auto">Score: {score.toFixed(2)}</span>
        )}
      </div>
      <pre className="p-3 text-[10px] text-gray-400 overflow-x-auto max-h-40 custom-scrollbar">
        {data.code.slice(0, 800)}
        {data.code.length > 800 ? '\n…' : ''}
      </pre>
    </div>
  );
};
