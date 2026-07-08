import React from 'react';
import type { SessionState } from '../../types/mcp';
import { GenerationProgressStepper } from './GenerationProgressStepper';
import { FastGenerateResult } from './FastGenerateResult';
import { SpecClarificationPanel } from './SpecClarificationPanel';
import { NeedsInputPanel } from './NeedsInputPanel';
import { SpecReviewPanel } from './SpecReviewPanel';
import { UnsupportedCompositionPanel } from './UnsupportedCompositionPanel';
import { ExperimentalCompositionGate } from './ExperimentalCompositionGate';

export interface GenerationPanelsProps {
  session: SessionState;
  onSubmitSpecAnswers: (answers: Record<string, unknown>) => void;
  onSubmitSpecMessage: (message: string) => void;
  onSubmitNeedsInput: (answers: Record<string, unknown>) => void;
  onConfirmReview: () => void;
  onModifySpec: () => void;
  onSaveSpecOnly: () => void;
  onPickSuggestion: (prompt: string) => void;
  onConfirmExperimental: () => void;
  onCancelExperimental: () => void;
}

export const GenerationPanels: React.FC<GenerationPanelsProps> = ({
  session,
  onSubmitSpecAnswers,
  onSubmitSpecMessage,
  onSubmitNeedsInput,
  onConfirmReview,
  onModifySpec,
  onSaveSpecOnly,
  onPickSuggestion,
  onConfirmExperimental,
  onCancelExperimental,
}) => {
  const { phase, generateInFlight, progressUpdate } = session;

  if (generateInFlight && progressUpdate) {
    return <GenerationProgressStepper update={progressUpdate} />;
  }

  if (phase === 'complete' && session.successData) {
    return <FastGenerateResult data={session.successData} />;
  }

  if (phase === 'clarifying' && session.needsInputData) {
    return <NeedsInputPanel data={session.needsInputData} onSubmit={onSubmitNeedsInput} />;
  }

  if (phase === 'clarifying' && session.specTurnData && !session.specTurnData.is_complete) {
    return (
      <SpecClarificationPanel
        data={session.specTurnData}
        onSubmitAnswers={onSubmitSpecAnswers}
        onSubmitMessage={onSubmitSpecMessage}
      />
    );
  }

  if (phase === 'reviewing' && session.specReviewData) {
    return (
      <SpecReviewPanel
        data={session.specReviewData}
        compositionSupport={session.compositionSupport}
        onConfirm={onConfirmReview}
        onModify={onModifySpec}
        onSaveSpecOnly={onSaveSpecOnly}
        onSelectSuggestion={onPickSuggestion}
        generateDisabled={session.compositionSupport?.status === 'unsupported'}
      />
    );
  }

  if (phase === 'unsupported' && session.compositionSupport) {
    return (
      <UnsupportedCompositionPanel
        compositionSupport={session.compositionSupport}
        specification={session.specification}
        onSaveSpec={onSaveSpecOnly}
        onBackToEdit={onModifySpec}
        onSelectSuggestion={onPickSuggestion}
      />
    );
  }

  if (phase === 'experimental_gate' && session.compositionSupport) {
    return (
      <ExperimentalCompositionGate
        compositionSupport={session.compositionSupport}
        message={session.experimentalMessage}
        onCancel={onCancelExperimental}
        onProceed={onConfirmExperimental}
      />
    );
  }

  if (session.lastError) {
    const syn = session.lastError.synthesis;
    return (
      <div className="border border-red-500/30 rounded p-3 bg-red-900/10 text-red-300 text-xs">
        <div className="font-bold">{session.lastError.error.code}</div>
        <p className="mt-1">{session.lastError.error.message}</p>
        {syn && (
          <p className="text-[10px] mt-2 text-gray-500 font-mono">
            compile: {String(syn.compile_pass)} · converged: {String(syn.converged)}
          </p>
        )}
      </div>
    );
  }

  return null;
};
