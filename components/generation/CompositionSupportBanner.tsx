import React from 'react';
import type { CompositionSupportAssessment } from '../../types/mcp';

interface CompositionSupportBannerProps {
  support: CompositionSupportAssessment;
}

const statusStyles = {
  supported: 'border-green-500/30 bg-green-900/10 text-green-400',
  experimental: 'border-amber-500/30 bg-amber-900/10 text-amber-300',
  unsupported: 'border-red-500/30 bg-red-900/10 text-red-300',
} as const;

export const CompositionSupportBanner: React.FC<CompositionSupportBannerProps> = ({ support }) => {
  if (support.status === 'supported') return null;

  const style = statusStyles[support.status];
  const headline = support.guidance || support.reason;

  return (
    <div className={`border rounded-md p-3 ${style}`}>
      <div className="text-[10px] font-black uppercase tracking-widest mb-1">
        {support.status === 'experimental' ? 'Experimental composition' : 'Not production-supported'}
      </div>
      <p className="text-xs leading-relaxed">{headline}</p>
      {support.detail && (
        <p className="text-[10px] mt-2 opacity-80 font-mono">{support.detail}</p>
      )}
      {support.effective_mode && (
        <p className="text-[9px] mt-2 opacity-70">
          Would generate as: <span className="font-bold">{support.effective_mode}</span>
        </p>
      )}
    </div>
  );
};
